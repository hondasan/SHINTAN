import { useCallback, useEffect, useRef, useState } from 'react';
import { Droplets, Flame, Wind } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ParticleSystem } from '../graphics/particles';
import { drawForgeScene } from '../graphics/sceneRenderer';
import { QuenchGrade, RolledMaterial, SmeltResult } from '../types/game';

interface SmeltStageProps {
  material: RolledMaterial;
  onComplete: (result: SmeltResult) => void;
}

const IDEAL_MIN = 0.56;
const IDEAL_MAX = 0.84;
const DIVINE_MIN = 0.67;
const DIVINE_MAX = 0.76;
const QUENCH_READY_SEC = 1.25;

type SmeltSubPhase = 'heating' | 'quench_ready' | 'quench' | 'quenched';

export function SmeltStage({ material, onComplete }: SmeltStageProps) {
  const [subPhase, setSubPhase] = useState<SmeltSubPhase>('heating');
  const [heatDisplay, setHeatDisplay] = useState(0.28);
  const [progressDisplay, setProgressDisplay] = useState(0);
  const [readyProgress, setReadyProgress] = useState(0);
  const [isBlowing, setIsBlowing] = useState(false);
  const [zoneLabel, setZoneLabel] = useState('炭火を育てよ');
  const [quenchRing, setQuenchRing] = useState(0.96);
  const [quenchJudge, setQuenchJudge] = useState<{ label: string; color: string } | null>(null);
  const [waitingRelease, setWaitingRelease] = useState(false);
  const [shake, setShake] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const blowingRef = useRef(false);
  const pointerDownRef = useRef(false);
  const spaceDownRef = useRef(false);
  const requireReleaseRef = useRef(false);

  const heatRef = useRef(0.28);
  const progressRef = useRef(0);
  const readyTimerRef = useRef(0);
  const subPhaseRef = useRef<SmeltSubPhase>('heating');
  const idealTimeRef = useRef(0);
  const divineTimeRef = useRef(0);
  const overheatTimeRef = useRef(0);
  const totalTimeRef = useRef(0);
  const quenchPosRef = useRef(0.96);
  const quenchDirRef = useRef(-1);
  const startTimeRef = useRef(performance.now());
  const completedRef = useRef(false);

  const setBlow = useCallback((active: boolean) => {
    if (subPhaseRef.current !== 'heating') {
      blowingRef.current = false;
      setIsBlowing(false);
      soundEngine.setBellowsActive(false);
      return;
    }
    soundEngine.unlock();
    blowingRef.current = active;
    setIsBlowing(active);
    soundEngine.setBellowsActive(active);
  }, []);

  const clearReleaseGuard = useCallback(() => {
    if (!pointerDownRef.current && !spaceDownRef.current && requireReleaseRef.current) {
      requireReleaseRef.current = false;
      setWaitingRelease(false);
    }
  }, []);

  const triggerQuench = useCallback(() => {
    // 準備ロック中や、送風中の押しっぱなし状態では絶対に誤爆させない
    if (subPhaseRef.current !== 'quench' || completedRef.current) return;
    if (requireReleaseRef.current) return;

    soundEngine.unlock();
    subPhaseRef.current = 'quenched';
    setSubPhase('quenched');

    // 0.195〜0.325 が水入れベストゾーン
    const target = 0.26;
    const dist = Math.abs(quenchPosRef.current - target);
    let grade: QuenchGrade = 'failed';
    let qScore = 35;
    let label = '湯冷まし…';
    let color = '#a89f91';

    if (dist <= 0.065) {
      grade = 'perfect';
      qScore = 100;
      label = '神技・焼き入れ！！';
      color = '#ffe285';
    } else if (dist <= 0.13) {
      grade = 'good';
      qScore = 82;
      label = '見事な焼き入れ！';
      color = '#7ae8ff';
    } else if (dist <= 0.22) {
      grade = 'soft';
      qScore = 58;
      label = 'やや甘い焼き入れ';
      color = '#d9b589';
    } else {
      grade = 'failed';
      qScore = 30;
      label = '焼き割れ寸前……';
      color = '#ff6b4a';
    }

    setQuenchJudge({ label, color });
    setShake(true);
    window.setTimeout(() => setShake(false), 320);
    soundEngine.playQuench(grade);

    const canvas = canvasRef.current;
    if (canvas) {
      const w = canvas.clientWidth || 800;
      const h = canvas.clientHeight || 500;
      particlesRef.current.spawnSteam(w * 0.5, h * 0.54, grade === 'perfect' ? 56 : 36);
      if (grade === 'perfect') {
        particlesRef.current.spawnRing(w * 0.5, h * 0.54, '#a8f0ff', 28);
        particlesRef.current.spawnSparks(w * 0.5, h * 0.54, 30, 140, 420, ['#d9f8ff', '#ffffff', '#ffe885']);
      }
    }

    const total = Math.max(0.5, totalTimeRef.current);
    const idealRatio = Math.min(1, idealTimeRef.current / total);
    const divineRatio = Math.min(1, divineTimeRef.current / total);
    const overheatSec = overheatTimeRef.current;

    const heatScore = Math.round(
      Math.min(100, Math.max(15, idealRatio * 75 + divineRatio * 45 - overheatSec * 8))
    );
    const finalScore = Math.round(heatScore * 0.65 + qScore * 0.35);

    const result: SmeltResult = {
      score: Math.max(10, Math.min(100, finalScore)),
      idealRatio,
      divineFireRatio: divineRatio,
      overheated: overheatSec >= 1.8,
      underheated: idealRatio < 0.25 && overheatSec < 0.5,
      overheatSeconds: Number(overheatSec.toFixed(2)),
      quenchGrade: grade,
      quenchScore: qScore,
      durationMs: Math.round(performance.now() - startTimeRef.current),
    };

    completedRef.current = true;
    window.setTimeout(() => onComplete(result), 1350);
  }, [onComplete]);

  useEffect(() => {
    soundEngine.startForgeAmbience();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        spaceDownRef.current = true;
        if (subPhaseRef.current === 'heating') {
          if (!e.repeat) setBlow(true);
        } else if (subPhaseRef.current === 'quench' && !e.repeat) {
          triggerQuench();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spaceDownRef.current = false;
        setBlow(false);
        clearReleaseGuard();
      }
    };
    const onWindowPointerUp = () => {
      pointerDownRef.current = false;
      setBlow(false);
      clearReleaseGuard();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      soundEngine.setBellowsActive(false);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, [setBlow, triggerQuench, clearReleaseGuard]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    const start = last;
    let uiTimer = 0;

    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const t = Math.max(0, (now - start) / 1000);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      if (subPhaseRef.current === 'heating') {
        totalTimeRef.current += dt;
        const delta = blowingRef.current ? 0.36 : -0.22;
        heatRef.current = Math.max(0.08, Math.min(1.0, heatRef.current + delta * dt));
        soundEngine.updateBellowsHeat(heatRef.current);

        const hv = heatRef.current;
        if (hv >= DIVINE_MIN && hv <= DIVINE_MAX) {
          divineTimeRef.current += dt;
          idealTimeRef.current += dt;
          progressRef.current += dt * 0.145;
        } else if (hv >= IDEAL_MIN && hv <= IDEAL_MAX) {
          idealTimeRef.current += dt;
          progressRef.current += dt * 0.095;
        } else if (hv > IDEAL_MAX) {
          overheatTimeRef.current += dt;
          progressRef.current += dt * 0.065;
        } else {
          progressRef.current += dt * 0.025;
        }

        if (progressRef.current >= 1) {
          progressRef.current = 1;
          blowingRef.current = false;
          setIsBlowing(false);
          soundEngine.setBellowsActive(false);

          // 誤爆防止：1.25秒の準備ロック＋押しっぱなし解除ガード
          const needRelease = pointerDownRef.current || spaceDownRef.current;
          requireReleaseRef.current = needRelease;
          setWaitingRelease(needRelease);
          readyTimerRef.current = 0;
          setReadyProgress(0);
          quenchPosRef.current = 0.96;
          quenchDirRef.current = -1;
          subPhaseRef.current = 'quench_ready';
          setSubPhase('quench_ready');
          soundEngine.playUiClick();
        }
      } else if (subPhaseRef.current === 'quench_ready') {
        readyTimerRef.current += dt;
        const p = Math.min(1, readyTimerRef.current / QUENCH_READY_SEC);
        setReadyProgress(p);
        if (readyTimerRef.current >= QUENCH_READY_SEC) {
          quenchPosRef.current = 0.96;
          quenchDirRef.current = -1;
          subPhaseRef.current = 'quench';
          setSubPhase('quench');
        }
      } else if (subPhaseRef.current === 'quench') {
        quenchPosRef.current += quenchDirRef.current * dt * 0.68;
        if (quenchPosRef.current <= 0.04) {
          quenchPosRef.current = 0.04;
          quenchDirRef.current = 1;
        } else if (quenchPosRef.current >= 0.98) {
          quenchPosRef.current = 0.98;
          quenchDirRef.current = -1;
        }
      }

      if (w > 0 && h > 0) {
        drawForgeScene(
          ctx,
          w,
          h,
          t,
          subPhaseRef.current === 'quenched' ? 0.25 : 0.35 + heatRef.current * 0.85
        );

        // 中央の赤熱インゴット塊
        const ix = w * 0.5;
        const iy = h * 0.55;
        const iw = Math.min(260, w * 0.52);
        const ih = 38;
        const hv = subPhaseRef.current === 'quenched' ? 0.12 : heatRef.current;
        const coreCol =
          hv > 0.86
            ? '#fff9db'
            : hv >= DIVINE_MIN
            ? '#ffe680'
            : hv >= IDEAL_MIN
            ? '#ff9d2e'
            : hv >= 0.35
            ? '#d9381e'
            : '#5c2820';

        ctx.save();
        ctx.translate(ix, iy);
        if (subPhaseRef.current === 'quenched') {
          ctx.translate(0, 32);
        }
        ctx.shadowColor = coreCol;
        ctx.shadowBlur = 20 + hv * 42;
        const ig = ctx.createLinearGradient(-iw / 2, -ih / 2, iw / 2, ih / 2);
        ig.addColorStop(0, '#5e2116');
        ig.addColorStop(0.5, coreCol);
        ig.addColorStop(1, '#4a1b12');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.roundRect(-iw / 2, -ih / 2, iw, ih, 8);
        ctx.fill();
        ctx.strokeStyle = hv >= DIVINE_MIN ? '#fffbe0' : 'rgba(255,180,90,0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        if (Math.random() < (blowingRef.current ? 0.85 : 0.25)) {
          particlesRef.current.spawnEmber(ix, iy, iw * 0.9);
        }
        if (blowingRef.current && Math.random() < 0.45) {
          particlesRef.current.spawnSparks(ix, iy, 2, 60, 210, ['#fff6cc', '#ffba42', '#ff5924']);
        }
        particlesRef.current.update(dt);
        particlesRef.current.draw(ctx);
      }

      uiTimer += dt;
      if (uiTimer >= 0.04) {
        uiTimer = 0;
        setHeatDisplay(heatRef.current);
        setProgressDisplay(progressRef.current);
        setQuenchRing(quenchPosRef.current);
        const hv = heatRef.current;
        if (hv >= DIVINE_MIN && hv <= DIVINE_MAX) setZoneLabel('★ 神火ゾーン！！芯熱 2倍速 ★');
        else if (hv >= IDEAL_MIN && hv <= IDEAL_MAX) setZoneLabel('白熱・適正温度！維持せよ');
        else if (hv > IDEAL_MAX) setZoneLabel('⚠ 過熱警告！送風を緩めよ');
        else setZoneLabel('鞴を送風して白熱まで上げよ');
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const inDivine = heatDisplay >= DIVINE_MIN && heatDisplay <= DIVINE_MAX;
  const inIdeal = heatDisplay >= IDEAL_MIN && heatDisplay <= IDEAL_MAX;
  const overheated = heatDisplay > IDEAL_MAX;

  return (
    <div className={`stage-root ${shake ? 'shake-sm' : ''}`}>
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      <div className="stage-content">
        <div className="step-hud">
          <div className="step-badge">
            <Flame size={14} /> 工程 1 / 3｜火入れ・焼き入れ
          </div>
          <h2 className="step-title">
            {subPhase === 'heating'
              ? '炉火を操り、芯まで白熱させよ'
              : subPhase === 'quench_ready'
              ? '白熱完了！焼き入れ準備……'
              : '極限の焼き入れ・水へ沈めよ'}
          </h2>
          <p className="step-sub">
            素材：{material.mutation.prefix}
            {material.material.name}（{material.quality.label}）
          </p>
        </div>

        {quenchJudge && (
          <div className="judge-popup" style={{ color: quenchJudge.color }}>
            {quenchJudge.label}
          </div>
        )}

        <div className="interactive" style={{ width: 'min(94vw, 560px)', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {subPhase === 'heating' && (
            <div className="washi-panel" style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: '0.84rem' }}>
                <span style={{ color: inDivine ? '#fff2a6' : overheated ? '#ff6238' : inIdeal ? '#ffb84d' : '#c9bfb0', fontWeight: 700 }}>
                  {zoneLabel}
                </span>
                <span className="mono-num" style={{ color: '#ffe285', fontWeight: 700 }}>
                  {Math.round(heatDisplay * 1450)}℃
                </span>
              </div>

              <div style={{ position: 'relative', height: 22, borderRadius: 6, background: '#141110', border: '1px solid rgba(212,175,55,0.4)', overflow: 'hidden', marginBottom: 14 }}>
                <div style={{ position: 'absolute', left: `${IDEAL_MIN * 100}%`, width: `${(IDEAL_MAX - IDEAL_MIN) * 100}%`, top: 0, bottom: 0, background: 'rgba(255, 165, 50, 0.28)' }} />
                <div style={{ position: 'absolute', left: `${DIVINE_MIN * 100}%`, width: `${(DIVINE_MAX - DIVINE_MIN) * 100}%`, top: 0, bottom: 0, background: 'rgba(255, 240, 140, 0.55)', boxShadow: '0 0 12px rgba(255,235,120,0.8)' }} />
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${heatDisplay * 100}%`,
                    background: overheated
                      ? 'linear-gradient(90deg,#d9381e,#ff2e2e)'
                      : inDivine
                      ? 'linear-gradient(90deg,#ff9d2e,#fff7cc)'
                      : 'linear-gradient(90deg,#8c2214,#ff9436)',
                    transition: 'width 0.04s linear',
                  }}
                />
                <div style={{ position: 'absolute', left: `calc(${heatDisplay * 100}% - 2px)`, top: 0, bottom: 0, width: 4, background: '#ffffff', boxShadow: '0 0 8px #fff' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4, color: 'var(--washi-dim)' }}>
                <span>芯熱達成度</span>
                <span className="mono-num" style={{ color: '#e8dfd1' }}>{Math.round(progressDisplay * 100)}%</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: '#141110', overflow: 'hidden', border: '1px solid rgba(212,175,55,0.28)', marginBottom: 14 }}>
                <div style={{ height: '100%', width: `${progressDisplay * 100}%`, background: 'linear-gradient(90deg, #d95a1e, #ffd147, #fff4b8)' }} />
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{
                  width: '100%',
                  background: isBlowing
                    ? 'linear-gradient(180deg, #e0561f 0%, #9c240d 100%)'
                    : 'linear-gradient(180deg, #993018 0%, #5e150b 100%)',
                  touchAction: 'none',
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  pointerDownRef.current = true;
                  setBlow(true);
                }}
                onPointerUp={() => {
                  pointerDownRef.current = false;
                  setBlow(false);
                }}
                onPointerLeave={() => {
                  pointerDownRef.current = false;
                  setBlow(false);
                }}
                onPointerCancel={() => {
                  pointerDownRef.current = false;
                  setBlow(false);
                }}
              >
                <Wind size={20} />
                <span>{isBlowing ? '送風中……（離すと冷却）' : '長押し／Space で鞴を送風'}</span>
              </button>
            </div>
          )}

          {subPhase === 'quench_ready' && (
            <div className="washi-panel pop-in" style={{ padding: '18px 20px', textAlign: 'center', borderColor: '#ffe285' }}>
              <div style={{ fontSize: '1.05rem', color: '#ffe285', fontWeight: 800, marginBottom: 6 }}>
                指・キーを離して焼き入れに備えよ！
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--washi-dim)', marginBottom: 12 }}>
                右端から動き出す白い印が、蒼の領域に入ったらタップ／Space
              </div>
              <div style={{ height: 10, borderRadius: 999, background: '#141110', overflow: 'hidden', border: '1px solid rgba(255,226,133,0.4)' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${readyProgress * 100}%`,
                    background: 'linear-gradient(90deg, #ff9d2e, #9ee6ff)',
                    transition: 'width 0.04s linear',
                  }}
                />
              </div>
            </div>
          )}

          {subPhase === 'quench' && (
            <div className="washi-panel pop-in" style={{ padding: '18px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.9rem', color: waitingRelease ? '#ffae66' : '#9ee6ff', fontWeight: 700, marginBottom: 10 }}>
                {waitingRelease
                  ? '一度ボタン／Spaceキーを離してください！'
                  : '白い印が蒼の領域に入った瞬間にタップ／Space！'}
              </div>

              <div style={{ position: 'relative', height: 28, borderRadius: 8, background: '#10161c', border: '1px solid rgba(140,210,255,0.45)', overflow: 'hidden', marginBottom: 16 }}>
                <div style={{ position: 'absolute', left: '19.5%', width: '13%', top: 0, bottom: 0, background: 'rgba(100, 235, 255, 0.5)', boxShadow: '0 0 18px rgba(100,235,255,0.8)' }} />
                <div style={{ position: 'absolute', left: '24%', width: '4%', top: 0, bottom: 0, background: 'rgba(255, 245, 190, 0.85)' }} />
                <div
                  style={{
                    position: 'absolute',
                    left: `calc(${quenchRing * 100}% - 4px)`,
                    top: 0,
                    bottom: 0,
                    width: 8,
                    borderRadius: 4,
                    background: '#ffffff',
                    boxShadow: '0 0 14px #9ee6ff',
                  }}
                />
              </div>

              <button
                type="button"
                className="btn-primary"
                disabled={waitingRelease}
                style={{
                  width: '100%',
                  background: 'linear-gradient(180deg, #1b6d94 0%, #0e384f 100%)',
                  borderColor: '#9ee6ff',
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerQuench();
                }}
              >
                <Droplets size={22} />
                <span>今だ、焼き入れ！！</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
