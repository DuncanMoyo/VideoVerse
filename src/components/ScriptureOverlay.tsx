import React from 'react';
import { ColorPalette, normalizeLineSegments, PsalmScene } from '../data/psalm84';

interface ScriptureOverlayProps {
  scene: PsalmScene;
  sceneProgress: number; // 0..1
  isFinalScene: boolean;
  palette: ColorPalette;
  signature?: string;
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const ScriptureOverlay: React.FC<ScriptureOverlayProps> = ({
  scene,
  sceneProgress,
  isFinalScene,
  palette,
  signature,
  reducedMotion,
}) => {
  const fadeOut = reducedMotion
    ? 1
    : isFinalScene
      ? 1 - smoothStep(0.92, 1.0, sceneProgress)
      : 1 - smoothStep(0.86, 0.99, sceneProgress);

  const refOpacity = reducedMotion ? 1 : smoothStep(0.04, 0.22, sceneProgress) * fadeOut;
  const refOffset = reducedMotion ? 0 : (1 - smoothStep(0.04, 0.25, sceneProgress)) * 8;

  const selahOpacity =
    isFinalScene && !reducedMotion
      ? smoothStep(0.62, 0.78, sceneProgress) * fadeOut
      : isFinalScene && reducedMotion
        ? 1
        : 0;

  const trimmedSig = signature?.trim();

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center px-6 pt-[24%] text-center">
      {/* Chapter & Verse Reference */}
      <div
        className="flex flex-col items-center"
        style={{
          opacity: refOpacity,
          transform: `translate3d(0, ${refOffset.toFixed(2)}px, 0)`,
        }}
      >
        <p
          className="font-serif text-[10px] sm:text-[11px] uppercase tracking-[0.3em]"
          style={{ color: palette.accent }}
        >
          {scene.reference}
        </p>

        {scene.index === 0 && scene.subtitle && (
          <p
            className="mt-1.5 font-serif text-[11px] sm:text-xs tracking-[0.12em]"
            style={{ color: palette.textMuted }}
          >
            {scene.subtitle}
          </p>
        )}

        <div
          className="my-3 h-px w-10"
          style={{ backgroundColor: palette.stroke, opacity: 0.45 }}
          aria-hidden="true"
        />
      </div>

      {/* Verse Lines */}
      <div className="mt-1 flex max-w-[88%] flex-col items-center" style={{ opacity: fadeOut }}>
        {scene.lines.map((rawSegments, lineIdx) => {
          const segments = normalizeLineSegments(rawSegments);
          const lineStart = 0.08 + lineIdx * 0.1;
          const lineEnd = lineStart + 0.18;
          const lineAlpha = reducedMotion ? 1 : smoothStep(lineStart, lineEnd, sceneProgress);
          const lineY = reducedMotion
            ? 0
            : (1 - smoothStep(lineStart, lineEnd + 0.04, sceneProgress)) * 10;

          return (
            <p
              key={lineIdx}
              className="font-serif text-balance text-[1.28rem] sm:text-[1.45rem] font-normal leading-[1.36] tracking-[0.015em]"
              style={{
                color: palette.textPrimary,
                opacity: lineAlpha,
                transform: `translate3d(0, ${lineY.toFixed(2)}px, 0)`,
              }}
            >
              {segments.map((seg, segIdx) => (
                <span
                  key={segIdx}
                  className={seg.italic ? 'italic' : undefined}
                  style={{
                    color: seg.accent ? palette.accent : palette.textPrimary,
                    textShadow: seg.accent ? `0 0 18px ${palette.warmAura}` : undefined,
                  }}
                >
                  {seg.text}
                </span>
              ))}
            </p>
          );
        })}

        {isFinalScene && (
          <div className="mt-4 flex flex-col items-center gap-2" style={{ opacity: selahOpacity }}>
            <p
              className="font-serif text-[10px] sm:text-[11px] uppercase tracking-[0.42em]"
              style={{ color: palette.accent }}
            >
              Selah
            </p>
            {trimmedSig && (
              <p
                className="font-serif text-[10px] uppercase tracking-[0.24em]"
                style={{ color: palette.textMuted }}
              >
                {trimmedSig}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
