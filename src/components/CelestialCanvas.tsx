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

interface WeatherParticle {
  id: number;
  x: number;
  y: number;
  len: number;
  delay: number;
  duration: number;
  opacity: number;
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

  const rainDrops = useMemo<WeatherParticle[]>(() => {
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      x: 70 + seededRandom(i * 17 + 1) * 760,
      y: 120 + seededRandom(i * 17 + 2) * 1080,
      len: 26 + seededRandom(i * 17 + 3) * 34,
      delay: seededRandom(i * 17 + 4) * 2.4,
      duration: 1.45 + seededRandom(i * 17 + 5) * 0.95,
      opacity: 0.25 + seededRandom(i * 17 + 6) * 0.35,
    }));
  }, []);

  const embers = useMemo<WeatherParticle[]>(() => {
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      x: 150 + seededRandom(i * 23 + 1) * 600,
      y: 960 + seededRandom(i * 23 + 2) * 420,
      len: 1.4 + seededRandom(i * 23 + 3) * 2.1,
      delay: seededRandom(i * 23 + 4) * 5.5,
      duration: 4.2 + seededRandom(i * 23 + 5) * 3.8,
      opacity: 0.35 + seededRandom(i * 23 + 6) * 0.45,
    }));
  }, []);

  const {
    mood,
    celestial,
    celestialX,
    celestialY,
    celestialScale,
    clouds,
    weather,
    skyWarmth,
    starDensity,
  } = scene.sky;

  const starParallaxX = (globalProgress - 0.5) * -14;
  const showStars = starDensity > 0.05;
  const warmthMultiplier = mood === 'dawn' || mood === 'golden-hour' ? 1.15 : mood === 'storm' ? 0.45 : 1;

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

      {/* Mood-specific sky tint veil */}
      {mood === 'storm' && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            background: palette.isLight
              ? 'linear-gradient(to bottom, rgba(35,44,54,0.16) 0%, rgba(35,44,54,0.06) 65%, transparent 100%)'
              : 'linear-gradient(to bottom, rgba(4,8,16,0.42) 0%, rgba(8,14,22,0.18) 65%, transparent 100%)',
          }}
        />
      )}

      {(mood === 'daylight' || mood === 'dawn' || mood === 'golden-hour') && (
        <div
          className="absolute inset-x-0 top-0 h-[55%] transition-opacity duration-[2200ms]"
          style={{
            opacity: mood === 'daylight' ? 0.48 : 0.72,
            background: `radial-gradient(ellipse 85% 60% at ${celestial === 'sun' ? celestialX : 50}% 12%, ${palette.warmAura} 0%, transparent 76%)`,
          }}
        />
      )}

      {/* Restrained horizon aura */}
      <div
        className="absolute inset-x-0 bottom-0 h-[56%] transition-opacity duration-[2400ms] ease-in-out"
        style={{
          opacity: Math.min(0.75, skyWarmth * warmthMultiplier),
          background: `radial-gradient(ellipse 80% 75% at 50% 88%, ${palette.warmAura} 0%, transparent 78%)`,
        }}
      />

      {/* Portrait Starfield (ONLY when starDensity > 0.05) */}
      {showStars && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full transition-all duration-[2000ms] ease-out"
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
      )}

      {/* Celestial Body matched to scene.sky.celestial */}
      {celestial === 'moon' && (
        <div
          className="absolute transition-all duration-[2400ms] ease-in-out"
          style={{
            left: `${celestialX}%`,
            top: `${celestialY}%`,
            transform: `translate(-50%, -50%) scale(${celestialScale})`,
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
      )}

      {celestial === 'sun' && (
        <div
          className="absolute transition-all duration-[2400ms] ease-in-out"
          style={{
            left: `${celestialX}%`,
            top: `${celestialY}%`,
            transform: `translate(-50%, -50%) scale(${celestialScale})`,
          }}
        >
          <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
            <div
              className="animate-moon-halo absolute -inset-4 rounded-full"
              style={{
                background: `radial-gradient(circle, ${palette.warmAura} 0%, transparent 70%)`,
              }}
            />
            <svg viewBox="0 0 180 180" className="relative h-full w-full" aria-hidden="true">
              <circle
                cx="90"
                cy="90"
                r="42"
                fill="none"
                stroke={palette.stroke}
                strokeWidth="0.65"
                strokeOpacity="0.3"
                strokeDasharray="2 5"
              />
              <circle
                cx="90"
                cy="90"
                r="22"
                fill={palette.warmAura}
                stroke={palette.accent}
                strokeWidth="1.2"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 90 + Math.cos(rad) * 48;
                const y1 = 90 + Math.sin(rad) * 48;
                const x2 = 90 + Math.cos(rad) * 58;
                const y2 = 90 + Math.sin(rad) * 58;
                return (
                  <line
                    key={deg}
                    x1={x1.toFixed(1)}
                    y1={y1.toFixed(1)}
                    x2={x2.toFixed(1)}
                    y2={y2.toFixed(1)}
                    stroke={palette.accent}
                    strokeWidth="0.9"
                    strokeOpacity="0.58"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {celestial === 'starlight' && (
        <div
          className="absolute transition-all duration-[2400ms] ease-in-out"
          style={{
            left: `${celestialX}%`,
            top: `${celestialY}%`,
            transform: `translate(-50%, -50%) scale(${celestialScale})`,
          }}
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div
              className="animate-moon-halo absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle, ${palette.warmAura} 0%, transparent 72%)`,
              }}
            />
            <svg viewBox="0 0 140 140" className="relative h-full w-full" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r="34"
                fill="none"
                stroke={palette.stroke}
                strokeWidth="0.5"
                strokeOpacity="0.22"
                strokeDasharray="2 5"
              />
              <g stroke={palette.accent} strokeLinecap="round">
                <line x1="70" y1="36" x2="70" y2="104" strokeWidth="1.15" strokeOpacity="0.88" />
                <line x1="36" y1="70" x2="104" y2="70" strokeWidth="1.15" strokeOpacity="0.88" />
                <line x1="56" y1="56" x2="84" y2="84" strokeWidth="0.7" strokeOpacity="0.45" />
                <line x1="84" y1="56" x2="56" y2="84" strokeWidth="0.7" strokeOpacity="0.45" />
              </g>
              <circle cx="70" cy="70" r="3.2" fill={palette.textPrimary} />
            </svg>
          </div>
        </div>
      )}

      {celestial === 'light_rays' && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="animate-moon-halo absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="divineRayGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor={palette.accent} stopOpacity="0.22" />
              <stop offset="55%" stopColor={palette.warmAura} stopOpacity="0.1" />
              <stop offset="100%" stopColor={palette.bgDeep} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="450,40 180,860 320,860" fill="url(#divineRayGrad)" />
          <polygon points="450,40 390,900 510,900" fill="url(#divineRayGrad)" />
          <polygon points="450,40 580,860 720,860" fill="url(#divineRayGrad)" />
          <g stroke={palette.accent} strokeWidth="0.75" strokeOpacity="0.34" strokeLinecap="round">
            <line x1="450" y1="55" x2="210" y2="690" strokeDasharray="3 7" />
            <line x1="450" y1="55" x2="345" y2="760" />
            <line x1="450" y1="55" x2="450" y2="800" strokeDasharray="4 6" />
            <line x1="450" y1="55" x2="555" y2="760" />
            <line x1="450" y1="55" x2="690" y2="690" strokeDasharray="3 7" />
          </g>
        </svg>
      )}

      {/* Clouds (light / heavy / none) */}
      {clouds === 'light' && (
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
      )}

      {clouds === 'heavy' && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="animate-cloud-storm absolute inset-0 h-full w-full opacity-60"
          aria-hidden="true"
        >
          <g fill="none" stroke={palette.strokeMuted} strokeLinecap="round">
            <path
              d="M 10 645 Q 85 596 175 622 Q 255 574 352 612 Q 430 590 495 636"
              strokeWidth="1.25"
              opacity="0.72"
            />
            <path
              d="M 42 660 Q 220 645 462 658"
              strokeWidth="0.85"
              opacity="0.45"
            />
            <path
              d="M 380 688 Q 470 634 575 662 Q 665 612 768 648 Q 842 630 895 674"
              strokeWidth="1.3"
              opacity="0.78"
            />
            <path
              d="M 418 702 Q 635 688 865 700"
              strokeWidth="0.9"
              opacity="0.48"
            />
            <path
              d="M 110 738 Q 210 704 315 726 Q 405 696 510 734"
              strokeWidth="1.0"
              opacity="0.52"
            />
          </g>
        </svg>
      )}

      {/* Weather Effects */}
      {(weather === 'rain' || weather === 'storm') && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {rainDrops.map((r) => (
            <line
              key={r.id}
              x1={r.x}
              y1={r.y}
              x2={r.x - r.len * 0.28}
              y2={r.y + r.len}
              stroke={palette.stroke}
              strokeWidth={weather === 'storm' ? '0.9' : '0.7'}
              strokeOpacity={r.opacity}
              strokeLinecap="round"
              className="animate-rain-streak"
              style={{
                animationDuration: `${r.duration}s`,
                animationDelay: `${r.delay}s`,
              }}
            />
          ))}
          {weather === 'storm' && (
            <path
              d="M 655 628 L 622 710 L 656 716 L 612 812"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-storm-flash"
            />
          )}
        </svg>
      )}

      {weather === 'storm' && (
        <div
          className="animate-storm-flash pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 90% 60% at 62% 38%, ${palette.accent} 0%, transparent 72%)`,
          }}
        />
      )}

      {weather === 'embers' && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {embers.map((e) => (
            <circle
              key={e.id}
              cx={e.x}
              cy={e.y}
              r={e.len}
              fill={palette.accent}
              fillOpacity={e.opacity}
              className="animate-ember-mote"
              style={{
                animationDuration: `${e.duration}s`,
                animationDelay: `${e.delay}s`,
              }}
            />
          ))}
        </svg>
      )}

      {weather === 'mist' && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="animate-mist absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g fill="none" stroke={palette.strokeMuted} strokeWidth="0.9" strokeLinecap="round">
            <path d="M 90 1168 Q 280 1152 465 1168 T 810 1166" opacity="0.38" />
            <path d="M 140 1226 Q 340 1212 520 1228 T 775 1222" opacity="0.3" />
            <path d="M 110 1290 Q 320 1278 510 1292 T 800 1288" opacity="0.26" />
          </g>
        </svg>
      )}

      {weather === 'sunbeams' && (
        <div
          className="animate-moon-halo pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 65% 58% at ${celestial === 'sun' ? celestialX : 50}% 12%, ${palette.warmAura} 0%, transparent 75%)`,
          }}
        />
      )}

      {weather === 'breeze' && (
        <svg
          viewBox="0 0 900 1600"
          preserveAspectRatio="xMidYMid slice"
          className="animate-mist absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g fill="none" stroke={palette.stroke} strokeWidth="0.7" strokeLinecap="round" opacity="0.28">
            <path d="M 120 845 Q 250 822 390 842 Q 460 852 510 834" strokeDasharray="10 8" />
            <path d="M 410 950 Q 545 928 690 946 Q 750 954 790 938" strokeDasharray="12 10" />
            <path d="M 150 1045 Q 285 1026 420 1044" strokeDasharray="8 9" />
          </g>
        </svg>
      )}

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
