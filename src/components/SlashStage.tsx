import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { calculateSlashDamage } from '../engine/damage';
import { ParticleSystem, drawLightningBolt } from '../graphics/particles';
import { BossVisualState, drawArenaScene, drawMagatsumikoto } from '../graphics/sceneRenderer';
import { ForgedWeapon, SlashResult } from '../types/game';
import { formatJapaneseDamage, getDamageTier } from '../utils/formatNumber';

interface SlashStageProps {
  weapon: ForgedWeapon;
  onComplete: (slash: SlashResult) => void;
}

type SlashSubPhase = 'intro' | 'tense' | 'flash' | 'hitstop' | 'impact' | 'done';

export function SlashStage({ weapon, onComplete }: SlashStageProps) {
  const [subPhase, setSubPhase] = useState<SlashSubPhase>('intro');
  const [result, setResult] = useState<SlashResult | null>(null);
  const [displayedDamage, setDisplayedDamage] = useState<string>('');
  const [invertFlash, setInvertFlash] = useState(false);
  const [whiteFlash, setWhiteFlash] = useState(0);
  const [shakeClass, setShakeClass] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem>(new ParticleSystem());
  const phaseRef = useRef<SlashSubPhase>('intro');
  const flashAtRef = useRef(0);
  const resultRef = useRef<SlashResult | null>(null);
  const splitOffsetRef = useRef(0);
  const slashLineAlphaRef = useRef(0);
  const resolvedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    soundEngine.stopForgeAmbience();
    // 対峙(1.4s) → 静寂と鼓動(ランダム 1.7〜3.4s) → 閃光！
    schedule(() => {
      if (resolvedRef.current) return;
      phaseRef.current = 'tense';
      setSubPhase('tense');
      soundEngine.playHeartbeat(0.95);

      const waitMs = 1750 + Math.random() * 1650;
      const hb1 = schedule(() => {
        if (phaseRef.current === 'tense') soundEngine.playHeartbeat(1.1);
      }, 950);
      const hb2 = schedule(() => {
        if (phaseRef.current === 'tense') soundEngine.playHeartbeat(1.3);
      }, 1850);
      timersRef.current.push(hb1, hb2);

      schedule(() => {
        if (resolvedRef.current) return;
        phaseRef.current = 'flash';
        setSubPhase('flash');
        flashAtRef.current = performance.now();
        soundEngine.playFlashCue();

        // 750ms 無反応なら時間切れ（浅手/お手つき判定）
        schedule(() => {
          if (!resolvedRef.current) {
            triggerStrike(true, 760);
          }
        }, 760);
      }, waitMs);
    }, 1350);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerStrike = useCallback(
    (forceFoul = false, overrideMs?: number) => {
      if (resolvedRef.current) return;
      const p = phaseRef.current;
      if (p === 'intro') return;

      soundEngine.unlock();
      resolvedRef.current = true;
      const isFoul = forceFoul || p === 'tense';
      const reactionMs =
        overrideMs ?? (isFoul ? 0 : Math.max(1, performance.now() - flashAtRef.current));

      const slash = calculateSlashDamage(weapon, reactionMs, isFoul);
      resultRef.current = slash;
      setResult(slash);

      // 抜刀風切り音 ＋ 0.18s 完全無音ヒットストップ！
      soundEngine.playDrawWind();
      phaseRef.current = 'hitstop';
      setSubPhase('hitstop');
      slashLineAlphaRef.current = 1;
      setInvertFlash(slash.tier >= 3);

      schedule(() => {
        setInvertFlash(false);
        phaseRef.current = 'impact';
        setSubPhase('impact');
        soundEngine.playSlashImpact(slash.tier);

        const canvas = canvasRef.current;
        const rect = canvas?.getBoundingClientRect();
        const w = rect?.width ?? 900;
        const h = rect?.height ?? 600;

        if (slash.tier === 0) {
          setShakeClass('shake-sm');
          particlesRef.current.spawnSparks(w * 0.5, h * 0.45, 16, 120, 320, ['#e8dfd1', '#998f82']);
        } else if (slash.tier <= 2) {
          setShakeClass('shake-sm');
          setWhiteFlash(0.42);
          particlesRef.current.spawnSparks(w * 0.5, h * 0.45, 45, 180, 560);
          particlesRef.current.spawnRing(w * 0.5, h * 0.45, '#ff9248', 28);
        } else if (slash.tier === 3) {
          setShakeClass('shake-lg');
          setWhiteFlash(0.75);
          particlesRef.current.spawnSparks(w * 0.5, h * 0.45, 80, 220, 740, ['#fff6c2', '#ffb84d', '#ff4d24']);
          particlesRef.current.spawnGoldLeaf(w * 0.5, h * 0.4, 38);
          particlesRef.current.spawnRing(w * 0.5, h * 0.45, '#ffd147', 40);
        } else {
          // Tier 4〜5：天地両断 / 次元崩壊！
          setShakeClass('shake-lg');
          setWhiteFlash(0.95);
          particlesRef.current.spawnSparks(
            w * 0.5,
            h * 0.45,
            120,
            260,
            920,
            slash.tier === 5
              ? ['#ffffff', '#ffe885', '#ff52e5', '#66f0ff', '#ffa640']
              : ['#fff8d6', '#ffd147', '#ff6a00', '#ff3814']
          );
          particlesRef.current.spawnGoldLeaf(w * 0.5, h * 0.38, slash.tier === 5 ? 95 : 65);
          particlesRef.current.spawnRing(w * 0.5, h * 0.45, slash.tier === 5 ? '#ff99ff' : '#ffe885', 56);
        }

        schedule(() => setWhiteFlash(0), 220);
        schedule(() => setShakeClass(''), 480);

        // ダメージカウントアップ演出（対数的に桁インフレして超気持ちいい！）
        const targetDmg = slash.damage;
        const steps = slash.tier >= 3 ? 22 : slash.tier >= 1 ? 14 : 1;
        for (let i = 1; i <= steps; i++) {
          schedule(() => {
            if (i === steps) {
              setDisplayedDamage(slash.formattedDamage);
              phaseRef.current = 'done';
              setSubPhase('done');
            } else {
              const frac = i / steps;
              const targetLen = targetDmg.toString().length;
              const curPow = Math.max(0, Math.floor((targetLen - 1) * frac));
              const lead = Number(targetDmg.toString().slice(0, 1)) || 1;
              const fake = BigInt(lead) * 10n ** BigInt(curPow) + BigInt(Math.floor(Math.random() * 9));
              setDisplayedDamage(formatJapaneseDamage(fake > targetDmg ? targetDmg : fake));
            }
          }, i * (slash.tier >= 4 ? 52 : 38));
        }
      }, 185);
    },
    [weapon]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        e.preventDefault();
        if (phaseRef.current === 'done' && resultRef.current) {
          onComplete(resultRef.current);
        } else {
          triggerStrike();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerStrike, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
    }
    const off = offscreenRef.current;
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    let rafId = 0;
    let last = performance.now();
    const start = last;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      off.width = canvas.width;
      off.height = canvas.height;
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
        const p = phaseRef.current;
        const slash = resultRef.current;
        const tier = slash?.tier ?? 0;

        // オフスクリーンへ聖域背景＋巨神マガツミコトを描画
        const storm = p === 'tense' ? 0.9 : p === 'flash' ? 1.0 : tier >= 4 ? 1.2 : 0.7;
        drawArenaScene(offCtx, w, h, t, storm);

        const bossScale = Math.min(w / 560, h / 560) * 1.05;
        const bossState: BossVisualState =
          p === 'flash'
            ? 'flash'
            : p === 'tense'
            ? 'tense'
            : p === 'hitstop'
            ? 'hit'
            : (p === 'impact' || p === 'done')
            ? tier >= 4
              ? 'split'
              : 'hit'
            : 'idle';
        drawMagatsumikoto(offCtx, w * 0.5, h * 0.48, bossScale, t, bossState, tier);

        // Tier 4〜5 スプリット（画面ごと斜め真っ二つ！）
        if ((p === 'impact' || p === 'done') && tier >= 4) {
          splitOffsetRef.current = Math.min(tier === 5 ? 64 : 42, splitOffsetRef.current + dt * 150);
          const offDist = splitOffsetRef.current;

          // 裂け目の奥に覗く異次元／紅蓮
          const riftGrad = ctx.createLinearGradient(0, h, w, 0);
          if (tier === 5) {
            riftGrad.addColorStop(0, '#ff33cc');
            riftGrad.addColorStop(0.5, '#fff6d6');
            riftGrad.addColorStop(1, '#33e0ff');
          } else {
            riftGrad.addColorStop(0, '#ff3814');
            riftGrad.addColorStop(0.5, '#fff2ad');
            riftGrad.addColorStop(1, '#ff9924');
          }
          ctx.fillStyle = riftGrad;
          ctx.fillRect(0, 0, w, h);

          // 上半面（斜め線より上）
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(w, 0);
          ctx.lineTo(w, h * 0.28);
          ctx.lineTo(0, h * 0.72);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(off, offDist * 0.9, -offDist * 0.45, w, h);
          ctx.restore();

          // 下半面（斜め線より下）
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, h * 0.72);
          ctx.lineTo(w, h * 0.28);
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(off, -offDist * 0.9, offDist * 0.45, w, h);
          ctx.restore();
        } else {
          ctx.drawImage(off, 0, 0, w, h);
        }

        // 居合の閃光サイン（極限の一瞬）
        if (p === 'flash') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const fg = ctx.createRadialGradient(w * 0.5, h * 0.43, 6, w * 0.5, h * 0.43, Math.min(w, h) * 0.45);
          fg.addColorStop(0, '#ffffff');
          fg.addColorStop(0.2, 'rgba(255, 224, 102, 0.9)');
          fg.addColorStop(0.5, 'rgba(255, 64, 32, 0.4)');
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, w, h);

          // 鋭い十字閃光ライン
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(w * 0.05, h * 0.7);
          ctx.lineTo(w * 0.95, h * 0.16);
          ctx.stroke();
          ctx.restore();
        }

        // 斬撃軌跡の残光ライン
        if (slashLineAlphaRef.current > 0) {
          slashLineAlphaRef.current = Math.max(0, slashLineAlphaRef.current - dt * (tier >= 4 ? 0.55 : 1.4));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = slashLineAlphaRef.current;
          ctx.strokeStyle = tier >= 5 ? '#ff99ff' : tier >= 3 ? '#ffe885' : '#ffffff';
          ctx.lineWidth = 10 + tier * 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-20, h * 0.73);
          ctx.lineTo(w + 20, h * 0.27);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3 + tier;
          ctx.stroke();
          ctx.restore();
        }

        // Tier 3 以上の持続雷鳴
        if ((p === 'impact' || p === 'done') && tier >= 3 && Math.random() < 0.16) {
          drawLightningBolt(
            ctx,
            w * Math.random(),
            0,
            w * (0.2 + Math.random() * 0.6),
            h * 0.85,
            tier === 5 ? '#ff99ff' : '#ffd147',
            3.5,
            48
          );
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
  }, []);

  const tierInfo = result ? getDamageTier(result.damage) : null;
  const barOpen = subPhase === 'tense' || subPhase === 'flash' || subPhase === 'hitstop';

  return (
    <div
      className={`stage-root ${shakeClass}`}
      style={{ touchAction: 'none', cursor: subPhase === 'tense' || subPhase === 'flash' ? 'crosshair' : 'default' }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        if (subPhase === 'tense' || subPhase === 'flash') {
          triggerStrike();
        }
      }}
    >
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      <div className={`cinema-bar top ${barOpen ? 'open' : ''}`} />
      <div className={`cinema-bar bottom ${barOpen ? 'open' : ''}`} />

      {invertFlash && <div className="invert-flash" />}
      {whiteFlash > 0 && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fffbe6',
            opacity: whiteFlash,
            pointerEvents: 'none',
            zIndex: 75,
            transition: 'opacity 0.22s ease-out',
          }}
        />
      )}

      <div className="stage-content">
        <div
          className="step-hud"
          style={{
            padding: '10px 22px 12px',
            borderRadius: 12,
            background: 'radial-gradient(ellipse at center, rgba(6,4,5,0.72) 0%, rgba(6,4,5,0) 78%)',
          }}
        >
          <div className="step-badge" style={{ borderColor: '#ff6238', color: '#ffae80' }}>
            最終試斬｜純粋居合・一瞬の見切り
          </div>
          {subPhase === 'intro' && (
            <>
              <h2 className="step-title">黒天の荒神・マガツミコト</h2>
              <p className="step-sub" style={{ color: '#f2e8d8', textShadow: '0 2px 12px #000, 0 0 18px #000' }}>
                銘刀「{weapon.definition.name}」で、ただ一度の一閃を放て
              </p>
            </>
          )}
          {subPhase === 'tense' && (
            <>
              <h2 className="step-title" style={{ letterSpacing: '0.32em' }}>
                静寂……待て……
              </h2>
              <p className="step-sub" style={{ color: '#f2e8d8', textShadow: '0 2px 12px #000, 0 0 18px #000' }}>
                閃光が走るその一瞬に、画面タップ／クリック／Space！（早押しはお手つき）
              </p>
            </>
          )}
          {subPhase === 'flash' && (
            <h2
              className="step-title pop-in"
              style={{
                fontSize: 'clamp(2.4rem, 8vw, 4.6rem)',
                color: '#fff8c2',
                textShadow: '0 0 36px #ff4d24, 0 0 12px #fff',
              }}
            >
              今だ、抜け！！
            </h2>
          )}
        </div>

        {/* ダメージ爆発表示 */}
        {(subPhase === 'impact' || subPhase === 'done') && result && tierInfo && (
          <div
            className="pop-in"
            style={{
              textAlign: 'center',
              pointerEvents: 'none',
              padding: '0 12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
              <span
                className="rarity-pill"
                style={{ color: tierInfo.color, borderColor: tierInfo.color, fontSize: '0.92rem', padding: '4px 14px' }}
              >
                {result.gradeLabel}（{result.foul ? '早押し' : `${result.reactionMs}ms`}）
              </span>
              <span
                className="rarity-pill"
                style={{ color: '#ffe285', borderColor: '#d4af37', fontSize: '0.92rem', padding: '4px 14px' }}
              >
                {tierInfo.label}
              </span>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-brush)',
                fontSize: `clamp(2.6rem, ${7.8 * tierInfo.scale}vw, ${5.4 * tierInfo.scale}rem)`,
                lineHeight: 1.05,
                color: tierInfo.color,
                textShadow: `0 0 38px ${tierInfo.glow}, 0 6px 24px #000`,
                letterSpacing: '0.04em',
              }}
            >
              {displayedDamage}
            </div>
            <div style={{ fontSize: '1rem', color: '#fff3db', textShadow: '0 2px 12px #000', marginTop: 8 }}>
              {tierInfo.subLabel}
            </div>
          </div>
        )}

        <div className="interactive" style={{ width: 'min(92vw, 440px)', textAlign: 'center' }}>
          {subPhase === 'done' && result ? (
            <button
              type="button"
              className="btn-primary pulse-glow"
              style={{ width: '100%' }}
              onClick={() => onComplete(result)}
            >
              リザルト画面へ
            </button>
          ) : (
            <div style={{ fontSize: '0.8rem', color: 'rgba(232,223,209,0.72)' }}>
              {subPhase === 'tense' || subPhase === 'flash'
                ? '画面のどこでもタップ／クリック／Spaceで抜刀'
                : '心を研ぎ澄ませ……'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
