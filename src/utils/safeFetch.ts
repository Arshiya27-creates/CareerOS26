export interface SafeJsonResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errorMessage?: string;
}

export async function safeFetchJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 13000
): Promise<SafeJsonResult<T>> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();
    const trimmed = rawText.trim();

    if (trimmed.startsWith('<') || (!contentType.includes('application/json') && !trimmed.startsWith('{'))) {
      return {
        ok: false,
        status: res.status,
        data: null,
        errorMessage: 'Live AI service is temporarily unreachable right now.',
      };
    }

    let parsed: T | null = null;
    try {
      parsed = trimmed ? (JSON.parse(trimmed) as T) : null;
    } catch {
      return {
        ok: false,
        status: res.status,
        data: null,
        errorMessage: 'Received an unexpected response from the AI server.',
      };
    }

    const errField =
      parsed && typeof parsed === 'object' && 'error' in parsed
        ? String((parsed as Record<string, unknown>).error || '')
        : undefined;

    return {
      ok: res.ok,
      status: res.status,
      data: parsed,
      errorMessage: res.ok ? undefined : errField || 'Live AI is temporarily unavailable.',
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        status: 408,
        data: null,
        errorMessage: 'Live AI took too long to respond.',
      };
    }
    return {
      ok: false,
      status: 0,
      data: null,
      errorMessage: 'Network issue reaching live AI.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function streamMentorChat(
  payload: unknown,
  handlers: {
    onChunk: (delta: string, accumulated: string) => void;
    timeoutMs?: number;
  }
): Promise<{ text: string; model?: string }> {
  const controller = new AbortController();
  const timeoutMs = handlers.timeoutMs ?? 13000;
  let firstChunkReceived = false;
  const timer = window.setTimeout(() => {
    if (!firstChunkReceived) {
      controller.abort();
    }
  }, timeoutMs);

  try {
    const res = await fetch('/api/ai/mentor/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';

    if (!res.ok || contentType.includes('text/html')) {
      const bodyText = await res.text().catch(() => '');
      if (bodyText.trim().startsWith('<') || contentType.includes('text/html')) {
        throw new Error('Live AI is temporarily unreachable right now.');
      }
      try {
        const parsed = JSON.parse(bodyText) as { error?: string };
        throw new Error(parsed.error || 'Live AI is temporarily busy.');
      } catch {
        throw new Error('Live AI is temporarily busy.');
      }
    }

    if (contentType.includes('application/json')) {
      const parsed = (await res.json()) as { reply?: string; error?: string; model?: string };
      if (!parsed.reply) {
        throw new Error(parsed.error || 'Live AI is temporarily busy.');
      }
      firstChunkReceived = true;
      handlers.onChunk(parsed.reply, parsed.reply);
      return { text: parsed.reply, model: parsed.model };
    }

    if (!res.body) {
      throw new Error('Streaming is unavailable in this browser.');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';
    let modelName: string | undefined;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let sepIdx = buffer.indexOf('\n\n');
      while (sepIdx !== -1) {
        const rawEvent = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);

        const dataLine = rawEvent
          .split('\n')
          .find((l) => l.startsWith('data:'));

        if (dataLine) {
          const jsonStr = dataLine.slice(5).trim();
          try {
            const evt = JSON.parse(jsonStr) as {
              type?: string;
              text?: string;
              error?: string;
              model?: string;
            };
            if (evt.type === 'chunk' && evt.text) {
              if (!firstChunkReceived) {
                firstChunkReceived = true;
                window.clearTimeout(timer);
              }
              accumulated += evt.text;
              handlers.onChunk(evt.text, accumulated);
            } else if (evt.type === 'done') {
              modelName = evt.model;
            } else if (evt.type === 'error') {
              if (!accumulated.trim()) {
                throw new Error(evt.error || 'Live AI is temporarily busy.');
              }
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && !accumulated.trim() && innerErr.message !== 'Unexpected end of JSON input') {
              throw innerErr;
            }
          }
        }
        sepIdx = buffer.indexOf('\n\n');
      }
    }

    if (!accumulated.trim()) {
      throw new Error('Live AI is temporarily busy.');
    }
    return { text: accumulated.trim(), model: modelName };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Live AI took too long to start responding.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}
