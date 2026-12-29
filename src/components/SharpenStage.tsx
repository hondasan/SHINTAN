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
  { name: '粗砥（あらと）', desc: '速い光点を追って黒皮を落とせ', color: '#d4a373', omega: 2.7 },
  { name: '中砥（なかと）', desc: '一定リズムの光点に重ねて磨け', color: '#8ee8f8', omega: 2.0 },
  { name: '仕上砥（しあげと）', desc: 'ゆっくり繊細に光点をなぞり刃文を出せ', color: '#ffe885', omega: 1.45 },
] as const;

type SyncState = 'idle' | 'perfect' | 'good' | 'off';

export function SharpenStage({ material, smelt, hammer, onComplete }: SharpenStageProps) {
  const [progress, setProgress] = useState(0); // 0..1
  const [stageIdx, setStageIdx] = useState<0 | 1 | 2>(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [syncPct, setSyncPct] = useState(0);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [stageToast, setStageToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const progressRef = useRef(0);
  const stageRef = useRef<0 | 1 | 2>(0);
  const strokesRef = useRef(0);
  const startTimeRef = useRef(performance.now());
  const guideXRef = useRef(400);
  const guideDirRef = useRef(1);
  const pointerXRef = useRef<number | null>(null);
  const syncStateRef = useRef<SyncState>('idle');
  const syncScoreSumRef = useRef(0);
  const syncSamplesRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastDirRef = useRef(0);
  const completedRef = useRef(false);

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
    (deltaDist: number, clientX: number, clientY: number, dirX: number, keyboardSync?: SyncState) => {
      if (completedRef.current) return;
      soundEngine.unlock();

      const canvas = canvasRef.current;
      const rect = canvas?.getBoundingClientRect();
      const localX = rect ? clientX - rect.left : guideXRef.current;
      const localY = rect ? clientY - rect.top : 300;
      pointerXRef.current = localX;

      // 光点ガイドとのシンクロ精度判定
      let st: SyncState = 'good';
      let sampleScore = 0.65;
      let speedMult = 1.0;

      if (keyboardSync) {
        st = keyboardSync;
        sampleScore = st === 'perfect' ? 1.0 : st === 'good' ? 0.65 : 0.3;
        speedMult = st === 'perfect' ? 1.48 : st === 'good' ? 1.0 : 0.72;
      } else {
        const distToGuide = Math.abs(localX - guideXRef.current);
        if (distToGuide <= 68) {
          st = 'perfect';
          sampleScore = 1.0;
          speedMult = 1.52;
        } else if (distToGuide <= 135) {
          st = 'good';
          sampleScore = 0.65;
          speedMult = 1.05;
        } else {
          st = 'off';
          sampleScore = 0.25;
          speedMult = 0.68;
        }
      }

      syncStateRef.current = st;
      setSyncState(st);
      syncScoreSumRef.current += sampleScore * deltaDist;
      syncSamplesRef.current += deltaDist;
      const livePct = Math.round(
        Math.min(100, (syncScoreSumRef.current / Math.max(1, syncSamplesRef.current)) * 100)
      );
      setSyncPct(livePct);

      const normSpeed = Math.min(1, deltaDist / 28);
      const gain =
        deltaDist *
        speedMult *
        (stageRef.current === 0 ? 0.0005 : stageRef.current === 1 ? 0.00044 : 0.00042);
      progressRef.current = Math.min(1, progressRef.current + gain);

      if (dirX !== 0 && Math.sign(dirX) !== lastDirRef.current) {
        lastDirRef.current = Math.sign(dirX);
        strokesRef.current += 1;
        setStrokeCount(strokesRef.current);
      }

      soundEngine.playWhetstoneStroke(stageRef.current, normSpeed);

      if (canvas && rect) {
        particlesRef.current.spawnDroplets(localX, localY, st === 'perfect' ? 4 : 2, Math.sign(dirX || 1));
        if (st === 'perfect') {
          particlesRef.current.spawnSparks(localX, localY, 4, 70, 240, ['#ffffff', '#ffe885', '#7ae8ff', '#ff99f2']);
        } else if (stageRef.current === 2 && Math.random() < 0.35) {
          particlesRef.current.spawnSparks(localX, localY, 2, 50, 180, ['#ffffff', '#ffe89a', '#b8f0ff']);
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
          particlesRef.current.spawnRing(canvas.clientWidth * 0.5, canvas.clientHeight * 0.52, STAGE_META[nextStage].color, 28);
        }
      }

      setProgress(progressRef.current);

      if (progressRef.current >= 1 && !completedRef.current) {
        completedRef.current = true;
        soundEngine.playWhetstoneStageUp(3);
        if (canvas) {
          particlesRef.current.spawnGoldLeaf(canvas.clientWidth * 0.5, canvas.clientHeight * 0.48, 42);
          particlesRef.current.spawnRing(canvas.clientWidth * 0.5, canvas.clientHeight * 0.52, '#fff5cc', 36);
        }

        const avgSync = syncScoreSumRef.current / Math.max(1, syncSamplesRef.current);
        const score = Math.max(30, Math.min(100, Math.round(35 + avgSync * 65)));
        const res: SharpenResult = {
          score,
          coarseScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 6)),
          mediumScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 6)),
          finishScore: Math.min(100, score + Math.round((Math.random() - 0.5) * 4)),
          strokeCount: strokesRef.current,
          lusterRatio: Math.min(1, 0.35 + avgSync * 0.65),
          durationMs: Math.round(performance.now() - startTimeRef.current),
        };
        window.setTimeout(() => onComplete(res), 850);
      }
    },
    [onComplete]
  );

  // PCキーボード補助（ガイドの移動方向と ←/→ を合わせると極光シンクロ！）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        const canvas = canvasRef.current;
        const rect = canvas?.getBoundingClientRect();
        const cx = rect ? rect.left + guideXRef.current : 400;
        const cy = rect ? rect.top + rect.height * 0.52 : 300;
        const keyDir = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : guideDirRef.current;
        const kbSync: SyncState = keyDir === guideDirRef.current ? 'perfect' : 'good';
        applyPolishDelta(68, cx, cy, keyDir, kbSync);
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
    let phase = 0;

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

      if (w > 0 && h > 0) {
        drawWhetstoneScene(ctx, w, h, t, stageRef.current);

        const len = Math.min(w * 0.84, 660);
        const bladeHalfSpan = Math.min(220, len * 0.34);

        // ガイド光点の往復運動（ステージごとに速度変化）
        const omega = STAGE_META[stageRef.current].omega;
        const prevSin = Math.sin(phase);
        phase += dt * omega;
        const curSin = Math.sin(phase);
        guideDirRef.current = curSin >= prevSin ? 1 : -1;
        const gx = w * 0.5 + curSin * bladeHalfSpan;
        const gy = h * 0.52;
        guideXRef.current = gx;

        // 刀身描画（黒皮が剥がれ、刃文と鏡面が輝く！）
        drawWeapon(ctx, previewWeapon, {
          cx: w * 0.5,
          cy: h * 0.53,
          length: len,
          angle: 0.02,
          time: t,
          lightX: curSin * 0.72,
          polishProgress: progressRef.current,
          showAura: progressRef.current > 0.62 || syncStateRef.current === 'perfect',
        });

        // 光の研磨ガイド（シンクロ追従ターゲット）
        if (progressRef.current < 0.99) {
          const isPerf = syncStateRef.current === 'perfect';
          const isGood = syncStateRef.current === 'good';
          const ringColor = isPerf ? '#ffe885' : isGood ? '#7ae8ff' : STAGE_META[stageRef.current].color;

          // レールライン
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 240, 190, 0.22)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(w * 0.5 - bladeHalfSpan, gy - 54);
          ctx.lineTo(w * 0.5 + bladeHalfSpan, gy - 54);
          ctx.stroke();
          ctx.setLineDash([]);

          // 縦の追従ライトビーム
          const colGrad = ctx.createLinearGradient(gx, gy - 72, gx, gy + 44);
          colGrad.addColorStop(0, `${ringColor}00`);
          colGrad.addColorStop(0.5, `${ringColor}${isPerf ? 'aa' : '55'}`);
          colGrad.addColorStop(1, `${ringColor}00`);
          ctx.fillStyle = colGrad;
          ctx.fillRect(gx - (isPerf ? 28 : 18), gy - 72, isPerf ? 56 : 36, 116);

          // ガイド光球（ターゲットリング）
          ctx.globalCompositeOperation = 'lighter';
          const rad = isPerf ? 26 + Math.sin(t * 14) * 3 : 22;
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = isPerf ? 4.5 : 3;
          ctx.beginPath();
          ctx.arc(gx, gy - 54, rad, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = ringColor;
          ctx.shadowBlur = isPerf ? 28 : 16;
          ctx.beginPath();
          ctx.arc(gx, gy - 54, isPerf ? 11 : 8, 0, Math.PI * 2);
          ctx.fill();

          // 方向矢印ヒント
          ctx.font = '700 13px "Shippori Mincho", serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = ringColor;
          ctx.fillText(guideDirRef.current > 0 ? '→ なぞれ' : 'なぞれ ←', gx, gy - 88);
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
  const syncBadgeLabel =
    syncState === 'perfect'
      ? '★ 極光シンクロ！！'
      : syncState === 'good'
      ? '良好・そのまま追従'
      : syncState === 'off'
      ? '光点に重ねてなぞろう'
      : '光点を追って往復スワイプ';
  const syncBadgeColor =
    syncState === 'perfect' ? '#ffe885' : syncState === 'good' ? '#7ae8ff' : syncState === 'off' ? '#ff9470' : '#c9bfb0';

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
          <h2 className="step-title">光点を追って、刃を研ぎ澄ませ</h2>
          <p className="step-sub">{currentMeta.desc}（PC：←→キーを光点と同じ向きでもOK）</p>
        </div>

        {stageToast && (
          <div className="judge-popup" style={{ color: currentMeta.color, top: '32%' }}>
            {stageToast}
          </div>
        )}

        <div className="interactive washi-panel" style={{ width: 'min(94vw, 560px)', padding: '14px 18px' }}>
          {/* シンクロ状態＆精度 */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 800, fontSize: '0.88rem', color: syncBadgeColor }}>
              {syncBadgeLabel}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--washi-dim)' }}>
              シンクロ精度：
              <strong className="mono-num" style={{ color: syncPct >= 80 ? '#ffe885' : syncPct >= 55 ? '#7ae8ff' : '#e8dfd1', fontSize: '0.96rem' }}>
                {syncPct}%
              </strong>
            </span>
          </div>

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
