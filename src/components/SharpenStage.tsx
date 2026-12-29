import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ParticleSystem } from '../graphics/particles';
import { drawWhetstoneScene } from '../graphics/sceneRenderer';
import { drawWeapon } from '../graphics/weaponRenderer';
import { ForgedWeapon, HammerResult, RolledMaterial, SharpenResult, SmeltResult } from '../types/game';

interface SharpenStageProps {
  material: RolledMaterial;
  smelt: SmeltResult;
  hammer: HammerResult;
  onComplete: (result: SharpenResult) => void;
}

const STAGE_META = [
  { name: '粗砥（あらと）', desc: '黒皮を力強く削り落とせ', color: '#d4a373' },
  { name: '中砥（なかと）', desc: '地金を整え鋭い鏡面を出せ', color: '#8ee8f8' },
  { name: '仕上砥（しあげと）', desc: '魂の刃文を浮かび上がらせよ', color: '#ffe885' },
] as const;

export function SharpenStage({ material, smelt, hammer, onComplete }: SharpenStageProps) {
  const [progress, setProgress] = useState(0); // 0..1
  const [stageIdx, setStageIdx] = useState<0 | 1 | 2>(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [stageToast, setStageToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const progressRef = useRef(0);
  const stageRef = useRef<0 | 1 | 2>(0);
  const strokesRef = useRef(0);
  const startTimeRef = useRef(performance.now());
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastDirRef = useRef(0);
  const goodRhythmRef = useRef(0);
  const totalMoveRef = useRef(0);
  const completedRef = useRef(false);

  // 研ぎ表示用の仮プレビュー武器
  const previewWeapon = useMemo<ForgedWeapon>(() => {
    const primary = material.material.primaryColor;
    const glow = material.material.glowColor;
    return {
      definition: {
        id: 'preview',
        no: 0,
        name: '鍛造中の刀身',
        category: 'uchigatana',
        element: material.material.element,
        forgeTier: Math.min(4, Math.max(1, Math.round(hammer.score / 24))) as 0 | 1 | 2 | 3 | 4,
        baseMultiplier: 1,
        hamon: material.material.element === 'flame' ? 'flame' : material.material.element === 'thunder' ? 'lightning' : 'midare',
        bladeColor: '#98a3ad',
        edgeColor: glow,
        hiltColor: '#1f1916',
        cordColor: primary,
        accentColor: '#d4af37',
        auraColor: glow,
        lore: '',
        isUnique: false,
      },
      material,
      smelt,
      hammer,
      sharpen: { score: 0, coarseScore: 0, mediumScore: 0, finishScore: 0, strokeCount: 0, lusterRatio: 0, durationMs: 0 },
      forgeScore: hammer.score,
      forgeRank: 'B',
      hamon: material.material.element === 'flame' ? 'flame' : material.material.element === 'thunder' ? 'lightning' : 'midare',
      damascusLayers: Math.max(80, hammer.maxCombo * 80),
      individualMultiplier: 1,
      auraIntensity: 0.45,
      isNewDiscovery: false,
      createdAt: Date.now(),
    };
  }, [material, smelt, hammer]);

  const applyPolishDelta = useCallback(
    (deltaDist: number, clientX: number, clientY: number, dirX: number) => {
      if (completedRef.current) return;
      soundEngine.unlock();

      const normSpeed = Math.min(1, deltaDist / 28);
      const gain = deltaDist * (stageRef.current === 0 ? 0.00052 : stageRef.current === 1 ? 0.00046 : 0.00044);
      progressRef.current = Math.min(1, progressRef.current + gain);
      totalMoveRef.current += deltaDist;

      // 適正スピードで極光ボーナス
      if (normSpeed >= 0.16 && normSpeed <= 0.88) {
        goodRhythmRef.current += deltaDist;
      }

      if (dirX !== 0 && Math.sign(dirX) !== lastDirRef.current) {
        lastDirRef.current = Math.sign(dirX);
        strokesRef.current += 1;
        setStrokeCount(strokesRef.current);
      }

      soundEngine.playWhetstoneStroke(stageRef.current, normSpeed);

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const lx = clientX - rect.left;
        const ly = clientY - rect.top;
        particlesRef.current.spawnDroplets(lx, ly, stageRef.current === 2 ? 2 : 3, Math.sign(dirX || 1));
        if (stageRef.current === 2 && Math.random() < 0.35) {
          particlesRef.current.spawnSparks(lx, ly, 2, 50, 180, ['#ffffff', '#ffe89a', '#b8f0ff']);
        }
      }

      const nextStage: 0 | 1 | 2 =
        progressRef.current >= 0.66 ? 2 : progressRef.current >= 0.33 ? 1 : 0;
      if (nextStage > stageRef.current) {
        stageRef.current = nextStage;
        setStageIdx(nextStage);
        soundEngine.playWhetstoneStageUp(nextStage);
        setStageToast(`${STAGE_META[nextStage].name} へ`);
        window.setTimeout(() => setStageToast(null), 1100);
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          particlesRef.current.spawnRing(rect.width * 0.5, rect.height * 0.52, STAGE_META[nextStage].color, 28);
        }
      }

      setProgress(progressRef.current);

      if (progressRef.current >= 1 && !completedRef.current) {
        completedRef.current = true;
        soundEngine.playWhetstoneStageUp(3);
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          particlesRef.current.spawnGoldLeaf(rect.width * 0.5, rect.height * 0.48, 36);
          particlesRef.current.spawnRing(rect.width * 0.5, rect.height * 0.52, '#fff5cc', 36);
        }

        const rhythmRatio = Math.min(1, goodRhythmRef.current / Math.max(1, totalMoveRef.current));
        const strokeBonus = Math.min(1, strokesRef.current / 14);
        const score = Math.max(45, Math.min(100, Math.round(58 + rhythmRatio * 28 + strokeBonus * 14)));
        const res: SharpenResult = {
          score,
          coarseScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 8)),
          mediumScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 8)),
          finishScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 6)),
          strokeCount: strokesRef.current,
          lusterRatio: Math.min(1, 0.45 + rhythmRatio * 0.55),
          durationMs: Math.round(performance.now() - startTimeRef.current),
        };
        window.setTimeout(() => onComplete(res), 850);
      }
    },
    [onComplete]
  );

  // PCキーボード補助（左右キー連打でも研げる）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        const canvas = canvasRef.current;
        const rect = canvas?.getBoundingClientRect();
        const cx = rect ? rect.left + rect.width * 0.5 : 400;
        const cy = rect ? rect.top + rect.height * 0.52 : 300;
        applyPolishDelta(68, cx, cy, e.code === 'ArrowLeft' ? -1 : 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyPolishDelta]);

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
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const t = (now - start) / 1000;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w > 0 && h > 0) {
        drawWhetstoneScene(ctx, w, h, t, stageRef.current);

        // 刀身描画（progressRef で黒皮が左から剥がれ、刃文と鏡面が輝く！）
        const len = Math.min(w * 0.86, 680);
        drawWeapon(ctx, previewWeapon, {
          cx: w * 0.5,
          cy: h * 0.53,
          length: len,
          angle: 0.02,
          time: t,
          lightX: Math.sin(t * 2.1) * 0.65,
          polishProgress: progressRef.current,
          showAura: progressRef.current > 0.68,
        });

        // 往復ガイド矢印（未完了時）
        if (progressRef.current < 0.98) {
          const gx = w * 0.5 + Math.sin(t * 3.8) * Math.min(180, w * 0.28);
          const gy = h * 0.42;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 240, 190, 0.78)';
          ctx.shadowColor = STAGE_META[stageRef.current].color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(gx, gy, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 240, 190, 0.28)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 - Math.min(180, w * 0.28), gy);
          ctx.lineTo(w * 0.5 + Math.min(180, w * 0.28), gy);
          ctx.stroke();
          ctx.restore();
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
  }, [previewWeapon]);

  const currentMeta = STAGE_META[stageIdx];

  return (
    <div
      className="stage-root"
      style={{ touchAction: 'none', cursor: 'grab' }}
      onPointerDown={(e) => {
        lastPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!lastPosRef.current && e.buttons === 0 && e.pointerType === 'mouse') return;
        const prev = lastPosRef.current ?? { x: e.clientX, y: e.clientY };
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          applyPolishDelta(dist, e.clientX, e.clientY, dx);
          lastPosRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={() => {
        lastPosRef.current = null;
      }}
      onPointerCancel={() => {
        lastPosRef.current = null;
      }}
    >
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      <div className="stage-content">
        <div className="step-hud">
          <div className="step-badge" style={{ color: currentMeta.color, borderColor: currentMeta.color }}>
            <Sparkles size={14} /> 工程 3 / 3｜{currentMeta.name}
          </div>
          <h2 className="step-title">刃に沿って左右に往復研ぎせよ</h2>
          <p className="step-sub">{currentMeta.desc}（ドラッグ／スワイプ／←→キー）</p>
        </div>

        {stageToast && (
          <div className="judge-popup" style={{ color: currentMeta.color, top: '34%' }}>
            {stageToast}
          </div>
        )}

        <div className="interactive washi-panel" style={{ width: 'min(94vw, 560px)', padding: '14px 18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
            {STAGE_META.map((m, idx) => {
              const active = idx === stageIdx;
              const done = idx < stageIdx || progress >= 1;
              return (
                <div
                  key={m.name}
                  style={{
                    textAlign: 'center',
                    padding: '5px 4px',
                    borderRadius: 6,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: done || active ? m.color : 'rgba(255,255,255,0.35)',
                    border: `1px solid ${active ? m.color : done ? `${m.color}66` : 'rgba(255,255,255,0.12)'}`,
                    background: active ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.3)',
                  }}
                >
                  {done ? '✓ ' : ''}
                  {m.name}
                </div>
              );
            })}
          </div>

          <div style={{ height: 14, borderRadius: 999, background: '#10141a', border: '1px solid rgba(212,175,55,0.35)', overflow: 'hidden', marginBottom: 8 }}>
            <div
              style={{
                height: '100%',
                width: `${progress * 100}%`,
                background: 'linear-gradient(90deg, #b88b58, #7ae8ff, #fff3b8)',
                transition: 'width 0.05s linear',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--washi-dim)' }}>
            <span>研磨度：<strong className="mono-num" style={{ color: '#ffe285' }}>{Math.round(progress * 100)}%</strong></span>
            <span>往復：<strong className="mono-num" style={{ color: '#e8dfd1' }}>{strokeCount}</strong> 回</span>
          </div>
        </div>
      </div>
    </div>
  );
}
