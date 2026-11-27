import { DevotionalProgram } from '../data/psalm84';

type CueKind =
  | 'piano'
  | 'pad'
  | 'bird'
  | 'water'
  | 'chime'
  | 'flutter'
  | 'rustle'
  | 'gust'
  | 'harp'
  | 'crickets';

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
      gain: idx === 2 ? 0.095 : 0.075,
    });

    const step = dur / Math.max(3, notes.length);
    notes.forEach((freq, nIdx) => {
      cues.push({
        time: scene.startTime + 0.4 + nIdx * step,
        kind: 'piano',
        frequencies: [freq],
        duration: 4.8,
        gain: 0.085,
      });
    });

    // Motif-specific background sound effects
    switch (scene.motif) {
      case 'temple_courts':
        cues.push({
          time: scene.startTime + 0.45,
          kind: 'chime',
          frequencies: [N.D5, N.A5],
          duration: 4.6,
          gain: 0.026,
        });
        cues.push({
          time: scene.startTime + dur * 0.55,
          kind: 'rustle',
          frequencies: [1400],
          duration: 2.8,
          gain: 0.018,
        });
        break;

      case 'pilgrim_path_river':
        cues.push({
          time: scene.startTime + 0.6,
          kind: 'water',
          frequencies: [560, 880],
          duration: Math.max(3.2, dur * 0.72),
          gain: 0.032,
        });
        cues.push({
          time: scene.startTime + dur * 0.42,
          kind: 'rustle',
          frequencies: [1700],
          duration: 2.6,
          gain: 0.018,
        });
        break;

      case 'celestial_radiance':
        cues.push({
          time: scene.startTime + 0.7,
          kind: 'harp',
          frequencies: [N.A4, N.Cs5, N.E5, N.A5],
          duration: 3.4,
          gain: 0.035,
        });
        cues.push({
          time: scene.startTime + dur * 0.52,
          kind: 'bird',
          frequencies: [1568, 1975, 2093],
          duration: 1.5,
          gain: 0.016,
        });
        break;

      case 'sparrow_swallow_nest':
        cues.push({
          time: scene.startTime + 0.9,
          kind: 'bird',
          frequencies: [1760, 2093, 1975],
          duration: 1.4,
          gain: 0.022,
        });
        cues.push({
          time: scene.startTime + dur * 0.42,
          kind: 'flutter',
          frequencies: [320],
          duration: 0.45,
          gain: 0.04,
        });
        cues.push({
          time: scene.startTime + dur * 0.58,
          kind: 'bird',
          frequencies: [2217, 2637, 2349, 2093],
          duration: 1.6,
          gain: 0.02,
        });
        break;

      case 'sacred_altar':
        cues.push({
          time: scene.startTime + 0.6,
          kind: 'chime',
          frequencies: [N.A4, N.E5],
          duration: 5.2,
          gain: 0.024,
        });
        cues.push({
          time: scene.startTime + dur * 0.48,
          kind: 'bird',
          frequencies: [1760, 1975],
          duration: 1.4,
          gain: 0.014,
        });
        break;

      case 'mountains_watchtower':
        cues.push({
          time: scene.startTime + 0.5,
          kind: 'gust',
          frequencies: [260, 520],
          duration: dur * 0.75,
          gain: 0.035,
        });
        cues.push({
          time: scene.startTime + dur * 0.45,
          kind: 'chime',
          frequencies: [N.D5],
          duration: 4.5,
          gain: 0.018,
        });
        break;

      case 'shepherd_pastures':
        cues.push({
          time: scene.startTime + 0.5,
          kind: 'water',
          frequencies: [480, 740],
          duration: dur * 0.7,
          gain: 0.028,
        });
        cues.push({
          time: scene.startTime + dur * 0.35,
          kind: 'rustle',
          frequencies: [1850],
          duration: 3.0,
          gain: 0.02,
        });
        cues.push({
          time: scene.startTime + dur * 0.6,
          kind: 'bird',
          frequencies: [1661, 1975, 1760],
          duration: 1.5,
          gain: 0.017,
        });
        break;

      case 'olive_grove':
        cues.push({
          time: scene.startTime + 0.6,
          kind: 'rustle',
          frequencies: [2100],
          duration: dur * 0.65,
          gain: 0.024,
        });
        cues.push({
          time: scene.startTime + dur * 0.48,
          kind: 'bird',
          frequencies: [1864, 2217, 1975],
          duration: 1.6,
          gain: 0.018,
        });
        break;

      case 'eagle_soaring':
        cues.push({
          time: scene.startTime + 0.45,
          kind: 'gust',
          frequencies: [240, 580],
          duration: dur * 0.78,
          gain: 0.04,
        });
        cues.push({
          time: scene.startTime + dur * 0.38,
          kind: 'bird',
          frequencies: [1318, 1174],
          duration: 1.8,
          gain: 0.022,
        });
        break;

      case 'still_waters':
        cues.push({
          time: scene.startTime + 0.5,
          kind: 'water',
          frequencies: [420, 680],
          duration: dur * 0.72,
          gain: 0.026,
        });
        cues.push({
          time: scene.startTime + dur * 0.3,
          kind: 'crickets',
          frequencies: [3650],
          duration: 2.8,
          gain: 0.01,
        });
        break;
    }
  });

  return cues;
}

export class SacredSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private windGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  private activeMusicNodes: Set<AudioScheduledSourceNode> = new Set();
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private currentVoiceSceneIdx = -1;

  private score: MusicalCue[] = [];
  private voiceBuffers: (AudioBuffer | null)[] = [];

  private isMuted = false;
  private voiceEnabled = true;
  private musicEnabled = true;
  private ambienceEnabled = true;
  private volume = 0.8;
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
    musicBus.gain.value = this.musicEnabled ? 0.65 : 0;
    musicBus.connect(master);
    this.musicBus = musicBus;

    const ambienceBus = ctx.createGain();
    ambienceBus.gain.value = this.ambienceEnabled ? 0.85 : 0;
    ambienceBus.connect(master);
    this.ambienceBus = ambienceBus;

    const voiceBus = ctx.createGain();
    voiceBus.gain.value = this.voiceEnabled ? 1.05 : 0;
    voiceBus.connect(master);
    this.voiceBus = voiceBus;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.createImpulseResponse(ctx, 3.8, 2.8);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 2400;

    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.62;

    reverb.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(musicBus);
    reverbGain.connect(ambienceBus);
    this.reverbNode = reverb;

    this.startWindBed(ctx, ambienceBus, reverb);
    return ctx;
  }

  public async decodeWavBase64(base64: string): Promise<AudioBuffer> {
    const ctx = await this.init();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return await ctx.decodeAudioData(bytes.buffer.slice(0));
  }

  public setProgram(program: DevotionalProgram): void {
    this.score = buildDynamicScore(program);
  }

  public setVoiceBuffers(buffers: (AudioBuffer | null)[]): void {
    this.voiceBuffers = buffers;
    this.currentVoiceSceneIdx = -1;
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!this.ctx || !this.voiceBus) return;
    const now = this.ctx.currentTime;
    this.voiceBus.gain.cancelScheduledValues(now);
    this.voiceBus.gain.setTargetAtTime(enabled ? 1.05 : 0, now, 0.08);
    if (!enabled) this.stopActiveVoice();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(enabled ? 0.65 : 0, now, 0.12);
  }

  public setAmbienceEnabled(enabled: boolean): void {
    this.ambienceEnabled = enabled;
    if (!this.ctx || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    this.ambienceBus.gain.cancelScheduledValues(now);
    this.ambienceBus.gain.setTargetAtTime(enabled ? 0.85 : 0, now, 0.12);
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
      this.windGain.gain.setTargetAtTime(0.06, now, 0.5);
    } else {
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.stopActiveVoice();
    }
  }

  private stopActiveVoice(): void {
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {
        // ignore
      }
      this.activeVoiceSource = null;
    }
    this.currentVoiceSceneIdx = -1;
  }

  public resetTimeline(time: number): void {
    this.lastTime = time - 0.05;
    this.stopActiveVoice();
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
    if ((cue.kind === 'piano' || cue.kind === 'pad' || cue.kind === 'harp') && !allowMusic) {
      return;
    }
    if (
      (cue.kind === 'bird' ||
        cue.kind === 'water' ||
        cue.kind === 'chime' ||
        cue.kind === 'flutter' ||
        cue.kind === 'rustle' ||
        cue.kind === 'gust' ||
        cue.kind === 'crickets') &&
      !allowAmbience
    ) {
      return;
    }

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
      case 'water':
        this.triggerFlowingWater(ctx, ambienceBus, reverbNode, cue.frequencies, cue.duration, cue.gain);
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
    }
  }

  public update(currentTime: number, isPlaying: boolean, program: DevotionalProgram): void {
    if (!this.ctx || !this.musicBus || !this.ambienceBus || !this.voiceBus || !this.reverbNode || !isPlaying) {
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

    const activeScene = program.scenes.find(
      (s) => currentTime >= s.startTime && currentTime < s.endTime
    );
    if (activeScene && this.voiceEnabled) {
      const voiceStartOffset = 0.55;
      const elapsedInScene = currentTime - activeScene.startTime;

      if (
        activeScene.index !== this.currentVoiceSceneIdx &&
        elapsedInScene >= voiceStartOffset
      ) {
        const buffer = this.voiceBuffers[activeScene.index];
        if (buffer) {
          this.stopActiveVoice();
          const audioOffset = Math.max(0, elapsedInScene - voiceStartOffset);
          if (audioOffset < buffer.duration - 0.1) {
            const src = this.ctx.createBufferSource();
            src.buffer = buffer;
            src.connect(this.voiceBus);
            src.start(this.ctx.currentTime, audioOffset);
            this.activeVoiceSource = src;
            this.currentVoiceSceneIdx = activeScene.index;
          }
        } else {
          this.currentVoiceSceneIdx = activeScene.index;
        }
      }
    }

    this.lastTime = currentTime;
  }

  public createExportAudioGraph(
    program: DevotionalProgram,
    voiceBuffers: (AudioBuffer | null)[],
    options: { voiceEnabled: boolean; musicEnabled: boolean; ambienceEnabled: boolean }
  ): {
    exportCtx: AudioContext;
    stream: MediaStream;
    scheduleAtTime: (currentTime: number, prevTime: number, startedScenes: Set<number>) => void;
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
    musicBus.gain.value = options.musicEnabled ? 0.62 : 0;
    musicBus.connect(master);

    const ambienceBus = exportCtx.createGain();
    ambienceBus.gain.value = options.ambienceEnabled ? 0.85 : 0;
    ambienceBus.connect(master);

    const voiceBus = exportCtx.createGain();
    voiceBus.gain.value = options.voiceEnabled ? 1.05 : 0;
    voiceBus.connect(master);

    const reverb = exportCtx.createConvolver();
    reverb.buffer = this.createImpulseResponse(exportCtx, 3.6, 2.8);
    const revFilter = exportCtx.createBiquadFilter();
    revFilter.type = 'lowpass';
    revFilter.frequency.value = 2400;
    const revGain = exportCtx.createGain();
    revGain.gain.value = 0.6;
    reverb.connect(revFilter);
    revFilter.connect(revGain);
    revGain.connect(musicBus);
    revGain.connect(ambienceBus);

    if (options.ambienceEnabled) {
      this.startWindBed(exportCtx, ambienceBus, reverb);
    }

    const cues = buildDynamicScore(program);

    const scheduleAtTime = (
      currentTime: number,
      prevTime: number,
      startedScenes: Set<number>
    ) => {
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

      if (options.voiceEnabled) {
        for (const sc of program.scenes) {
          if (
            !startedScenes.has(sc.index) &&
            currentTime >= sc.startTime + 0.55 &&
            currentTime < sc.endTime
          ) {
            startedScenes.add(sc.index);
            const buf = voiceBuffers[sc.index];
            if (buf) {
              const src = exportCtx.createBufferSource();
              src.buffer = buf;
              src.connect(voiceBus);
              src.start(exportCtx.currentTime);
            }
          }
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
      const start = ctx.currentTime + idx * 0.26;
      const len = 0.21;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.94, start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.97, start + len);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainAmount, start + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, start + len);

      osc.connect(env);
      env.connect(ambienceBus);
      env.connect(reverbNode);

      osc.start(start);
      osc.stop(start + len + 0.05);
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
    filter.Q.value = 2.4;

    // Gentle burbling modulation
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1.6;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = (frequencies[1] ? frequencies[1] - frequencies[0] : 280) * 0.5;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + 0.9);
    env.gain.setValueAtTime(gainAmount * 0.85, now + Math.max(1.0, duration - 1.1));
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
    // Soft bell partials (fundamental + 2.756 overtone)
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
    filter.frequency.setValueAtTime(340, now);

    // 3 quick soft wing-beat amplitude pulses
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
    env.gain.linearRampToValueAtTime(gainAmount, now + duration * 0.4);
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

    // Subtle pulse train via LFO on gain
    const pulseGain = ctx.createGain();
    pulseGain.gain.value = 0;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9.5;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = gainAmount * 0.5;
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

  public dispose(): void {
    this.stopActiveVoice();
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
