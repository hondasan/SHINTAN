import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, FastForward, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ELEMENT_CONFIG, QUALITY_CONFIG } from '../data/materials';
import { rollMaterialGacha } from '../engine/gacha';
import { ParticleSystem, drawLightningBolt } from '../graphics/particles';
import { drawForgeScene } from '../graphics/sceneRenderer';
import { GachaRollResult, RolledMaterial } from '../types/game';

interface GachaScreenProps {
  onComplete: (rolled: RolledMaterial) => void;
}

export function GachaScreen({ onComplete }: GachaScreenProps) {
  const [rollResult] = useState<GachaRollResult>(() => rollMaterialGacha());
  const [phase, setPhase] = useState<'sealed' | 'revealing' | 'done'>('sealed');
  const [stepIndex, setStepIndex] = useState(-1);
  const [shaking, setShaking] = useState<'none' | 'sm' | 'lg'>('none');
  const [flashAlpha, setFlashAlpha] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const lightningTimerRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const currentStep = stepIndex >= 0 ? rollResult.steps[stepIndex] : null;
  const visualQuality = currentStep
    ? QUALITY_CONFIG[currentStep.visualGrade]
    : phase === 'done'
    ? rollResult.rolled.quality
    : QUALITY_CONFIG.C;

  const isRainbow =
    phase === 'done'
      ? rollResult.rolled.quality.grade === 'SSS' || rollResult.rolled.mutation.type === 'mythic'
      : currentStep?.effect === 'rainbow';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    const start = last;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const t = (now - start) / 1000;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w > 0 && h > 0) {
        drawForgeScene(ctx, w, h, t, phase === 'done' ? 0.85 : 0.48);

        // レアリティに応じた後光
        if (phase !== 'sealed') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, Math.min(w, h) * 0.52);
          grad.addColorStop(0, isRainbow ? 'rgba(255, 240, 170, 0.45)' : `${visualQuality.color}55`);
          grad.addColorStop(0.5, isRainbow ? 'rgba(210, 90, 255, 0.28)' : 'rgba(0,0,0,0)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        if (lightningTimerRef.current > 0) {
          lightningTimerRef.current -= dt;
          drawLightningBolt(ctx, w * 0.5 + (Math.random() - 0.5) * 90, 0, w * 0.5, h * 0.5, '#fff3b8', 5, 58);
          drawLightningBolt(ctx, w * 0.25, 0, w * 0.5, h * 0.48, '#7ad8ff', 3, 44);
        }

        particlesRef.current.update(dt);
        particlesRef.current.draw(ctx);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, visualQuality.color, isRainbow]);

  const finishReveal = useCallback(() => {
    clearTimers();
    setPhase('done');
    setStepIndex(rollResult.steps.length - 1);
    setFlashAlpha(0.55);
    window.setTimeout(() => setFlashAlpha(0), 180);

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const q = rollResult.rolled.quality;
      if (q.stars >= 5 || rollResult.rolled.mutation.type !== 'none') {
        particlesRef.current.spawnGoldLeaf(rect.width * 0.5, rect.height * 0.42, 48);
        particlesRef.current.spawnRing(rect.width * 0.5, rect.height * 0.48, q.color, 30);
      }
      particlesRef.current.spawnSparks(rect.width * 0.5, rect.height * 0.48, 36, 150, 520);
    }
  }, [rollResult]);

  const triggerCrack = () => {
    if (phase !== 'sealed') return;
    soundEngine.unlock();
    setPhase('revealing');
    soundEngine.playGachaCrack();

    let elapsed = 0;
    rollResult.steps.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setStepIndex(idx);
        soundEngine.playGachaUpgrade(step.effect);
        const canvas = canvasRef.current;
        const w = canvas ? canvas.getBoundingClientRect().width : 800;
        const h = canvas ? canvas.getBoundingClientRect().height : 500;

        if (step.effect === 'crack') {
          setShaking('sm');
          particlesRef.current.spawnSparks(w * 0.5, h * 0.48, 22, 100, 340);
        } else if (step.effect === 'gold') {
          setShaking('sm');
          setFlashAlpha(0.45);
          particlesRef.current.spawnSparks(w * 0.5, h * 0.48, 42, 180, 520, ['#fff6c2', '#ffd147', '#ff9924']);
          particlesRef.current.spawnRing(w * 0.5, h * 0.48, '#ffd147', 26);
        } else if (step.effect === 'lightning') {
          setShaking('lg');
          setFlashAlpha(0.75);
          lightningTimerRef.current = 0.45;
          particlesRef.current.spawnSparks(w * 0.5, h * 0.48, 55, 220, 620, ['#ffffff', '#9ee6ff', '#ff7043']);
          particlesRef.current.spawnRing(w * 0.5, h * 0.48, '#9ee6ff', 36);
        } else if (step.effect === 'rainbow') {
          setShaking('lg');
          setFlashAlpha(0.95);
          lightningTimerRef.current = 0.65;
          particlesRef.current.spawnGoldLeaf(w * 0.5, h * 0.45, 70);
          particlesRef.current.spawnSparks(w * 0.5, h * 0.48, 70, 260, 720, ['#ffffff', '#ffe885', '#ff66e0', '#66f0ff', '#ffa640']);
          particlesRef.current.spawnRing(w * 0.5, h * 0.48, '#fff2b3', 42);
        }

        window.setTimeout(() => setFlashAlpha(0), 220);
        window.setTimeout(() => setShaking('none'), 350);

        if (idx === rollResult.steps.length - 1) {
          const doneId = window.setTimeout(() => finishReveal(), 420);
          timersRef.current.push(doneId);
        }
      }, elapsed);
      timersRef.current.push(id);
      elapsed += step.delayMs;
    });
  };

  const { material, quality, mutation, rollPower } = rollResult.rolled;
  const elMeta = ELEMENT_CONFIG[material.element];

  return (
    <div className={`stage-root ${shaking === 'sm' ? 'shake-sm' : shaking === 'lg' ? 'shake-lg' : ''}`}>
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      {flashAlpha > 0 && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fffbe6',
            opacity: flashAlpha,
            pointerEvents: 'none',
            zIndex: 50,
            transition: 'opacity 0.2s ease-out',
          }}
        />
      )}

      <div className="stage-content">
        <div className="step-hud">
          <div className="step-badge">素材召喚・一枠超高速ガチャ</div>
          <h2 className="step-title">
            {phase === 'sealed'
              ? '封印されし原石を叩き割れ'
              : phase === 'revealing'
              ? currentStep?.label ?? '覚醒中……'
              : '素材覚醒'}
          </h2>
          <p className="step-sub">
            {phase === 'sealed'
              ? '108種の素材 × 7段階品質 × 希少変異が即座に降臨する'
              : phase === 'done'
              ? `${elMeta.name} ／ 基礎霊力 ${rollPower.toLocaleString()}`
              : '原石の奥から強烈な霊気が噴き出している……'}
          </p>
        </div>

        <div className="interactive" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          {phase === 'sealed' && (
            <button
              type="button"
              onClick={triggerCrack}
              aria-label="原石を叩き割る"
              className="pulse-glow"
              style={{
                width: 220,
                height: 220,
                borderRadius: '28px',
                border: '2px solid rgba(212,175,55,0.75)',
                background:
                  'radial-gradient(circle at 38% 32%, #4a4038 0%, #1c1714 60%, #0d0b0a 100%)',
                boxShadow:
                  '0 0 42px rgba(217, 56, 30, 0.35), inset 0 0 32px rgba(212,175,55,0.22)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                transform: 'rotate(-2deg)',
              }}
            >
              <div
                style={{
                  width: '92%',
                  height: 8,
                  background: 'repeating-linear-gradient(90deg,#d4af37 0 12px,#8a6b1d 12px 24px)',
                  borderRadius: 4,
                  transform: 'rotate(-14deg)',
                }}
              />
              <span style={{ fontFamily: 'var(--font-brush)', fontSize: '2.2rem', color: '#ffe285' }}>
                叩き割る
              </span>
              <span style={{ fontSize: '0.78rem', color: '#c9bfb0', letterSpacing: '0.18em' }}>
                TAP TO ROLL
              </span>
              <div
                style={{
                  width: '92%',
                  height: 8,
                  background: 'repeating-linear-gradient(90deg,#d4af37 0 12px,#8a6b1d 12px 24px)',
                  borderRadius: 4,
                  transform: 'rotate(14deg)',
                }}
              />
            </button>
          )}

          {phase === 'revealing' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div
                className="pop-in"
                key={stepIndex}
                style={{
                  width: 210,
                  height: 210,
                  borderRadius: '50%',
                  border: `3px solid ${visualQuality.color}`,
                  background: visualQuality.bgGradient,
                  boxShadow: `0 0 65px ${visualQuality.color}aa`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={48} color={visualQuality.color} />
                <div style={{ fontFamily: 'var(--font-brush)', fontSize: '2.1rem', color: visualQuality.color, marginTop: 8 }}>
                  {visualQuality.label}
                </div>
              </div>
              <button type="button" className="btn-ghost" onClick={finishReveal}>
                <FastForward size={15} />
                演出スキップ
              </button>
            </div>
          )}

          {phase === 'done' && (
            <div
              className="washi-panel pop-in"
              style={{
                width: 'min(92vw, 480px)',
                padding: '22px 24px',
                textAlign: 'center',
                borderColor: quality.color,
                boxShadow: `0 0 48px ${quality.color}55, 0 20px 55px rgba(0,0,0,0.85)`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="rarity-pill" style={{ color: quality.color }}>
                  品質：{quality.label} ({quality.grade})
                </span>
                <span className="rarity-pill" style={{ color: elMeta.color }}>
                  {elMeta.kanji}・{elMeta.name}
                </span>
                {mutation.type !== 'none' && (
                  <span
                    className="rarity-pill pulse-glow"
                    style={{ color: mutation.color, background: 'rgba(0,0,0,0.75)' }}
                  >
                    変異：{mutation.label} ×{mutation.multiplier}
                  </span>
                )}
              </div>

              <div style={{ color: quality.color, fontSize: '1.05rem', letterSpacing: '0.12em', marginBottom: 4 }}>
                {'★'.repeat(quality.stars)}
              </div>

              <h3
                style={{
                  margin: '4px 0 8px',
                  fontFamily: 'var(--font-brush)',
                  fontSize: 'clamp(1.75rem, 5vw, 2.45rem)',
                  color: '#fff9eb',
                  textShadow: `0 0 22px ${quality.color}88`,
                }}
              >
                {mutation.prefix}
                {material.name}
              </h3>

              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#cfc4b4', lineHeight: 1.65 }}>
                {material.lore}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginBottom: 18,
                  padding: '10px',
                  borderRadius: 6,
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(212,175,55,0.2)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>素材番号</div>
                  <div className="mono-num" style={{ fontWeight: 700, color: '#e8dfd1' }}>
                    No.{String(material.no).padStart(3, '0')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>品質倍率</div>
                  <div className="mono-num" style={{ fontWeight: 700, color: quality.color }}>
                    ×{quality.multiplier}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>霊力値</div>
                  <div className="mono-num" style={{ fontWeight: 700, color: '#ffe285' }}>
                    {rollPower.toLocaleString()}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={() => onComplete(rollResult.rolled)}
              >
                <Flame size={20} />
                炉へ投入して鍛造開始
              </button>
            </div>
          )}
        </div>

        <div style={{ fontSize: '0.78rem', color: 'rgba(232,223,209,0.65)' }}>
          {phase === 'sealed' ? '※画面中央の原石をタップ／クリック' : ''}
        </div>
      </div>
    </div>
  );
}
