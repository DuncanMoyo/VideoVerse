import React, { useMemo } from 'react';
import { ColorPalette, PsalmScene } from '../data/psalm84';

interface CelestialCanvasProps {
  scene: PsalmScene;
  globalProgress: number; // 0..1 across entire video
  palette: ColorPalette;
}

interface StarPoint {
  id: number;
  x: number;
  y: number;
  r: number;
  baseOpacity: number;
  delay: number;
  duration: number;
  hasCross?: boolean;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export const CelestialCanvas: React.FC<CelestialCanvasProps> = ({
  scene,
  globalProgress,
  palette,
}) => {
  const stars = useMemo<StarPoint[]>(() => {
    const list: StarPoint[] = [];
    for (let i = 0; i < 56; i++) {
      const x = 6 + seededRandom(i * 3 + 1) * 88;
      const y = 4 + seededRandom(i * 3 + 2) * 48;
      const sizeRoll = seededRandom(i * 3 + 3);
      const r = sizeRoll > 0.88 ? 1.7 : sizeRoll > 0.55 ? 1.15 : 0.7;
      list.push({
        id: i,
        x,
        y,
        r,
        baseOpacity: 0.24 + seededRandom(i * 7 + 5) * 0.56,
        delay: seededRandom(i * 11 + 2) * 8,
        duration: 4.5 + seededRandom(i * 13 + 4) * 6.5,
        hasCross: sizeRoll > 0.9,
      });
    }
    return list;
  }, []);

  const { moonX, moonY, moonScale, skyWarmth, starDensity } = scene.sky;
  const starParallaxX = (globalProgress - 0.5) * -14;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: palette.bgDeep }}
    >
      {/* Atmospheric radial gradient */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 95% 65% at 50% 22%, ${palette.bgGlow} 0%, ${palette.bgDeep} 62%, ${palette.bgOuter} 100%)`,
        }}
      />

      {/* Restrained horizon aura */}
      <div
        className="absolute inset-x-0 bottom-0 h-[56%] transition-opacity duration-[2600ms] ease-in-out"
        style={{
          opacity: skyWarmth,
          background: `radial-gradient(ellipse 80% 75% at 50% 88%, ${palette.warmAura} 0%, transparent 78%)`,
        }}
      />

      {/* Portrait Starfield (900x1600) */}
      <svg
        viewBox="0 0 900 1600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-[2800ms] ease-out"
        style={{
          transform: `translate3d(${starParallaxX}px, 0, 0)`,
          opacity: palette.isLight ? starDensity * 0.42 : starDensity,
        }}
        aria-hidden="true"
      >
        <g stroke={palette.stroke} strokeWidth="0.5" strokeOpacity="0.2" fill="none">
          <polyline points="110,190 168,158 228,196 286,172" strokeDasharray="3 4" />
          <polyline points="610,162 675,198 738,160 790,210" strokeDasharray="3 4" />
        </g>

        {stars.map((s) => {
          const cx = (s.x / 100) * 900;
          const cy = (s.y / 100) * 1600;
          return (
            <g
              key={s.id}
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animation: `starBreathe ${s.duration}s ease-in-out ${s.delay}s infinite`,
              }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={s.r}
                fill={s.hasCross ? palette.textPrimary : palette.accent}
                fillOpacity={s.baseOpacity}
              />
              {s.hasCross && (
                <g stroke={palette.accent} strokeWidth="0.55" strokeOpacity={s.baseOpacity * 0.78}>
                  <line x1={cx - 7} y1={cy} x2={cx + 7} y2={cy} />
                  <line x1={cx} y1={cy - 7} x2={cx} y2={cy + 7} />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Glowing Crescent Moon & Astrolabe Rings */}
      <div
        className="absolute transition-all duration-[3000ms] ease-in-out"
        style={{
          left: `${moonX}%`,
          top: `${moonY}%`,
          transform: `translate(-50%, -50%) scale(${moonScale})`,
        }}
      >
        <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
          <div
            className="animate-moon-halo absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, ${palette.warmAura} 0%, transparent 72%)`,
            }}
          />
          <svg viewBox="0 0 180 180" className="relative h-full w-full" aria-hidden="true">
            <circle
              cx="90"
              cy="90"
              r="56"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="0.55"
              strokeOpacity="0.24"
              strokeDasharray="2 5"
            />
            <circle
              cx="90"
              cy="90"
              r="40"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="0.65"
              strokeOpacity="0.32"
            />
            <path
              d="M 96 63 A 26 26 0 1 0 115 103 A 21 21 0 1 1 96 63 Z"
              fill={palette.moonFill}
              stroke={palette.accent}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Slow-moving fine-line ink clouds across upper-middle portrait band */}
      <svg
        viewBox="0 0 900 1600"
        preserveAspectRatio="xMidYMid slice"
        className="animate-cloud-slow absolute inset-0 h-full w-full opacity-35"
        aria-hidden="true"
      >
        <g fill="none" stroke={palette.stroke} strokeWidth="0.8" strokeLinecap="round">
          <path d="M 60 720 Q 105 696 165 708 Q 210 684 275 704 Q 325 698 368 720" opacity="0.55" />
          <path d="M 92 730 Q 195 724 338 730" opacity="0.3" />
          <path d="M 550 676 Q 600 652 658 666 Q 712 640 775 662 Q 825 656 865 678" opacity="0.5" />
          <path d="M 584 686 Q 700 680 835 686" opacity="0.28" />
        </g>
      </svg>

      {/* Subtle archival paper grain overlay */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045] mix-blend-soft-light"
        aria-hidden="true"
      >
        <filter id="vellumGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#vellumGrain)" />
      </svg>

      {/* Soft filmic edge vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: palette.isLight
            ? 'radial-gradient(ellipse 88% 85% at 50% 48%, transparent 56%, rgba(30,25,21,0.12) 100%)'
            : 'radial-gradient(ellipse 88% 85% at 50% 48%, transparent 52%, rgba(0,0,0,0.42) 100%)',
        }}
      />

      {/* Architectural bookplate margin */}
      <div
        className="absolute inset-3 sm:inset-4 border pointer-events-none"
        style={{ borderColor: palette.stroke, opacity: 0.16 }}
      />
      <div
        className="absolute inset-[18px] sm:inset-[22px] border pointer-events-none"
        style={{ borderColor: palette.stroke, opacity: 0.08 }}
      />
    </div>
  );
};
