import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_MODEL_NAME = 'gemini-4-hydrogen';
const SECONDARY_MODEL_NAME = 'gemini-3.1-flash-lite';

const modelBusyUntil: Record<string, number> = {};

function markModelBusy(model: string) {
  modelBusyUntil[model] = Date.now() + 60_000;
}

function getOrderedCandidates(): Array<{ model: string; thinkingLevel: ThinkingLevel }> {
  const all: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: PRIMARY_MODEL_NAME, thinkingLevel: ThinkingLevel.LOW },
    { model: SECONDARY_MODEL_NAME, thinkingLevel: ThinkingLevel.MINIMAL },
  ];
  const now = Date.now();
  const ready = all.filter((c) => (modelBusyUntil[c.model] || 0) <= now);
  const busy = all.filter((c) => (modelBusyUntil[c.model] || 0) > now);
  return [...ready, ...busy];
}

function extractGeminiErrorInfo(err: unknown): {
  status: number;
  code: string;
  userMessage: string;
  detail: string;
  retryable: boolean;
} {
  const rawMsg = err instanceof Error ? err.message : String(err || 'Unknown error');
  const statusMatch = rawMsg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  const numericStatus =
    typeof (err as { status?: unknown })?.status === 'number'
      ? (err as { status: number }).status
      : statusMatch
      ? Number(statusMatch[1])
      : 502;

  if (
    numericStatus === 403 ||
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      userMessage: 'Gemini API key permission or configuration issue. Check Settings > Secrets.',
      detail: rawMsg.slice(0, 220),
      retryable: false,
    };
  }
  if (numericStatus === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      userMessage: 'Gemini is temporarily busy. Using Local Demo Mentor for this reply.',
      detail: rawMsg.slice(0, 220),
      retryable: true,
    };
  }
  if (
    numericStatus === 503 ||
    numericStatus === 504 ||
    numericStatus === 500 ||
    rawMsg.includes('UNAVAILABLE') ||
    rawMsg.includes('high demand')
  ) {
    return {
      status: 503,
      code: 'MODEL_BUSY',
      userMessage: 'Live AI is experiencing temporary high demand. Using Local Demo Mentor right now.',
      detail: rawMsg.slice(0, 220),
      retryable: true,
    };
  }
  if (numericStatus === 404 || rawMsg.includes('NOT_FOUND')) {
    return {
      status: 502,
      code: 'MODEL_NOT_FOUND',
      userMessage: 'Configured Gemini model was not found.',
      detail: rawMsg.slice(0, 220),
      retryable: true,
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    userMessage: 'Could not reach Gemini right now.',
    detail: rawMsg.slice(0, 220),
    retryable: true,
  };
}

async function generateWithFastFallback(
  client: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseMimeType?: string;
    responseSchema?: unknown;
  }
): Promise<{ text: string; model: string }> {
  const candidates = getOrderedCandidates();

  let lastErr: unknown = null;
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    try {
      const response = await client.models.generateContent({
        model: candidate.model,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
          ...(params.responseSchema ? { responseSchema: params.responseSchema as never } : {}),
        },
      });
      const text = (response.text || '').trim();
      if (text) {
        return { text, model: candidate.model };
      }
      lastErr = new Error('Empty response from Gemini');
    } catch (err) {
      lastErr = err;
      const info = extractGeminiErrorInfo(err);
      if (info.code === 'MODEL_BUSY' || info.code === 'RATE_LIMITED') {
        markModelBusy(candidate.model);
      }
      if (!info.retryable) throw err;
    }
  }
  throw lastErr || new Error('All Gemini models failed.');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 12000,
      retryOptions: { attempts: 1 },
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface MentorContextPayload {
  name?: string;
  academicLevel?: string;
  branch?: string;
  experienceLevel?: string;
  currentPage?: string;
  careerPath?: string;
  careerGoal?: string;
  interests?: string[];
  learningStyle?: string;
  studyDaysPerWeek?: number;
  streakCount?: number;
  completedTopicsCount?: number;
  totalTopicsCount?: number;
  nextTopicTitle?: string;
  recentQuizSummary?: string;
  savedOpportunitiesCount?: number;
}

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

function sanitizeString(input: unknown, maxLen = 600): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function buildMentorSystemInstruction(ctx: MentorContextPayload): string {
  const level = sanitizeString(ctx.academicLevel, 60) || 'Student';
  const branch = sanitizeString(ctx.branch, 80);
  const experience = sanitizeString(ctx.experienceLevel, 40) || 'beginner';
  const currentPage = sanitizeString(ctx.currentPage, 40) || 'home';
  const pathName = sanitizeString(ctx.careerPath, 80) || 'Exploring options';
  const goal = sanitizeString(ctx.careerGoal, 160);
  const name = sanitizeString(ctx.name, 60) || 'Student';
  const interests = Array.isArray(ctx.interests)
    ? ctx.interests.slice(0, 8).map((i) => sanitizeString(i, 40)).filter(Boolean).join(', ')
    : '';

  const lowerLevel = level.toLowerCase();
  const isFirstYear =
    lowerLevel.includes('1st') || lowerLevel.includes('12th') || experience === 'beginner';

  return [
    `You are CareerOS, a warm, cute, encouraging AI career guide & mentor for ${name}.`,
    `Student Profile:`,
    `- Academic Level: ${level}`,
    branch ? `- Engineering Branch: ${branch}` : null,
    `- Experience Level: ${experience === 'beginner' ? 'Beginner / New to this' : 'Knows a little / Exploring more'}`,
    `- Active Screen in App: ${currentPage}`,
    `- Active Career Path: ${pathName}`,
    goal ? `- Stated Goal: ${goal}` : null,
    interests ? `- Interests: ${interests}` : null,
    ctx.learningStyle ? `- Preferred Learning Style: ${sanitizeString(ctx.learningStyle, 60)}` : null,
    typeof ctx.studyDaysPerWeek === 'number' ? `- Study Cadence: ${ctx.studyDaysPerWeek} days/week` : null,
    typeof ctx.completedTopicsCount === 'number' && typeof ctx.totalTopicsCount === 'number'
      ? `- Roadmap Progress: ${ctx.completedTopicsCount} of ${ctx.totalTopicsCount} topics completed`
      : null,
    ctx.nextTopicTitle ? `- Current Next Topic: ${sanitizeString(ctx.nextTopicTitle, 120)}` : null,
    ctx.recentQuizSummary ? `- Recent Quiz Activity: ${sanitizeString(ctx.recentQuizSummary, 160)}` : null,
    typeof ctx.savedOpportunitiesCount === 'number'
      ? `- Saved Demo Opportunities: ${ctx.savedOpportunitiesCount}`
      : null,
    '',
    `Mentoring Rules (Strict):`,
    `1. Adapt vocabulary, depth, and examples specifically to ${level} and ${experience}:`,
    isFirstYear
      ? `   - BEGINNER / 1ST-YEAR MODE: Use very simple, warm everyday English. NEVER assume prior knowledge of APIs, GitHub, deployment, frameworks, compilers, or industry jargon. Whenever ANY technical term appears, briefly explain what it means in plain words right away. Give small, numbered step-by-step instructions and reassure the student that no question is too basic.`
      : `   - 2ND / 3RD / 4TH-YEAR MODE: Provide practical, structured technical guidance covering real-world projects, internships, APIs, deployment, Git/GitHub workflows, development tools, and specialized career tracks while staying encouraging and clear.`,
    `   - For 12th Grade MPC: Keep advice light, exploratory, and zero-pressure alongside board/entrance prep.`,
    `2. Use the student's current app section ("${currentPage}") as helpful context when they ask what to do next or ask about what's on their screen.`,
    `3. Respect the student's choices; never force a path or schedule.`,
    `4. NEVER promise guaranteed jobs, admissions, or scholarships.`,
    `5. NEVER claim you modified their app data or verified live external websites—be transparent that CareerOS opportunities and roadmaps are educational guidance.`,
    `6. Keep responses clear, friendly, structured (short paragraphs or 2-4 crisp bullet points), and concise unless asked for a deeper walkthrough.`,
  ]
    .filter(Boolean)
    .join('\n');
}

interface GeneratedQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function validateGeneratedQuiz(raw: unknown): GeneratedQuizQuestion[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const sanitized: GeneratedQuizQuestion[] = [];
  for (let i = 0; i < Math.min(raw.length, 5); i++) {
    const item = raw[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') return null;
    const question = sanitizeString(item.question, 260);
    const explanation = sanitizeString(item.explanation, 320);
    const optionsRaw = item.options;
    const correctIndex = Number(item.correctIndex);
    if (!question || !explanation || !Array.isArray(optionsRaw) || optionsRaw.length !== 4) {
      return null;
    }
    const options = optionsRaw.map((o) => sanitizeString(o, 160));
    if (options.some((o) => !o)) return null;
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      return null;
    }
    sanitized.push({
      id: `ai-q-${i + 1}`,
      question,
      options,
      correctIndex,
      explanation,
    });
  }
  return sanitized.length >= 3 ? sanitized : null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      geminiConfigured: Boolean(client),
      model: client ? getOrderedCandidates()[0].model : null,
    });
  });

  app.post('/api/ai/mentor', async (req, res) => {
    const client = getGeminiClient();
    if (!client) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Using local demo mentor.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      studentContext?: unknown;
    };

    const userMessage = sanitizeString(body?.message, 1200);
    if (!userMessage) {
      res.status(400).json({ error: 'Please enter a message for your mentor.' });
      return;
    }

    const context: MentorContextPayload =
      body?.studentContext && typeof body.studentContext === 'object'
        ? (body.studentContext as MentorContextPayload)
        : {};

    const historyTurns: ChatHistoryTurn[] = Array.isArray(body?.history)
      ? body.history
          .slice(-6)
          .filter(
            (t): t is ChatHistoryTurn =>
              Boolean(t) &&
              typeof t === 'object' &&
              (t.role === 'user' || t.role === 'assistant') &&
              typeof t.content === 'string'
          )
          .map((t) => ({
            role: t.role,
            content: sanitizeString(t.content, 500),
          }))
      : [];

    const conversationBlock = historyTurns
      .map((t) => `${t.role === 'user' ? 'Student' : 'CareerOS Mentor'}: ${t.content}`)
      .join('\n');

    const prompt = conversationBlock
      ? `Recent conversation:\n${conversationBlock}\n\nStudent's latest message: ${userMessage}`
      : userMessage;

    const systemInstruction = `${buildMentorSystemInstruction(context)}\nKeep replies brisk, friendly, and direct (under 130 words unless asked for a detailed walkthrough).`;

    try {
      const { text: reply, model } = await generateWithFastFallback(client, {
        contents: prompt,
        systemInstruction,
      });
      res.json({ ok: true, mode: 'gemini', model, reply });
    } catch (err) {
      const info = extractGeminiErrorInfo(err);
      console.error('Gemini mentor error:', info.detail);
      res.status(info.status).json({
        error: info.userMessage,
        code: info.code,
      });
    }
  });

  app.post('/api/ai/mentor/stream', async (req, res) => {
    const client = getGeminiClient();
    if (!client) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Using local demo mentor.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      studentContext?: unknown;
    };

    const userMessage = sanitizeString(body?.message, 1200);
    if (!userMessage) {
      res.status(400).json({ error: 'Please enter a message for your mentor.' });
      return;
    }

    const context: MentorContextPayload =
      body?.studentContext && typeof body.studentContext === 'object'
        ? (body.studentContext as MentorContextPayload)
        : {};

    const historyTurns: ChatHistoryTurn[] = Array.isArray(body?.history)
      ? body.history
          .slice(-6)
          .filter(
            (t): t is ChatHistoryTurn =>
              Boolean(t) &&
              typeof t === 'object' &&
              (t.role === 'user' || t.role === 'assistant') &&
              typeof t.content === 'string'
          )
          .map((t) => ({
            role: t.role,
            content: sanitizeString(t.content, 500),
          }))
      : [];

    const conversationBlock = historyTurns
      .map((t) => `${t.role === 'user' ? 'Student' : 'CareerOS Mentor'}: ${t.content}`)
      .join('\n');

    const prompt = conversationBlock
      ? `Recent conversation:\n${conversationBlock}\n\nStudent's latest message: ${userMessage}`
      : userMessage;

    const systemInstruction = `${buildMentorSystemInstruction(context)}\nKeep replies brisk, friendly, and direct (under 130 words unless asked for a detailed walkthrough).`;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const candidates = getOrderedCandidates();

    let lastErr: unknown = null;
    for (const candidate of candidates) {
      let emittedAnyChunk = false;
      try {
        const stream = await client.models.generateContentStream({
          model: candidate.model,
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          },
        });

        let fullText = '';
        for await (const chunk of stream) {
          const delta = chunk.text || '';
          if (delta) {
            emittedAnyChunk = true;
            fullText += delta;
            writeEvent({ type: 'chunk', text: delta });
          }
        }

        if (fullText.trim()) {
          writeEvent({ type: 'done', model: candidate.model });
          res.end();
          return;
        }
        lastErr = new Error('Received an empty response from Gemini.');
      } catch (err) {
        lastErr = err;
        const info = extractGeminiErrorInfo(err);
        if (info.code === 'MODEL_BUSY' || info.code === 'RATE_LIMITED') {
          markModelBusy(candidate.model);
        }
        if (emittedAnyChunk || !info.retryable) {
          console.error('Gemini mentor stream error:', info.detail);
          writeEvent({ type: 'error', error: info.userMessage, code: info.code });
          res.end();
          return;
        }
      }
    }

    const finalInfo = extractGeminiErrorInfo(lastErr);
    console.error('Gemini mentor stream fallback exhausted:', finalInfo.detail);
    writeEvent({ type: 'error', error: finalInfo.userMessage, code: finalInfo.code });
    res.end();
  });

  app.post('/api/ai/quiz', async (req, res) => {
    const client = getGeminiClient();
    if (!client) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    const body = req.body as {
      topicTitle?: unknown;
      topicDescription?: unknown;
      academicLevel?: unknown;
      branch?: unknown;
      experienceLevel?: unknown;
      careerPath?: unknown;
      questionCount?: unknown;
    };

    const topicTitle = sanitizeString(body?.topicTitle, 140);
    const topicDescription = sanitizeString(body?.topicDescription, 300);
    const academicLevel = sanitizeString(body?.academicLevel, 60) || 'B.Tech 1st Year';
    const branch = sanitizeString(body?.branch, 40) || 'CSE';
    const experienceLevel = sanitizeString(body?.experienceLevel, 40) || 'beginner';
    const careerPath = sanitizeString(body?.careerPath, 80) || 'Software Engineering';
    const qCount = Math.min(5, Math.max(3, Number(body?.questionCount) || 3));

    if (!topicTitle) {
      res.status(400).json({ error: 'Topic title is required to generate a quiz.' });
      return;
    }

    try {
      const { text: rawText } = await generateWithFastFallback(client, {
        contents: `Create a ${qCount}-question single-choice quiz specifically about "${topicTitle}" (${topicDescription}) for a ${academicLevel} ${branch} student (${experienceLevel} experience) exploring ${careerPath}. Keep questions accurate, beginner-accessible, and directly testing the topic.`,
        systemInstruction: `You are an educational quiz designer. Return exactly ${qCount} single-choice questions with 4 clear options each, one correctIndex (0 to 3), and a concise, encouraging explanation.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
      });

      const parsed = JSON.parse(rawText);
      const validated = validateGeneratedQuiz(parsed);
      if (!validated) {
        res.status(502).json({
          error: 'Generated quiz did not match expected format.',
          code: 'INVALID_QUIZ_FORMAT',
        });
        return;
      }

      res.json({ ok: true, mode: 'gemini', questions: validated });
    } catch (err) {
      const info = extractGeminiErrorInfo(err);
      console.error('Gemini quiz error:', info.detail);
      res.status(info.status).json({
        error: info.userMessage,
        code: info.code,
      });
    }
  });

  app.post('/api/ai/coach', async (req, res) => {
    const client = getGeminiClient();
    if (!client) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    const body = req.body as {
      name?: unknown;
      branch?: unknown;
      academicLevel?: unknown;
      experienceLevel?: unknown;
      dailyStudyMinutes?: unknown;
      careerPath?: unknown;
      todayTasks?: unknown;
      recentQuizSummary?: unknown;
      missedDaysCount?: unknown;
      flamePoints?: unknown;
    };

    const name = sanitizeString(body?.name, 60) || 'Student';
    const branch = sanitizeString(body?.branch, 40) || 'CSE';
    const level = sanitizeString(body?.academicLevel, 60) || 'B.Tech 1st Year';
    const experience = sanitizeString(body?.experienceLevel, 40) || 'beginner';
    const dailyMinutes = Number(body?.dailyStudyMinutes) || 90;
    const careerPath = sanitizeString(body?.careerPath, 80) || 'Exploring paths';
    const todayTasks = sanitizeString(body?.todayTasks, 300) || 'Core foundation session';
    const quizSummary = sanitizeString(body?.recentQuizSummary, 160) || 'No quizzes submitted yet';
    const missedDays = Number(body?.missedDaysCount) || 0;
    const flamePoints = Number(body?.flamePoints) || 0;

    try {
      const { text: rawCoachText } = await generateWithFastFallback(client, {
        contents: `Generate a concise, warm, non-judgmental daily study-coach note for ${name} (${level}, ${branch}, ${experience}, ${dailyMinutes} min/day budget, goal: ${careerPath}). Today's tasks: ${todayTasks}. Recent quiz: ${quizSummary}. Missed days count: ${missedDays}. Flame points: ${flamePoints}.`,
        systemInstruction:
          'You are CareerOS Study Coach. Be encouraging, concise, and never shame the student for missed days or low quiz scores. Return JSON with 3 short plain-text fields: message (1-2 warm sentences), whyTodayMatters (1-2 sentences explaining why today tasks matter), and adaptationTip (1 practical adjustment tip).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING },
            whyTodayMatters: { type: Type.STRING },
            adaptationTip: { type: Type.STRING },
          },
          required: ['message', 'whyTodayMatters', 'adaptationTip'],
        },
      });

      const parsed = JSON.parse((rawCoachText || '{}').trim()) as Record<string, unknown>;
      const message = sanitizeString(parsed.message, 320);
      const whyTodayMatters = sanitizeString(parsed.whyTodayMatters, 320);
      const adaptationTip = sanitizeString(parsed.adaptationTip, 320);
      if (!message || !whyTodayMatters || !adaptationTip) {
        res.status(502).json({ error: 'Invalid coach response format.' });
        return;
      }

      res.json({
        ok: true,
        mode: 'gemini',
        coach: {
          message,
          whyTodayMatters,
          adaptationTip,
          mode: 'gemini',
          updatedAtISO: new Date().toISOString(),
        },
      });
    } catch (err) {
      const info = extractGeminiErrorInfo(err);
      console.error('Gemini coach error:', info.detail);
      res.status(info.status).json({
        error: info.userMessage,
        code: info.code,
      });
    }
  });

  // Never let unknown /api/* requests fall through to index.html (<!doctype html>)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await import('vite');
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
