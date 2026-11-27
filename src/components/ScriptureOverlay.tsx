import React, { useMemo } from 'react';
import { ColorPalette, PsalmScene } from '../data/psalm84';

interface ScriptureOverlayProps {
  scene: PsalmScene;
  sceneProgress: number; // 0..1
  elapsedInScene: number; // seconds
  isFinalScene: boolean;
  palette: ColorPalette;
  voiceEnabled: boolean;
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

interface Token {
  text: string;
  isSpace: boolean;
  accent?: boolean;
  italic?: boolean;
  startRatio: number;
  endRatio: number;
}

export const ScriptureOverlay: React.FC<ScriptureOverlayProps> = ({
  scene,
  sceneProgress,
  elapsedInScene,
  isFinalScene,
  palette,
  voiceEnabled,
  signature,
  reducedMotion,
}) => {
  const sceneDur = Math.max(0.1, scene.endTime - scene.startTime);
  const spokenDur = scene.spokenDurationSec ?? Math.max(1.8, sceneDur - 1.45);
  const spokenProgress = clamp01((elapsedInScene - 0.55) / Math.max(0.5, spokenDur));

  const tokenizedLines = useMemo<Token[][]>(() => {
    const rawLines = scene.lines.map((segments) => {
      const tokens: Omit<Token, 'startRatio' | 'endRatio'>[] = [];
      for (const seg of segments) {
        const parts = seg.text.split(/(\s+)/);
        for (const part of parts) {
          if (!part) continue;
          tokens.push({
            text: part,
            isSpace: /^\s+$/.test(part),
            accent: seg.accent,
            italic: seg.italic,
          });
        }
      }
      return tokens;
    });

    const totalWeight = rawLines
      .flat()
      .reduce((acc, t) => acc + (t.isSpace ? 0 : Math.max(2, t.text.length)), 0);

    let cursor = 0;
    return rawLines.map((line) =>
      line.map((t) => {
        if (t.isSpace) {
          const r = totalWeight > 0 ? cursor / totalWeight : 0;
          return { ...t, startRatio: r, endRatio: r };
        }
        const weight = Math.max(2, t.text.length);
        const startRatio = totalWeight > 0 ? cursor / totalWeight : 0;
        cursor += weight;
        const endRatio = totalWeight > 0 ? cursor / totalWeight : 1;
        return { ...t, startRatio, endRatio };
      })
    );
  }, [scene.lines]);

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

      {/* Verse Lines with Word-by-Word Luminous Highlighting */}
      <div className="mt-1 flex max-w-[88%] flex-col items-center" style={{ opacity: fadeOut }}>
        {tokenizedLines.map((tokens, lineIdx) => {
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
              {tokens.map((tok, tokIdx) => {
                if (tok.isSpace) {
                  return <React.Fragment key={tokIdx}>{tok.text}</React.Fragment>;
                }

                let wordOpacity = 1;
                let isCurrentlyActive = false;

                if (voiceEnabled && !reducedMotion) {
                  const mid = (tok.startRatio + tok.endRatio) * 0.5;
                  const sweep = smoothStep(
                    Math.max(0, tok.startRatio - 0.06),
                    Math.min(1, tok.endRatio + 0.02),
                    spokenProgress
                  );
                  wordOpacity = 0.46 + 0.54 * sweep;
                  isCurrentlyActive =
                    spokenProgress >= tok.startRatio - 0.04 &&
                    spokenProgress <= tok.endRatio + 0.08 &&
                    spokenProgress > 0.001 &&
                    spokenProgress < 0.99;
                  // Slightly brighten active window peak
                  if (Math.abs(spokenProgress - mid) < 0.09) {
                    wordOpacity = Math.max(wordOpacity, 0.96);
                  }
                }

                return (
                  <span
                    key={tokIdx}
                    className={`transition-opacity duration-300 ${tok.italic ? 'italic' : ''}`}
                    style={{
                      color: tok.accent ? palette.accent : palette.textPrimary,
                      opacity: wordOpacity,
                      textShadow: isCurrentlyActive
                        ? `0 0 18px ${palette.warmAura}`
                        : undefined,
                    }}
                  >
                    {tok.text}
                  </span>
                );
              })}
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
