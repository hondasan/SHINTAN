import { useEffect } from 'react';
import { Sparkles, Swords } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ELEMENT_CONFIG } from '../data/materials';
import { WEAPON_CATEGORY_MAP } from '../data/weapons';
import { ForgedWeapon } from '../types/game';
import { WeaponCanvas } from './WeaponCanvas';

interface WeaponRevealModalProps {
  weapon: ForgedWeapon;
  onProceedSlash: () => void;
}

export function WeaponRevealModal({ weapon, onProceedSlash }: WeaponRevealModalProps) {
  useEffect(() => {
    soundEngine.playWeaponReveal(weapon.material.quality.stars);
  }, [weapon.material.quality.stars]);

  const cat = WEAPON_CATEGORY_MAP[weapon.definition.category];
  const el = ELEMENT_CONFIG[weapon.definition.element];

  return (
    <div className="stage-root" style={{ background: 'radial-gradient(circle at 50% 42%, #241911 0%, #090807 72%)' }}>
      <div className="stage-content" style={{ justifyContent: 'center', gap: 18 }}>
        <div className="step-hud pop-in">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="step-badge">完成お披露目</span>
            {weapon.isNewDiscovery && (
              <span className="rarity-pill pulse-glow" style={{ color: '#ffe285', background: 'rgba(180,30,20,0.65)' }}>
                <Sparkles size={13} /> 図鑑 NEW!
              </span>
            )}
            {weapon.definition.isUnique && (
              <span className="rarity-pill" style={{ color: '#ff99f2', background: 'rgba(60,15,80,0.7)' }}>
                伝説・ユニーク
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--washi-dim)', marginTop: 4 }}>
            No.{String(weapon.definition.no).padStart(4, '0')} ｜ {cat.name} ｜ {el.name}
          </div>
          <h2
            style={{
              margin: '6px 0 0',
              fontFamily: 'var(--font-brush)',
              fontSize: 'clamp(2rem, 6vw, 3.6rem)',
              color: '#fff8e6',
              textShadow: `0 0 28px ${weapon.definition.auraColor !== 'transparent' ? weapon.definition.auraColor : '#d4af37'}`,
              letterSpacing: '0.14em',
            }}
          >
            {weapon.definition.name}
          </h2>
        </div>

        <div className="interactive" style={{ width: 'min(96vw, 760px)' }}>
          <WeaponCanvas weapon={weapon} height={240} angle={-0.06} />
        </div>

        <div
          className="interactive washi-panel pop-in"
          style={{ width: 'min(94vw, 600px)', padding: '16px 22px', textAlign: 'center' }}
        >
          <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: '#dfd5c6', lineHeight: 1.65 }}>
            {weapon.definition.lore}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 8,
              padding: '10px',
              borderRadius: 6,
              background: 'rgba(0,0,0,0.45)',
              border: '1px solid rgba(212,175,55,0.2)',
              marginBottom: 16,
            }}
          >
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>鍛造格</div>
              <div style={{ fontWeight: 800, color: '#ffe285', fontSize: '1.1rem' }}>{weapon.forgeRank}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>鍛造点</div>
              <div className="mono-num" style={{ fontWeight: 700 }}>{weapon.forgeScore}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>折返層数</div>
              <div className="mono-num" style={{ fontWeight: 700 }}>{weapon.damascusLayers}層</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>個体補正</div>
              <div className="mono-num" style={{ fontWeight: 700, color: '#a8f0c0' }}>
                ×{weapon.individualMultiplier}
              </div>
            </div>
          </div>

          <button type="button" className="btn-primary pulse-glow" style={{ width: '100%' }} onClick={onProceedSlash}>
            <Swords size={22} />
            <span>いざ、荒神『マガツミコト』試斬へ！</span>
          </button>
        </div>
      </div>
    </div>
  );
}
