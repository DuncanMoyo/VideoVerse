import { DevotionalProgram, PsalmScene, SoundCueKind } from '../data/psalm84';

type CueKind = 'piano' | 'pad' | 'harp' | SoundCueKind;

export type SoundscapeMode = 'nature-focus' | 'balanced';

interface MusicalCue {
  time: number;
  kind: CueKind;
  frequencies: number[];
  duration: number;
  gain: number;
}

const N = {
  D2: 73.42,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  A5: 880.0,
};

function defaultSoundCuesForScene(scene: PsalmScene) {
  switch (scene.motif) {
    case 'temple_courts':
      return [
        { kind: 'chime' as const, intensity: 'present' as const, timing: 'start' as const },
        { kind: 'rustle' as const, intensity: 'soft' as const, timing: 'throughout' as const },
      ];
    case 'pilgrim_path_river':
      return [
        { kind: 'footsteps' as const, intensity: 'medium' as const, timing: 'start' as const },
        { kind: 'water' as const, intensity: 'present' as const, timing: 'throughout' as const },
      ];
    case 'celestial_radiance':
      return [
        { kind: 'gust' as const, intensity: 'soft' as const, timing: 'start' as const },
        { kind: 'bird' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'sparrow_swallow_nest':
      return [
        { kind: 'bird' as const, intensity: 'present' as const, timing: 'start' as const },
        { kind: 'flutter' as const, intensity: 'present' as const, timing: 'middle' as const },
        { kind: 'rustle' as const, intensity: 'soft' as const, timing: 'throughout' as const },
      ];
    case 'sacred_altar':
      return [
        { kind: 'fire' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'chime' as const, intensity: 'medium' as const, timing: 'start' as const },
      ];
    case 'mountains_watchtower':
      return [
        { kind: 'gust' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'horn' as const, intensity: 'soft' as const, timing: 'middle' as const },
      ];
    case 'shepherd_pastures':
      return [
        { kind: 'water' as const, intensity: 'medium' as const, timing: 'throughout' as const },
        { kind: 'rustle' as const, intensity: 'medium' as const, timing: 'start' as const },
        { kind: 'dove' as const, intensity: 'soft' as const, timing: 'middle' as const },
      ];
    case 'olive_grove':
      return [
        { kind: 'rustle' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'crickets' as const, intensity: 'soft' as const, timing: 'middle' as const },
      ];
    case 'eagle_soaring':
      return [
        { kind: 'gust' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'flutter' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'still_waters':
      return [
        { kind: 'water' as const, intensity: 'medium' as const, timing: 'throughout' as const },
        { kind: 'crickets' as const, intensity: 'soft' as const, timing: 'middle' as const },
      ];
    case 'stormy_sea_boat':
      return [
        { kind: 'waves' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'thunder' as const, intensity: 'medium' as const, timing: 'start' as const },
        { kind: 'rain' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'lantern_path':
      return [
        { kind: 'footsteps' as const, intensity: 'medium' as const, timing: 'start' as const },
        { kind: 'fire' as const, intensity: 'soft' as const, timing: 'throughout' as const },
        { kind: 'crickets' as const, intensity: 'medium' as const, timing: 'throughout' as const },
      ];
    case 'yoke_and_rest':
      return [
        { kind: 'rustle' as const, intensity: 'medium' as const, timing: 'throughout' as const },
        { kind: 'dove' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'cross_dawn':
      return [
        { kind: 'gust' as const, intensity: 'medium' as const, timing: 'throughout' as const },
        { kind: 'chime' as const, intensity: 'soft' as const, timing: 'start' as const },
      ];
    case 'vine_and_branches':
      return [
        { kind: 'rustle' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'bird' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'wheat_harvest':
      return [
        { kind: 'rustle' as const, intensity: 'present' as const, timing: 'throughout' as const },
        { kind: 'gust' as const, intensity: 'soft' as const, timing: 'middle' as const },
      ];
    case 'open_scroll_dove':
      return [
        { kind: 'dove' as const, intensity: 'present' as const, timing: 'start' as const },
        { kind: 'flutter' as const, intensity: 'medium' as const, timing: 'middle' as const },
      ];
    case 'shield_and_fortress':
      return [
        { kind: 'horn' as const, intensity: 'medium' as const, timing: 'start' as const },
        { kind: 'gust' as const, intensity: 'medium' as const, timing: 'throughout' as const },
      ];
  }
}

function buildDynamicScore(program: DevotionalProgram): MusicalCue[] {
  const cues: MusicalCue[] = [];
  const chords = [
    [N.D2, N.A2, N.Fs3],
    [N.B2, N.Fs3, N.D3],
    [N.A2, N.E3, N.Cs4],
    [N.G3 / 2, N.D3, N.B3],
    [N.D2, N.A2, N.D3, N.Fs3],
  ];
  const pianoNotes = [
    [N.D3, N.A3, N.E4, N.Fs4],
    [N.B2, N.Fs3, N.D4, N.E4],
    [N.A2, N.E3, N.Cs4, N.A4],
    [N.G3, N.D4, N.B4, N.A4],
    [N.D3, N.A3, N.E4, N.Fs4, N.D4],
  ];

  program.scenes.forEach((scene, idx) => {
    const dur = Math.max(4, scene.endTime - scene.startTime);
    const padChord = chords[idx % chords.length];
    const notes = pianoNotes[idx % pianoNotes.length];

    cues.push({
      time: scene.startTime + 0.15,
      kind: 'pad',
      frequencies: padChord,
      duration: dur + 1.2,
      gain: idx === 2 ? 0.08 : 0.065,
    });

    const step = dur / Math.max(3, notes.length);
    notes.forEach((freq, nIdx) => {
      cues.push({
        time: scene.startTime + 0.45 + nIdx * step,
        kind: 'piano',
        frequencies: [freq],
        duration: 4.5,
        gain: 0.072,
      });
    });

    if (scene.motif === 'celestial_radiance') {
      cues.push({
        time: scene.startTime + 0.75,
        kind: 'harp',
        frequencies: [N.A4, N.Cs5, N.E5, N.A5],
        duration: 3.4,
        gain: 0.032,
      });
    }

    const activeSoundCues =
      scene.soundCues && scene.soundCues.length > 0
        ? scene.soundCues
        : defaultSoundCuesForScene(scene);

    activeSoundCues.forEach((scCue, cIdx) => {
      const intensityMult =
        scCue.intensity === 'present' ? 1.3 : scCue.intensity === 'soft' ? 0.72 : 1.0;

      let offset = 0.35;
      if (scCue.timing === 'middle') offset = dur * 0.42;
      else if (scCue.timing === 'start') offset = 0.3 + cIdx * 0.25;
      else offset = 0.2 + cIdx * 0.18;

      const startTime = scene.startTime + Math.min(dur - 1.2, offset);
      const span =
        scCue.timing === 'throughout'
          ? Math.max(3.2, dur - 0.5)
          : Math.max(1.8, dur * 0.55);

      switch (scCue.kind) {
        case 'bird':
          cues.push({
            time: startTime,
            kind: 'bird',
            frequencies: cIdx % 2 === 0 ? [1760, 2093, 1975] : [2217, 2637, 2349, 2093],
            duration: 1.5,
            gain: 0.028 * intensityMult,
          });
          break;
        case 'dove':
          cues.push({
            time: startTime,
            kind: 'dove',
            frequencies: [440, 392],
            duration: 2.2,
            gain: 0.034 * intensityMult,
          });
          break;
        case 'water':
          cues.push({
            time: startTime,
            kind: 'water',
            frequencies: [480, 820],
            duration: span,
            gain: 0.042 * intensityMult,
          });
          break;
        case 'waves':
          cues.push({
            time: startTime,
            kind: 'waves',
            frequencies: [220, 620],
            duration: Math.max(4.0, span),
            gain: 0.058 * intensityMult,
          });
          break;
        case 'rain':
          cues.push({
            time: startTime,
            kind: 'rain',
            frequencies: [1400, 2800],
            duration: span,
            gain: 0.044 * intensityMult,
          });
          break;
        case 'thunder':
          cues.push({
            time: startTime,
            kind: 'thunder',
            frequencies: [65, 130],
            duration: Math.min(4.8, Math.max(3.0, span)),
            gain: 0.068 * intensityMult,
          });
          break;
        case 'chime':
          cues.push({
            time: startTime,
            kind: 'chime',
            frequencies: [cIdx === 0 ? N.D5 : N.A4],
            duration: 4.8,
            gain: 0.03 * intensityMult,
          });
          break;
        case 'flutter':
          cues.push({
            time: startTime,
            kind: 'flutter',
            frequencies: [320],
            duration: 0.55,
            gain: 0.052 * intensityMult,
          });
          break;
        case 'rustle':
          cues.push({
            time: startTime,
            kind: 'rustle',
            frequencies: [1750],
            duration: span,
            gain: 0.032 * intensityMult,
          });
          break;
        case 'gust':
          cues.push({
            time: startTime,
            kind: 'gust',
            frequencies: [240, 560],
            duration: span,
            gain: 0.046 * intensityMult,
          });
          break;
        case 'crickets':
          cues.push({
            time: startTime,
            kind: 'crickets',
            frequencies: [3650],
            duration: span,
            gain: 0.016 * intensityMult,
          });
          break;
        case 'fire':
          cues.push({
            time: startTime,
            kind: 'fire',
            frequencies: [320, 2400],
            duration: span,
            gain: 0.045 * intensityMult,
          });
          break;
        case 'footsteps':
          cues.push({
            time: startTime,
            kind: 'footsteps',
            frequencies: [280],
            duration: Math.min(3.8, span),
            gain: 0.05 * intensityMult,
          });
          break;
        case 'horn':
          cues.push({
            time: startTime,
            kind: 'horn',
            frequencies: [N.D3, N.A3],
            duration: 3.4,
            gain: 0.028 * intensityMult,
          });
          break;
      }
    });
  });

  return cues;
}

export class SacredSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private windGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  private activeMusicNodes: Set<AudioScheduledSourceNode> = new Set();
  private score: MusicalCue[] = [];

  private isMuted = false;
  private musicEnabled = true;
  private ambienceEnabled = true;
  private soundscapeMode: SoundscapeMode = 'nature-focus';
  private volume = 0.85;
  private lastTime = -1;

  public async init(): Promise<AudioContext> {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return this.ctx;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.isMuted ? 0 : this.volume;
    master.connect(ctx.destination);
    this.masterGain = master;

    const musicBus = ctx.createGain();
    musicBus.gain.value = this.resolveMusicGain();
    musicBus.connect(master);
    this.musicBus = musicBus;

    const ambienceBus = ctx.createGain();
    ambienceBus.gain.value = this.resolveAmbienceGain();
    ambienceBus.connect(master);
    this.ambienceBus = ambienceBus;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.createImpulseResponse(ctx, 3.8, 2.8);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 2600;

    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.58;

    reverb.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(musicBus);
    reverbGain.connect(ambienceBus);
    this.reverbNode = reverb;

    this.startWindBed(ctx, ambienceBus, reverb);
    return ctx;
  }

  private resolveMusicGain(): number {
    if (!this.musicEnabled) return 0;
    return this.soundscapeMode === 'nature-focus' ? 0.34 : 0.62;
  }

  private resolveAmbienceGain(): number {
    if (!this.ambienceEnabled) return 0;
    return this.soundscapeMode === 'nature-focus' ? 1.18 : 0.9;
  }

  public setProgram(program: DevotionalProgram): void {
    this.score = buildDynamicScore(program);
  }

  public setSoundscapeMode(mode: SoundscapeMode): void {
    this.soundscapeMode = mode;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.musicBus) {
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(this.resolveMusicGain(), now, 0.14);
    }
    if (this.ambienceBus) {
      this.ambienceBus.gain.cancelScheduledValues(now);
      this.ambienceBus.gain.setTargetAtTime(this.resolveAmbienceGain(), now, 0.14);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(this.resolveMusicGain(), now, 0.12);
  }

  public setAmbienceEnabled(enabled: boolean): void {
    this.ambienceEnabled = enabled;
    if (!this.ctx || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    this.ambienceBus.gain.cancelScheduledValues(now);
    this.ambienceBus.gain.setTargetAtTime(this.resolveAmbienceGain(), now, 0.12);
  }

  private createImpulseResponse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay) * Math.min(1, i / (sampleRate * 0.04));
        const white = Math.random() * 2 - 1;
        prev = prev * 0.62 + white * 0.38;
        data[i] = prev * env;
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const bufferSize = Math.floor(ctx.sampleRate * seconds);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
    }
    return noiseBuffer;
  }

  private startWindBed(ctx: AudioContext, ambienceBus: GainNode, reverb: ConvolverNode): void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 6);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.9;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.075;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.0;

    src.connect(filter);
    filter.connect(windGain);
    windGain.connect(ambienceBus);
    windGain.connect(reverb);

    src.start();
    lfo.start();
    this.windSource = src;
    this.windGain = windGain;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, now, 0.1);
  }

  public setPlayingState(isPlaying: boolean): void {
    if (!this.ctx || !this.windGain) return;
    const now = this.ctx.currentTime;
    if (isPlaying) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.065, now, 0.5);
    } else {
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.0, now, 0.2);
    }
  }

  public resetTimeline(time: number): void {
    this.lastTime = time - 0.05;
  }

  private dispatchCue(
    ctx: AudioContext,
    musicBus: GainNode,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    cue: MusicalCue,
    allowMusic: boolean,
    allowAmbience: boolean
  ): void {
    const isMusic = cue.kind === 'piano' || cue.kind === 'pad' || cue.kind === 'harp';
    if (isMusic && !allowMusic) return;
    if (!isMusic && !allowAmbience) return;

    switch (cue.kind) {
      case 'piano':
        this.triggerFeltPianoChord(ctx, musicBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'pad':
        this.triggerAtmosphericPad(ctx, musicBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'harp':
        this.triggerCelestialHarp(ctx, musicBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'bird':
        this.triggerDistantBird(ctx, ambienceBus, reverbNode, cue.frequencies, cue.gain);
        break;
      case 'dove':
        this.triggerMourningDove(ctx, ambienceBus, reverbNode, cue.frequencies, cue.gain);
        break;
      case 'water':
        this.triggerFlowingWater(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'waves':
        this.triggerShoreWaves(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'rain':
        this.triggerGentleRain(ctx, ambienceBus, reverbNode, cue.duration, cue.gain);
        break;
      case 'thunder':
        this.triggerDistantThunder(ctx, ambienceBus, reverbNode, cue.duration, cue.gain);
        break;
      case 'chime':
        this.triggerTempleChime(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'flutter':
        this.triggerWingFlutter(ctx, ambienceBus, reverbNode, cue.duration, cue.gain);
        break;
      case 'rustle':
        this.triggerFoliageRustle(ctx, ambienceBus, reverbNode, cue.frequencies[0], cue.duration, cue.gain);
        break;
      case 'gust':
        this.triggerMountainGust(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
      case 'crickets':
        this.triggerEveningCrickets(ctx, ambienceBus, reverbNode, cue.frequencies[0], cue.duration, cue.gain);
        break;
      case 'fire':
        this.triggerAltarFire(ctx, ambienceBus, reverbNode, cue.duration, cue.gain);
        break;
      case 'footsteps':
        this.triggerPilgrimFootsteps(ctx, ambienceBus, reverbNode, cue.duration, cue.gain);
        break;
      case 'horn':
        this.triggerDistantHorn(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
        break;
    }
  }

  public update(currentTime: number, isPlaying: boolean, _program: DevotionalProgram): void {
    if (!this.ctx || !this.musicBus || !this.ambienceBus || !this.reverbNode || !isPlaying) {
      return;
    }

    if (this.lastTime < 0 || currentTime < this.lastTime) {
      this.lastTime = currentTime - 0.05;
    }

    for (const cue of this.score) {
      if (cue.time > this.lastTime && cue.time <= currentTime) {
        this.dispatchCue(
          this.ctx,
          this.musicBus,
          this.ambienceBus,
          this.reverbNode,
          cue,
          this.musicEnabled,
          this.ambienceEnabled
        );
      }
    }

    this.lastTime = currentTime;
  }

  public createExportAudioGraph(
    program: DevotionalProgram,
    options: { musicEnabled: boolean; ambienceEnabled: boolean; soundscapeMode: SoundscapeMode }
  ): {
    exportCtx: AudioContext;
    stream: MediaStream;
    scheduleAtTime: (currentTime: number, prevTime: number) => void;
    dispose: () => void;
  } {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const exportCtx = new AudioCtx();
    const dest = exportCtx.createMediaStreamDestination();

    const master = exportCtx.createGain();
    master.gain.value = 0.92;
    master.connect(dest);

    const musicBus = exportCtx.createGain();
    musicBus.gain.value = options.musicEnabled
      ? options.soundscapeMode === 'nature-focus'
        ? 0.34
        : 0.62
      : 0;
    musicBus.connect(master);

    const ambienceBus = exportCtx.createGain();
    ambienceBus.gain.value = options.ambienceEnabled
      ? options.soundscapeMode === 'nature-focus'
        ? 1.18
        : 0.9
      : 0;
    ambienceBus.connect(master);

    const reverb = exportCtx.createConvolver();
    reverb.buffer = this.createImpulseResponse(exportCtx, 3.6, 2.8);
    const revFilter = exportCtx.createBiquadFilter();
    revFilter.type = 'lowpass';
    revFilter.frequency.value = 2600;
    const revGain = exportCtx.createGain();
    revGain.gain.value = 0.58;
    reverb.connect(revFilter);
    revFilter.connect(revGain);
    revGain.connect(musicBus);
    revGain.connect(ambienceBus);

    if (options.ambienceEnabled) {
      this.startWindBed(exportCtx, ambienceBus, reverb);
    }

    const cues = buildDynamicScore(program);

    const scheduleAtTime = (currentTime: number, prevTime: number) => {
      for (const cue of cues) {
        if (cue.time > prevTime && cue.time <= currentTime) {
          this.dispatchCue(
            exportCtx,
            musicBus,
            ambienceBus,
            reverb,
            cue,
            options.musicEnabled,
            options.ambienceEnabled
          );
        }
      }
    };

    return {
      exportCtx,
      stream: dest.stream,
      scheduleAtTime,
      dispose: () => {
        void exportCtx.close();
      },
    };
  }

  private triggerFeltPianoChord(
    ctx: AudioContext,
    musicBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    frequencies.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.06;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, start);

      const g2 = ctx.createGain();
      g2.gain.value = 0.14;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, start);
      filter.frequency.exponentialRampToValueAtTime(300, start + duration * 0.75);

      const env = ctx.createGain();
      const noteGain = gainAmount / Math.sqrt(frequencies.length);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(noteGain, start + 0.032);
      env.gain.exponentialRampToValueAtTime(noteGain * 0.35, start + duration * 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);

      filter.connect(env);
      env.connect(musicBus);
      env.connect(reverbNode);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + duration + 0.1);
      osc2.stop(start + duration + 0.1);

      this.activeMusicNodes.add(osc1);
      osc1.onended = () => this.activeMusicNodes.delete(osc1);
    });
  }

  private triggerAtmosphericPad(
    ctx: AudioContext,
    musicBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(230, now);
    filter.frequency.linearRampToValueAtTime(450, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(210, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + Math.min(2.8, duration * 0.35));
    env.gain.setValueAtTime(gainAmount * 0.88, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(env);
    env.connect(musicBus);
    env.connect(reverbNode);

    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(i % 2 === 0 ? -4 : 4, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = (i % 2 === 0 ? 0.55 : 0.24) / Math.sqrt(frequencies.length);

      osc.connect(voiceGain);
      voiceGain.connect(filter);

      osc.start(now);
      osc.stop(now + duration + 0.15);
    });
  }

  private triggerCelestialHarp(
    ctx: AudioContext,
    musicBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    frequencies.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.22;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainAmount * 0.7, start + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(env);
      env.connect(musicBus);
      env.connect(reverbNode);

      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }

  private triggerDistantBird(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    gainAmount: number
  ): void {
    frequencies.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.24;
      const len = 0.2;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.94, start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.97, start + len);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainAmount, start + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, start + len);

      osc.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      osc.start(start);
      osc.stop(start + len + 0.05);
    });
  }

  private triggerMourningDove(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    gainAmount: number
  ): void {
    const notes = [
      { f: frequencies[0] || 440, delay: 0, len: 0.42 },
      { f: (frequencies[0] || 440) * 1.12, delay: 0.46, len: 0.24 },
      { f: frequencies[1] || 392, delay: 0.78, len: 0.58 },
      { f: (frequencies[1] || 392) * 0.96, delay: 1.42, len: 0.52 },
    ];
    notes.forEach((n) => {
      const start = ctx.currentTime + n.delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f * 0.96, start);
      osc.frequency.linearRampToValueAtTime(n.f, start + n.len * 0.35);
      osc.frequency.linearRampToValueAtTime(n.f * 0.97, start + n.len);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainAmount, start + 0.09);
      env.gain.exponentialRampToValueAtTime(0.0001, start + n.len);

      osc.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      osc.start(start);
      osc.stop(start + n.len + 0.06);
    });
  }

  private triggerFlowingWater(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequencies[0] || 520, now);
    filter.Q.value = 2.2;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1.65;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = (frequencies[1] ? frequencies[1] - frequencies[0] : 280) * 0.55;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + 0.8);
    env.gain.setValueAtTime(gainAmount * 0.85, now + Math.max(0.9, duration - 1.0));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    lfo.start(now);
    src.stop(now + duration + 0.1);
    lfo.stop(now + duration + 0.1);
  }

  private triggerShoreWaves(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 5);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(frequencies[0] || 240, now);
    filter.frequency.linearRampToValueAtTime(frequencies[1] || 760, now + duration * 0.42);
    filter.frequency.linearRampToValueAtTime(frequencies[0] || 220, now + duration * 0.88);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount * 0.45, now + duration * 0.2);
    env.gain.linearRampToValueAtTime(gainAmount, now + duration * 0.44);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + duration + 0.1);
  }

  private triggerGentleRain(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1350, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + 0.9);
    env.gain.setValueAtTime(gainAmount * 0.9, now + Math.max(1.0, duration - 1.0));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + duration + 0.1);

    // Subtle scattered water droplet plinks
    const drops = Math.min(8, Math.max(3, Math.floor(duration * 1.4)));
    for (let i = 0; i < drops; i++) {
      const t = now + 0.35 + (i / drops) * (duration - 0.7);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const base = 980 + ((i * 271) % 640);
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.42, t + 0.055);

      const dEnv = ctx.createGain();
      dEnv.gain.setValueAtTime(0.0001, t);
      dEnv.gain.linearRampToValueAtTime(gainAmount * 0.28, t + 0.008);
      dEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

      osc.connect(dEnv);
      dEnv.connect(ambienceBus);
      dEnv.connect(reverbNode);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  private triggerDistantThunder(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.linearRampToValueAtTime(85, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + 0.45);
    env.gain.exponentialRampToValueAtTime(gainAmount * 0.45, now + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + duration + 0.1);
  }

  private triggerTempleChime(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const base = frequencies[0] || N.D5;
    [
      { f: base, g: 1.0 },
      { f: base * 2.0, g: 0.35 },
      { f: base * 2.756, g: 0.14 },
    ].forEach((partial, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(partial.f, now);

      const env = ctx.createGain();
      const peak = gainAmount * partial.g;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration / (1 + idx * 0.35));

      osc.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  }

  private triggerWingFlutter(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 1.5);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.13;
      env.gain.linearRampToValueAtTime(gainAmount * (1 - i * 0.18), t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    }

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + Math.max(0.5, duration));
  }

  private triggerFoliageRustle(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    centerFreq: number,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq || 1800, now);
    filter.Q.value = 1.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + duration * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + duration + 0.1);
  }

  private triggerMountainGust(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(frequencies[0] || 240, now);
    filter.frequency.linearRampToValueAtTime(frequencies[1] || 540, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(frequencies[0] || 240, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + duration * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    src.start(now);
    src.stop(now + duration + 0.1);
  }

  private triggerEveningCrickets(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    freq: number,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq || 3600, now);

    const pulseGain = ctx.createGain();
    pulseGain.gain.value = 0;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9.5;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = gainAmount * 0.55;
    lfo.connect(lfoDepth);
    lfoDepth.connect(pulseGain.gain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1, now + 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(pulseGain);
    pulseGain.connect(env);
    env.connect(ambienceBus);
    env.connect(reverbNode);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.1);
    lfo.stop(now + duration + 0.1);
  }

  private triggerAltarFire(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    // Warm low flame bed
    const bed = ctx.createBufferSource();
    bed.buffer = this.createNoiseBuffer(ctx, 4);
    bed.loop = true;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(280, now);

    const bedEnv = ctx.createGain();
    bedEnv.gain.setValueAtTime(0.0001, now);
    bedEnv.gain.linearRampToValueAtTime(gainAmount * 0.7, now + 0.6);
    bedEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    bed.connect(lowFilter);
    lowFilter.connect(bedEnv);
    bedEnv.connect(ambienceBus);
    bedEnv.connect(reverbNode);
    bed.start(now);
    bed.stop(now + duration + 0.1);

    // Subtle ember crackle pops
    const pops = Math.min(7, Math.max(3, Math.floor(duration * 1.2)));
    for (let i = 0; i < pops; i++) {
      const t = now + 0.25 + ((i * 0.61 + 0.17) % 1) * Math.max(0.5, duration - 0.5);
      const popSrc = ctx.createBufferSource();
      popSrc.buffer = this.createNoiseBuffer(ctx, 0.2);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200 + (i % 3) * 450, t);
      bp.Q.value = 3.2;

      const pEnv = ctx.createGain();
      pEnv.gain.setValueAtTime(0.0001, t);
      pEnv.gain.linearRampToValueAtTime(gainAmount * 0.8, t + 0.005);
      pEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

      popSrc.connect(bp);
      bp.connect(pEnv);
      pEnv.connect(ambienceBus);
      popSrc.start(t);
      popSrc.stop(t + 0.05);
    }
  }

  private triggerPilgrimFootsteps(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    const stepInterval = 0.72;
    const count = Math.min(5, Math.max(3, Math.floor(duration / stepInterval)));
    for (let i = 0; i < count; i++) {
      const t = now + i * stepInterval;
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 0.25);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(i % 2 === 0 ? 320 : 370, t);
      bp.Q.value = 1.5;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainAmount * 0.85, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

      src.connect(bp);
      bp.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      src.start(t);
      src.stop(t + 0.16);
    }
  }

  private triggerDistantHorn(
    ctx: AudioContext,
    ambienceBus: GainNode,
    reverbNode: ConvolverNode,
    frequencies: number[],
    duration: number,
    gainAmount: number
  ): void {
    const now = ctx.currentTime;
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.linearRampToValueAtTime(freq, now + 0.45);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);

      const env = ctx.createGain();
      const peak = gainAmount / (idx + 1);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(lp);
      lp.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  }

  public dispose(): void {
    if (this.windSource) {
      try {
        this.windSource.stop();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
