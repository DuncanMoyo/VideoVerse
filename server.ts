import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the environment.');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Simple in-memory cache for generated TTS clips to avoid redundant calls
const ttsCache = new Map<string, string>();

const VALID_MOTIFS = [
  'mountains_watchtower',
  'temple_courts',
  'pilgrim_path_river',
  'celestial_radiance',
  'sparrow_swallow_nest',
  'sacred_altar',
  'shepherd_pastures',
  'olive_grove',
  'eagle_soaring',
  'still_waters',
] as const;

type ValidMotif = (typeof VALID_MOTIFS)[number];

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE') ||
    msg.toLowerCase().includes('high demand') ||
    msg.toLowerCase().includes('temporarily')
  );
}

function formatApiError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; status?: string; code?: number }; message?: string };
    const inner = parsed?.error?.message || parsed?.message;
    if (inner) {
      if (parsed?.error?.status === 'PERMISSION_DENIED' || parsed?.error?.code === 403 || inner.includes('API_KEY_INVALID')) {
        return 'API key issue detected. Please check your key in Settings > Secrets.';
      }
      return inner;
    }
  } catch {
    // Check if raw contains embedded JSON after a prefix
    const jsonStart = raw.indexOf('{');
    if (jsonStart > 0) {
      try {
        const parsed = JSON.parse(raw.slice(jsonStart)) as { error?: { message?: string } };
        if (parsed?.error?.message) return parsed.error.message;
      } catch {
        // ignore
      }
    }
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return 'API key issue detected. Please check your key in Settings > Secrets.';
  }
  return raw;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      if (!isTransientError(err) || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/devotional/compose', async (req, res) => {
    try {
      const { query, translation = 'ESV', maxDurationSec = 60 } = req.body as {
        query?: string;
        translation?: 'ESV' | 'KJV';
        maxDurationSec?: number;
      };
      const cappedMax = Math.max(20, Math.min(60, Number(maxDurationSec) || 60));

      if (!query || typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Please enter a Bible verse reference or scripture text.' });
        return;
      }

      const ai = getAiClient();

      const promptContents = `Create a contemplative, minimalist animated Scripture devotional breakdown suitable for a 9:16 portrait WhatsApp Status video (strictly under ${cappedMax} seconds total when read calmly aloud) based on this user request:

"${query.trim()}"

Preferred style/translation if a reference was given: ${translation}. (If the user pasted exact scripture text, preserve their exact wording.)

Break the passage into ${cappedMax <= 30 ? '3 to 4' : '3 to 5'} serene visual scenes:
- Keep the total spoken word count concise so calm unhurried narration fits comfortably within ${cappedMax} seconds.
- Keep each scene's displayed text uncluttered (1 to 3 short poetic lines, max ~14 words per scene) so it reads effortlessly on a portrait screen.
- Highlight 1 to 2 spiritually resonant words per scene with accent: true (and italic: true where poetic cadence suits).
- Provide clean "spokenText" for a calm male narrator to read aloud naturally (avoid awkward punctuation). Keep spokenText purely the poetic Scripture so it flows like sacred prayer.
- Choose the most fitting symbolic visual motif for each scene from: ${VALID_MOTIFS.join(', ')}.`;

      const composeConfig = {
        systemInstruction:
          'You are a scholarly biblical curator and sacred film editor. Return accurate Scripture text structured into peaceful, contemplative portrait video scenes.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Main reference title, e.g. "Psalm 23 : 1–4"',
            },
            subtitle: {
              type: Type.STRING,
              description: 'Short poetic subtitle, e.g. "A Psalm of David"',
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: {
                    type: Type.STRING,
                    description: 'Short label like "Verse 1" or "Prelude"',
                  },
                  reference: {
                    type: Type.STRING,
                    description: 'Uppercase reference e.g. "PSALM 23 · VERSE 1"',
                  },
                  spokenText: {
                    type: Type.STRING,
                    description: 'Exact calm text to be read aloud by the narrator for this scene.',
                  },
                  motif: {
                    type: Type.STRING,
                    description: `One of: ${VALID_MOTIFS.join(', ')}`,
                  },
                  lines: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text: { type: Type.STRING },
                          accent: { type: Type.BOOLEAN },
                          italic: { type: Type.BOOLEAN },
                        },
                        required: ['text'],
                      },
                    },
                  },
                },
                required: ['label', 'reference', 'spokenText', 'motif', 'lines'],
              },
            },
          },
          required: ['title', 'subtitle', 'scenes'],
        },
      };

      const generateCompose = (model: string) =>
        withRetry(
          () =>
            ai.models.generateContent({
              model,
              contents: promptContents,
              config: composeConfig,
            }),
          2
        );

      let response;
      try {
        response = await generateCompose('gemini-4-hydrogen');
      } catch (primaryErr: unknown) {
        if (!isTransientError(primaryErr)) {
          throw primaryErr;
        }
        console.warn('gemini-4-hydrogen temporarily unavailable, retrying with gemini-3.1-flash-lite');
        response = await generateCompose('gemini-3.1-flash-lite');
      }

      const raw = (response.text ?? '')
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      if (!raw) {
        res.status(502).json({ error: 'Received an empty response when composing the passage.' });
        return;
      }

      const parsed = JSON.parse(raw) as {
        title?: string;
        subtitle?: string;
        scenes?: Array<{
          label?: string;
          reference?: string;
          spokenText?: string;
          motif?: string;
          lines?: Array<Array<{ text: string; accent?: boolean; italic?: boolean }>>;
        }>;
      };

      const sanitizedScenes = (parsed.scenes ?? []).map((sc, idx) => {
        const motif: ValidMotif = VALID_MOTIFS.includes(sc.motif as ValidMotif)
          ? (sc.motif as ValidMotif)
          : VALID_MOTIFS[idx % VALID_MOTIFS.length];
        return {
          label: sc.label || `Scene ${idx + 1}`,
          reference: sc.reference || parsed.title || 'SCRIPTURE',
          spokenText:
            sc.spokenText?.trim() ||
            (sc.lines ?? [])
              .map((line) => line.map((s) => s.text).join(''))
              .join(' ')
              .trim(),
          motif,
          lines:
            sc.lines && sc.lines.length > 0
              ? sc.lines
              : [[{ text: sc.spokenText || query.trim() }]],
        };
      });

      res.json({
        title: parsed.title || query.trim(),
        subtitle: parsed.subtitle || 'Sacred Meditation',
        scenes: sanitizedScenes,
      });
    } catch (err: unknown) {
      const message = formatApiError(err, 'Failed to compose Scripture scenes.');
      console.error('Compose error:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/devotional/voice', async (req, res) => {
    try {
      const { text, voiceName = 'Charon' } = req.body as {
        text?: string;
        voiceName?: string;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text is required for voice generation.' });
        return;
      }

      const cleanText = text.trim();
      const chosenVoice = ['Charon', 'Fenrir', 'Puck', 'Kore', 'Zephyr'].includes(voiceName)
        ? voiceName
        : 'Charon';

      const cacheKey = `${chosenVoice}::${cleanText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav' });
        return;
      }

      const ai = getAiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: `Say calmly, warmly, and reverently: ${cleanText}`,
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: chosenVoice,
                },
              },
            },
          },
        })
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Voice model returned no audio data.' });
        return;
      }

      if (ttsCache.size > 64) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err: unknown) {
      const message = formatApiError(err, 'Failed to generate voice narration.');
      console.error('Voice TTS error:', err);
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
