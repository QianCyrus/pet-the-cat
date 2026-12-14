import type { CatStateSnapshot, CatZone, TriggerEvent } from '../types';

/**
 * Zero-latency 100% procedural Web Audio synthesizer for realistic cat petting feedback:
 *  - Multi-layer inhale/exhale cat purr (~26 Hz glottal pulse + vocal tract formants)
 *  - Dynamic fur-brushing friction noise synced to velocity, pressure, scritch & zone
 *  - Expressive feline vocalizations (wake trill "brrrp!", blissful chirp, nose boop "mep!",
 *    rump bongo-pat hollow thump, playful belly-trap "mrrrow!", plush flip whoosh)
 */
export class CatAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;

  // Continuous purr nodes
  private purrGain: GainNode | null = null;
  private purrSubOsc: OscillatorNode | null = null;
  private purrPulseOsc: OscillatorNode | null = null;
  private purrBreathLfo: OscillatorNode | null = null;
  private purrFormant1: BiquadFilterNode | null = null;
  private purrNoiseGain: GainNode | null = null;

  // Continuous fur friction nodes
  private furGain: GainNode | null = null;
  private furFilter: BiquadFilterNode | null = null;
  private furFilter2: BiquadFilterNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;

  get isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtor({ latencyHint: 'interactive' });

    const master = this.ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(this.ctx.destination);
    this.masterGain = master;

    // Create 3-second velvety pink-ish noise buffer (reused for fur brush, purr breath, flip swoosh)
    const sr = this.ctx.sampleRate;
    const len = sr * 3;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buf;

    this.setupPurrGraph(this.ctx, master);
    this.setupFurBrushGraph(this.ctx, master);

    return this.ctx;
  }

  private setupPurrGraph(ctx: AudioContext, master: GainNode): void {
    // Realistic cat purr = warm ~26 Hz pulse train modulated by ~0.36 Hz inhale/exhale cycle
    // feeding dual chest + throat formants plus subtle filtered breath air!
    const purrBus = ctx.createGain();
    purrBus.gain.value = 0.0001;
    this.purrGain = purrBus;

    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.value = 115;
    formant1.Q.value = 1.8;
    this.purrFormant1 = formant1;

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'lowpass';
    formant2.frequency.value = 340;
    formant2.Q.value = 0.9;

    // Warm resonant carrier (sawtooth filtered strongly sounds remarkably like vocal-fold purr!)
    const pulseOsc = ctx.createOscillator();
    pulseOsc.type = 'sawtooth';
    pulseOsc.frequency.value = 26.2;
    this.purrPulseOsc = pulseOsc;

    // Deep chest sub-harmonic
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = 52.4;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;
    this.purrSubOsc = subOsc;

    // Breathing AM envelope (~0.36 Hz inhale-exhale swell!)
    const breathAmp = ctx.createGain();
    breathAmp.gain.value = 0.65;

    const breathLfo = ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.value = 0.36;
    const breathDepth = ctx.createGain();
    breathDepth.gain.value = 0.34;
    breathLfo.connect(breathDepth);
    breathDepth.connect(breathAmp.gain);
    this.purrBreathLfo = breathLfo;

    // Subtle pitch modulation during inhale vs exhale
    const pitchMod = ctx.createGain();
    pitchMod.gain.value = 1.9;
    breathLfo.connect(pitchMod);
    pitchMod.connect(pulseOsc.frequency);

    // Filtered breath noise pulsed by the 26 Hz glottal rhythm for organic realism!
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    noiseSrc.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 240;
    noiseFilter.Q.value = 1.6;

    const noiseGate = ctx.createGain();
    noiseGate.gain.value = 0.35;
    const noiseModOsc = ctx.createOscillator();
    noiseModOsc.type = 'sine';
    noiseModOsc.frequency.value = 26.2;
    const noiseModDepth = ctx.createGain();
    noiseModDepth.gain.value = 0.3;
    noiseModOsc.connect(noiseModDepth);
    noiseModDepth.connect(noiseGate.gain);

    const noiseMix = ctx.createGain();
    noiseMix.gain.value = 0.45;
    this.purrNoiseGain = noiseMix;

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGate);
    noiseGate.connect(noiseMix);

    pulseOsc.connect(formant1);
    subOsc.connect(subGain);
    subGain.connect(formant1);
    formant1.connect(formant2);
    noiseMix.connect(formant2);
    formant2.connect(breathAmp);
    breathAmp.connect(purrBus);
    purrBus.connect(master);

    pulseOsc.start();
    subOsc.start();
    breathLfo.start();
    noiseModOsc.start();
    noiseSrc.start();
  }

  private setupFurBrushGraph(ctx: AudioContext, master: GainNode): void {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 950;
    bp.Q.value = 0.85;
    this.furFilter = bp;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2800;
    this.furFilter2 = lp;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    this.furGain = gain;

    src.connect(bp);
    bp.connect(lp);
    lp.connect(gain);
    gain.connect(master);
    src.start();
  }

  async enable(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    // iOS Safari & WeChat WKWebView hardware audio unlock (1-frame silent buffer playback inside user gesture)
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore if already unlocked
    }
    this.enabled = true;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.08);
    }
    return true;
  }

  disable(): void {
    this.enabled = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
    }
  }

  async toggle(): Promise<boolean> {
    if (this.enabled) {
      this.disable();
      return false;
    }
    return this.enable();
  }

  /**
   * Updates continuous purring and fur-friction sound sample-accurately every frame.
   */
  update(state: CatStateSnapshot, scritchEnergy: number): void {
    if (!this.enabled || !this.ctx || !this.purrGain || !this.furGain) return;
    const t = this.ctx.currentTime;

    // 1. Dynamic Purr (deeper & warmer on belly/chin, ramps cleanly with bliss)
    const purrAmt = Math.max(0, Math.min(1, state.purrLevel));
    const targetPurrGain = purrAmt > 0.08 ? 0.05 + purrAmt * purrAmt * 0.44 : 0.0001;
    this.purrGain.gain.setTargetAtTime(targetPurrGain, t, 0.14);

    if (this.purrPulseOsc && this.purrSubOsc && this.purrFormant1) {
      const baseHz = 25.0 + purrAmt * 3.0 + state.chinEcstasy * 1.4;
      this.purrPulseOsc.frequency.setTargetAtTime(baseHz, t, 0.2);
      this.purrSubOsc.frequency.setTargetAtTime(baseHz * 2, t, 0.2);
      this.purrFormant1.frequency.setTargetAtTime(
        102 + purrAmt * 42 + state.flipProgress * 18,
        t,
        0.16,
      );
    }
    if (this.purrBreathLfo) {
      this.purrBreathLfo.frequency.setTargetAtTime(0.39 - purrAmt * 0.08, t, 0.25);
    }
    if (this.purrNoiseGain) {
      this.purrNoiseGain.gain.setTargetAtTime(0.32 + state.chinEcstasy * 0.35, t, 0.12);
    }

    // 2. Dynamic Fur-Brushing Sound (ultra-responsive to velocity, pressure & zone!)
    const touching = state.activeZone !== 'none' && state.contactPressure > 0.1;
    const motion = Math.min(1.5, state.contactSpeed * 0.95 + scritchEnergy * 0.85);
    const brushEnergy = touching ? Math.min(1, motion * state.contactPressure) : 0;

    const targetFurGain = brushEnergy > 0.03 ? Math.min(0.42, 0.04 + brushEnergy * 0.34) : 0.0001;
    this.furGain.gain.setTargetAtTime(targetFurGain, t, 0.035);

    if (this.furFilter && this.furFilter2) {
      const zoneSoftness = this.getZoneFreqBias(state.activeZone);
      const centerHz = (680 + brushEnergy * 1150 + scritchEnergy * 620) * zoneSoftness;
      this.furFilter.frequency.setTargetAtTime(centerHz, t, 0.04);
      this.furFilter2.frequency.setTargetAtTime(1900 + brushEnergy * 1800, t, 0.04);
    }
  }

  private getZoneFreqBias(zone: CatZone): number {
    if (zone === 'belly' || zone === 'belly_sensitive') return 0.78; // Plushier softer rustle!
    if (zone === 'chin' || zone === 'ears') return 1.18; // Crisp scritch texture!
    return 1.0;
  }

  /**
   * Triggers zero-latency one-shot expressive sound effects for every cat reaction!
   */
  trigger(ev: TriggerEvent): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    switch (ev.type) {
      case 'flip_to_belly':
        this.playFlipWhoosh(true);
        this.playTrill(310, 560, 0.26, 0.22);
        break;
      case 'flip_to_back':
        this.playFlipWhoosh(false);
        this.playTrill(360, 440, 0.19, 0.16);
        break;
      case 'wake_trill':
        this.playTrill(290, 590, 0.25, 0.22);
        break;
      case 'chin_scritch':
      case 'bliss_chirp':
        this.playTrill(410, 650, 0.20, 0.17);
        break;
      case 'flip_cancel':
        this.playSoftChirp(420, 490, 0.09);
        break;
      case 'rump_pat':
        this.playBongoPat(ev.intensity);
        if (Math.random() < 0.25) {
          this.playTrill(340, 520, 0.16, 0.13);
        }
        break;
      case 'bongo_combo':
        this.playTrill(390, 710, 0.24, 0.21);
        break;
      case 'tail_flick':
        this.playSoftChirp(520, 430, 0.08);
        break;
      case 'nose_boop':
        this.playNoseBoop();
        break;
      case 'belly_trap':
        this.playPlayfulMrrrow();
        break;
      case 'paw_grab':
        // Soft inquisitive trill when front paw held, slightly higher chirp on hind foot!
        if (ev.intensity > 0.85) this.playSoftChirp(440, 560, 0.13);
        else this.playTrill(340, 490, 0.17, 0.15);
        break;
      case 'paw_yank':
        this.playPlayfulMrrrow();
        break;
      case 'tail_pull':
        this.playSoftChirp(480, 390, 0.12);
        break;
      case 'tail_release':
        if (ev.intensity > 0.55) this.playSoftChirp(380, 520, 0.11);
        break;
      default:
        break;
    }
  }

  /** Classic feline activation trill ("Brrrp!") with 29 Hz rolled flutter */
  private playTrill(startHz: number, endHz: number, dur: number, vol: number): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + dur * 0.78);
    osc.frequency.exponentialRampToValueAtTime(endHz * 0.92, t + dur);

    // Rolled trill vibrato (29 Hz)
    const vib = ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.value = 29;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 34;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(920, t);
    formant.frequency.linearRampToValueAtTime(1380, t + dur);
    formant.Q.value = 2.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.032);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(formant);
    formant.connect(env);
    env.connect(this.masterGain!);

    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.02);
    vib.stop(t + dur + 0.02);
  }

  /** Warm hollow acoustic "bongo cat" rump pat thump! */
  private playBongoPat(intensity: number): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const v = 0.22 + 0.24 * Math.min(1, intensity);

    // Hollow plush body thump
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118 + Math.random() * 16, t);
    osc.frequency.exponentialRampToValueAtTime(54, t + 0.095);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(v, t + 0.007);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.115);

    osc.connect(env);
    env.connect(this.masterGain!);
    osc.start(t);
    osc.stop(t + 0.13);

    // Soft fur-pat transient burst
    if (this.noiseBuffer) {
      const ns = ctx.createBufferSource();
      ns.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 1.2;
      const ne = ctx.createGain();
      ne.gain.setValueAtTime(v * 0.45, t);
      ne.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      ns.connect(bp);
      bp.connect(ne);
      ne.connect(this.masterGain!);
      ns.start(t, Math.random() * 1.5, 0.07);
    }
  }

  /** Adorable tiny "mep!" squeak on nose boop */
  private playNoseBoop(): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(910, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.095);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.18, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);

    osc.connect(env);
    env.connect(this.masterGain!);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  /** Playful sassy "mrrrow!" when belly trap / bunny-kick triggers */
  private playPlayfulMrrrow(): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const dur = 0.34;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(670, t + 0.13);
    osc.frequency.exponentialRampToValueAtTime(350, t + dur);

    const vib = ctx.createOscillator();
    vib.frequency.value = 24;
    const vibG = ctx.createGain();
    vibG.gain.value = 22;
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1050, t);
    bp.frequency.exponentialRampToValueAtTime(1650, t + 0.14);
    bp.frequency.exponentialRampToValueAtTime(780, t + dur);
    bp.Q.value = 3.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.24, t + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(bp);
    bp.connect(env);
    env.connect(this.masterGain!);
    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.03);
    vib.stop(t + dur + 0.03);
  }

  private playSoftChirp(f0: number, f1: number, dur: number): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.14, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env);
    env.connect(this.masterGain!);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private playFlipWhoosh(toBelly: boolean): void {
    const ctx = this.ctx!;
    if (!this.noiseBuffer) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(toBelly ? 340 : 640, t);
    filter.frequency.exponentialRampToValueAtTime(toBelly ? 760 : 320, t + 0.24);
    filter.Q.value = 0.9;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.26, t + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain!);
    src.start(t, Math.random(), 0.38);
  }
}
