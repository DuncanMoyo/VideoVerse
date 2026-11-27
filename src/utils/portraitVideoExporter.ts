import { SacredSoundscape } from '../audio/sacredSoundscape';
import { MOTIF_STROKES, MotifStroke } from '../data/motifPaths';
import { ColorPalette, DevotionalProgram, getSceneAtTime, PsalmScene } from '../data/psalm84';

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
  const strokes = MOTIF_STROKES[scene.motif] ?? MOTIF_STROKES.mountains_watchtower;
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
  voiceBuffers: (AudioBuffer | null)[];
  voiceEnabled: boolean;
  musicEnabled: boolean;
  ambienceEnabled: boolean;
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
  voiceBuffers,
  voiceEnabled,
  musicEnabled,
  ambienceEnabled,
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

  // Precompute stars & path caches for all scenes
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

  const sceneCaches = new Map<string, CachedPath[]>();
  for (const sc of program.scenes) {
    sceneCaches.set(sc.id, buildPathCache(sc));
  }
  const grainCanvas = createGrainOverlay(EXPORT_W, EXPORT_H);

  // Prepare audio mixing stream
  const audioGraph = soundscape.createExportAudioGraph(program, voiceBuffers, {
    voiceEnabled,
    musicEnabled,
    ambienceEnabled,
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

    // Horizon warm aura
    ctx.save();
    ctx.globalAlpha = scene.sky.skyWarmth;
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

    // 2. Stars
    const starAlphaBase = palette.isLight ? scene.sky.starDensity * 0.42 : scene.sky.starDensity;
    const starParallaxX = (globalProgress - 0.5) * -12;
    ctx.save();
    ctx.translate(starParallaxX, 0);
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

    // 3. Crescent moon & astrolabe rings
    const moonX = (scene.sky.moonX / 100) * EXPORT_W;
    const moonY = (scene.sky.moonY / 100) * EXPORT_H;
    const mScale = scene.sky.moonScale * (EXPORT_W / 900);
    ctx.save();
    ctx.translate(moonX, moonY);
    ctx.scale(mScale, mScale);

    const haloGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 76);
    haloGrad.addColorStop(0, palette.warmAura);
    haloGrad.addColorStop(1, 'transparent');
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

    // 4. Slow drifting clouds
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
        const yOff = Math.sin((time / 10) * Math.PI * 2) * -8;
        ctx.translate(0, yOff);
      } else if (s.wing) {
        const yOff = Math.sin((time / 7) * Math.PI * 2) * -3;
        ctx.translate(0, yOff);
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

    // Word-by-word luminous verse prose lines
    const elapsedInScene = Math.max(0, time - scene.startTime);
    const spokenDur = scene.spokenDurationSec ?? Math.max(1.8, dur - 1.45);
    const spokenProgress = clamp01((elapsedInScene - 0.55) / Math.max(0.5, spokenDur));

    const rawLines = scene.lines.map((segments) => {
      const tokens: Array<{ text: string; isSpace: boolean; accent?: boolean; italic?: boolean }> =
        [];
      for (const seg of segments) {
        for (const part of seg.text.split(/(\s+)/)) {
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

    let tokenCursor = 0;
    const fontSize = 36;
    const lineHeight = 49;

    rawLines.forEach((tokens, lineIdx) => {
      const lineStart = 0.08 + lineIdx * 0.1;
      const lineEnd = lineStart + 0.18;
      const lineAlpha = smoothStep(lineStart, lineEnd, p) * fadeOut;
      const lineY = (1 - smoothStep(lineStart, lineEnd + 0.04, p)) * 12;

      const measured = tokens.map((tok) => {
        ctx.font = `${tok.italic ? 'italic ' : ''}400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
        const width = ctx.measureText(tok.text).width;
        if (tok.isSpace) {
          const r = totalWeight > 0 ? tokenCursor / totalWeight : 0;
          return { tok, width, startRatio: r, endRatio: r };
        }
        const w = Math.max(2, tok.text.length);
        const startRatio = totalWeight > 0 ? tokenCursor / totalWeight : 0;
        tokenCursor += w;
        const endRatio = totalWeight > 0 ? tokenCursor / totalWeight : 1;
        return { tok, width, startRatio, endRatio };
      });

      if (lineAlpha <= 0.005) return;

      const totalWidth = measured.reduce((acc, m) => acc + m.width, 0);
      let drawX = EXPORT_W * 0.5 - totalWidth * 0.5;
      const drawY = cursorY + lineIdx * lineHeight + lineY;

      ctx.save();
      ctx.textAlign = 'left';
      for (const item of measured) {
        if (!item.tok.isSpace) {
          let wordOpacity = 1;
          let isActive = false;
          if (voiceEnabled) {
            const sweep = smoothStep(
              Math.max(0, item.startRatio - 0.06),
              Math.min(1, item.endRatio + 0.02),
              spokenProgress
            );
            wordOpacity = 0.46 + 0.54 * sweep;
            isActive =
              spokenProgress >= item.startRatio - 0.04 &&
              spokenProgress <= item.endRatio + 0.08 &&
              spokenProgress > 0.001 &&
              spokenProgress < 0.99;
          }
          ctx.globalAlpha = lineAlpha * wordOpacity;
          ctx.font = `${item.tok.italic ? 'italic ' : ''}400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
          ctx.fillStyle = item.tok.accent ? palette.accent : palette.textPrimary;
          ctx.shadowColor = isActive ? palette.warmAura : 'transparent';
          ctx.shadowBlur = isActive ? 16 : 0;
          ctx.fillText(item.tok.text, drawX, drawY);
        }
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
    const startedScenes = new Set<number>();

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
      audioGraph.scheduleAtTime(clamped, prevTime, startedScenes);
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
