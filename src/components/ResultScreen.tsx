import { useState } from 'react';
import { Award, Check, Copy, Download, Flame, Sparkles, Trophy } from 'lucide-react';
import { ELEMENT_CONFIG } from '../data/materials';
import { WEAPON_CATEGORY_MAP } from '../data/weapons';
import { exportResultCardPng } from '../graphics/resultCardExport';
import { ForgedWeapon, SlashResult, TitleDefinition } from '../types/game';
import { formatBigIntExact, getDamageTier } from '../utils/formatNumber';
import { WeaponCanvas } from './WeaponCanvas';

interface ResultScreenProps {
  weapon: ForgedWeapon;
  slash: SlashResult;
  newlyUnlockedTitles: TitleDefinition[];
  isNewBestDamage: boolean;
  equippedTitle?: TitleDefinition;
  onForgeAgain: () => void;
  onOpenEncyclopedia: (tab: 'weapons' | 'materials' | 'hof' | 'titles') => void;
}

export function ResultScreen({
  weapon,
  slash,
  newlyUnlockedTitles,
  isNewBestDamage,
  equippedTitle,
  onForgeAgain,
  onOpenEncyclopedia,
}: ResultScreenProps) {
  const [copied, setCopied] = useState(false);

  const cat = WEAPON_CATEGORY_MAP[weapon.definition.category];
  const el = ELEMENT_CONFIG[weapon.definition.element];
  const tierInfo = getDamageTier(slash.damage);

  const handleCopyShare = async () => {
    const mut = weapon.material.mutation.type !== 'none' ? ` ${weapon.material.mutation.label}` : '';
    const text = `【神鍛 —SHINTAN—】\n銘：${weapon.definition.name}（No.${String(weapon.definition.no).padStart(4, '0')} / ${cat.name}）\n素材：${weapon.material.material.name}（${weapon.material.quality.label} ${weapon.material.quality.grade}${mut}）\n一閃：${slash.formattedDamage} ダメージ（${slash.gradeLabel}・${slash.foul ? 'お手つき' : `${slash.reactionMs}ms`}）\n総合ランク：${slash.overallRank}\n#神鍛 #SHINTAN`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="stage-root"
      style={{
        background: `radial-gradient(circle at 50% 24%, ${tierInfo.glow}2e 0%, #090807 65%)`,
      }}
    >
      <div className="stage-content scrollable" style={{ gap: 16, alignItems: 'center', paddingBottom: 36 }}>
        {/* トップ：ダメージ＆ランク */}
        <div className="step-hud pop-in" style={{ width: 'min(96vw, 820px)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="step-badge">試斬結果｜黒天の荒神・マガツミコト</span>
            {isNewBestDamage && (
              <span className="rarity-pill pulse-glow" style={{ color: '#ffe285', background: 'rgba(180,35,20,0.75)' }}>
                <Trophy size={13} /> 歴代最高記録更新！
              </span>
            )}
            {weapon.isNewDiscovery && (
              <span className="rarity-pill" style={{ color: '#7ae8ff', background: 'rgba(18,52,78,0.75)' }}>
                <Sparkles size={13} /> 図鑑 NEW!
              </span>
            )}
          </div>

          <div
            style={{
              marginTop: 6,
              fontFamily: 'var(--font-brush)',
              fontSize: 'clamp(2.4rem, 7vw, 4.4rem)',
              color: tierInfo.color,
              textShadow: `0 0 32px ${tierInfo.glow}`,
              lineHeight: 1.08,
            }}
          >
            {slash.formattedDamage}
            <span style={{ fontSize: '0.42em', marginLeft: 8, color: '#e8dfd1' }}>ダメージ</span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--washi-dim)' }} className="mono-num">
            厳密値：{formatBigIntExact(slash.damage)} ／ 演出格：{tierInfo.label} ／ 総合ランク：
            <strong style={{ color: '#ffe285', fontSize: '0.96rem', marginLeft: 4 }}>
              {slash.overallRank}
            </strong>
          </div>
        </div>

        {/* メインカード：武器ビジュアル＆詳細 */}
        <div
          className="washi-panel pop-in"
          style={{
            width: 'min(96vw, 820px)',
            padding: '18px 22px',
            borderColor: tierInfo.glow,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="rarity-pill" style={{ color: '#e8dfd1' }}>
                No.{String(weapon.definition.no).padStart(4, '0')}
              </span>
              <span className="rarity-pill" style={{ color: el.color }}>
                {el.kanji}・{cat.name}
              </span>
              {weapon.definition.isUnique && (
                <span className="rarity-pill" style={{ color: '#ff99f2' }}>
                  伝説ユニーク
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.82rem', color: weapon.material.quality.color, fontWeight: 700 }}>
              素材：{weapon.material.mutation.prefix}
              {weapon.material.material.name}（{weapon.material.quality.label} {weapon.material.quality.grade}）
            </div>
          </div>

          <h2
            style={{
              margin: '4px 0 8px',
              fontFamily: 'var(--font-brush)',
              fontSize: 'clamp(1.7rem, 4.5vw, 2.5rem)',
              color: '#fff8ea',
              textAlign: 'center',
            }}
          >
            {weapon.definition.name}
          </h2>

          <WeaponCanvas weapon={weapon} height={190} angle={-0.05} />
          <div style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--washi-dim)', marginBottom: 10 }}>
            ※カーソルや指で刃をなぞると光沢が走ります
          </div>

          <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#d8cebf', textAlign: 'center', lineHeight: 1.6 }}>
            {weapon.definition.lore}
          </p>

          {/* 工程スコア＆内訳 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: 8,
              padding: 12,
              borderRadius: 8,
              background: 'rgba(0,0,0,0.45)',
              border: '1px solid rgba(212,175,55,0.2)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--washi-dim)' }}>火入れ・焼入れ</div>
              <div className="mono-num" style={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffae66' }}>
                {weapon.smelt.score}点
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>焼入:{weapon.smelt.quenchGrade}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--washi-dim)' }}>折り返し鍛錬</div>
              <div className="mono-num" style={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffd147' }}>
                {weapon.hammer.score}点
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>
                最大{weapon.hammer.maxCombo}連 / 神打{weapon.hammer.perfectCount}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--washi-dim)' }}>三段階研ぎ</div>
              <div className="mono-num" style={{ fontWeight: 700, fontSize: '1.05rem', color: '#8ee8f8' }}>
                {weapon.sharpen.score}点
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>
                {weapon.sharpen.strokeCount}往復 / {weapon.damascusLayers}層
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--washi-dim)' }}>居合見切り</div>
              <div className="mono-num" style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff2ad' }}>
                {slash.gradeLabel}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--washi-dim)' }}>
                {slash.foul ? '早押しお手つき' : `${slash.reactionMs}ms`}（×{slash.gradeMultiplier}）
              </div>
            </div>
          </div>
        </div>

        {/* 新規称号解除 */}
        {newlyUnlockedTitles.length > 0 && (
          <div
            className="washi-panel pop-in"
            style={{
              width: 'min(96vw, 820px)',
              padding: '14px 18px',
              borderColor: '#ffe285',
              background: 'linear-gradient(135deg, rgba(64,46,12,0.85), rgba(18,14,10,0.92))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffe285', fontWeight: 800, marginBottom: 8 }}>
              <Award size={18} />
              <span>新たな称号を獲得しました！（図鑑の「称号」から装備可能）</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {newlyUnlockedTitles.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="rarity-pill"
                  style={{ color: '#fff2ad', padding: '5px 12px', fontSize: '0.84rem' }}
                  onClick={() => onOpenEncyclopedia('titles')}
                >
                  ★ {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* アクションボタン */}
        <div
          style={{
            width: 'min(96vw, 820px)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            justifyContent: 'center',
          }}
        >
          <button type="button" className="btn-primary" onClick={onForgeAgain} style={{ minWidth: 240 }}>
            <Flame size={20} />
            もう一度鍛える
          </button>

          <button
            type="button"
            className="btn-gold"
            onClick={() => exportResultCardPng(weapon, slash, equippedTitle)}
          >
            <Download size={17} />
            リザルト画像保存
          </button>

          <button type="button" className="btn-ghost" onClick={handleCopyShare}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'コピーしました' : '結果をコピー'}
          </button>

          <button type="button" className="btn-ghost" onClick={() => onOpenEncyclopedia('hof')}>
            <Trophy size={16} />
            殿堂入りを見る
          </button>
        </div>
      </div>
    </div>
  );
}
