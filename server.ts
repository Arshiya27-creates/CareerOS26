import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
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
  const pathName = sanitizeString(ctx.careerPath, 80) || 'Exploring options';
  const goal = sanitizeString(ctx.careerGoal, 160);
  const name = sanitizeString(ctx.name, 60) || 'Student';
  const interests = Array.isArray(ctx.interests)
    ? ctx.interests.slice(0, 8).map((i) => sanitizeString(i, 40)).filter(Boolean).join(', ')
    : '';

  return [
    `You are CareerOS, a warm, encouraging, personalized AI career mentor for ${name}.`,
    `Student Profile:`,
    `- Academic Level: ${level}`,
    branch ? `- Engineering Branch: ${branch}` : null,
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
    `1. Adapt tone, vocabulary, and examples specifically to ${level}.`,
    `   - For 12th Grade MPC: Keep explanations simple, non-intimidating, exploratory, light (2 study days/week), no advanced engineering jargon without a plain-language analogy, and no pressure for daily streaks.`,
    `   - For B.Tech 1st Year: Help them connect branch fundamentals with career discovery and light beginner projects.`,
    `   - For B.Tech 2nd & 3rd Year: Support structured skill building, portfolio projects, internships, and deadlines.`,
    `2. Explain technical terms simply and give one concrete, relatable example.`,
    `3. Respect the student's choices; never force a path or schedule.`,
    `4. NEVER promise guaranteed jobs, admissions, or scholarships.`,
    `5. NEVER claim you updated app state or verified live external feeds—be transparent that CareerOS opportunities and roadmaps are educational guidance.`,
    `6. Keep responses clear, structured (short paragraphs or 2-4 crisp bullet points), and under 220 words unless asked for a deeper walkthrough.`,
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
  for (let i = 0; i < Math.min(raw.length, 4); i++) {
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
  return sanitized.length >= 2 ? sanitized : null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      geminiConfigured: Boolean(client),
      model: client ? MODEL_NAME : null,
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
          .slice(-10)
          .filter(
            (t): t is ChatHistoryTurn =>
              Boolean(t) &&
              typeof t === 'object' &&
              (t.role === 'user' || t.role === 'assistant') &&
              typeof t.content === 'string'
          )
          .map((t) => ({
            role: t.role,
            content: sanitizeString(t.content, 800),
          }))
      : [];

    const conversationBlock = historyTurns
      .map((t) => `${t.role === 'user' ? 'Student' : 'CareerOS Mentor'}: ${t.content}`)
      .join('\n');

    const prompt = conversationBlock
      ? `Recent conversation:\n${conversationBlock}\n\nStudent's latest message: ${userMessage}`
      : userMessage;

    try {
      const response = await client.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: buildMentorSystemInstruction(context),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'Received an empty response from Gemini.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      res.json({ ok: true, mode: 'gemini', reply });
    } catch (err) {
      console.error('Gemini mentor error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        error: 'Could not reach Gemini right now. You can continue using the local demo mentor.',
        code: 'UPSTREAM_ERROR',
      });
    }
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
      careerPath?: unknown;
    };

    const topicTitle = sanitizeString(body?.topicTitle, 140);
    const topicDescription = sanitizeString(body?.topicDescription, 300);
    const academicLevel = sanitizeString(body?.academicLevel, 60) || '12th Grade MPC';
    const careerPath = sanitizeString(body?.careerPath, 80) || 'Technology Exploration';

    if (!topicTitle) {
      res.status(400).json({ error: 'Topic title is required to generate a quiz.' });
      return;
    }

    try {
      const response = await client.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a short 3-question single-choice quiz on "${topicTitle}" (${topicDescription}) for a ${academicLevel} student exploring ${careerPath}. Keep questions encouraging, accurate, and directly aligned with the topic.`,
        config: {
          systemInstruction:
            'You are an educational quiz designer. Return exactly 3 single-choice questions with 4 clear options each, one correctIndex (0 to 3), and a concise, encouraging explanation.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
        },
      });

      const rawText = (response.text || '').trim();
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
      console.error('Gemini quiz error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        error: 'Unable to generate an AI quiz right now.',
        code: 'UPSTREAM_ERROR',
      });
    }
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
