import { useEffect, useRef } from 'react';
import { Award, BookOpen, Flame, Trophy } from 'lucide-react';
import { ParticleSystem } from '../graphics/particles';
import { drawForgeScene } from '../graphics/sceneRenderer';
import { SaveData, TitleDefinition } from '../types/game';
import { formatDamageFromStr } from '../utils/formatNumber';

interface TitleScreenProps {
  save: SaveData;
  equippedTitle?: TitleDefinition;
  totalWeapons: number;
  totalMaterials: number;
  onStart: () => void;
  onOpenEncyclopedia: (tab: 'weapons' | 'materials' | 'hof' | 'titles') => void;
}

export function TitleScreen({
  save,
  equippedTitle,
  totalWeapons,
  totalMaterials,
  onStart,
  onOpenEncyclopedia,
}: TitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles = new ParticleSystem();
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
        drawForgeScene(ctx, w, h, t, 0.72 + Math.sin(t * 0.8) * 0.14);
        if (Math.random() < 0.45) {
          particles.spawnEmber(w * 0.5, h * 0.58, Math.min(w * 0.5, 420));
        }
        particles.update(dt);
        particles.draw(ctx);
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

  const discoveredW = Object.keys(save.discoveredWeapons).length;
  const discoveredM = Object.keys(save.discoveredMaterials).length;
  const bestStr = save.bestDamage && save.bestDamage !== '0'
    ? formatDamageFromStr(save.bestDamage)
    : '未記録';

  return (
    <div className="stage-root">
      <canvas ref={canvasRef} className="stage-canvas-bg" />

      <div className="title-overlay">
        <div className="title-kicker">極限刀鍛冶・一閃試斬</div>
        <h1 className="title-logo-main">神鍛</h1>
        <div className="title-logo-en">— SHINTAN —</div>

        {equippedTitle && (
          <button
            type="button"
            className="rarity-pill"
            style={{ color: '#ffe285', padding: '5px 16px', fontSize: '0.84rem' }}
            onClick={() => onOpenEncyclopedia('titles')}
          >
            <Award size={14} />
            称号「{equippedTitle.name}」
          </button>
        )}

        <div className="title-stats-grid">
          <div className="title-stat-card">
            <div className="title-stat-label">武器図鑑</div>
            <div className="title-stat-value">
              {discoveredW} / {totalWeapons}
            </div>
          </div>
          <div className="title-stat-card">
            <div className="title-stat-label">素材図鑑</div>
            <div className="title-stat-value">
              {discoveredM} / {totalMaterials}
            </div>
          </div>
          <div className="title-stat-card">
            <div className="title-stat-label">歴代最高</div>
            <div className="title-stat-value">{bestStr}</div>
          </div>
        </div>

        <div className="title-actions">
          <button type="button" className="btn-primary pulse-glow" onClick={onStart}>
            <Flame size={22} />
            <span>鍛造を始める</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="btn-ghost" onClick={() => onOpenEncyclopedia('weapons')}>
            <BookOpen size={16} />
            武器・素材図鑑
          </button>
          <button type="button" className="btn-ghost" onClick={() => onOpenEncyclopedia('hof')}>
            <Trophy size={16} />
            殿堂入り
          </button>
          <button type="button" className="btn-ghost" onClick={() => onOpenEncyclopedia('titles')}>
            <Award size={16} />
            称号（{save.unlockedTitles.length}）
          </button>
        </div>

        <div style={{ fontSize: '0.76rem', color: 'rgba(232,223,209,0.58)', marginTop: 4 }}>
          108種以上の素材ガチャ → 火入れ＆焼入れ → 鍛錬10打 → 三段階研ぎ → 巨神『マガツミコト』一閃
        </div>
      </div>
    </div>
  );
}
