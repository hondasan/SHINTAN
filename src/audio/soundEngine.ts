import { HitGrade, QuenchGrade } from '../types/game';

/**
 * Web Audio API による BGMなし・リアル効果音（SE）＆鍛冶場環境音エンジン
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private volume = 0.72;
  private muted = false;

  // 環境音・鞴ループ
  private ambienceGain: GainNode | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private crackleTimer: number | null = null;

  private bellowsGain: GainNode | null = null;
  private bellowsSource: AudioBufferSourceNode | null = null;
  private bellowsFilter: BiquadFilterNode | null = null;

  private lastWhetTime = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(2.5);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  public setVolume(vol: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  private ensureReady(): { ctx: AudioContext; out: GainNode; noise: AudioBuffer } | null {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) {
      this.unlock();
    }
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return { ctx: this.ctx, out: this.masterGain, noise: this.noiseBuffer };
  }

  private createNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // ===== 鍛冶場環境音（低い炉の揺らぎ＋炭のパチパチ） =====
  public startForgeAmbience(): void {
    const env = this.ensureReady();
    if (!env || this.ambienceSource) return;

    const { ctx, out, noise } = env;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    lp.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.001;
    gain.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 0.6);

    src.connect(lp);
    lp.connect(gain);
    gain.connect(out);
    src.start();

    this.ambienceSource = src;
    this.ambienceGain = gain;

    // ランダムな炭火のパチッ音
    this.crackleTimer = window.setInterval(() => {
      if (this.muted || Math.random() > 0.55) return;
      this.playCharcoalCrackle();
    }, 380);
  }

  public stopForgeAmbience(): void {
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.ambienceGain && this.ctx) {
      try {
        this.ambienceGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.ambienceGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      } catch {
        // ignore
      }
    }
    if (this.ambienceSource) {
      try {
        this.ambienceSource.stop(this.ctx ? this.ctx.currentTime + 0.25 : 0);
      } catch {
        // ignore
      }
      this.ambienceSource = null;
    }
    this.ambienceGain = null;
    this.setBellowsActive(false);
  }

  private playCharcoalCrackle(): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600 + Math.random() * 3400;
    bp.Q.value = 3.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.04 + Math.random() * 0.05, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025 + Math.random() * 0.03);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(t, Math.random() * 1.5, 0.08);
  }

  // ===== 鞴（ふいご）送風 =====
  public setBellowsActive(active: boolean): void {
    if (!active) {
      if (this.bellowsGain && this.ctx) {
        this.bellowsGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      if (this.bellowsSource && this.ctx) {
        const old = this.bellowsSource;
        this.bellowsSource = null;
        this.bellowsGain = null;
        this.bellowsFilter = null;
        window.setTimeout(() => {
          try {
            old.stop();
          } catch {
            // ignore
          }
        }, 260);
      }
      return;
    }

    const env = this.ensureReady();
    if (!env) return;
    if (this.bellowsSource) return;

    const { ctx, out, noise } = env;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, ctx.currentTime);
    bp.frequency.linearRampToValueAtTime(680, ctx.currentTime + 0.35);
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.14);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start();

    this.bellowsSource = src;
    this.bellowsFilter = bp;
    this.bellowsGain = g;
  }

  public updateBellowsHeat(heat01: number): void {
    if (this.bellowsFilter && this.ctx) {
      const target = 280 + Math.max(0, Math.min(1, heat01)) * 680;
      this.bellowsFilter.frequency.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  // ===== 焼き入れ（ジュワァァァ！） =====
  public playQuench(grade: QuenchGrade): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const dur = grade === 'perfect' ? 1.8 : 1.25;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3800, t);
    hp.frequency.exponentialRampToValueAtTime(950, t + dur);
    hp.Q.value = 0.85;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(grade === 'perfect' ? 0.55 : 0.38, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(t);
    src.stop(t + dur + 0.05);

    // 水に沈む重低音
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.25);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.32, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(og);
    og.connect(out);
    osc.start(t);
    osc.stop(t + 0.3);

    // PERFECT時は澄んだキラーン倍音
    if (grade === 'perfect') {
      this.playBellTone(1174.66, 0.25, 0.9, t + 0.08);
      this.playBellTone(1760, 0.16, 1.1, t + 0.14);
    }
  }

  // ===== 金床打撃音（コンボ連動で和音階上昇する FM 金属音） =====
  public playHammerHit(grade: HitGrade, combo: number): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    if (grade === 'miss') {
      // 鈍い「ボスッ」音
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.18);
      return;
    }

    // 琉球/日本五音音階ベースのコンボ上昇
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const semitones = scale[Math.min(scale.length - 1, Math.max(0, combo))];
    const baseFreq = 580 * Math.pow(2, semitones / 12);

    // 重い鉄の打撃インパクト
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(210, t);
    thud.frequency.exponentialRampToValueAtTime(58, t + 0.09);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.45, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    thud.connect(tg);
    tg.connect(out);
    thud.start(t);
    thud.stop(t + 0.12);

    // 金床の非整数次倍音「キィィィン！」
    const ratios = grade === 'perfect' ? [1, 2.756, 4.13, 5.42] : [1, 2.68, 3.91];
    const decay = grade === 'perfect' ? 1.15 : grade === 'great' ? 0.72 : 0.45;
    const peak = grade === 'perfect' ? 0.28 : grade === 'great' ? 0.2 : 0.14;

    ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(peak / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay / (idx * 0.45 + 1));

      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    });

    // 金属火花のアタックノイズ
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    nSrc.connect(hp);
    hp.connect(ng);
    ng.connect(out);
    nSrc.start(t, Math.random(), 0.08);
  }

  // ===== 三段階砥石音（粗・中・仕上） =====
  public playWhetstoneStroke(stage: 0 | 1 | 2, speed01: number): void {
    const now = performance.now();
    if (now - this.lastWhetTime < 55) return;
    this.lastWhetTime = now;

    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const freq = stage === 0 ? 1150 : stage === 1 ? 2350 : 4100;
    const q = stage === 0 ? 1.0 : stage === 1 ? 1.8 : 3.0;
    const dur = 0.075 + speed01 * 0.06;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq * (0.9 + speed01 * 0.25), t);
    bp.Q.value = q;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.09 + speed01 * 0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(t, Math.random() * 1.4, dur + 0.02);

    // 仕上砥はうっすらと澄んだ倍音
    if (stage === 2 && speed01 > 0.35 && Math.random() < 0.35) {
      this.playBellTone(2637 + Math.random() * 520, 0.045, 0.35, t);
    }
  }

  public playWhetstoneStageUp(stage: number): void {
    const base = stage === 1 ? 659.25 : stage === 2 ? 880 : 1318.5;
    this.playBellTone(base, 0.22, 0.85);
    this.playBellTone(base * 1.5, 0.12, 1.0, undefined, 0.06);
  }

  // ===== ガチャ演出 =====
  public playGachaCrack(): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, t);
    bp.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(t, 0, 0.18);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.12);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.28, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(og);
    og.connect(out);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  public playGachaUpgrade(effect: 'normal' | 'crack' | 'gold' | 'lightning' | 'rainbow'): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx } = env;
    const t = ctx.currentTime;

    if (effect === 'normal') {
      this.playBellTone(440, 0.14, 0.5, t);
      return;
    }
    if (effect === 'crack') {
      this.playGachaCrack();
      this.playBellTone(587.33, 0.16, 0.6, t + 0.04);
      return;
    }
    if (effect === 'gold') {
      this.playBellTone(523.25, 0.2, 0.85, t);
      this.playBellTone(783.99, 0.2, 0.95, t + 0.07);
      this.playBellTone(1046.5, 0.22, 1.15, t + 0.14);
      return;
    }
    if (effect === 'lightning') {
      this.playThunderBoom(0.85);
      this.playBellTone(1174.66, 0.22, 1.1, t + 0.05);
      this.playBellTone(1567.98, 0.18, 1.2, t + 0.12);
      return;
    }
    // rainbow
    this.playThunderBoom(1.0);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
    notes.forEach((n, i) => {
      this.playBellTone(n, 0.16, 1.4, t + i * 0.055);
    });
  }

  // ===== 武器完成お披露目 =====
  public playWeaponReveal(stars: number): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out } = env;
    const t = ctx.currentTime;

    // 和太鼓ドドン！
    const drum = ctx.createOscillator();
    drum.type = 'sine';
    drum.frequency.setValueAtTime(125, t);
    drum.frequency.exponentialRampToValueAtTime(36, t + 0.55);
    const dg = ctx.createGain();
    dg.gain.setValueAtTime(0.6, t);
    dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    drum.connect(dg);
    dg.connect(out);
    drum.start(t);
    drum.stop(t + 0.7);

    // 刀身が一筋光るキィン！
    this.playBellTone(1396.91, 0.2, 1.1, t + 0.04);
    if (stars >= 5) {
      this.playBellTone(1760, 0.18, 1.25, t + 0.11);
      this.playBellTone(2637, 0.14, 1.4, t + 0.18);
    }
  }

  // ===== 居合試し斬り =====
  public playHeartbeat(intensity = 1): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out } = env;
    const t = ctx.currentTime;

    const beat = (offset: number, vol: number, freq: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + offset);
      osc.frequency.exponentialRampToValueAtTime(34, t + offset + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t + offset);
      g.gain.linearRampToValueAtTime(vol * intensity, t + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.22);
      osc.connect(g);
      g.connect(out);
      osc.start(t + offset);
      osc.stop(t + offset + 0.25);
    };
    beat(0, 0.34, 72);
    beat(0.22, 0.22, 62);
  }

  public playFlashCue(): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out } = env;
    const t = ctx.currentTime;

    // 鋭利すぎる高音の抜刀閃光サイン
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2480, t);
    osc.frequency.exponentialRampToValueAtTime(3520, t + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    osc.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + 0.36);

    this.playBellTone(1760, 0.14, 0.28, t);
  }

  public playDrawWind(): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4200, t);
    bp.frequency.exponentialRampToValueAtTime(520, t + 0.14);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(t, 0, 0.18);
  }

  public playSlashImpact(tier: 0 | 1 | 2 | 3 | 4 | 5): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out } = env;
    const t = ctx.currentTime;

    if (tier === 0) {
      // 弾かれ「キンッ」
      this.playBellTone(1680, 0.24, 0.45, t);
      this.playBellTone(2120, 0.14, 0.3, t);
      return;
    }

    // 重低音インパクト
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(140 + tier * 15, t);
    boom.frequency.exponentialRampToValueAtTime(28, t + 0.45 + tier * 0.18);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.42 + tier * 0.08, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.55 + tier * 0.22);
    boom.connect(bg);
    bg.connect(out);
    boom.start(t);
    boom.stop(t + 0.8 + tier * 0.25);

    if (tier >= 2) {
      this.playThunderBoom(0.45 + tier * 0.12);
    }
    if (tier >= 3) {
      this.playBellTone(1046.5, 0.2, 1.3, t + 0.06);
      this.playBellTone(1567.98, 0.18, 1.4, t + 0.12);
    }
    if (tier >= 4) {
      // 天地両断：高鳴る残響＋重層轟音
      this.playBellTone(2093, 0.18, 1.8, t + 0.1);
      this.playBellTone(523.25, 0.25, 2.0, t + 0.04);
    }
    if (tier === 5) {
      // 次元崩壊：宇宙が割れるような超倍音和音
      [261.63, 392.0, 523.25, 783.99, 1046.5, 1567.98, 2637].forEach((f, idx) => {
        this.playBellTone(f, 0.13, 2.4, t + idx * 0.045);
      });
    }
  }

  public playTitleUnlock(): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx } = env;
    const t = ctx.currentTime;
    this.playBellTone(880, 0.15, 0.65, t);
    this.playBellTone(1174.66, 0.16, 0.8, t + 0.08);
    this.playBellTone(1760, 0.18, 1.1, t + 0.16);
  }

  public playUiClick(): void {
    this.playBellTone(720, 0.06, 0.09);
  }

  private playThunderBoom(power: number): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out, noise } = env;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, t);
    lp.frequency.exponentialRampToValueAtTime(110, t + 1.5);

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.8, 0.55 * power), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);

    src.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start(t);
    src.stop(t + 1.65);
  }

  private playBellTone(
    freq: number,
    volume: number,
    duration: number,
    startTime?: number,
    delaySec = 0
  ): void {
    const env = this.ensureReady();
    if (!env) return;
    const { ctx, out } = env;
    const t = (startTime ?? ctx.currentTime) + delaySec;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }
}

export const soundEngine = new SoundEngine();
