import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { SacredSoundscape } from '../audio/sacredSoundscape';
import {
  buildProgramFromBlueprints,
  COLOR_PALETTES,
  createPsalm84Program,
  DevotionalProgram,
  fitProgramToMaxDuration,
  getSceneAtTime,
  IllustrationMotif,
  PaletteId,
  recalibrateProgramDurations,
  SUGGESTED_VERSES,
  TextSegment,
  TranslationKey,
} from '../data/psalm84';
import { exportPortraitVideo } from '../utils/portraitVideoExporter';
import { CelestialCanvas } from './CelestialCanvas';
import { SceneIllustrations } from './SceneIllustrations';
import { ScriptureOverlay } from './ScriptureOverlay';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

type MaleVoiceName = 'Charon' | 'Fenrir';

interface ComposedSceneResponse {
  label: string;
  reference: string;
  spokenText: string;
  motif: IllustrationMotif;
  lines: TextSegment[][];
}

interface ComposedResponse {
  title: string;
  subtitle: string;
  scenes: ComposedSceneResponse[];
}

export const DevotionalPlayer: React.FC = () => {
  const [translation, setTranslation] = useState<TranslationKey>('ESV');
  const [paletteId, setPaletteId] = useState<PaletteId>('cedar-copper');
  const [maleVoice, setMaleVoice] = useState<MaleVoiceName>('Charon');
  const [maxDurationSec, setMaxDurationSec] = useState<30 | 60>(60);
  const [signature, setSignature] = useState('');

  const [program, setProgram] = useState<DevotionalProgram>(() =>
    fitProgramToMaxDuration(createPsalm84Program('ESV'), 60)
  );
  const [voiceBuffers, setVoiceBuffers] = useState<(AudioBuffer | null)[]>([]);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [verseQuery, setVerseQuery] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [composeError, setComposeError] = useState<string | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [ambienceEnabled, setAmbienceEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastDownloadUrl, setLastDownloadUrl] = useState<{
    url: string;
    filename: string;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrubRef = useRef<HTMLDivElement | null>(null);
  const soundscapeRef = useRef<SacredSoundscape | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const lastRafRef = useRef<number | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  const palette = COLOR_PALETTES[paletteId];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const engine = new SacredSoundscape();
    soundscapeRef.current = engine;
    return () => {
      engine.dispose();
    };
  }, []);

  useEffect(() => {
    soundscapeRef.current?.setProgram(program);
  }, [program]);

  useEffect(() => {
    soundscapeRef.current?.setVoiceEnabled(voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    soundscapeRef.current?.setMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    soundscapeRef.current?.setAmbienceEnabled(ambienceEnabled);
  }, [ambienceEnabled]);

  useEffect(() => {
    return () => {
      if (lastDownloadUrl) {
        URL.revokeObjectURL(lastDownloadUrl.url);
      }
    };
  }, [lastDownloadUrl]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const scheduleHideControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isPlaying) {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 2800);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      setControlsVisible(true);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    } else {
      scheduleHideControls();
    }
  }, [isPlaying, scheduleHideControls]);

  // Generate calm male TTS narration for every scene (batched in pairs to respect rate limits)
  const generateNarrationForProgram = useCallback(
    async (
      targetProgram: DevotionalProgram,
      chosenVoice: MaleVoiceName
    ): Promise<{ updatedProgram: DevotionalProgram; buffers: (AudioBuffer | null)[] }> => {
      setVoiceStatus('loading');
      setVoiceError(null);

      try {
        const engine = soundscapeRef.current;
        if (!engine) throw new Error('Audio engine not initialized');
        await engine.init();

        const results: (AudioBuffer | null)[] = new Array(targetProgram.scenes.length).fill(null);

        for (let i = 0; i < targetProgram.scenes.length; i += 2) {
          const batch = targetProgram.scenes.slice(i, i + 2);
          const batchBuffers = await Promise.all(
            batch.map(async (scene) => {
              const res = await fetch('/api/devotional/voice', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: scene.spokenText,
                  voiceName: chosenVoice,
                }),
              });
              const rawText = await res.text();
              let payload: { audioBase64?: string; error?: string } = {};
              try {
                payload = JSON.parse(rawText);
              } catch {
                payload = { error: rawText || `Server error (${res.status})` };
              }
              if (!res.ok || !payload.audioBase64) {
                throw new Error(payload.error || 'Voice generation failed.');
              }
              return await engine.decodeWavBase64(payload.audioBase64);
            })
          );
          batchBuffers.forEach((buf, offset) => {
            results[i + offset] = buf;
          });
        }

        const durations = results.map((b) => b?.duration);
        const calibrated = recalibrateProgramDurations(targetProgram, durations, maxDurationSec);

        engine.setVoiceBuffers(results);
        engine.setProgram(calibrated);
        setVoiceBuffers(results);
        setProgram(calibrated);
        setVoiceStatus('ready');

        return { updatedProgram: calibrated, buffers: results };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unable to generate voice narration.';
        setVoiceStatus('error');
        setVoiceError(msg);
        return { updatedProgram: targetProgram, buffers: [] };
      }
    },
    [maxDurationSec]
  );

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      lastRafRef.current = null;
      soundscapeRef.current?.setPlayingState(false);
      return;
    }

    soundscapeRef.current?.setPlayingState(true);
    let rafId = 0;

    const tick = (now: number) => {
      if (lastRafRef.current === null) {
        lastRafRef.current = now;
      }
      const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
      lastRafRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= program.totalDuration) {
          setIsPlaying(false);
          setHasFinished(true);
          soundscapeRef.current?.setPlayingState(false);
          return program.totalDuration;
        }
        soundscapeRef.current?.update(next, true, program);
        return next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, program]);

  const startExperience = useCallback(
    async (withVoice = true) => {
      setIsMuted(false);
      setVoiceEnabled(withVoice);
      await soundscapeRef.current?.init();

      if (withVoice && voiceStatus !== 'ready') {
        await generateNarrationForProgram(program, maleVoice);
      }

      soundscapeRef.current?.setMuted(false);
      soundscapeRef.current?.resetTimeline(0);
      setHasStarted(true);
      setHasFinished(false);
      setCurrentTime(0);
      setIsPlaying(true);
    },
    [generateNarrationForProgram, maleVoice, program, voiceStatus]
  );

  const togglePlay = useCallback(async () => {
    if (!hasStarted) {
      await startExperience(voiceEnabled);
      return;
    }
    if (hasFinished) {
      soundscapeRef.current?.resetTimeline(0);
      setCurrentTime(0);
      setHasFinished(false);
      setIsPlaying(true);
      return;
    }
    await soundscapeRef.current?.init();
    setIsPlaying((p) => !p);
  }, [hasFinished, hasStarted, startExperience, voiceEnabled]);

  const seekTo = useCallback(
    async (time: number) => {
      const clamped = Math.max(0, Math.min(time, Math.max(0.05, program.totalDuration - 0.05)));
      await soundscapeRef.current?.init();
      soundscapeRef.current?.resetTimeline(clamped);
      setHasStarted(true);
      setHasFinished(false);
      setCurrentTime(clamped);
    },
    [program.totalDuration]
  );

  const handleRestart = useCallback(async () => {
    await seekTo(0);
    setIsPlaying(true);
  }, [seekTo]);

  const toggleMute = useCallback(async () => {
    await soundscapeRef.current?.init();
    setIsMuted((prev) => {
      const next = !prev;
      soundscapeRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  }, []);

  // Compose custom verse request via Gemini
  const handleComposeVerse = useCallback(
    async (requestedQuery?: string) => {
      const q = (requestedQuery ?? verseQuery).trim();
      if (!q) return;

      setIsPlaying(false);
      setComposeError(null);
      setVoiceError(null);
      setIsComposing(true);
      setExportError(null);

      try {
        await soundscapeRef.current?.init();

        if (q.toLowerCase() === 'psalm 84:1-3' || q.toLowerCase() === 'psalm 84:1–3') {
          const fresh = fitProgramToMaxDuration(createPsalm84Program(translation), maxDurationSec);
          setProgram(fresh);
          setVoiceBuffers([]);
          setVoiceStatus('idle');
          setCurrentTime(0);
          setHasStarted(true);
          setHasFinished(false);
          setIsComposing(false);
          if (voiceEnabled) {
            await generateNarrationForProgram(fresh, maleVoice);
          }
          soundscapeRef.current?.resetTimeline(0);
          setIsPlaying(true);
          return;
        }

        const res = await fetch('/api/devotional/compose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, translation, maxDurationSec }),
        });
        const rawText = await res.text();
        let data: (ComposedResponse & { error?: string }) | null = null;
        try {
          data = JSON.parse(rawText) as ComposedResponse & { error?: string };
        } catch {
          throw new Error(rawText || `Server error (${res.status}) while composing Scripture.`);
        }
        if (!res.ok || !data?.scenes?.length) {
          throw new Error(data?.error || 'Unable to compose that Scripture passage.');
        }

        const blueprints = data.scenes.map((sc, idx) => ({
          id: `custom-${idx}`,
          label: sc.label,
          reference: sc.reference,
          subtitle: idx === 0 ? data.subtitle : undefined,
          spokenText: sc.spokenText,
          motif: sc.motif,
          duration: maxDurationSec <= 30 ? 5.2 : 7.0,
          lines: sc.lines,
        }));

        const nextProg = fitProgramToMaxDuration(
          buildProgramFromBlueprints(data.title, data.subtitle, translation, blueprints),
          maxDurationSec
        );

        setProgram(nextProg);
        setVoiceBuffers([]);
        setVoiceStatus('idle');
        setCurrentTime(0);
        setHasStarted(true);
        setHasFinished(false);
        setIsComposing(false);

        if (voiceEnabled) {
          await generateNarrationForProgram(nextProg, maleVoice);
        }
        soundscapeRef.current?.resetTimeline(0);
        setIsPlaying(true);
      } catch (err: unknown) {
        setComposeError(
          err instanceof Error ? err.message : 'Something went wrong composing this passage.'
        );
        setIsComposing(false);
      }
    },
    [generateNarrationForProgram, maleVoice, maxDurationSec, translation, verseQuery, voiceEnabled]
  );

  const handleMaxDurationChange = (nextCap: 30 | 60) => {
    setMaxDurationSec(nextCap);
    setIsPlaying(false);
    setCurrentTime(0);
    if (voiceBuffers.length > 0) {
      const durations = voiceBuffers.map((b) => b?.duration);
      setProgram((prev) => recalibrateProgramDurations(prev, durations, nextCap));
    } else if (program.title.startsWith('Psalm 84')) {
      setProgram(fitProgramToMaxDuration(createPsalm84Program(translation), nextCap));
    } else {
      setProgram((prev) => fitProgramToMaxDuration(prev, nextCap));
    }
  };

  // Switch translation on default Psalm 84 smoothly
  const handleTranslationChange = async (nextTrans: TranslationKey) => {
    if (nextTrans === translation) return;
    setTranslation(nextTrans);
    if (program.title.startsWith('Psalm 84')) {
      setIsPlaying(false);
      const fresh = createPsalm84Program(nextTrans);
      setProgram(fresh);
      setVoiceBuffers([]);
      setVoiceStatus('idle');
      setCurrentTime(0);
      if (hasStarted) {
        await generateNarrationForProgram(fresh, maleVoice);
      }
    }
  };

  const handleVoiceActorChange = async (nextVoice: MaleVoiceName) => {
    if (nextVoice === maleVoice) return;
    setMaleVoice(nextVoice);
    if (voiceStatus === 'ready' || hasStarted) {
      setIsPlaying(false);
      await generateNarrationForProgram(program, nextVoice);
      soundscapeRef.current?.resetTimeline(0);
      setCurrentTime(0);
    }
  };

  // Export 9:16 WhatsApp Status video
  const handleDownloadVideo = async () => {
    if (!soundscapeRef.current) return;
    setIsPlaying(false);
    setExportError(null);
    setExportProgress(0);
    setIsExporting(true);

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      let activeProgram = program;
      let activeBuffers = voiceBuffers;

      if (voiceEnabled && voiceStatus !== 'ready') {
        const res = await generateNarrationForProgram(program, maleVoice);
        activeProgram = res.updatedProgram;
        activeBuffers = res.buffers;
      }

      if (controller.signal.aborted) return;

      const result = await exportPortraitVideo({
        program: activeProgram,
        palette,
        soundscape: soundscapeRef.current,
        voiceBuffers: activeBuffers,
        voiceEnabled,
        musicEnabled,
        ambienceEnabled,
        signature,
        onProgress: (ratio) => setExportProgress(ratio),
        signal: controller.signal,
      });

      const url = URL.createObjectURL(result.blob);
      setLastDownloadUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url, filename: result.filename };
      });

      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err: unknown) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setExportError(
          err instanceof Error ? err.message : 'Unable to export video in this browser.'
        );
      }
    } finally {
      setIsExporting(false);
      exportAbortRef.current = null;
    }
  };

  const cancelExport = () => {
    exportAbortRef.current?.abort();
    setIsExporting(false);
  };

  const currentScene = useMemo(
    () => getSceneAtTime(program, currentTime),
    [program, currentTime]
  );

  const sceneProgress = useMemo(() => {
    const dur = Math.max(0.1, currentScene.endTime - currentScene.startTime);
    return Math.max(0, Math.min(1, (currentTime - currentScene.startTime) / dur));
  }, [currentScene, currentTime]);

  const globalProgress = currentTime / Math.max(0.1, program.totalDuration);

  // Keyboard shortcuts (when not typing in verse input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        void togglePlay();
      } else if (e.code === 'KeyM') {
        void toggleMute();
      } else if (e.code === 'KeyF') {
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleFullscreen, toggleMute, togglePlay]);

  const handleScrubPointer = (clientX: number) => {
    if (!scrubRef.current) return;
    const rect = scrubRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    void seekTo(ratio * program.totalDuration);
  };

  return (
    <div className="min-h-screen w-full bg-[#060B0A] text-[#F4EFE6] flex flex-col">
      {/* Top Masthead (Clean 3-zone contract) */}
      <header className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 pt-5 pb-4 flex items-center justify-between gap-8 border-b border-[#D0966B]/15">
        <div className="font-serif text-lg sm:text-xl tracking-[0.04em] text-[#F4EFE6] whitespace-nowrap shrink-0">
          Sacred Status Studio
        </div>

        <nav className="hidden md:flex items-center gap-6 font-serif text-xs uppercase tracking-[0.2em] text-[#F4EFE6]/60">
          {SUGGESTED_VERSES.slice(0, 4).map((ref) => (
            <button
              key={ref}
              type="button"
              onClick={() => {
                setVerseQuery(ref);
                void handleComposeVerse(ref);
              }}
              className="hover:text-[#E7B188] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ref}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadVideo()}
            disabled={isExporting || isComposing}
            className="inline-flex items-center gap-2 border border-[#D0966B]/60 bg-[#D0966B]/15 px-4 py-2 font-serif text-xs uppercase tracking-[0.16em] text-[#F4EFE6] hover:bg-[#D0966B]/25 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#E7B188]" />
            Download Status
          </button>
        </div>
      </header>

      {/* Main Two-Column Portrait Studio */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 sm:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: 9:16 Portrait WhatsApp Status Stage */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div
            ref={stageRef}
            onMouseMove={scheduleHideControls}
            onTouchStart={scheduleHideControls}
            className={`relative overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.72)] ${
              isFullscreen
                ? 'h-screen w-screen flex items-center justify-center bg-[#060B0A]'
                : 'w-full max-w-[390px] aspect-[9/16]'
            }`}
          >
            <div
              className={`relative overflow-hidden ${
                isFullscreen ? 'h-full max-w-full aspect-[9/16]' : 'h-full w-full'
              }`}
              style={{ backgroundColor: palette.bgDeep }}
            >
              <CelestialCanvas
                scene={currentScene}
                globalProgress={globalProgress}
                palette={palette}
              />

              <SceneIllustrations
                scene={currentScene}
                sceneProgress={hasStarted ? sceneProgress : 0.75}
                palette={palette}
                reducedMotion={reducedMotion}
              />

              {hasStarted && !hasFinished && (
                <ScriptureOverlay
                  scene={currentScene}
                  sceneProgress={sceneProgress}
                  elapsedInScene={Math.max(0, currentTime - currentScene.startTime)}
                  isFinalScene={currentScene.index === program.scenes.length - 1}
                  palette={palette}
                  voiceEnabled={voiceEnabled}
                  signature={signature}
                  reducedMotion={reducedMotion}
                />
              )}

              {/* Initial Contemplative Cover Overlay */}
              {!hasStarted && (
                <div
                  className="absolute inset-0 z-20 flex flex-col items-center justify-start pt-[24%] px-6 text-center"
                  style={{
                    background: `linear-gradient(to bottom, ${palette.scrimTop} 0%, transparent 58%)`,
                  }}
                >
                  <p
                    className="font-serif text-[10px] sm:text-[11px] uppercase tracking-[0.32em]"
                    style={{ color: palette.accent }}
                  >
                    {program.title}
                  </p>
                  <div
                    className="my-3 h-px w-10"
                    style={{ backgroundColor: palette.stroke, opacity: 0.45 }}
                    aria-hidden="true"
                  />
                  <h1
                    className="font-serif text-2xl sm:text-[1.75rem] font-light leading-snug text-balance"
                    style={{ color: palette.textPrimary }}
                  >
                    How Lovely Is Your{' '}
                    <span className="italic" style={{ color: palette.accent }}>
                      Dwelling Place
                    </span>
                  </h1>
                  <p
                    className="mt-2 font-serif text-xs tracking-[0.12em]"
                    style={{ color: palette.textMuted }}
                  >
                    9:16 WhatsApp Status · Calm Male Voice
                  </p>

                  <button
                    type="button"
                    onClick={() => void startExperience(true)}
                    disabled={voiceStatus === 'loading'}
                    className="mt-7 inline-flex items-center gap-2.5 border px-5 py-2.5 font-serif text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderColor: palette.stroke,
                      backgroundColor: palette.isLight
                        ? 'rgba(255,255,255,0.55)'
                        : 'rgba(9,18,16,0.72)',
                      color: palette.textPrimary,
                    }}
                  >
                    {voiceStatus === 'loading' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Play className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                    )}
                    {voiceStatus === 'loading' ? 'Preparing Voice…' : 'Begin with Voice'}
                  </button>
                </div>
              )}

              {/* Finished Overlay */}
              {hasFinished && (
                <div
                  className="absolute inset-0 z-20 flex flex-col items-center justify-start pt-[26%] px-6 text-center"
                  style={{ backgroundColor: palette.scrimTop }}
                >
                  <p
                    className="font-serif text-[10px] uppercase tracking-[0.34em]"
                    style={{ color: palette.accent }}
                  >
                    {program.title} · SELAH
                  </p>
                  <div
                    className="my-3 h-px w-10"
                    style={{ backgroundColor: palette.stroke, opacity: 0.45 }}
                    aria-hidden="true"
                  />
                  <p
                    className="font-serif text-xl font-light italic leading-relaxed text-balance"
                    style={{ color: palette.textPrimary }}
                  >
                    Ready to share on WhatsApp Status
                  </p>
                  <div className="mt-6 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleRestart()}
                      className="inline-flex items-center gap-2 border px-4 py-2 font-serif text-xs uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap shrink-0"
                      style={{
                        borderColor: palette.stroke,
                        color: palette.textPrimary,
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                      Replay
                    </button>
                  </div>
                </div>
              )}

              {/* Compact Portrait Transport Bar */}
              {hasStarted && (
                <div
                  className={`absolute inset-x-0 bottom-0 z-30 px-4 pb-3 pt-8 transition-opacity duration-500 ${
                    controlsVisible || !isPlaying
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                  style={{
                    background: `linear-gradient(to top, ${palette.scrimBottom} 0%, transparent 100%)`,
                  }}
                >
                  <div
                    ref={scrubRef}
                    role="slider"
                    aria-label="Timeline"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(program.totalDuration)}
                    aria-valuenow={Math.round(currentTime)}
                    tabIndex={0}
                    onClick={(e) => handleScrubPointer(e.clientX)}
                    className="mb-2.5 flex h-4 items-center cursor-pointer group"
                  >
                    <div className="relative h-[2px] w-full bg-white/20">
                      <div
                        className="absolute inset-y-0 left-0"
                        style={{
                          width: `${(globalProgress * 100).toFixed(2)}%`,
                          backgroundColor: palette.accent,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[#F4EFE6]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void togglePlay()}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        className="flex h-7 w-7 items-center justify-center hover:opacity-80 cursor-pointer"
                      >
                        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleRestart()}
                        aria-label="Restart"
                        className="flex h-7 w-7 items-center justify-center hover:opacity-80 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleMute()}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        className="flex h-7 w-7 items-center justify-center hover:opacity-80 cursor-pointer"
                      >
                        {isMuted ? (
                          <VolumeX className="h-3.5 w-3.5 opacity-55" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <span className="font-serif text-xs tabular-nums opacity-80 whitespace-nowrap">
                        {formatTime(currentTime)} / {formatTime(program.totalDuration)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void toggleFullscreen()}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                      className="flex h-7 w-7 items-center justify-center hover:opacity-80 cursor-pointer"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <p className="mt-3 font-serif text-xs tracking-[0.1em] text-[#F4EFE6]/50 text-center">
            9:16 Portrait · {Math.round(program.totalDuration)}s · {palette.name}
          </p>
        </div>

        {/* RIGHT COLUMN: Verse Request, Voice, Palette & Export Controls */}
        <div className="lg:col-span-7 flex flex-col gap-7">
          {/* 1. Request a Bible Verse */}
          <section className="border border-[#D0966B]/20 bg-[#0B1412] p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-3">
              <h2 className="font-serif text-lg sm:text-xl font-normal text-[#F4EFE6]">
                01. Request Any Scripture Passage
              </h2>
              <div className="flex items-center gap-2 font-serif text-xs uppercase tracking-[0.16em] text-[#F4EFE6]/55">
                <button
                  type="button"
                  onClick={() => void handleTranslationChange('ESV')}
                  className={`cursor-pointer ${
                    translation === 'ESV' ? 'text-[#E7B188]' : 'hover:text-[#F4EFE6]'
                  }`}
                >
                  ESV
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => void handleTranslationChange('KJV')}
                  className={`cursor-pointer ${
                    translation === 'KJV' ? 'text-[#E7B188]' : 'hover:text-[#F4EFE6]'
                  }`}
                >
                  KJV
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleComposeVerse();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={verseQuery}
                onChange={(e) => setVerseQuery(e.target.value)}
                placeholder="Enter a reference (e.g. Psalm 23:1-3, Isaiah 40:31) or paste a verse..."
                className="flex-1 border border-[#D0966B]/25 bg-[#060B0A] px-4 py-2.5 font-serif text-base text-[#F4EFE6] placeholder:text-[#F4EFE6]/35 focus:border-[#E7B188] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isComposing || !verseQuery.trim()}
                className="inline-flex items-center justify-center gap-2 border border-[#D0966B]/60 bg-[#D0966B]/20 px-5 py-2.5 font-serif text-xs uppercase tracking-[0.16em] text-[#F4EFE6] hover:bg-[#D0966B]/30 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isComposing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E7B188]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#E7B188]" />
                )}
                {isComposing ? 'Composing…' : 'Create Video'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-serif text-xs text-[#F4EFE6]/55">
              <span>Try:</span>
              {SUGGESTED_VERSES.map((ref, idx) => (
                <React.Fragment key={ref}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => {
                      setVerseQuery(ref);
                      void handleComposeVerse(ref);
                    }}
                    className="hover:text-[#E7B188] transition-colors cursor-pointer underline-offset-4 hover:underline"
                  >
                    {ref}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {composeError && (
              <p className="mt-3 font-serif text-sm text-[#E8A598]">{composeError}</p>
            )}
          </section>

          {/* 2. Color Scheme & Calm Male Voice Settings */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Color Palette Selector */}
            <div className="border border-[#D0966B]/20 bg-[#0B1412] p-5">
              <h2 className="font-serif text-base font-normal text-[#F4EFE6] mb-3">
                02. Color Scheme
              </h2>
              <div className="flex flex-col gap-2">
                {Object.values(COLOR_PALETTES).map((pal) => {
                  const active = pal.id === paletteId;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => setPaletteId(pal.id)}
                      className={`flex items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E7B188]/70 bg-[#D0966B]/12'
                          : 'border-[#D0966B]/15 hover:border-[#D0966B]/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-serif text-sm text-[#F4EFE6]">{pal.name}</div>
                        <div className="font-serif text-xs text-[#F4EFE6]/55 truncate">
                          {pal.subtitle}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span
                          className="h-4 w-4 border border-white/20"
                          style={{ backgroundColor: pal.bgDeep }}
                        />
                        <span
                          className="h-4 w-4 border border-white/20"
                          style={{ backgroundColor: pal.accent }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calm Male Voice & Audio Mix */}
            <div className="border border-[#D0966B]/20 bg-[#0B1412] p-5 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-base font-normal text-[#F4EFE6] mb-3">
                  03. Calm Male Voice &amp; Score
                </h2>

                <div className="flex items-center gap-2 mb-3">
                  {(['Charon', 'Fenrir'] as MaleVoiceName[]).map((voice) => (
                    <button
                      key={voice}
                      type="button"
                      onClick={() => void handleVoiceActorChange(voice)}
                      className={`flex-1 border px-3 py-2 font-serif text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                        maleVoice === voice
                          ? 'border-[#E7B188]/70 bg-[#D0966B]/15 text-[#F4EFE6]'
                          : 'border-[#D0966B]/20 text-[#F4EFE6]/65 hover:text-[#F4EFE6]'
                      }`}
                    >
                      {voice === 'Charon' ? 'Charon · Deep' : 'Fenrir · Warm'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className={`inline-flex items-center justify-center gap-1.5 border px-2.5 py-2 font-serif text-xs tracking-[0.06em] cursor-pointer transition-colors whitespace-nowrap ${
                      voiceEnabled
                        ? 'border-[#D0966B]/50 text-[#E7B188]'
                        : 'border-[#D0966B]/15 text-[#F4EFE6]/45'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => setMusicEnabled((m) => !m)}
                    className={`inline-flex items-center justify-center gap-1.5 border px-2.5 py-2 font-serif text-xs tracking-[0.06em] cursor-pointer transition-colors whitespace-nowrap ${
                      musicEnabled
                        ? 'border-[#D0966B]/50 text-[#E7B188]'
                        : 'border-[#D0966B]/15 text-[#F4EFE6]/45'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5" />
                    Piano
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmbienceEnabled((a) => !a)}
                    className={`inline-flex items-center justify-center gap-1.5 border px-2.5 py-2 font-serif text-xs tracking-[0.06em] cursor-pointer transition-colors whitespace-nowrap ${
                      ambienceEnabled
                        ? 'border-[#D0966B]/50 text-[#E7B188]'
                        : 'border-[#D0966B]/15 text-[#F4EFE6]/45'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" />
                    SFX
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-[#D0966B]/15 flex items-center justify-between gap-3">
                <span className="font-serif text-xs text-[#F4EFE6]/60">
                  {voiceStatus === 'loading' && 'Generating male voice…'}
                  {voiceStatus === 'ready' && `Voice ready (${maleVoice})`}
                  {voiceStatus === 'idle' && 'Voice generates on play or download'}
                  {voiceStatus === 'error' && 'Voice unavailable'}
                </span>
                <button
                  type="button"
                  onClick={() => void generateNarrationForProgram(program, maleVoice)}
                  disabled={voiceStatus === 'loading'}
                  className="font-serif text-xs uppercase tracking-[0.14em] text-[#E7B188] hover:underline disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {voiceStatus === 'ready' ? 'Regenerate' : 'Generate Voice'}
                </button>
              </div>
              {voiceError && (
                <p className="mt-2 font-serif text-xs text-[#E8A598]">{voiceError}</p>
              )}
            </div>
          </section>

          {/* 3. Downloadable WhatsApp Status Export Panel */}
          <section className="border border-[#D0966B]/25 bg-[#0B1412] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-normal text-[#F4EFE6]">
                  04. Download for WhatsApp Status
                </h2>
                <p className="mt-1 font-serif text-xs sm:text-sm text-[#F4EFE6]/60">
                  720×1280 portrait video (up to 60s max) with voice, piano, and background SFX.
                </p>
              </div>

              {!isExporting ? (
                <button
                  type="button"
                  onClick={() => void handleDownloadVideo()}
                  disabled={isComposing}
                  className="inline-flex items-center justify-center gap-2.5 border border-[#E7B188]/70 bg-[#D0966B]/20 px-5 py-2.5 font-serif text-xs uppercase tracking-[0.18em] text-[#F4EFE6] hover:bg-[#D0966B]/35 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-[#E7B188]" />
                  Export Video
                </button>
              ) : (
                <button
                  type="button"
                  onClick={cancelExport}
                  className="inline-flex items-center justify-center gap-2 border border-[#E8A598]/60 px-4 py-2 font-serif text-xs uppercase tracking-[0.16em] text-[#E8A598] hover:bg-[#E8A598]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
              )}
            </div>

            {/* Duration Cap & Optional Closing Signature */}
            <div className="mt-4 pt-4 border-t border-[#D0966B]/15 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block font-serif text-xs uppercase tracking-[0.16em] text-[#F4EFE6]/60 mb-1.5">
                  Status Duration Cap
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([30, 60] as const).map((cap) => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => handleMaxDurationChange(cap)}
                      className={`border px-3 py-2 font-serif text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                        maxDurationSec === cap
                          ? 'border-[#E7B188]/70 bg-[#D0966B]/15 text-[#F4EFE6]'
                          : 'border-[#D0966B]/20 text-[#F4EFE6]/60 hover:text-[#F4EFE6]'
                      }`}
                    >
                      {cap === 30 ? '30s Trim' : '60s Max'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="closing-signature"
                  className="block font-serif text-xs uppercase tracking-[0.16em] text-[#F4EFE6]/60 mb-1.5"
                >
                  Closing Signature (Optional)
                </label>
                <input
                  id="closing-signature"
                  type="text"
                  maxLength={48}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="e.g. Grace & Peace · Morning Prayer"
                  className="w-full border border-[#D0966B]/25 bg-[#060B0A] px-3 py-2 font-serif text-sm text-[#F4EFE6] placeholder:text-[#F4EFE6]/35 focus:border-[#E7B188] focus:outline-none"
                />
              </div>
            </div>

            {isExporting && (
              <div className="mt-4">
                <div className="flex items-center justify-between font-serif text-xs text-[#E7B188] mb-1.5 tabular-nums">
                  <span>Rendering 9:16 video with audio…</span>
                  <span>{Math.round(exportProgress * 100)}%</span>
                </div>
                <div className="h-1 w-full bg-[#F4EFE6]/15">
                  <div
                    className="h-full bg-[#E7B188] transition-all duration-150"
                    style={{ width: `${Math.round(exportProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {lastDownloadUrl && !isExporting && (
              <div className="mt-4 pt-3 border-t border-[#D0966B]/15 flex items-center justify-between gap-4 font-serif text-xs text-[#F4EFE6]/75">
                <span>Video ready: {lastDownloadUrl.filename}</span>
                <a
                  href={lastDownloadUrl.url}
                  download={lastDownloadUrl.filename}
                  className="text-[#E7B188] uppercase tracking-[0.16em] hover:underline whitespace-nowrap shrink-0"
                >
                  Save Again
                </a>
              </div>
            )}

            {exportError && (
              <p className="mt-3 font-serif text-xs text-[#E8A598]">{exportError}</p>
            )}
          </section>

          {/* 4. Scene Breakdown Index */}
          <section className="border-t border-[#D0966B]/15 pt-5">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="font-serif text-base font-normal text-[#F4EFE6]">
                {program.title}
              </h2>
              <span className="font-serif text-xs text-[#F4EFE6]/50 tabular-nums">
                {program.scenes.length} scenes · {formatTime(program.totalDuration)}
              </span>
            </div>

            <div className="divide-y divide-[#D0966B]/10">
              {program.scenes.map((sc) => {
                const active = hasStarted && currentScene.id === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      void seekTo(sc.startTime + 0.05);
                      setIsPlaying(true);
                    }}
                    className={`w-full py-3 px-2 text-left flex items-baseline justify-between gap-4 transition-colors cursor-pointer ${
                      active ? 'bg-[#D0966B]/10' : 'hover:bg-[#D0966B]/[0.04]'
                    }`}
                  >
                    <span
                      className={`font-serif text-xs uppercase tracking-[0.18em] shrink-0 w-28 ${
                        active ? 'text-[#E7B188]' : 'text-[#D0966B]/65'
                      }`}
                    >
                      0{sc.index + 1} · {sc.label}
                    </span>
                    <span className="flex-1 font-serif text-sm text-[#F4EFE6]/80 truncate">
                      {sc.spokenText}
                    </span>
                    <span className="font-serif text-xs text-[#F4EFE6]/45 tabular-nums shrink-0">
                      {formatTime(sc.startTime)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
