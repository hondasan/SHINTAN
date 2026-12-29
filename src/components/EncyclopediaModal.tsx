import { useMemo, useState } from 'react';
import { Award, Check, Lock, Search, Trophy, X } from 'lucide-react';
import { ALL_MATERIALS, ELEMENT_CONFIG, ELEMENT_ORDER, QUALITY_CONFIG } from '../data/materials';
import { ALL_TITLES } from '../data/titles';
import { ALL_WEAPONS, WEAPON_CATEGORIES, WEAPON_CATEGORY_MAP } from '../data/weapons';
import { ElementType, SaveData, WeaponCategoryId } from '../types/game';
import { formatDamageFromStr } from '../utils/formatNumber';

type Tab = 'weapons' | 'materials' | 'hof' | 'titles';

interface EncyclopediaModalProps {
  initialTab: Tab;
  save: SaveData;
  onEquipTitle: (titleId: string) => void;
  onClose: () => void;
}

const PAGE_SIZE = 48;

const RARITY_COLOR: Record<string, string> = {
  common: '#b5ab9e',
  rare: '#6ec8ff',
  epic: '#d08aff',
  legend: '#ffd147',
  mythic: '#fff2a8',
};

export function EncyclopediaModal({
  initialTab,
  save,
  onEquipTitle,
  onClose,
}: EncyclopediaModalProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [search, setSearch] = useState('');
  const [elFilter, setElFilter] = useState<ElementType | 'all'>('all');
  const [catFilter, setCatFilter] = useState<WeaponCategoryId | 'all'>('all');
  const [onlyFound, setOnlyFound] = useState(false);
  const [page, setPage] = useState(0);

  const filteredWeapons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_WEAPONS.filter((w) => {
      if (elFilter !== 'all' && w.element !== elFilter) return false;
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      const found = Boolean(save.discoveredWeapons[w.id]);
      if (onlyFound && !found) return false;
      if (q) {
        if (!found) return String(w.no).includes(q);
        return w.name.toLowerCase().includes(q) || String(w.no).includes(q);
      }
      return true;
    });
  }, [search, elFilter, catFilter, onlyFound, save.discoveredWeapons]);

  const totalPages = Math.max(1, Math.ceil(filteredWeapons.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredWeapons.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const discoveredWCount = Object.keys(save.discoveredWeapons).length;
  const discoveredMCount = Object.keys(save.discoveredMaterials).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="washi-panel modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">鍛冶大図鑑・記録</h2>
          <button type="button" className="icon-btn square" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="tab-row">
          <button type="button" className={`tab-btn ${tab === 'weapons' ? 'active' : ''}`} onClick={() => setTab('weapons')}>
            武器図鑑（{discoveredWCount}/{ALL_WEAPONS.length}）
          </button>
          <button type="button" className={`tab-btn ${tab === 'materials' ? 'active' : ''}`} onClick={() => setTab('materials')}>
            素材図鑑（{discoveredMCount}/{ALL_MATERIALS.length}）
          </button>
          <button type="button" className={`tab-btn ${tab === 'hof' ? 'active' : ''}`} onClick={() => setTab('hof')}>
            殿堂入り TOP10
          </button>
          <button type="button" className={`tab-btn ${tab === 'titles' ? 'active' : ''}`} onClick={() => setTab('titles')}>
            称号（{save.unlockedTitles.length}/{ALL_TITLES.length}）
          </button>
        </div>

        <div className="modal-body">
          {/* 武器図鑑 */}
          {tab === 'weapons' && (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14, alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 180px' }}>
                  <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--washi-dim)' }} />
                  <input
                    type="text"
                    placeholder="銘・番号で検索..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(0);
                    }}
                    style={{
                      width: '100%',
                      padding: '7px 10px 7px 30px',
                      borderRadius: 6,
                      border: '1px solid rgba(212,175,55,0.3)',
                      background: '#0d0b0a',
                      color: 'var(--washi)',
                      fontSize: '0.84rem',
                    }}
                  />
                </div>
                <select
                  value={elFilter}
                  onChange={(e) => {
                    setElFilter(e.target.value as ElementType | 'all');
                    setPage(0);
                  }}
                  style={{
                    padding: '7px 10px',
                    borderRadius: 6,
                    border: '1px solid rgba(212,175,55,0.3)',
                    background: '#0d0b0a',
                    color: 'var(--washi)',
                    fontSize: '0.82rem',
                  }}
                >
                  <option value="all">全系統</option>
                  {ELEMENT_ORDER.map((el) => (
                    <option key={el} value={el}>{ELEMENT_CONFIG[el].name}</option>
                  ))}
                </select>
                <select
                  value={catFilter}
                  onChange={(e) => {
                    setCatFilter(e.target.value as WeaponCategoryId | 'all');
                    setPage(0);
                  }}
                  style={{
                    padding: '7px 10px',
                    borderRadius: 6,
                    border: '1px solid rgba(212,175,55,0.3)',
                    background: '#0d0b0a',
                    color: 'var(--washi)',
                    fontSize: '0.82rem',
                  }}
                >
                  <option value="all">全24武器種</option>
                  {WEAPON_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={onlyFound}
                    onChange={(e) => {
                      setOnlyFound(e.target.checked);
                      setPage(0);
                    }}
                  />
                  発見済のみ
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: 8 }}>
                {pageItems.map((w) => {
                  const rec = save.discoveredWeapons[w.id];
                  const el = ELEMENT_CONFIG[w.element];
                  const cat = WEAPON_CATEGORY_MAP[w.category];
                  return (
                    <div
                      key={w.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 6,
                        border: `1px solid ${rec ? `${el.color}66` : 'rgba(255,255,255,0.08)'}`,
                        background: rec ? 'rgba(24,20,17,0.85)' : 'rgba(12,10,9,0.55)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--washi-dim)' }}>
                        <span className="mono-num">No.{String(w.no).padStart(4, '0')}</span>
                        <span style={{ color: rec ? el.color : 'inherit' }}>
                          {w.isUnique ? '★伝説 ' : ''}
                          {cat.shortName}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 4, color: rec ? '#fff6e5' : 'rgba(255,255,255,0.28)' }}>
                        {rec ? w.name : '？？？？？？'}
                      </div>
                      {rec && (
                        <div style={{ fontSize: '0.7rem', color: '#ffd147', marginTop: 4 }}>
                          最高：{formatDamageFromStr(rec.bestDamage)}（{rec.count}回）
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    前へ
                  </button>
                  <span className="mono-num" style={{ fontSize: '0.84rem' }}>
                    {safePage + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={safePage >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    次へ
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 素材図鑑 */}
          {tab === 'materials' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(205px, 1fr))', gap: 8 }}>
              {ALL_MATERIALS.map((m) => {
                const rec = save.discoveredMaterials[m.id];
                const el = ELEMENT_CONFIG[m.element];
                const q = rec ? QUALITY_CONFIG[rec.bestQuality] : null;
                return (
                  <div
                    key={m.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 6,
                      border: `1px solid ${rec ? `${el.color}66` : 'rgba(255,255,255,0.08)'}`,
                      background: rec ? 'rgba(24,20,17,0.85)' : 'rgba(12,10,9,0.55)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--washi-dim)' }}>
                      <span className="mono-num">No.{String(m.no).padStart(3, '0')}</span>
                      <span style={{ color: el.color }}>{el.kanji} T{m.tier}</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', marginTop: 4, color: rec ? '#fff6e5' : 'rgba(255,255,255,0.28)' }}>
                      {rec ? m.name : '？？？？'}
                    </div>
                    {rec && q && (
                      <div style={{ fontSize: '0.72rem', marginTop: 4, color: q.color }}>
                        最高品質：{q.label}({q.grade}) ／ {rec.count}回
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 殿堂入り */}
          {tab === 'hof' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {save.hallOfFame.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--washi-dim)' }}>
                  まだ試斬の記録がありません。最初の刀を打ち上げよう！
                </div>
              ) : (
                save.hallOfFame.map((e, i) => (
                  <div
                    key={e.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 8,
                      border: `1px solid ${i === 0 ? '#ffe285' : 'rgba(212,175,55,0.22)'}`,
                      background: i === 0 ? 'rgba(64,44,12,0.45)' : 'rgba(20,17,15,0.75)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        className="mono-num"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          background: i < 3 ? '#d4af37' : 'rgba(255,255,255,0.1)',
                          color: i < 3 ? '#090807' : '#e8dfd1',
                        }}
                      >
                        {i + 1}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.02rem', color: '#fff8ea' }}>
                          {e.weaponName}
                          <span style={{ fontSize: '0.72rem', color: 'var(--washi-dim)', marginLeft: 8 }}>
                            {e.categoryName}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--washi-dim)' }}>
                          素材：{e.materialName}（{e.qualityGrade}）
                          {e.mutationLabel ? ` [${e.mutationLabel}]` : ''} ／ 見切り：{e.slashGradeLabel}（{e.reactionMs}ms）
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-brush)', fontSize: '1.45rem', color: '#ffe285' }}>
                        {e.formattedDamage}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--washi-dim)' }}>
                        <Trophy size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                        ランク {e.overallRank}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 称号 */}
          {tab === 'titles' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {ALL_TITLES.map((t) => {
                const unlocked = save.unlockedTitles.includes(t.id);
                const equipped = save.equippedTitleId === t.id;
                const col = RARITY_COLOR[t.rarity] ?? '#d4af37';
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && onEquipTitle(t.id)}
                    style={{
                      textAlign: 'left',
                      padding: '12px 14px',
                      borderRadius: 8,
                      border: `1px solid ${equipped ? '#ffe285' : unlocked ? `${col}77` : 'rgba(255,255,255,0.08)'}`,
                      background: equipped
                        ? 'rgba(72,54,14,0.55)'
                        : unlocked
                        ? 'rgba(24,20,17,0.88)'
                        : 'rgba(12,10,9,0.5)',
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      opacity: unlocked ? 1 : 0.6,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontWeight: 800, color: unlocked ? col : '#8c8379', fontSize: '0.98rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {unlocked ? <Award size={14} /> : <Lock size={13} />}
                        {t.name}
                      </span>
                      {equipped && (
                        <span className="rarity-pill" style={{ color: '#ffe285', fontSize: '0.66rem' }}>
                          <Check size={11} /> 装備中
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: unlocked ? '#d8cebf' : '#7d756c', lineHeight: 1.5 }}>
                      {unlocked ? t.description : `解放条件：${t.hint}`}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
