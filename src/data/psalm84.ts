export type TranslationKey = 'ESV' | 'KJV';

export type PaletteId = 'cedar-copper' | 'archival-parchment' | 'twilight-plum';

export interface ColorPalette {
  id: PaletteId;
  name: string;
  subtitle: string;
  isLight?: boolean;
  bgDeep: string;
  bgGlow: string;
  bgOuter: string;
  textPrimary: string;
  textMuted: string;
  stroke: string;
  strokeMuted: string;
  accent: string;
  moonFill: string;
  warmAura: string;
  scrimTop: string;
  scrimBottom: string;
}

export const COLOR_PALETTES: Record<PaletteId, ColorPalette> = {
  'cedar-copper': {
    id: 'cedar-copper',
    name: 'Cedar & Copper',
    subtitle: 'Deep forest umber with burnished copper ink',
    bgDeep: '#091210',
    bgGlow: '#12241E',
    bgOuter: '#060B0A',
    textPrimary: '#F4EFE6',
    textMuted: 'rgba(244, 239, 230, 0.68)',
    stroke: '#D0966B',
    strokeMuted: '#8B7B6B',
    accent: '#E7B188',
    moonFill: 'rgba(244, 239, 230, 0.14)',
    warmAura: 'rgba(208, 150, 107, 0.18)',
    scrimTop: 'rgba(9, 18, 16, 0.72)',
    scrimBottom: 'rgba(6, 11, 10, 0.88)',
  },
  'archival-parchment': {
    id: 'archival-parchment',
    name: 'Archival Parchment',
    subtitle: 'Warm vellum paper with sepia etching ink',
    isLight: true,
    bgDeep: '#EFE7D8',
    bgGlow: '#F8F3EA',
    bgOuter: '#E4DAC6',
    textPrimary: '#1E1915',
    textMuted: 'rgba(30, 25, 21, 0.65)',
    stroke: '#7A5634',
    strokeMuted: '#A88A6C',
    accent: '#9A5420',
    moonFill: 'rgba(122, 86, 52, 0.10)',
    warmAura: 'rgba(154, 84, 32, 0.12)',
    scrimTop: 'rgba(239, 231, 216, 0.72)',
    scrimBottom: 'rgba(30, 25, 21, 0.78)',
  },
  'twilight-plum': {
    id: 'twilight-plum',
    name: 'Twilight Plum',
    subtitle: 'Deep aubergine dusk with silvered rose',
    bgDeep: '#130C18',
    bgGlow: '#23162D',
    bgOuter: '#0B070F',
    textPrimary: '#F3EDF5',
    textMuted: 'rgba(243, 237, 245, 0.68)',
    stroke: '#CCA2AA',
    strokeMuted: '#8E7989',
    accent: '#E8C0C8',
    moonFill: 'rgba(243, 237, 245, 0.14)',
    warmAura: 'rgba(204, 162, 170, 0.18)',
    scrimTop: 'rgba(19, 12, 24, 0.72)',
    scrimBottom: 'rgba(11, 7, 15, 0.88)',
  },
};

export type IllustrationMotif =
  | 'mountains_watchtower'
  | 'temple_courts'
  | 'pilgrim_path_river'
  | 'celestial_radiance'
  | 'sparrow_swallow_nest'
  | 'sacred_altar'
  | 'shepherd_pastures'
  | 'olive_grove'
  | 'eagle_soaring'
  | 'still_waters'
  | 'stormy_sea_boat'
  | 'lantern_path'
  | 'yoke_and_rest'
  | 'cross_dawn'
  | 'vine_and_branches'
  | 'wheat_harvest'
  | 'open_scroll_dove'
  | 'shield_and_fortress';

export type SoundCueKind =
  | 'bird'
  | 'dove'
  | 'water'
  | 'waves'
  | 'rain'
  | 'thunder'
  | 'chime'
  | 'flutter'
  | 'rustle'
  | 'gust'
  | 'crickets'
  | 'fire'
  | 'footsteps'
  | 'horn';

export interface SceneSoundCue {
  kind: SoundCueKind;
  intensity?: 'soft' | 'medium' | 'present';
  timing?: 'start' | 'middle' | 'throughout';
}

export interface MotifStroke {
  d: string;
  start: number;
  end: number;
  width?: number;
  opacity?: number;
  tone?: 'primary' | 'accent' | 'muted';
  dashed?: boolean;
  sway?: boolean;
  incense?: boolean;
  water?: boolean;
  wing?: boolean;
}

export interface TextSegment {
  text: string;
  accent?: boolean;
  italic?: boolean;
}

export type SkyMood = 'dawn' | 'daylight' | 'golden-hour' | 'storm' | 'dusk' | 'night';

export type CelestialType = 'none' | 'sun' | 'moon' | 'starlight' | 'light_rays';

export type WeatherEffect = 'none' | 'breeze' | 'rain' | 'storm' | 'embers' | 'mist' | 'sunbeams';

export type MotionMood = 'still' | 'gentle' | 'soaring' | 'turbulent' | 'rising';

export interface SceneSkyConfig {
  mood: SkyMood;
  celestial: CelestialType;
  celestialX: number; // 15..85
  celestialY: number; // 10..22
  celestialScale: number;
  clouds: 'none' | 'light' | 'heavy';
  weather: WeatherEffect;
  motionMood: MotionMood;
  skyWarmth: number;
  starDensity: number; // 0..1 (0 = no stars)
}

export interface PsalmScene {
  id: string;
  index: number;
  label: string;
  reference: string;
  subtitle?: string;
  spokenText: string;
  motif: IllustrationMotif;
  customStrokes?: MotifStroke[];
  soundCues?: SceneSoundCue[];
  soundscapeSummary?: string;
  startTime: number;
  endTime: number;
  lines: TextSegment[][];
  camera: {
    scaleFrom: number;
    scaleTo: number;
    panXFrom: number;
    panXTo: number;
    panYFrom: number;
    panYTo: number;
  };
  sky: SceneSkyConfig;
}

export interface DevotionalProgram {
  title: string;
  subtitle: string;
  translation: TranslationKey;
  totalDuration: number;
  scenes: PsalmScene[];
}

export interface RawSceneBlueprint {
  id: string;
  label: string;
  reference: string;
  subtitle?: string;
  spokenText: string;
  motif: IllustrationMotif;
  customStrokes?: MotifStroke[];
  soundCues?: SceneSoundCue[];
  soundscapeSummary?: string;
  sky?: Partial<SceneSkyConfig>;
  duration: number;
  lines: TextSegment[][];
}

function resolveCameraForMotion(motionMood: MotionMood, index: number) {
  switch (motionMood) {
    case 'still':
      return {
        scaleFrom: 1.0,
        scaleTo: 1.016,
        panXFrom: 0,
        panXTo: index % 2 === 0 ? -0.2 : 0.2,
        panYFrom: 0.1,
        panYTo: -0.1,
      };
    case 'rising':
      return {
        scaleFrom: 1.0,
        scaleTo: 1.045,
        panXFrom: 0,
        panXTo: 0,
        panYFrom: 1.2,
        panYTo: -1.2,
      };
    case 'soaring':
      return {
        scaleFrom: 1.04,
        scaleTo: 1.0,
        panXFrom: index % 2 === 0 ? -1.4 : 1.4,
        panXTo: index % 2 === 0 ? 1.2 : -1.2,
        panYFrom: 0.9,
        panYTo: -0.9,
      };
    case 'turbulent':
      return {
        scaleFrom: 1.01,
        scaleTo: 1.058,
        panXFrom: -1.1,
        panXTo: 1.1,
        panYFrom: -0.4,
        panYTo: 0.5,
      };
    case 'gentle':
    default:
      return {
        scaleFrom: 1.0,
        scaleTo: 1.034,
        panXFrom: index % 2 === 0 ? -0.45 : 0.45,
        panXTo: index % 2 === 0 ? 0.45 : -0.45,
        panYFrom: 0.3,
        panYTo: -0.25,
      };
  }
}

function resolveDefaultSkyForMotif(motif: IllustrationMotif, index: number): SceneSkyConfig {
  const xPos = index % 2 === 0 ? 74 : 26;
  switch (motif) {
    case 'stormy_sea_boat':
      return {
        mood: 'storm',
        celestial: 'none',
        celestialX: 50,
        celestialY: 14,
        celestialScale: 0.9,
        clouds: 'heavy',
        weather: 'storm',
        motionMood: 'turbulent',
        skyWarmth: 0.12,
        starDensity: 0,
      };
    case 'celestial_radiance':
    case 'cross_dawn':
      return {
        mood: 'dawn',
        celestial: 'light_rays',
        celestialX: 50,
        celestialY: 13,
        celestialScale: 1.0,
        clouds: 'none',
        weather: 'sunbeams',
        motionMood: 'rising',
        skyWarmth: 0.48,
        starDensity: 0,
      };
    case 'eagle_soaring':
      return {
        mood: 'daylight',
        celestial: 'sun',
        celestialX: xPos,
        celestialY: 15,
        celestialScale: 0.94,
        clouds: 'light',
        weather: 'breeze',
        motionMood: 'soaring',
        skyWarmth: 0.36,
        starDensity: 0,
      };
    case 'shepherd_pastures':
    case 'wheat_harvest':
    case 'vine_and_branches':
    case 'olive_grove':
    case 'yoke_and_rest':
      return {
        mood: 'golden-hour',
        celestial: index === 0 ? 'sun' : 'none',
        celestialX: xPos,
        celestialY: 16,
        celestialScale: 0.9,
        clouds: 'light',
        weather: 'breeze',
        motionMood: 'gentle',
        skyWarmth: 0.42,
        starDensity: 0,
      };
    case 'still_waters':
    case 'pilgrim_path_river':
      return {
        mood: 'daylight',
        celestial: 'none',
        celestialX: 50,
        celestialY: 15,
        celestialScale: 0.9,
        clouds: 'light',
        weather: 'mist',
        motionMood: 'still',
        skyWarmth: 0.28,
        starDensity: 0,
      };
    case 'sacred_altar':
      return {
        mood: 'dusk',
        celestial: 'none',
        celestialX: 50,
        celestialY: 15,
        celestialScale: 0.9,
        clouds: 'none',
        weather: 'embers',
        motionMood: 'still',
        skyWarmth: 0.38,
        starDensity: 0.22,
      };
    case 'lantern_path':
      return {
        mood: 'night',
        celestial: 'starlight',
        celestialX: 50,
        celestialY: 15,
        celestialScale: 0.9,
        clouds: 'none',
        weather: 'embers',
        motionMood: 'gentle',
        skyWarmth: 0.24,
        starDensity: 0.85,
      };
    case 'mountains_watchtower':
      return {
        mood: 'dusk',
        celestial: 'moon',
        celestialX: xPos,
        celestialY: 15,
        celestialScale: 0.88,
        clouds: 'light',
        weather: 'breeze',
        motionMood: 'gentle',
        skyWarmth: 0.22,
        starDensity: 0.65,
      };
    case 'open_scroll_dove':
      return {
        mood: 'dawn',
        celestial: 'light_rays',
        celestialX: 50,
        celestialY: 12,
        celestialScale: 1.0,
        clouds: 'none',
        weather: 'sunbeams',
        motionMood: 'gentle',
        skyWarmth: 0.44,
        starDensity: 0,
      };
    case 'sparrow_swallow_nest':
    case 'temple_courts':
    case 'shield_and_fortress':
    default:
      return {
        mood: 'dawn',
        celestial: index === 0 ? 'sun' : 'none',
        celestialX: xPos,
        celestialY: 15,
        celestialScale: 0.92,
        clouds: 'light',
        weather: 'breeze',
        motionMood: 'gentle',
        skyWarmth: 0.34,
        starDensity: 0,
      };
  }
}

export function buildProgramFromBlueprints(
  title: string,
  subtitle: string,
  translation: TranslationKey,
  blueprints: RawSceneBlueprint[]
): DevotionalProgram {
  let cursor = 0;
  const scenes: PsalmScene[] = blueprints.map((bp, index) => {
    const dur = Math.max(4.5, bp.duration);
    const baseSky = resolveDefaultSkyForMotif(bp.motif, index);
    const sky: SceneSkyConfig = {
      ...baseSky,
      ...bp.sky,
      starDensity:
        bp.sky?.starDensity !== undefined
          ? bp.sky.starDensity
          : bp.sky?.mood === 'night'
            ? 0.88
            : bp.sky?.mood === 'dusk'
              ? 0.32
              : bp.sky?.mood === 'dawn' ||
                  bp.sky?.mood === 'daylight' ||
                  bp.sky?.mood === 'golden-hour' ||
                  bp.sky?.mood === 'storm'
                ? 0
                : baseSky.starDensity,
    };
    const scene: PsalmScene = {
      id: bp.id || `scene-${index}`,
      index,
      label: bp.label,
      reference: bp.reference,
      subtitle: bp.subtitle,
      spokenText: bp.spokenText,
      motif: bp.motif,
      customStrokes: bp.customStrokes,
      soundCues: bp.soundCues,
      soundscapeSummary: bp.soundscapeSummary,
      startTime: cursor,
      endTime: cursor + dur,
      lines: bp.lines,
      camera: resolveCameraForMotion(sky.motionMood, index),
      sky,
    };
    cursor += dur;
    return scene;
  });

  return {
    title,
    subtitle,
    translation,
    totalDuration: cursor,
    scenes,
  };
}

export function normalizeLineSegments(segments: TextSegment[]): TextSegment[] {
  const cleaned: TextSegment[] = [];
  for (const seg of segments) {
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
}

export const MIN_VIDEO_DURATION_SEC = 60;
export const MAX_VIDEO_DURATION_SEC = 90;

export function fitProgramToMaxDuration(
  program: DevotionalProgram,
  maxDurationSec: number
): DevotionalProgram {
  const cap = Math.max(
    MIN_VIDEO_DURATION_SEC,
    Math.min(MAX_VIDEO_DURATION_SEC, maxDurationSec)
  );
  if (
    program.totalDuration >= MIN_VIDEO_DURATION_SEC &&
    program.totalDuration <= cap
  ) {
    return program;
  }

  const target =
    program.totalDuration < MIN_VIDEO_DURATION_SEC ? MIN_VIDEO_DURATION_SEC : cap;
  const scale = target / Math.max(1, program.totalDuration);
  let cursor = 0;
  const scaledScenes: PsalmScene[] = program.scenes.map((scene) => {
    const dur = (scene.endTime - scene.startTime) * scale;
    const next: PsalmScene = {
      ...scene,
      startTime: cursor,
      endTime: cursor + dur,
    };
    cursor += dur;
    return next;
  });

  return {
    ...program,
    totalDuration: cursor,
    scenes: scaledScenes,
  };
}

export function createPsalm84Program(translation: TranslationKey): DevotionalProgram {
  const isKjv = translation === 'KJV';

  const blueprints: RawSceneBlueprint[] = [
    {
      id: 'verse-1',
      label: 'Verse 1',
      reference: 'PSALM 84 · VERSE 1',
      subtitle: 'To the Choirmaster · Sons of Korah',
      spokenText: isKjv
        ? 'How amiable are thy tabernacles, O Lord of hosts.'
        : 'How lovely is your dwelling place, O Lord of hosts.',
      motif: 'temple_courts',
      sky: {
        mood: 'dawn',
        celestial: 'sun',
        celestialX: 76,
        celestialY: 15,
        clouds: 'light',
        weather: 'sunbeams',
        motionMood: 'gentle',
        skyWarmth: 0.36,
        starDensity: 0,
      },
      soundCues: [
        { kind: 'chime', intensity: 'present', timing: 'start' },
        { kind: 'rustle', intensity: 'soft', timing: 'throughout' },
        { kind: 'dove', intensity: 'soft', timing: 'middle' },
      ],
      soundscapeSummary: 'Bronze sanctuary chime · Cypress courtyard breeze · Distant dove',
      duration: 11.5,
      lines: isKjv
        ? [
            [{ text: 'How ' }, { text: 'amiable ', accent: true, italic: true }, { text: 'are thy' }],
            [{ text: 'tabernacles, ', accent: true }, { text: 'O Lord of hosts!' }],
          ]
        : [
            [{ text: 'How ' }, { text: 'lovely ', accent: true, italic: true }, { text: 'is your' }],
            [{ text: 'dwelling place, ', accent: true }, { text: 'O Lord of hosts!' }],
          ],
    },
    {
      id: 'verse-2a',
      label: 'Verse 2a',
      reference: 'PSALM 84 · VERSE 2',
      spokenText: isKjv
        ? 'My soul longeth, yea, even fainteth for the courts of the Lord.'
        : 'My soul longs, yes, faints for the courts of the Lord.',
      motif: 'pilgrim_path_river',
      sky: {
        mood: 'daylight',
        celestial: 'none',
        clouds: 'light',
        weather: 'mist',
        motionMood: 'gentle',
        skyWarmth: 0.28,
        starDensity: 0,
      },
      soundCues: [
        { kind: 'footsteps', intensity: 'medium', timing: 'start' },
        { kind: 'water', intensity: 'present', timing: 'throughout' },
        { kind: 'rustle', intensity: 'soft', timing: 'middle' },
      ],
      soundscapeSummary: 'Quiet pilgrim footsteps · Flowing valley stream · Olive breeze',
      duration: 12.0,
      lines: isKjv
        ? [
            [
              { text: 'My soul ' },
              { text: 'longeth, ', accent: true, italic: true },
              { text: 'yea, even ' },
              { text: 'fainteth', accent: true, italic: true },
            ],
            [{ text: 'for the courts of the Lord.' }],
          ]
        : [
            [
              { text: 'My soul ' },
              { text: 'longs, ', accent: true, italic: true },
              { text: 'yes, ' },
              { text: 'faints', accent: true, italic: true },
            ],
            [{ text: 'for the courts of the Lord.' }],
          ],
    },
    {
      id: 'verse-2b',
      label: 'Verse 2b',
      reference: 'PSALM 84 · VERSE 2',
      spokenText: isKjv
        ? 'My heart and my flesh cry out for the living God.'
        : 'My heart and flesh sing for joy to the living God.',
      motif: 'celestial_radiance',
      sky: {
        mood: 'dawn',
        celestial: 'light_rays',
        celestialX: 50,
        celestialY: 13,
        clouds: 'none',
        weather: 'sunbeams',
        motionMood: 'rising',
        skyWarmth: 0.48,
        starDensity: 0,
      },
      soundCues: [
        { kind: 'gust', intensity: 'soft', timing: 'start' },
        { kind: 'bird', intensity: 'medium', timing: 'middle' },
        { kind: 'chime', intensity: 'soft', timing: 'middle' },
      ],
      soundscapeSummary: 'Dawn sanctuary wind · Morning songbirds · Soft courtyard bell',
      duration: 11.5,
      lines: isKjv
        ? [
            [{ text: 'My heart and my flesh ' }, { text: 'cry out', accent: true, italic: true }],
            [{ text: 'for the ' }, { text: 'living God.', accent: true }],
          ]
        : [
            [{ text: 'My heart and flesh ' }, { text: 'sing for joy', accent: true, italic: true }],
            [{ text: 'to the ' }, { text: 'living God.', accent: true }],
          ],
    },
    {
      id: 'verse-3a',
      label: 'Verse 3a',
      reference: 'PSALM 84 · VERSE 3',
      spokenText: isKjv
        ? 'Yea, the sparrow hath found an house, and the swallow a nest for herself, where she may lay her young.'
        : 'Even the sparrow finds a home, and the swallow a nest for herself, where she may lay her young.',
      motif: 'sparrow_swallow_nest',
      sky: {
        mood: 'daylight',
        celestial: 'none',
        clouds: 'light',
        weather: 'breeze',
        motionMood: 'gentle',
        skyWarmth: 0.34,
        starDensity: 0,
      },
      soundCues: [
        { kind: 'bird', intensity: 'present', timing: 'start' },
        { kind: 'flutter', intensity: 'present', timing: 'middle' },
        { kind: 'rustle', intensity: 'soft', timing: 'throughout' },
      ],
      soundscapeSummary: 'Sparrow & swallow calls · Feathered wing flutter · Olive leaves',
      duration: 12.5,
      lines: isKjv
        ? [
            [{ text: 'Yea, the ' }, { text: 'sparrow ', accent: true, italic: true }, { text: 'hath found a home,' }],
            [{ text: 'and the ' }, { text: 'swallow ', accent: true, italic: true }, { text: 'a nest for herself,' }],
            [{ text: 'where she may lay her young;' }],
          ]
        : [
            [{ text: 'Even the ' }, { text: 'sparrow ', accent: true, italic: true }, { text: 'finds a home,' }],
            [{ text: 'and the ' }, { text: 'swallow ', accent: true, italic: true }, { text: 'a nest for herself,' }],
            [{ text: 'where she may lay her young;' }],
          ],
    },
    {
      id: 'verse-3b',
      label: 'Verse 3b · Selah',
      reference: 'PSALM 84 · VERSE 3',
      subtitle: 'Selah',
      spokenText: isKjv
        ? 'Even thine altars, O Lord of hosts, my King, and my God.'
        : 'Even at your altars, O Lord of hosts, my King and my God.',
      motif: 'sacred_altar',
      sky: {
        mood: 'dusk',
        celestial: 'none',
        clouds: 'none',
        weather: 'embers',
        motionMood: 'still',
        skyWarmth: 0.38,
        starDensity: 0.22,
      },
      soundCues: [
        { kind: 'fire', intensity: 'present', timing: 'throughout' },
        { kind: 'chime', intensity: 'medium', timing: 'start' },
        { kind: 'crickets', intensity: 'soft', timing: 'middle' },
      ],
      soundscapeSummary: 'Altar ember crackle · Reverent bronze bell · Evening stillness',
      duration: 12.5,
      lines: isKjv
        ? [
            [{ text: 'Even ' }, { text: 'thine altars, ', accent: true, italic: true }, { text: 'O Lord of hosts,' }],
            [{ text: 'my ' }, { text: 'King, ', accent: true }, { text: 'and my ' }, { text: 'God.', accent: true }],
          ]
        : [
            [{ text: 'Even at ' }, { text: 'your altars, ', accent: true, italic: true }, { text: 'O Lord of hosts,' }],
            [{ text: 'my ' }, { text: 'King ', accent: true }, { text: 'and my ' }, { text: 'God.', accent: true }],
          ],
    },
  ];

  return buildProgramFromBlueprints(
    'Psalm 84 : 1–3',
    'A Song of the Sons of Korah',
    translation,
    blueprints
  );
}

export function getSceneAtTime(program: DevotionalProgram, time: number): PsalmScene {
  const clamped = Math.max(0, Math.min(time, Math.max(0.01, program.totalDuration - 0.001)));
  for (const scene of program.scenes) {
    if (clamped >= scene.startTime && clamped < scene.endTime) {
      return scene;
    }
  }
  return program.scenes[program.scenes.length - 1];
}

export const SUGGESTED_VERSES = [
  'Psalm 84:1-3',
  'Psalm 23:1-3',
  'Isaiah 40:31',
  'Matthew 11:28-30',
  'Mark 4:39',
];
