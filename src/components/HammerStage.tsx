import { useCallback, useEffect, useRef, useState } from 'react';
import { Hammer } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ParticleSystem } from '../graphics/particles';
import { drawForgeScene } from '../graphics/sceneRenderer';
import { HammerHit, HammerResult, HitGrade, RolledMaterial, SmeltResult } from '../types/game';

interface HammerStageProps {
  material: RolledMaterial;
  smelt: SmeltResult;
  onComplete: (result: HammerResult) => void;
}

const TOTAL_STRIKES = 10;

// 全10打のリズム（序盤ゆっくり→中盤折り返し→終盤8〜10打の高速連撃ラッシュ！）
const STRIKE_PERIODS_MS = [1650, 1550, 1450, 1320, 1240, 1180, 1100, 960, 880, 800];

const GRADE_META: Record<HitGrade, { label: string; color: string; score: number }> = {
  perfect: { label: '神打！！', color: '#ffe885', score: 100 },
  great: { label: '極打！', color: '#7ae8ff', score: 82 },
  good: { label: '良打', color: '#a8f0c0', score: 64 },
  ok: { label: '並', color: '#d9c6a8', score: 44 },
  miss: { label: '空振り…', color: '#ff6b4a', score: 10 },
};

export function HammerStage({ material, smelt, onComplete }: HammerStageProps) {
  const [strikeIdx, setStrikeIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lastJudge, setLastJudge] = useState<{ label: string; color: string; id: number } | null>(null);
  const [shakeClass, setShakeClass] = useState('');
  const [hitFlash, setHitFlash] = useState(0);
  const [hitsLog, setHitsLog] = useState<HammerHit[]>([]);
  const [ringProgress, setRingProgress] = useState(0); // 0=外 -> 1=ピッタリ -> >1 過ぎ
  const [hammerAnim, setHammerAnim] = useState(0); // 0=上がり -> 1=振り下ろし

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const strikeStartRef = useRef(performance.now());
  const strikeIdxRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const hitsRef = useRef<HammerHit[]>([]);
  const finishedRef = useRef(false);
  const hammerAnimRef = useRef(0);
  const judgeSeqRef = useRef(0);

  const completeAll = useCallback(
    (finalHits: HammerHit[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const sum = finalHits.reduce((acc, h) => acc + GRADE_META[h.grade].score, 0);
      const comboBonus = Math.min(12, maxComboRef.current * 1.4);
      const score = Math.max(8, Math.min(100, Math.round(sum / TOTAL_STRIKES + comboBonus * 0.45)));
      const perfectCount = finalHits.filter((h) => h.grade === 'perfect').length;
      const greatCount = finalHits.filter((h) => h.grade === 'great').length;
      const missCount = finalHits.filter((h) => h.grade === 'miss').length;
      const avgOffset =
        finalHits.reduce((acc, h) => acc + Math.abs(h.offsetMs), 0) / Math.max(1, finalHits.length);

      const res: HammerResult = {
        score,
        hits: finalHits,
        perfectCount,
        greatCount,
        missCount,
        maxCombo: maxComboRef.current,
        averageOffsetMs: Math.round(avgOffset),
      };
      window.setTimeout(() => onComplete(res), 680);
    },
    [onComplete]
  );

  const recordStrike = useCallback(
    (grade: HitGrade, offsetMs: number) => {
      if (finishedRef.current || strikeIdxRef.current >= TOTAL_STRIKES) return;

      const idx = strikeIdxRef.current;
      let nextCombo = comboRef.current;
      if (grade === 'perfect' || grade === 'great') {
        nextCombo += 1;
      } else if (grade === 'miss') {
        nextCombo = 0;
      }
      comboRef.current = nextCombo;
      if (nextCombo > maxComboRef.current) maxComboRef.current = nextCombo;

      const hit: HammerHit = { index: idx, grade, offsetMs, comboAfter: nextCombo };
      hitsRef.current = [...hitsRef.current, hit];
      setHitsLog(hitsRef.current);
      setCombo(nextCombo);

      // 音・火花・シェイク
      soundEngine.playHammerHit(grade, nextCombo);
      judgeSeqRef.current += 1;
      setLastJudge({ ...GRADE_META[grade], id: judgeSeqRef.current });
      hammerAnimRef.current = 1;
      setHammerAnim(1);

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const cx = rect.width * 0.5;
        const cy = rect.height * 0.56;
        if (grade === 'perfect') {
          const sparkColors =
            nextCombo >= 7
              ? ['#ffffff', '#ffe885', '#ff66e0', '#66f0ff', '#ffa640']
              : nextCombo >= 4
              ? ['#fffbe0', '#ffd147', '#ff9924']
              : ['#fff4cc', '#ffb84d', '#ff5924'];
          particlesRef.current.spawnSparks(cx, cy, 42 + nextCombo * 4, 180, 600, sparkColors);
          particlesRef.current.spawnRing(cx, cy, nextCombo >= 7 ? '#ff99f2' : '#ffe285', 22);
          setShakeClass(nextCombo >= 5 ? 'shake-lg' : 'shake-sm');
          setHitFlash(0.32);
        } else if (grade === 'great') {
          particlesRef.current.spawnSparks(cx, cy, 28, 140, 440, ['#fff6cc', '#ffba42', '#ff6b24']);
          particlesRef.current.spawnRing(cx, cy, '#7ae8ff', 18);
          setShakeClass('shake-sm');
          setHitFlash(0.18);
        } else if (grade === 'good') {
          particlesRef.current.spawnSparks(cx, cy, 16, 100, 320);
        }
        window.setTimeout(() => setShakeClass(''), 220);
        window.setTimeout(() => setHitFlash(0), 100);
      }

      const nextIdx = idx + 1;
      strikeIdxRef.current = nextIdx;
      setStrikeIdx(nextIdx);

      if (nextIdx >= TOTAL_STRIKES) {
        completeAll(hitsRef.current);
      } else {
        strikeStartRef.current = performance.now();
      }
    },
    [completeAll]
  );

  const handleStrikeInput = useCallback(() => {
    if (finishedRef.current || strikeIdxRef.current >= TOTAL_STRIKES) return;
    soundEngine.unlock();
    const period = STRIKE_PERIODS_MS[strikeIdxRef.current] ?? 1000;
    const elapsed = performance.now() - strikeStartRef.current;
    const target = period * 0.78;
    const offsetMs = elapsed - target;
    const abs = Math.abs(offsetMs);

    let grade: HitGrade = 'miss';
    if (abs <= 75) grade = 'perfect';
    else if (abs <= 145) grade = 'great';
    else if (abs <= 230) grade = 'good';
    else if (abs <= 340) grade = 'ok';
    else grade = 'miss';

    recordStrike(grade, Math.round(offsetMs));
  }, [recordStrike]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleStrikeInput();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStrikeInput]);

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

      hammerAnimRef.current = Math.max(0, hammerAnimRef.current - dt * 5.2);
      setHammerAnim(hammerAnimRef.current);

      let prog = 0;
      if (!finishedRef.current && strikeIdxRef.current < TOTAL_STRIKES) {
        const period = STRIKE_PERIODS_MS[strikeIdxRef.current] ?? 1000;
        const elapsed = now - strikeStartRef.current;
        const target = period * 0.78;
        prog = elapsed / target;
        if (elapsed >= period) {
          recordStrike('miss', Math.round(elapsed - target));
        }
      }
      setRingProgress(prog);

      if (w > 0 && h > 0) {
        drawForgeScene(ctx, w, h, t, 0.52 + comboRef.current * 0.04);

        const cx = w * 0.5;
        const anvilY = h * 0.59;

        // 重厚な鉄製金床
        ctx.fillStyle = '#1f1c1a';
        ctx.beginPath();
        ctx.moveTo(cx - 190, anvilY);
        ctx.lineTo(cx + 210, anvilY);
        ctx.lineTo(cx + 150, anvilY + 46);
        ctx.lineTo(cx - 135, anvilY + 46);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 160, 70, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 叩くごとに伸びていく赤熱鋼
        const shapeP = Math.min(1, strikeIdxRef.current / TOTAL_STRIKES);
        const barLen = 180 + shapeP * 240;
        const barH = 38 - shapeP * 20;
        const heatColor =
          comboRef.current >= 6 ? '#fff9d6' : smelt.quenchGrade === 'perfect' ? '#ffd97a' : '#ff9838';

        ctx.save();
        ctx.translate(cx, anvilY - barH * 0.5 + 2);
        ctx.shadowColor = heatColor;
        ctx.shadowBlur = 22 + comboRef.current * 4;
        const bg = ctx.createLinearGradient(-barLen / 2, 0, barLen / 2, 0);
        bg.addColorStop(0, '#4f1e14');
        bg.addColorStop(0.5, heatColor);
        bg.addColorStop(1, shapeP > 0.45 ? '#fff6d6' : '#a83118');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-barLen / 2, -barH * 0.45);
        ctx.lineTo(barLen / 2 - shapeP * 32, -barH * 0.45);
        ctx.lineTo(barLen / 2, 0);
        ctx.lineTo(barLen / 2 - shapeP * 32, barH * 0.45);
        ctx.lineTo(-barLen / 2, barH * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 振り下ろされる鉄槌シルエット
        ctx.save();
        const hammerAngle = -0.78 + hammerAnimRef.current * 0.92;
        ctx.translate(cx + 95, anvilY - 95);
        ctx.rotate(hammerAngle);
        ctx.fillStyle = '#3b281a';
        ctx.fillRect(-130, -6, 135, 12);
        ctx.fillStyle = '#363230';
        ctx.fillRect(-155, -26, 40, 52);
        ctx.strokeStyle = 'rgba(255, 200, 120, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-155, -26, 40, 52);
        ctx.restore();

        // タイミング収束リング
        if (!finishedRef.current && strikeIdxRef.current < TOTAL_STRIKES) {
          const targetR = 46;
          const outerR = Math.max(12, targetR + (1 - prog) * 145);
          const near = Math.abs(1 - prog) < 0.14;

          ctx.save();
          ctx.strokeStyle = near ? '#fff6b8' : 'rgba(212, 175, 55, 0.65)';
          ctx.lineWidth = near ? 5 : 3;
          ctx.beginPath();
          ctx.arc(cx, anvilY - 12, targetR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = near ? '#ffe066' : prog > 1.05 ? '#ff5938' : '#ff9d3b';
          ctx.lineWidth = near ? 6 : 4;
          ctx.globalAlpha = Math.max(0.25, Math.min(1, prog * 1.1));
          ctx.beginPath();
          ctx.arc(cx, anvilY - 12, outerR, 0, Math.PI * 2);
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
  }, [recordStrike, smelt.quenchGrade]);

  const phaseTitle =
    strikeIdx < 3 ? '序盤：荒打ち' : strikeIdx < 7 ? '中盤：折り返し鍛錬' : '終盤：神打ち連撃ラッシュ！';

  return (
    <div
      className={`stage-root ${shakeClass}`}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        handleStrikeInput();
      }}
      style={{ touchAction: 'none', cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      {hitFlash > 0 && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fff3c4',
            opacity: hitFlash,
            pointerEvents: 'none',
            zIndex: 35,
          }}
        />
      )}

      <div className="stage-content">
        <div className="step-hud">
          <div className="step-badge">
            <Hammer size={14} /> 工程 2 / 3｜折り返し鍛錬（{Math.min(strikeIdx + 1, TOTAL_STRIKES)} / {TOTAL_STRIKES}）
          </div>
          <h2 className="step-title">{phaseTitle}</h2>
          <p className="step-sub">
            {combo >= 2
              ? `🔥 ${combo} 連続神打コンボ！（打撃音＆火花が進化中）`
              : `リングが重なる瞬間にタップ／クリック／Space`}
          </p>
        </div>

        {lastJudge && (
          <div key={lastJudge.id} className="judge-popup" style={{ color: lastJudge.color, top: '36%' }}>
            {lastJudge.label}
          </div>
        )}

        <div className="interactive" style={{ width: 'min(94vw, 520px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* 10打インジケータ */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6 }}>
            {Array.from({ length: TOTAL_STRIKES }).map((_, i) => {
              const h = hitsLog[i];
              const col = h ? GRADE_META[h.grade].color : i === strikeIdx ? '#ffe285' : 'rgba(255,255,255,0.18)';
              return (
                <div
                  key={i}
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: h ? col : 'rgba(20,16,14,0.8)',
                    border: `1px solid ${col}`,
                    boxShadow: h?.grade === 'perfect' ? `0 0 10px ${col}` : 'none',
                    transform: i === strikeIdx ? 'scaleY(1.45)' : 'none',
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleStrikeInput();
            }}
          >
            <Hammer size={22} />
            <span>
              叩け！！（{Math.min(strikeIdx, TOTAL_STRIKES)} / {TOTAL_STRIKES}）
            </span>
          </button>

          <div style={{ textAlign: 'center', fontSize: '0.78rem', color: 'rgba(232,223,209,0.68)' }}>
            素材：{material.material.name} ／ 焼き入れ：{smelt.quenchGrade.toUpperCase()} ／ タイミング精度 {Math.round(ringProgress * 100)}% ／ 槌角 {Math.round(hammerAnim * 100)}
          </div>
        </div>
      </div>
    </div>
  );
}
