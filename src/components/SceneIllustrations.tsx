import React from 'react';
import { MOTIF_STROKES, MotifStroke } from '../data/motifPaths';
import { ColorPalette, PsalmScene } from '../data/psalm84';

interface SceneIllustrationsProps {
  scene: PsalmScene;
  sceneProgress: number; // 0..1
  palette: ColorPalette;
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function resolveTone(tone: MotifStroke['tone'], palette: ColorPalette): string {
  if (tone === 'accent') return palette.accent;
  if (tone === 'muted') return palette.strokeMuted;
  return palette.stroke;
}

export const SceneIllustrations: React.FC<SceneIllustrationsProps> = ({
  scene,
  sceneProgress,
  palette,
  reducedMotion,
}) => {
  const p = reducedMotion ? 1 : sceneProgress;
  const camT = reducedMotion ? 0.5 : p;

  const scale =
    scene.camera.scaleFrom + (scene.camera.scaleTo - scene.camera.scaleFrom) * camT;
  const panX = scene.camera.panXFrom + (scene.camera.panXTo - scene.camera.panXFrom) * camT;
  const panY = scene.camera.panYFrom + (scene.camera.panYTo - scene.camera.panYFrom) * camT;

  const envelopeOpacity = reducedMotion
    ? 1
    : Math.min(1, p / 0.1) * Math.min(1, (1 - p) / 0.08);

  const strokes =
    scene.customStrokes && scene.customStrokes.length > 0
      ? scene.customStrokes
      : MOTIF_STROKES[scene.motif] ?? MOTIF_STROKES.mountains_watchtower;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        opacity: Math.max(0.05, envelopeOpacity),
        transform: `scale(${scale.toFixed(4)}) translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0)`,
        transition: 'opacity 500ms ease-out',
      }}
    >
      <svg
        viewBox="0 0 900 1600"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="portraitSanctuaryAura" cx="50%" cy="68%" r="48%">
            <stop offset="0%" stopColor={palette.accent} stopOpacity="0.16" />
            <stop offset="55%" stopColor={palette.stroke} stopOpacity="0.05" />
            <stop offset="100%" stopColor={palette.bgDeep} stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse
          cx="450"
          cy="1120"
          rx="360"
          ry="240"
          fill="url(#portraitSanctuaryAura)"
          opacity={easeOutCubic(p * 1.4)}
        />

        {strokes.map((s, idx) => {
          const local = easeOutCubic((p - s.start) / Math.max(0.01, s.end - s.start));
          const strokeColor = resolveTone(s.tone, palette);
          const strokeWidth = s.width ?? 1.0;
          const opacity = (s.opacity ?? 0.85) * Math.min(1, local * 1.35);

          let animClass = '';
          const isTurbulent = scene.sky.motionMood === 'turbulent';
          if (s.incense) animClass = 'animate-incense';
          else if (s.water) animClass = isTurbulent ? 'animate-water-turbulent' : 'animate-water';
          else if (s.wing) animClass = 'animate-wing-glide';
          else if (s.sway) animClass = isTurbulent ? 'animate-foliage-turbulent' : 'animate-foliage';

          if (s.dashed) {
            return (
              <path
                key={`${scene.id}-s-${idx}`}
                d={s.d}
                fill="none"
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeOpacity={opacity * local}
                strokeDasharray="3 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={animClass}
              />
            );
          }

          return (
            <path
              key={`${scene.id}-s-${idx}`}
              d={s.d}
              pathLength={100}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeOpacity={opacity}
              strokeDasharray="100"
              strokeDashoffset={100 * (1 - local)}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={animClass}
            />
          );
        })}
      </svg>
    </div>
  );
};
