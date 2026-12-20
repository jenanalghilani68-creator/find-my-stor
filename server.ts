import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { FLOOR_LABELS, SHOPS, STARTING_POINTS } from './src/data/mallData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const shopIds = new Set(SHOPS.map((shop) => shop.id));
const catalogSummary = SHOPS.map(
  (s) =>
    `- id: "${s.id}" | name: "${s.name}" | unit: ${s.unitCode} | floor: ${FLOOR_LABELS[s.floor]} (${s.floor}) | wing: ${s.wing} | category: ${s.category} | keywords: ${s.keywords.slice(0, 8).join(', ')} | desc: ${s.description}`
).join('\n');

const startingPointsSummary = STARTING_POINTS.map(
  (p) => `- id: "${p.id}" | ${p.name} (${FLOOR_LABELS[p.floor]})`
).join('\n');

const SYSTEM_INSTRUCTION = `You are the helpful wayfinding search assistant for "Find My Store" at Oman Mall.
You help visitors understand natural-language searches, spelling mistakes, categories, gift ideas, errands, and dining requests, and you suggest the best matching shops ONLY from the sample demo catalog below.

Rules:
1. Only suggest shop IDs that appear verbatim in the catalog below. Never invent new shops or unit numbers.
2. If a visitor asks for a shop or brand that is NOT in the catalog (for example "IKEA", "Apple Store", "Starbucks", or "Zara"), set "noExactMatch": true, politely explain it is not in the current sample demonstration directory, and suggest the closest relevant demo alternatives (if any).
3. Keep "reply" concise, warm, and practical (2–3 short sentences max). Mention floor/wing briefly when useful.
4. Return 0 to 5 best shop IDs in "suggestedShopIds", ordered by relevance.
5. Remind visitors naturally only if relevant that directions use the illustrative demo mall map (no real-time indoor positioning).
6. Provide 2–3 short, actionable "followUpQueries" the visitor can click next.

Sample Demo Shop Catalog:
${catalogSummary}

Available Starting Points:
${startingPointsSummary}`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Friendly concise answer (2-3 sentences max) explaining the suggestions or lack of exact match.',
    },
    understoodIntent: {
      type: 'string',
      description: 'Short 3-8 word summary of what the visitor is looking for.',
    },
    suggestedShopIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 5 exact shop IDs from the catalog, ordered by relevance.',
    },
    noExactMatch: {
      type: 'boolean',
      description: 'True if the requested specific store or item does not exist directly in the demo catalog.',
    },
    followUpQueries: {
      type: 'array',
      items: { type: 'string' },
      description: '2-3 brief suggested visitor follow-up searches.',
    },
  },
  required: ['reply', 'understoodIntent', 'suggestedShopIds', 'noExactMatch', 'followUpQueries'],
};

interface AssistantResponsePayload {
  reply: string;
  understoodIntent: string;
  suggestedShopIds: string[];
  noExactMatch: boolean;
  followUpQueries: string[];
}

function getErrorStatus(error: unknown): number {
  if (typeof error === 'object' && error !== null) {
    const candidate = error as { status?: unknown; code?: unknown };
    if (typeof candidate.status === 'number') return candidate.status;
    if (typeof candidate.code === 'number') return candidate.code;
  }
  return 500;
}

async function callGeminiWithRetry(prompt: string) {
  if (!ai) {
    const err = new Error('AI assistant is not configured right now.');
    (err as Error & { status?: number }).status = 503;
    throw err;
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });
    } catch (error) {
      lastError = error;
      const status = getErrorStatus(error);
      if (attempt === 0 && (status === 429 || status >= 500)) {
        await new Promise((resolve) => setTimeout(resolve, 650));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', aiReady: Boolean(ai) });
  });

  app.post('/api/assistant', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const rawStartId = typeof req.body?.startingPointId === 'string' ? req.body.startingPointId.trim() : '';

    if (!rawQuery) {
      res.status(400).json({ error: 'Please enter a question or shop name to search.' });
      return;
    }
    if (rawQuery.length > 260) {
      res.status(400).json({ error: 'Please keep your query under 260 characters.' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error:
          'The AI search assistant is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const startPoint = STARTING_POINTS.find((p) => p.id === rawStartId);
    const contextPrompt = startPoint
      ? `Visitor starting point: ${startPoint.name} (${FLOOR_LABELS[startPoint.floor]}).\nVisitor query: "${rawQuery}"`
      : `Visitor query: "${rawQuery}"`;

    try {
      const interaction = await callGeminiWithRetry(contextPrompt);
      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try rephrasing your question.' });
        return;
      }

      let parsed: AssistantResponsePayload;
      try {
        parsed = JSON.parse(outputText) as AssistantResponsePayload;
      } catch {
        res.status(502).json({ error: 'Unable to parse the assistant response. Please try again.' });
        return;
      }

      const validSuggestedIds = Array.isArray(parsed.suggestedShopIds)
        ? Array.from(new Set(parsed.suggestedShopIds.filter((id) => typeof id === 'string' && shopIds.has(id)))).slice(
            0,
            5
          )
        : [];

      const safeFollowUps = Array.isArray(parsed.followUpQueries)
        ? parsed.followUpQueries
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 0 && q.trim().length <= 80)
            .slice(0, 3)
        : [];

      res.json({
        reply: typeof parsed.reply === 'string' ? parsed.reply : 'Here are the closest matches from our demo directory.',
        understoodIntent:
          typeof parsed.understoodIntent === 'string' && parsed.understoodIntent.trim()
            ? parsed.understoodIntent.trim()
            : rawQuery,
        suggestedShopIds: validSuggestedIds,
        noExactMatch: Boolean(parsed.noExactMatch),
        followUpQueries: safeFollowUps,
      });
    } catch (error) {
      const status = getErrorStatus(error);
      if (status === 401 || status === 403 || status === 400) {
        res.status(status).json({
          error:
            'Could not authenticate with the Gemini API. Please check your GEMINI_API_KEY in the Settings > Secrets panel.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'The AI assistant is temporarily busy (rate limit reached). Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Something went wrong while reaching the AI search assistant. Please try again.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Find My Store server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
