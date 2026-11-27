import { SacredSoundscape, SoundscapeMode } from '../audio/sacredSoundscape';
import { MOTIF_STROKES, MotifStroke } from '../data/motifPaths';
import {
  ColorPalette,
  DevotionalProgram,
  getSceneAtTime,
  normalizeLineSegments,
  PsalmScene,
} from '../data/psalm84';

const EXPORT_W = 720;
const EXPORT_H = 1280;
const LOGICAL_W = 900;
const LOGICAL_H = 1600;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface CachedPath {
  path2d: Path2D;
  length: number;
  stroke: MotifStroke;
}

function buildPathCache(scene: PsalmScene): CachedPath[] {
  const strokes =
    scene.customStrokes && scene.customStrokes.length > 0
      ? scene.customStrokes
      : MOTIF_STROKES[scene.motif] ?? MOTIF_STROKES.mountains_watchtower;
  const svgNs = 'http://www.w3.org/2000/svg';
  const tempPath = document.createElementNS(svgNs, 'path');

  return strokes.map((s) => {
    tempPath.setAttribute('d', s.d);
    let len = 500;
    try {
      len = Math.max(1, tempPath.getTotalLength());
    } catch {
      len = 500;
    }
    return {
      path2d: new Path2D(s.d),
      length: len,
      stroke: s,
    };
  });
}

function resolveTone(tone: MotifStroke['tone'], palette: ColorPalette): string {
  if (tone === 'accent') return palette.accent;
  if (tone === 'muted') return palette.strokeMuted;
  return palette.stroke;
}

function pickBestMimeType(): { mimeType: string; ext: 'mp4' | 'webm' } {
  const candidates: Array<{ mime: string; ext: 'mp4' | 'webm' }> = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mime)) {
      return { mimeType: c.mime, ext: c.ext };
    }
  }
  return { mimeType: '', ext: 'webm' };
}

export interface ExportVideoOptions {
  program: DevotionalProgram;
  palette: ColorPalette;
  soundscape: SacredSoundscape;
  musicEnabled: boolean;
  ambienceEnabled: boolean;
  soundscapeMode: SoundscapeMode;
  signature?: string;
  onProgress: (ratio: number) => void;
  signal: AbortSignal;
}

export interface ExportVideoResult {
  blob: Blob;
  filename: string;
  ext: 'mp4' | 'webm';
}

function createGrainOverlay(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const gctx = c.getContext('2d');
  if (!gctx) return c;
  const img = gctx.createImageData(width, height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 90;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 10; // ~4% subtle archival grain
  }
  gctx.putImageData(img, 0, 0);
  return c;
}

export async function exportPortraitVideo({
  program,
  palette,
  soundscape,
  musicEnabled,
  ambienceEnabled,
  soundscapeMode,
  signature,
  onProgress,
  signal,
}: ExportVideoOptions): Promise<ExportVideoResult> {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_W;
  canvas.height = EXPORT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D rendering context for video export.');
  }

  // Precompute stars, rain, embers & path caches for all scenes
  const stars = Array.from({ length: 56 }, (_, i) => {
    const x = (6 + seededRandom(i * 3 + 1) * 88) * 0.01 * EXPORT_W;
    const y = (4 + seededRandom(i * 3 + 2) * 48) * 0.01 * EXPORT_H;
    const sizeRoll = seededRandom(i * 3 + 3);
    const r = sizeRoll > 0.88 ? 1.5 : sizeRoll > 0.55 ? 1.0 : 0.65;
    return {
      x,
      y,
      r,
      baseOpacity: 0.24 + seededRandom(i * 7 + 5) * 0.56,
      delay: seededRandom(i * 11 + 2) * 8,
      duration: 4.5 + seededRandom(i * 13 + 4) * 6.5,
      hasCross: sizeRoll > 0.9,
    };
  });

  const rainDrops = Array.from({ length: 26 }, (_, i) => ({
    x: 70 + seededRandom(i * 17 + 1) * 760,
    y: 120 + seededRandom(i * 17 + 2) * 1080,
    len: 26 + seededRandom(i * 17 + 3) * 34,
    delay: seededRandom(i * 17 + 4) * 2.4,
    duration: 1.45 + seededRandom(i * 17 + 5) * 0.95,
    opacity: 0.25 + seededRandom(i * 17 + 6) * 0.35,
  }));

  const embers = Array.from({ length: 16 }, (_, i) => ({
    x: 150 + seededRandom(i * 23 + 1) * 600,
    y: 960 + seededRandom(i * 23 + 2) * 420,
    r: 1.4 + seededRandom(i * 23 + 3) * 2.1,
    delay: seededRandom(i * 23 + 4) * 5.5,
    duration: 4.2 + seededRandom(i * 23 + 5) * 3.8,
    opacity: 0.35 + seededRandom(i * 23 + 6) * 0.45,
  }));

  const sceneCaches = new Map<string, CachedPath[]>();
  for (const sc of program.scenes) {
    sceneCaches.set(sc.id, buildPathCache(sc));
  }
  const grainCanvas = createGrainOverlay(EXPORT_W, EXPORT_H);

  // Prepare audio mixing stream
  const audioGraph = soundscape.createExportAudioGraph(program, {
    musicEnabled,
    ambienceEnabled,
    soundscapeMode,
  });
  if (audioGraph.exportCtx.state === 'suspended') {
    await audioGraph.exportCtx.resume();
  }

  const canvasStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...audioGraph.stream.getAudioTracks(),
  ]);

  const { mimeType, ext } = pickBestMimeType();
  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: 4_500_000,
    audioBitsPerSecond: 128_000,
  };
  if (mimeType) {
    recorderOptions.mimeType = mimeType;
  }

  const recorder = new MediaRecorder(combinedStream, recorderOptions);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const renderFrame = (time: number) => {
    const scene = getSceneAtTime(program, time);
    const dur = Math.max(0.1, scene.endTime - scene.startTime);
    const p = clamp01((time - scene.startTime) / dur);
    const globalProgress = clamp01(time / Math.max(0.1, program.totalDuration));

    const {
      mood,
      celestial,
      celestialX,
      celestialY,
      celestialScale,
      clouds,
      weather,
      motionMood,
      skyWarmth,
      starDensity,
    } = scene.sky;

    // 1. Background gradient
    const bgGrad = ctx.createRadialGradient(
      EXPORT_W * 0.5,
      EXPORT_H * 0.22,
      10,
      EXPORT_W * 0.5,
      EXPORT_H * 0.45,
      EXPORT_H * 0.85
    );
    bgGrad.addColorStop(0, palette.bgGlow);
    bgGrad.addColorStop(0.62, palette.bgDeep);
    bgGrad.addColorStop(1, palette.bgOuter);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);

    // Mood-specific top sky veil
    if (mood === 'storm') {
      ctx.save();
      const stormGrad = ctx.createLinearGradient(0, 0, 0, EXPORT_H * 0.7);
      stormGrad.addColorStop(
        0,
        palette.isLight ? 'rgba(35,44,54,0.16)' : 'rgba(4,8,16,0.42)'
      );
      stormGrad.addColorStop(
        0.65,
        palette.isLight ? 'rgba(35,44,54,0.06)' : 'rgba(8,14,22,0.18)'
      );
      stormGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = stormGrad;
      ctx.fillRect(0, 0, EXPORT_W, EXPORT_H * 0.7);
      ctx.restore();
    } else if (mood === 'daylight' || mood === 'dawn' || mood === 'golden-hour') {
      ctx.save();
      ctx.globalAlpha = mood === 'daylight' ? 0.48 : 0.72;
      const topX = celestial === 'sun' ? (celestialX / 100) * EXPORT_W : EXPORT_W * 0.5;
      const topGlow = ctx.createRadialGradient(
        topX,
        EXPORT_H * 0.1,
        10,
        topX,
        EXPORT_H * 0.14,
        EXPORT_W * 0.72
      );
      topGlow.addColorStop(0, palette.warmAura);
      topGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, EXPORT_W, EXPORT_H * 0.55);
      ctx.restore();
    }

    // Horizon warm aura
    const warmthMultiplier =
      mood === 'dawn' || mood === 'golden-hour' ? 1.15 : mood === 'storm' ? 0.45 : 1;
    ctx.save();
    ctx.globalAlpha = Math.min(0.75, skyWarmth * warmthMultiplier);
    const auraGrad = ctx.createRadialGradient(
      EXPORT_W * 0.5,
      EXPORT_H * 0.86,
      10,
      EXPORT_W * 0.5,
      EXPORT_H * 0.86,
      EXPORT_W * 0.72
    );
    auraGrad.addColorStop(0, palette.warmAura);
    auraGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = auraGrad;
    ctx.fillRect(0, EXPORT_H * 0.44, EXPORT_W, EXPORT_H * 0.56);
    ctx.restore();

    // 2. Stars (ONLY when starDensity > 0.05)
    if (starDensity > 0.05) {
      const starAlphaBase = palette.isLight ? starDensity * 0.42 : starDensity;
      const starParallaxX = (globalProgress - 0.5) * -12;
      ctx.save();
      ctx.translate(starParallaxX, 0);

      // Subtle constellation lines
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = starAlphaBase * 0.2;
      ctx.setLineDash([3, 4]);
      const cScale = EXPORT_W / LOGICAL_W;
      ctx.beginPath();
      ctx.moveTo(110 * cScale, 190 * cScale);
      ctx.lineTo(168 * cScale, 158 * cScale);
      ctx.lineTo(228 * cScale, 196 * cScale);
      ctx.lineTo(286 * cScale, 172 * cScale);
      ctx.moveTo(610 * cScale, 162 * cScale);
      ctx.lineTo(675 * cScale, 198 * cScale);
      ctx.lineTo(738 * cScale, 160 * cScale);
      ctx.lineTo(790 * cScale, 210 * cScale);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const st of stars) {
        const breathe =
          0.5 + 0.5 * Math.sin(((time + st.delay) / st.duration) * Math.PI * 2);
        const alpha = starAlphaBase * st.baseOpacity * (0.35 + 0.65 * breathe);
        ctx.fillStyle = st.hasCross ? palette.textPrimary : palette.accent;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();

        if (st.hasCross) {
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = 0.5;
          ctx.globalAlpha = alpha * 0.75;
          ctx.beginPath();
          ctx.moveTo(st.x - 5, st.y);
          ctx.lineTo(st.x + 5, st.y);
          ctx.moveTo(st.x, st.y - 5);
          ctx.lineTo(st.x, st.y + 5);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Celestial body matched to scene.sky.celestial
    const cx = (celestialX / 100) * EXPORT_W;
    const cy = (celestialY / 100) * EXPORT_H;
    const cScale = celestialScale * (EXPORT_W / 900);
    const haloPulse = 0.45 + 0.35 * Math.sin((time / 11) * Math.PI * 2);

    if (celestial === 'moon') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(cScale, cScale);

      const haloGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 76);
      haloGrad.addColorStop(0, palette.warmAura);
      haloGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = haloPulse;
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.stroke;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.stroke();

      const moonPath = new Path2D('M 6 -27 A 26 26 0 1 0 25 13 A 21 21 0 1 1 6 -27 Z');
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.moonFill;
      ctx.fill(moonPath);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.35;
      ctx.stroke(moonPath);
      ctx.restore();
    } else if (celestial === 'sun') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(cScale, cScale);

      const haloGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 92);
      haloGrad.addColorStop(0, palette.warmAura);
      haloGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = haloPulse + 0.15;
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.stroke;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 0.75;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.warmAura;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 0.95;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const rad = (i * 45 * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * 48, Math.sin(rad) * 48);
        ctx.lineTo(Math.cos(rad) * 58, Math.sin(rad) * 58);
        ctx.stroke();
      }
      ctx.restore();
    } else if (celestial === 'starlight') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(cScale, cScale);

      const haloGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 72);
      haloGrad.addColorStop(0, palette.warmAura);
      haloGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = haloPulse;
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.stroke;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 0.6;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = palette.accent;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 34);
      ctx.moveTo(-34, 0);
      ctx.lineTo(34, 0);
      ctx.stroke();

      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(14, 14);
      ctx.moveTo(14, -14);
      ctx.lineTo(-14, 14);
      ctx.stroke();

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = palette.textPrimary;
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (celestial === 'light_rays') {
      ctx.save();
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      const beamAlpha = 0.55 + 0.35 * Math.sin((time / 11) * Math.PI * 2);
      const rayGrad = ctx.createLinearGradient(450, 40, 450, 880);
      rayGrad.addColorStop(0, palette.warmAura);
      rayGrad.addColorStop(1, 'transparent');

      ctx.globalAlpha = beamAlpha * 0.65;
      ctx.fillStyle = rayGrad;
      for (const pts of [
        [450, 40, 180, 860, 320, 860],
        [450, 40, 390, 900, 510, 900],
        [450, 40, 580, 860, 720, 860],
      ]) {
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        ctx.lineTo(pts[2], pts[3]);
        ctx.lineTo(pts[4], pts[5]);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 0.8;
      ctx.lineCap = 'round';
      ctx.globalAlpha = beamAlpha * 0.32;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.moveTo(450, 55);
      ctx.lineTo(210, 690);
      ctx.moveTo(450, 55);
      ctx.lineTo(450, 800);
      ctx.moveTo(450, 55);
      ctx.lineTo(690, 690);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(450, 55);
      ctx.lineTo(345, 760);
      ctx.moveTo(450, 55);
      ctx.lineTo(555, 760);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Clouds (none / light / heavy)
    if (clouds === 'light') {
      ctx.save();
      const cloudDrift = Math.sin((time / 38) * Math.PI * 2) * 18;
      ctx.translate(cloudDrift, 0);
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.22;
      ctx.stroke(new Path2D('M 60 720 Q 105 696 165 708 Q 210 684 275 704 Q 325 698 368 720'));
      ctx.stroke(new Path2D('M 550 676 Q 600 652 658 666 Q 712 640 775 662 Q 825 656 865 678'));
      ctx.restore();
    } else if (clouds === 'heavy') {
      ctx.save();
      const stormDrift = Math.sin((time / 14) * Math.PI * 2) * 32;
      ctx.translate(stormDrift, 0);
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      ctx.strokeStyle = palette.strokeMuted;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.44;
      ctx.lineWidth = 1.25;
      ctx.stroke(
        new Path2D('M 10 645 Q 85 596 175 622 Q 255 574 352 612 Q 430 590 495 636')
      );
      ctx.stroke(
        new Path2D('M 380 688 Q 470 634 575 662 Q 665 612 768 648 Q 842 630 895 674')
      );
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.9;
      ctx.stroke(new Path2D('M 42 660 Q 220 645 462 658'));
      ctx.stroke(new Path2D('M 418 702 Q 635 688 865 700'));
      ctx.stroke(new Path2D('M 110 738 Q 210 704 315 726 Q 405 696 510 734'));
      ctx.restore();
    }

    // 4b. Weather effects (rain, storm, embers, mist, sunbeams, breeze)
    if (weather === 'rain' || weather === 'storm') {
      ctx.save();
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = weather === 'storm' ? 0.9 : 0.7;
      ctx.lineCap = 'round';
      for (const r of rainDrops) {
        const cycle = ((time + r.delay) / r.duration) % 1;
        const fade = Math.sin(cycle * Math.PI);
        const dx = 18 - cycle * 44;
        const dy = -80 + cycle * 240;
        ctx.globalAlpha = r.opacity * 0.45 * fade;
        ctx.beginPath();
        ctx.moveTo(r.x + dx, r.y + dy);
        ctx.lineTo(r.x + dx - r.len * 0.28, r.y + dy + r.len);
        ctx.stroke();
      }
      if (weather === 'storm') {
        const flashPhase = (time % 6.5) / 6.5;
        let flashAlpha = 0;
        if (flashPhase > 0.82 && flashPhase < 0.88) {
          flashAlpha = flashPhase < 0.85 ? 0.16 : flashPhase < 0.865 ? 0.05 : 0.12;
        }
        if (flashAlpha > 0) {
          ctx.globalAlpha = flashAlpha * 2.4;
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = 1.2;
          ctx.stroke(new Path2D('M 655 628 L 622 710 L 656 716 L 612 812'));

          const flashGrad = ctx.createRadialGradient(560, 610, 10, 560, 610, 520);
          flashGrad.addColorStop(0, palette.accent);
          flashGrad.addColorStop(1, 'transparent');
          ctx.globalAlpha = flashAlpha;
          ctx.fillStyle = flashGrad;
          ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        }
      }
      ctx.restore();
    } else if (weather === 'embers') {
      ctx.save();
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      ctx.fillStyle = palette.accent;
      for (const em of embers) {
        const cycle = ((time + em.delay) / em.duration) % 1;
        const fade = Math.sin(cycle * Math.PI);
        const dx = cycle * 10;
        const dy = 24 - cycle * 88;
        ctx.globalAlpha = em.opacity * 0.72 * fade;
        ctx.beginPath();
        ctx.arc(em.x + dx, em.y + dy, em.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (weather === 'mist') {
      ctx.save();
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      const mistWave = Math.sin((time / 16) * Math.PI * 2);
      ctx.translate(mistWave * 18, 0);
      ctx.strokeStyle = palette.strokeMuted;
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.25 + 0.14 * (0.5 + 0.5 * mistWave);
      ctx.stroke(new Path2D('M 90 1168 Q 280 1152 465 1168 T 810 1166'));
      ctx.globalAlpha = 0.22 + 0.1 * (0.5 + 0.5 * mistWave);
      ctx.stroke(new Path2D('M 140 1226 Q 340 1212 520 1228 T 775 1222'));
      ctx.stroke(new Path2D('M 110 1290 Q 320 1278 510 1292 T 800 1288'));
      ctx.restore();
    } else if (weather === 'sunbeams') {
      ctx.save();
      const beamX = celestial === 'sun' ? cx : EXPORT_W * 0.5;
      const beamGrad = ctx.createRadialGradient(
        beamX,
        EXPORT_H * 0.12,
        10,
        beamX,
        EXPORT_H * 0.22,
        EXPORT_W * 0.65
      );
      beamGrad.addColorStop(0, palette.warmAura);
      beamGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin((time / 11) * Math.PI * 2);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, EXPORT_W, EXPORT_H * 0.65);
      ctx.restore();
    } else if (weather === 'breeze') {
      ctx.save();
      ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);
      const breezeWave = Math.sin((time / 16) * Math.PI * 2);
      ctx.translate(breezeWave * 18, 0);
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 0.7;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.24;
      ctx.setLineDash([10, 8]);
      ctx.stroke(new Path2D('M 120 845 Q 250 822 390 842 Q 460 852 510 834'));
      ctx.stroke(new Path2D('M 410 950 Q 545 928 690 946 Q 750 954 790 938'));
      ctx.stroke(new Path2D('M 150 1045 Q 285 1026 420 1044'));
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 5. Bookplate margins
    ctx.save();
    ctx.strokeStyle = palette.stroke;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, EXPORT_W - 28, EXPORT_H - 28);
    ctx.globalAlpha = 0.08;
    ctx.strokeRect(20, 20, EXPORT_W - 40, EXPORT_H - 40);
    ctx.restore();

    // 6. Animated Motif Line Art with Camera Motion
    const cached = sceneCaches.get(scene.id) ?? [];
    const envOpacity = Math.min(1, p / 0.1) * Math.min(1, (1 - p) / 0.08);
    const camScale =
      scene.camera.scaleFrom + (scene.camera.scaleTo - scene.camera.scaleFrom) * p;
    const camPanX =
      ((scene.camera.panXFrom + (scene.camera.panXTo - scene.camera.panXFrom) * p) / 100) *
      EXPORT_W;
    const camPanY =
      ((scene.camera.panYFrom + (scene.camera.panYTo - scene.camera.panYFrom) * p) / 100) *
      EXPORT_H;

    ctx.save();
    ctx.translate(EXPORT_W * 0.5 + camPanX, EXPORT_H * 0.5 + camPanY);
    ctx.scale(camScale, camScale);
    ctx.translate(-EXPORT_W * 0.5, -EXPORT_H * 0.5);
    ctx.scale(EXPORT_W / LOGICAL_W, EXPORT_H / LOGICAL_H);

    // Sanctuary aura behind art
    const artAura = ctx.createRadialGradient(450, 1120, 10, 450, 1120, 340);
    artAura.addColorStop(0, palette.warmAura);
    artAura.addColorStop(1, 'transparent');
    ctx.globalAlpha = Math.max(0.05, envOpacity) * easeOutCubic(p * 1.4);
    ctx.fillStyle = artAura;
    ctx.fillRect(80, 760, 740, 720);

    const isTurbulent = motionMood === 'turbulent';

    for (const item of cached) {
      const s = item.stroke;
      const local = easeOutCubic((p - s.start) / Math.max(0.01, s.end - s.start));
      if (local <= 0.002) continue;

      ctx.save();
      ctx.strokeStyle = resolveTone(s.tone, palette);
      ctx.lineWidth = s.width ?? 1.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha =
        Math.max(0.05, envOpacity) * (s.opacity ?? 0.85) * Math.min(1, local * 1.35);

      if (s.dashed) {
        ctx.setLineDash([4, 7]);
        ctx.globalAlpha *= local;
      } else {
        const drawn = item.length * local;
        ctx.setLineDash([drawn, item.length + 12]);
      }

      if (s.incense) {
        const yOff = Math.sin((time / 9) * Math.PI * 2) * -10;
        ctx.translate(0, yOff);
      } else if (s.wing) {
        const phase = (time / 6.5) * Math.PI * 2;
        const xOff = Math.sin(phase) * 3;
        const yOff = Math.sin(phase) * -4.5;
        ctx.translate(450 + xOff, 1020 + yOff);
        ctx.rotate((Math.sin(phase) * -1.4 * Math.PI) / 180);
        ctx.translate(-450, -1020);
      } else if (s.water) {
        const period = isTurbulent ? 3.1 : 6.5;
        const phase = (time / period) * Math.PI * 2;
        const xOff = Math.sin(phase) * (isTurbulent ? 7 : 4);
        const yOff = Math.cos(phase) * (isTurbulent ? -3.5 : -1.8);
        ctx.translate(xOff, yOff);
      } else if (s.sway) {
        const period = isTurbulent ? 3.4 : 8.0;
        const deg = Math.sin((time / period) * Math.PI * 2) * (isTurbulent ? 2.1 : 1.1);
        ctx.translate(450, 1260);
        ctx.rotate((deg * Math.PI) / 180);
        ctx.translate(-450, -1260);
      }

      ctx.stroke(item.path2d);
      ctx.restore();
    }
    ctx.restore();

    // 6b. Archival paper grain + soft radial edge vignette
    ctx.save();
    ctx.drawImage(grainCanvas, 0, 0);
    const vig = ctx.createRadialGradient(
      EXPORT_W * 0.5,
      EXPORT_H * 0.48,
      EXPORT_W * 0.36,
      EXPORT_W * 0.5,
      EXPORT_H * 0.5,
      EXPORT_H * 0.72
    );
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, palette.isLight ? 'rgba(30,25,21,0.14)' : 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);
    ctx.restore();

    // 7. Scripture Typography Overlay (Upper-middle portrait safe band)
    const isFinalScene = scene.index === program.scenes.length - 1;
    const fadeOut = isFinalScene
      ? 1 - smoothStep(0.92, 1.0, p)
      : 1 - smoothStep(0.86, 0.99, p);

    const refAlpha = smoothStep(0.04, 0.22, p) * fadeOut;
    const refOffset = (1 - smoothStep(0.04, 0.25, p)) * 10;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Reference label with manual letter spacing
    const refY = EXPORT_H * 0.22 + refOffset;
    ctx.globalAlpha = refAlpha;
    ctx.fillStyle = palette.accent;
    ctx.font = '500 18px "Cormorant Garamond", Georgia, serif';
    const spacedRef = scene.reference.split('').join(' ');
    ctx.fillText(spacedRef, EXPORT_W * 0.5, refY);

    let cursorY = refY + 28;
    if (scene.index === 0 && scene.subtitle) {
      ctx.fillStyle = palette.textMuted;
      ctx.font = '400 18px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(scene.subtitle, EXPORT_W * 0.5, cursorY);
      cursorY += 28;
    }

    // Hairline rule
    ctx.globalAlpha = refAlpha * 0.45;
    ctx.fillStyle = palette.stroke;
    ctx.fillRect(EXPORT_W * 0.5 - 30, cursorY + 10, 60, 1);
    cursorY += 32;

    // Scripture verse prose lines
    const maxLineWidth = EXPORT_W - 104;
    let fontSize = 36;
    for (const rawSegs of scene.lines) {
      const segs = normalizeLineSegments(rawSegs);
      while (fontSize > 25) {
        const w = segs.reduce((acc, seg) => {
          ctx.font = `${seg.italic ? 'italic ' : ''}400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
          return acc + ctx.measureText(seg.text).width;
        }, 0);
        if (w <= maxLineWidth) break;
        fontSize -= 2;
      }
    }
    const lineHeight = Math.round(fontSize * 1.36);

    scene.lines.forEach((rawSegments, lineIdx) => {
      const segments = normalizeLineSegments(rawSegments);
      const lineStart = 0.08 + lineIdx * 0.1;
      const lineEnd = lineStart + 0.18;
      const lineAlpha = smoothStep(lineStart, lineEnd, p) * fadeOut;
      const lineY = (1 - smoothStep(lineStart, lineEnd + 0.04, p)) * 12;

      if (lineAlpha <= 0.005) return;

      const measured = segments.map((seg) => {
        ctx.font = `${seg.italic ? 'italic ' : ''}400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
        return { seg, width: ctx.measureText(seg.text).width };
      });

      const totalWidth = measured.reduce((acc, m) => acc + m.width, 0);
      let drawX = EXPORT_W * 0.5 - totalWidth * 0.5;
      const drawY = cursorY + lineIdx * lineHeight + lineY;

      ctx.save();
      ctx.textAlign = 'left';
      for (const item of measured) {
        ctx.globalAlpha = lineAlpha;
        ctx.font = `${item.seg.italic ? 'italic ' : ''}400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillStyle = item.seg.accent ? palette.accent : palette.textPrimary;
        ctx.shadowColor = item.seg.accent ? palette.warmAura : 'transparent';
        ctx.shadowBlur = item.seg.accent ? 14 : 0;
        ctx.fillText(item.seg.text, drawX, drawY);
        drawX += item.width;
      }
      ctx.restore();
    });

    if (isFinalScene) {
      const selahAlpha = smoothStep(0.62, 0.78, p) * fadeOut;
      ctx.globalAlpha = selahAlpha * 0.85;
      ctx.fillStyle = palette.accent;
      ctx.font = '400 17px "Cormorant Garamond", Georgia, serif';
      const selahY = cursorY + scene.lines.length * lineHeight + 24;
      ctx.fillText('S E L A H', EXPORT_W * 0.5, selahY);

      const trimmedSig = signature?.trim();
      if (trimmedSig) {
        ctx.globalAlpha = selahAlpha * 0.68;
        ctx.fillStyle = palette.textMuted;
        ctx.font = '400 15px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(trimmedSig.toUpperCase().split('').join(' '), EXPORT_W * 0.5, selahY + 28);
      }
    }

    ctx.restore();
  };

  return new Promise<ExportVideoResult>((resolve, reject) => {
    let rafId = 0;
    let startTimestamp: number | null = null;
    let prevTime = -0.05;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      audioGraph.dispose();
    };

    const onAbort = () => {
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Video export cancelled', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });

    recorder.onerror = () => {
      signal.removeEventListener('abort', onAbort);
      cleanup();
      reject(new Error('MediaRecorder encountered an error while encoding the video.'));
    };

    recorder.onstop = () => {
      signal.removeEventListener('abort', onAbort);
      cleanup();
      if (signal.aborted) return;
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const slug = program.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      resolve({
        blob,
        filename: `${slug || 'sacred-devotional'}-status.${ext}`,
        ext,
      });
    };

    // Draw initial frame before starting recorder
    renderFrame(0);
    recorder.start(250);

    const step = (now: number) => {
      if (signal.aborted) return;
      if (startTimestamp === null) startTimestamp = now;

      const elapsedSec = (now - startTimestamp) / 1000;
      const clamped = Math.min(program.totalDuration, elapsedSec);

      renderFrame(clamped);
      audioGraph.scheduleAtTime(clamped, prevTime);
      prevTime = clamped;

      onProgress(clamp01(clamped / Math.max(0.1, program.totalDuration)));

      if (elapsedSec >= program.totalDuration + 0.15) {
        onProgress(1);
        recorder.stop();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
  });
}
