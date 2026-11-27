import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd =
  process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE);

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
  'stormy_sea_boat',
  'lantern_path',
  'yoke_and_rest',
  'cross_dawn',
  'vine_and_branches',
  'wheat_harvest',
  'open_scroll_dove',
  'shield_and_fortress',
] as const;

type ValidMotif = (typeof VALID_MOTIFS)[number];

const VALID_SOUND_KINDS = [
  'bird',
  'dove',
  'water',
  'waves',
  'rain',
  'thunder',
  'chime',
  'flutter',
  'rustle',
  'gust',
  'crickets',
  'fire',
  'footsteps',
  'horn',
] as const;

type ValidSoundKind = (typeof VALID_SOUND_KINDS)[number];

function sanitizeSvgPath(d: unknown): string | null {
  if (typeof d !== 'string') return null;
  const trimmed = d.trim();
  if (trimmed.length < 6 || trimmed.length > 900) return null;
  if (!/^[Mm]\s*-?\d/.test(trimmed)) return null;
  if (!/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+\-]+$/.test(trimmed)) return null;
  // Ensure numbers stay reasonably within our 900x1600 canvas (not wildly offscreen)
  const nums = trimmed.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 4) return null;
  for (const nStr of nums) {
    const n = Number(nStr);
    if (!Number.isFinite(n) || n < -200 || n > 1900) return null;
  }
  return trimmed;
}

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
      const cappedMax = Math.max(60, Math.min(90, Number(maxDurationSec) || 60));

      if (!query || typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Please enter a Bible verse reference or scripture text.' });
        return;
      }

      const ai = getAiClient();

      const promptContents = `Create a contemplative, minimalist animated Scripture devotional breakdown suitable for a 9:16 portrait video (at least 60 seconds minimum and up to ${cappedMax} seconds maximum reading pace, with zero voiceover — viewers read silently while listening to ambient environmental sounds) based on this user request:

"${query.trim()}"

Preferred style/translation if a reference was given: ${translation}. (If the user pasted exact scripture text, preserve their exact wording.)

Break the passage into 4 to 5 serene visual scenes:
1. SCRIPTURE TEXT & GRAMMAR (CRITICAL):
   - Use accurate, natural, grammatically complete Scripture wording in ${translation}. Never invent awkward fragments, broken grammar, missing articles/verbs, or mismatched tenses.
   - Each scene should hold 1 to 3 concise, poetic lines (about 6 to 16 words per scene, max ~36 characters per line) so every line fits cleanly inside a 9:16 frame without wrapping awkwardly.
   - Capitalize the opening word of each scene cleanly and ensure proper end punctuation (period, exclamation mark, or semicolon/dash where continuing).
   - When splitting a line into text segments for accent styling, include proper spacing between words (e.g., { text: "The Lord is my " }, { text: "shepherd,", accent: true }, never omit spaces between adjacent segments).
   - Provide "spokenText" as the exact grammatical plain text of the scene's lines joined together.

2. VERSE-MATCHED FINE-INK SVG ILLUSTRATION ("motif" AND "customStrokes"):
   - Choose the closest fallback "motif" from: ${VALID_MOTIFS.join(', ')}.
   - ALSO compose 6 to 11 bespoke fine-ink SVG path strokes in "customStrokes" that directly illustrate the concrete imagery of THIS exact scene!
   - Coordinate canvas is 900x1600. The Scripture text sits in the upper half (y: 260..700), so ALL illustration paths MUST sit cleanly in the lower portrait illustration stage: x between 70 and 830, y between 780 and 1380 (horizon/ground around y=1240..1290, centered around x=450).
   - Style: minimalist architectural/botanical fine-ink technical line drawings (clear recognizable silhouettes: e.g., shepherd & flock, yoke & meadow, lamp on path, waves & boat, vine & grape clusters, shield & wall, cross on hill, olive tree, altar & incense, scroll & dove, bread & cup, lion/crown/throne, etc.).
   - Use clean SVG path commands (M, L, Q, C, A, Z) with generous negative space. Set tone ("primary" | "accent" | "muted"), start (0.05..0.5), end (0.45..0.95), width (0.7..1.6), opacity (0.4..0.95), and optional motion flag (sway, water, wing, incense, dashed).

3. VERSE-MATCHED SKY, ATMOSPHERE & MOTION ("sky"):
   - Choose the sky and animation behavior so the ENTIRE frame matches the verse:
     * mood: "dawn" | "daylight" | "golden-hour" | "storm" | "dusk" | "night"
     * celestial: "none" | "sun" | "moon" | "starlight" | "light_rays"
       IMPORTANT: NEVER choose "moon" or "night" unless the verse explicitly refers to night, darkness, moonlight, stars, watchmen, or sleep! For daytime, pastures, sea storms, mountains, eagles, vines, harvests, healing, teaching, or praise verses, use "dawn", "daylight", "golden-hour", or "storm" with celestial "sun", "light_rays", or "none".
     * clouds: "none" | "light" | "heavy"
     * weather: "none" | "breeze" | "rain" | "storm" | "embers" | "mist" | "sunbeams" (e.g. storm/waves -> "storm" or "rain"; altar/fire/lamp -> "embers"; still waters/valleys -> "mist"; glory/hope/dawn -> "sunbeams"; fields/trees/birds -> "breeze")
     * motionMood: "still" | "gentle" | "soaring" | "turbulent" | "rising"
     * skyWarmth: 0.1..0.55

4. VERSE-MATCHED BACKGROUND NOISES ("soundCues" AND "soundscapeSummary"):
   - Choose 2 to 3 environmental sound cues per scene from: ${VALID_SOUND_KINDS.join(', ')} that literally match what is happening or pictured in that verse:
     * bird (songbirds/sparrow), dove (gentle mourning dove coo), water (babbling brook/stream), waves (lapping sea/shoreline surf), rain (soft rainfall & droplets), thunder (distant storm rumble), chime (bronze temple/sanctuary bell), flutter (feathered wings), rustle (leaves/grass/wheat swaying), gust (mountain/desert wind), crickets (quiet night meadow), fire (altar/hearth ember crackle), footsteps (pilgrim path steps), horn (warm distant shofar/horn swell).
   - Provide "soundscapeSummary": a short 4-8 word poetic description of the noises (e.g., "Gentle stream · Meadow breeze · Distant dove").`;

      const composeConfig = {
        systemInstruction:
          'You are a scholarly biblical curator, fine-ink architectural illustrator, and acoustic soundscape designer. Return accurate Scripture text paired with custom lower-half SVG line art (900x1600 canvas, y 780..1380), verse-matched sky & weather atmosphere (do NOT add moons/stars to daytime/storm scenes), and verse-authentic ambient sound cues.',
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
                    description: 'Plain text of the scene lines.',
                  },
                  motif: {
                    type: Type.STRING,
                    description: `One of: ${VALID_MOTIFS.join(', ')}`,
                  },
                  sky: {
                    type: Type.OBJECT,
                    properties: {
                      mood: { type: Type.STRING },
                      celestial: { type: Type.STRING },
                      clouds: { type: Type.STRING },
                      weather: { type: Type.STRING },
                      motionMood: { type: Type.STRING },
                      skyWarmth: { type: Type.NUMBER },
                    },
                    required: ['mood', 'celestial', 'clouds', 'weather', 'motionMood'],
                  },
                  soundscapeSummary: {
                    type: Type.STRING,
                    description: 'Short poetic summary of the background sounds for this scene.',
                  },
                  soundCues: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        kind: {
                          type: Type.STRING,
                          description: `One of: ${VALID_SOUND_KINDS.join(', ')}`,
                        },
                        intensity: {
                          type: Type.STRING,
                          description: 'soft | medium | present',
                        },
                        timing: {
                          type: Type.STRING,
                          description: 'start | middle | throughout',
                        },
                      },
                      required: ['kind'],
                    },
                  },
                  customStrokes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        d: { type: Type.STRING },
                        start: { type: Type.NUMBER },
                        end: { type: Type.NUMBER },
                        width: { type: Type.NUMBER },
                        opacity: { type: Type.NUMBER },
                        tone: { type: Type.STRING },
                        dashed: { type: Type.BOOLEAN },
                        sway: { type: Type.BOOLEAN },
                        incense: { type: Type.BOOLEAN },
                        water: { type: Type.BOOLEAN },
                        wing: { type: Type.BOOLEAN },
                      },
                      required: ['d', 'start', 'end'],
                    },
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
                required: [
                  'label',
                  'reference',
                  'spokenText',
                  'motif',
                  'sky',
                  'soundCues',
                  'soundscapeSummary',
                  'customStrokes',
                  'lines',
                ],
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
              config: {
                ...composeConfig,
                thinkingConfig: {
                  thinkingLevel:
                    model === 'gemini-3.1-flash-lite'
                      ? ThinkingLevel.MINIMAL
                      : ThinkingLevel.LOW,
                },
              },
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
          sky?: {
            mood?: string;
            celestial?: string;
            clouds?: string;
            weather?: string;
            motionMood?: string;
            skyWarmth?: number;
          };
          soundscapeSummary?: string;
          soundCues?: Array<{
            kind?: string;
            intensity?: string;
            timing?: string;
          }>;
          customStrokes?: Array<{
            d?: string;
            start?: number;
            end?: number;
            width?: number;
            opacity?: number;
            tone?: string;
            dashed?: boolean;
            sway?: boolean;
            incense?: boolean;
            water?: boolean;
            wing?: boolean;
          }>;
          lines?: Array<Array<{ text: string; accent?: boolean; italic?: boolean }>>;
        }>;
      };

      const VALID_MOODS = ['dawn', 'daylight', 'golden-hour', 'storm', 'dusk', 'night'] as const;
      const VALID_CELESTIALS = ['none', 'sun', 'moon', 'starlight', 'light_rays'] as const;
      const VALID_CLOUDS = ['none', 'light', 'heavy'] as const;
      const VALID_WEATHERS = ['none', 'breeze', 'rain', 'storm', 'embers', 'mist', 'sunbeams'] as const;
      const VALID_MOTIONS = ['still', 'gentle', 'soaring', 'turbulent', 'rising'] as const;

      const sanitizedScenes = (parsed.scenes ?? []).map((sc, idx) => {
        const motif: ValidMotif = VALID_MOTIFS.includes(sc.motif as ValidMotif)
          ? (sc.motif as ValidMotif)
          : VALID_MOTIFS[idx % VALID_MOTIFS.length];

        const rawSky = sc.sky;
        const mood = VALID_MOODS.includes(rawSky?.mood as (typeof VALID_MOODS)[number])
          ? (rawSky!.mood as (typeof VALID_MOODS)[number])
          : 'daylight';
        const celestial = VALID_CELESTIALS.includes(
          rawSky?.celestial as (typeof VALID_CELESTIALS)[number]
        )
          ? (rawSky!.celestial as (typeof VALID_CELESTIALS)[number])
          : 'none';
        const clouds = VALID_CLOUDS.includes(rawSky?.clouds as (typeof VALID_CLOUDS)[number])
          ? (rawSky!.clouds as (typeof VALID_CLOUDS)[number])
          : 'light';
        const weather = VALID_WEATHERS.includes(rawSky?.weather as (typeof VALID_WEATHERS)[number])
          ? (rawSky!.weather as (typeof VALID_WEATHERS)[number])
          : 'none';
        const motionMood = VALID_MOTIONS.includes(
          rawSky?.motionMood as (typeof VALID_MOTIONS)[number]
        )
          ? (rawSky!.motionMood as (typeof VALID_MOTIONS)[number])
          : 'gentle';
        const skyWarmth = Number.isFinite(rawSky?.skyWarmth)
          ? Math.max(0.08, Math.min(0.6, Number(rawSky!.skyWarmth)))
          : mood === 'dawn' || mood === 'golden-hour'
            ? 0.42
            : 0.25;
        const starDensity =
          celestial === 'starlight'
            ? 0.9
            : mood === 'night'
              ? 0.85
              : mood === 'dusk'
                ? 0.28
                : 0;

        const customStrokes = (sc.customStrokes ?? [])
          .map((st, sIdx) => {
            const cleanD = sanitizeSvgPath(st.d);
            if (!cleanD) return null;
            const start = Number.isFinite(st.start)
              ? Math.max(0.02, Math.min(0.65, Number(st.start)))
              : Math.min(0.45, 0.06 + sIdx * 0.04);
            const end = Number.isFinite(st.end)
              ? Math.max(start + 0.15, Math.min(0.95, Number(st.end)))
              : Math.min(0.92, start + 0.45);
            const tone =
              st.tone === 'accent' || st.tone === 'muted' || st.tone === 'primary'
                ? st.tone
                : sIdx % 3 === 1
                  ? 'accent'
                  : 'primary';
            return {
              d: cleanD,
              start,
              end,
              width: Number.isFinite(st.width) ? Math.max(0.6, Math.min(2.0, Number(st.width))) : 1.15,
              opacity: Number.isFinite(st.opacity) ? Math.max(0.25, Math.min(1, Number(st.opacity))) : 0.85,
              tone,
              dashed: Boolean(st.dashed),
              sway: Boolean(st.sway),
              incense: Boolean(st.incense),
              water: Boolean(st.water),
              wing: Boolean(st.wing),
            };
          })
          .filter((s): s is NonNullable<typeof s> => s !== null);

        const soundCues = (sc.soundCues ?? [])
          .filter((c): c is { kind: ValidSoundKind; intensity?: string; timing?: string } =>
            VALID_SOUND_KINDS.includes(c.kind as ValidSoundKind)
          )
          .slice(0, 4)
          .map((c) => ({
            kind: c.kind,
            intensity: (['soft', 'medium', 'present'].includes(c.intensity ?? '')
              ? c.intensity
              : 'medium') as 'soft' | 'medium' | 'present',
            timing: (['start', 'middle', 'throughout'].includes(c.timing ?? '')
              ? c.timing
              : 'throughout') as 'start' | 'middle' | 'throughout',
          }));

        const rawLines =
          sc.lines && sc.lines.length > 0
            ? sc.lines
            : [[{ text: sc.spokenText || query.trim() }]];

        const normalizedLines = rawLines
          .map((line) => {
            const cleaned: Array<{ text: string; accent?: boolean; italic?: boolean }> = [];
            for (const seg of line) {
              const txt = (seg.text ?? '').replace(/\s+/g, ' ');
              if (!txt) continue;
              const prev = cleaned[cleaned.length - 1];
              if (prev) {
                const prevTrimRight = prev.text.replace(/\s+$/, '');
                const currTrimLeft = txt.replace(/^\s+/, '');
                const prevHasSpace = /\s$/.test(prev.text);
                const currHasSpace = /^\s/.test(txt);
                const startsWithPunct = /^[,.;:!?)”’'—]/.test(currTrimLeft);
                const endsWithOpenQuote = /[“‘("']$/.test(prevTrimRight);

                if (startsWithPunct) {
                  prev.text = prevTrimRight;
                  cleaned.push({ ...seg, text: currTrimLeft });
                } else if (!prevHasSpace && !currHasSpace && !endsWithOpenQuote) {
                  prev.text = `${prevTrimRight} `;
                  cleaned.push({ ...seg, text: currTrimLeft });
                } else if (prevHasSpace && currHasSpace) {
                  cleaned.push({ ...seg, text: currTrimLeft });
                } else {
                  cleaned.push({ ...seg, text: txt });
                }
              } else {
                cleaned.push({ ...seg, text: txt.replace(/^\s+/, '') });
              }
            }
            if (cleaned.length > 0) {
              cleaned[cleaned.length - 1].text = cleaned[cleaned.length - 1].text.replace(/\s+$/, '');
            }
            return cleaned.filter((s) => s.text.length > 0);
          })
          .filter((l) => l.length > 0);

        if (normalizedLines.length > 0 && normalizedLines[0].length > 0) {
          normalizedLines[0][0].text = normalizedLines[0][0].text.replace(
            /^([“"'(]*)([a-z])/,
            (_m, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`
          );
        }

        const plainSpokenText =
          normalizedLines
            .map((line) => line.map((s) => s.text).join(''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim() ||
          sc.spokenText?.trim() ||
          query.trim();

        return {
          label: sc.label || `Scene ${idx + 1}`,
          reference: sc.reference || parsed.title || 'SCRIPTURE',
          spokenText: plainSpokenText,
          motif,
          sky: {
            mood,
            celestial,
            celestialX: celestial === 'light_rays' ? 50 : idx % 2 === 0 ? 74 : 26,
            celestialY: celestial === 'light_rays' ? 12 : 15,
            celestialScale: 0.92,
            clouds,
            weather,
            motionMood,
            skyWarmth,
            starDensity,
          },
          customStrokes: customStrokes.length >= 3 ? customStrokes : undefined,
          soundCues: soundCues.length > 0 ? soundCues : undefined,
          soundscapeSummary: sc.soundscapeSummary?.trim() || undefined,
          lines: normalizedLines,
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
