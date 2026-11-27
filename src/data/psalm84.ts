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
  | 'still_waters';

export interface TextSegment {
  text: string;
  accent?: boolean;
  italic?: boolean;
}

export interface PsalmScene {
  id: string;
  index: number;
  label: string;
  reference: string;
  subtitle?: string;
  spokenText: string;
  motif: IllustrationMotif;
  startTime: number;
  endTime: number;
  spokenDurationSec?: number;
  lines: TextSegment[][];
  camera: {
    scaleFrom: number;
    scaleTo: number;
    panXFrom: number;
    panXTo: number;
    panYFrom: number;
    panYTo: number;
  };
  sky: {
    moonX: number; // 0..100
    moonY: number; // 0..100
    moonScale: number;
    skyWarmth: number;
    starDensity: number;
  };
}

export interface DevotionalProgram {
  title: string;
  subtitle: string;
  translation: TranslationKey;
  totalDuration: number;
  scenes: PsalmScene[];
}

interface RawSceneBlueprint {
  id: string;
  label: string;
  reference: string;
  subtitle?: string;
  spokenText: string;
  motif: IllustrationMotif;
  duration: number;
  lines: TextSegment[][];
}

const CAMERA_PRESETS = [
  { scaleFrom: 1.0, scaleTo: 1.035, panXFrom: 0, panXTo: -0.5, panYFrom: 0.3, panYTo: -0.3 },
  { scaleFrom: 1.0, scaleTo: 1.045, panXFrom: -0.4, panXTo: 0.4, panYFrom: 0.4, panYTo: -0.2 },
  { scaleFrom: 1.03, scaleTo: 1.0, panXFrom: -0.8, panXTo: 0.6, panYFrom: 0, panYTo: 0.3 },
  { scaleFrom: 1.0, scaleTo: 1.04, panXFrom: 0.5, panXTo: -0.4, panYFrom: 0.5, panYTo: -0.3 },
  { scaleFrom: 1.01, scaleTo: 1.035, panXFrom: 0, panXTo: 0, panYFrom: 0.3, panYTo: -0.2 },
];

const SKY_PRESETS = [
  { moonX: 76, moonY: 16, moonScale: 0.92, skyWarmth: 0.22, starDensity: 0.85 },
  { moonX: 25, moonY: 17, moonScale: 0.88, skyWarmth: 0.18, starDensity: 0.92 },
  { moonX: 50, moonY: 14, moonScale: 1.0, skyWarmth: 0.42, starDensity: 0.74 },
  { moonX: 78, moonY: 16, moonScale: 0.85, skyWarmth: 0.28, starDensity: 0.7 },
  { moonX: 50, moonY: 13, moonScale: 0.96, skyWarmth: 0.36, starDensity: 0.88 },
];

export function buildProgramFromBlueprints(
  title: string,
  subtitle: string,
  translation: TranslationKey,
  blueprints: RawSceneBlueprint[]
): DevotionalProgram {
  let cursor = 0;
  const scenes: PsalmScene[] = blueprints.map((bp, index) => {
    const dur = Math.max(4.5, bp.duration);
    const scene: PsalmScene = {
      id: bp.id || `scene-${index}`,
      index,
      label: bp.label,
      reference: bp.reference,
      subtitle: bp.subtitle,
      spokenText: bp.spokenText,
      motif: bp.motif,
      startTime: cursor,
      endTime: cursor + dur,
      lines: bp.lines,
      camera: CAMERA_PRESETS[index % CAMERA_PRESETS.length],
      sky: SKY_PRESETS[index % SKY_PRESETS.length],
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

export function fitProgramToMaxDuration(
  program: DevotionalProgram,
  maxDurationSec: number
): DevotionalProgram {
  const cap = Math.max(10, Math.min(60, maxDurationSec));
  if (program.totalDuration <= cap) return program;

  const scale = cap / program.totalDuration;
  let cursor = 0;
  const scaledScenes: PsalmScene[] = program.scenes.map((scene) => {
    const dur = (scene.endTime - scene.startTime) * scale;
    const next: PsalmScene = {
      ...scene,
      startTime: cursor,
      endTime: cursor + dur,
      spokenDurationSec: scene.spokenDurationSec
        ? Math.min(scene.spokenDurationSec, Math.max(1, dur - 0.65))
        : undefined,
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

export function recalibrateProgramDurations(
  program: DevotionalProgram,
  durationsSec: (number | undefined)[],
  maxDurationSec = 60
): DevotionalProgram {
  let cursor = 0;
  const updatedScenes: PsalmScene[] = program.scenes.map((scene, idx) => {
    const audioLen = durationsSec[idx];
    const baseDur = scene.endTime - scene.startTime;
    const pausePad = maxDurationSec <= 30 ? 0.9 : 1.65;
    const minDur = maxDurationSec <= 30 ? 4.0 : 5.0;
    const nextDur =
      audioLen && audioLen > 0.5 ? Math.max(minDur, audioLen + pausePad) : baseDur;
    const next: PsalmScene = {
      ...scene,
      startTime: cursor,
      endTime: cursor + nextDur,
      spokenDurationSec: audioLen && audioLen > 0.5 ? audioLen : scene.spokenDurationSec,
    };
    cursor += nextDur;
    return next;
  });

  return fitProgramToMaxDuration(
    {
      ...program,
      totalDuration: cursor,
      scenes: updatedScenes,
    },
    maxDurationSec
  );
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
        ? 'Psalm 84. How amiable are thy tabernacles, O Lord of hosts.'
        : 'Psalm 84. How lovely is your dwelling place, O Lord of hosts.',
      motif: 'temple_courts',
      duration: 7.2,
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
      duration: 7.0,
      lines: isKjv
        ? [
            [
              { text: 'My soul ' },
              { text: 'longeth, ', accent: true, italic: true },
              { text: 'yea, even ' },
              { text: 'fainteth', accent: true, italic: true },
            ],
            [{ text: 'for the courts of the Lord:' }],
          ]
        : [
            [
              { text: 'My soul ' },
              { text: 'longs, ', accent: true, italic: true },
              { text: 'yes, ' },
              { text: 'faints', accent: true, italic: true },
            ],
            [{ text: 'for the courts of the Lord;' }],
          ],
    },
    {
      id: 'verse-2b',
      label: 'Verse 2b',
      reference: 'PSALM 84 · VERSE 2',
      spokenText: isKjv
        ? 'My heart and my flesh crieth out for the living God.'
        : 'My heart and flesh sing for joy to the living God.',
      motif: 'celestial_radiance',
      duration: 6.8,
      lines: isKjv
        ? [
            [{ text: 'my heart and my flesh ' }, { text: 'crieth out', accent: true, italic: true }],
            [{ text: 'for the ' }, { text: 'living God.', accent: true }],
          ]
        : [
            [{ text: 'my heart and flesh ' }, { text: 'sing for joy', accent: true, italic: true }],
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
      duration: 8.6,
      lines: isKjv
        ? [
            [{ text: 'Yea, the ' }, { text: 'sparrow ', accent: true, italic: true }, { text: 'hath found an house,' }],
            [{ text: 'and the ' }, { text: 'swallow ', accent: true, italic: true }, { text: 'a nest for herself,' }],
            [{ text: 'where she may lay her young,' }],
          ]
        : [
            [{ text: 'Even the ' }, { text: 'sparrow ', accent: true, italic: true }, { text: 'finds a home,' }],
            [{ text: 'and the ' }, { text: 'swallow ', accent: true, italic: true }, { text: 'a nest for herself,' }],
            [{ text: 'where she may lay her young,' }],
          ],
    },
    {
      id: 'verse-3b',
      label: 'Verse 3b · Selah',
      reference: 'PSALM 84 · VERSE 3',
      subtitle: 'Selah',
      spokenText: isKjv
        ? 'Even thine altars, O Lord of hosts, my King, and my God.'
        : 'At your altars, O Lord of hosts, my King and my God.',
      motif: 'sacred_altar',
      duration: 8.4,
      lines: isKjv
        ? [
            [{ text: 'even ' }, { text: 'thine altars, ', accent: true, italic: true }, { text: 'O Lord of hosts,' }],
            [{ text: 'my ' }, { text: 'King, ', accent: true }, { text: 'and my ' }, { text: 'God.', accent: true }],
          ]
        : [
            [{ text: 'at ' }, { text: 'your altars, ', accent: true, italic: true }, { text: 'O Lord of hosts,' }],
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
  'Psalm 121:1-2',
];
