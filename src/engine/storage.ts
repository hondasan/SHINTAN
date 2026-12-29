import { QUALITY_ORDER } from '../data/materials';
import { evaluateNewTitles } from '../data/titles';
import { WEAPON_CATEGORY_MAP } from '../data/weapons';
import {
  ForgedWeapon,
  HallOfFameEntry,
  QualityGrade,
  SaveData,
  SlashResult,
  TitleDefinition,
} from '../types/game';

const STORAGE_KEY = 'shintan_save_v1';
const MAX_HALL_OF_FAME = 10;

export function createDefaultSaveData(): SaveData {
  return {
    version: 1,
    discoveredWeapons: {},
    discoveredMaterials: {},
    unlockedTitles: ['apprentice'],
    equippedTitleId: 'apprentice',
    hallOfFame: [],
    totalForges: 0,
    totalSlashes: 0,
    bestDamage: '0',
    bestReactionMs: null,
    volume: 0.72,
    muted: false,
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (parsed.version !== 1) return createDefaultSaveData();

    const base = createDefaultSaveData();
    return {
      ...base,
      ...parsed,
      discoveredWeapons: parsed.discoveredWeapons ?? {},
      discoveredMaterials: parsed.discoveredMaterials ?? {},
      unlockedTitles:
        Array.isArray(parsed.unlockedTitles) && parsed.unlockedTitles.length > 0
          ? Array.from(new Set(['apprentice', ...parsed.unlockedTitles]))
          : ['apprentice'],
      equippedTitleId: parsed.equippedTitleId || 'apprentice',
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame : [],
    };
  } catch {
    return createDefaultSaveData();
  }
}

export function persistSaveData(save: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // localStorage 容量超過やプライベートモードでは無視
  }
}

function higherQuality(a: QualityGrade, b: QualityGrade): QualityGrade {
  return QUALITY_ORDER.indexOf(a) >= QUALITY_ORDER.indexOf(b) ? a : b;
}

export interface RecordRunResult {
  nextSave: SaveData;
  newlyUnlockedTitles: TitleDefinition[];
  isNewBestDamage: boolean;
}

export function recordGameRun(
  prev: SaveData,
  weapon: ForgedWeapon,
  slash: SlashResult
): RecordRunResult {
  const now = Date.now();
  const next: SaveData = {
    ...prev,
    discoveredWeapons: { ...prev.discoveredWeapons },
    discoveredMaterials: { ...prev.discoveredMaterials },
    unlockedTitles: [...prev.unlockedTitles],
    hallOfFame: [...prev.hallOfFame],
    totalForges: prev.totalForges + 1,
    totalSlashes: prev.totalSlashes + 1,
  };

  // 武器図鑑登録
  const wId = weapon.definition.id;
  const existingW = next.discoveredWeapons[wId];
  let bestForWeapon = slash.damage;
  if (existingW) {
    try {
      const oldBest = BigInt(existingW.bestDamage || '0');
      if (oldBest > bestForWeapon) bestForWeapon = oldBest;
    } catch {
      // ignore
    }
    next.discoveredWeapons[wId] = {
      count: existingW.count + 1,
      bestDamage: bestForWeapon.toString(),
      firstAt: existingW.firstAt,
    };
  } else {
    next.discoveredWeapons[wId] = {
      count: 1,
      bestDamage: slash.damage.toString(),
      firstAt: now,
    };
  }

  // 素材図鑑登録
  const mId = weapon.material.material.id;
  const existingM = next.discoveredMaterials[mId];
  if (existingM) {
    next.discoveredMaterials[mId] = {
      count: existingM.count + 1,
      bestQuality: higherQuality(existingM.bestQuality, weapon.material.quality.grade),
      firstAt: existingM.firstAt,
    };
  } else {
    next.discoveredMaterials[mId] = {
      count: 1,
      bestQuality: weapon.material.quality.grade,
      firstAt: now,
    };
  }

  // ベストダメージ更新
  let prevBest = 0n;
  try {
    prevBest = BigInt(prev.bestDamage || '0');
  } catch {
    prevBest = 0n;
  }
  const isNewBestDamage = slash.damage > prevBest;
  if (isNewBestDamage) {
    next.bestDamage = slash.damage.toString();
  }

  // 最速見切り更新
  if (!slash.foul) {
    if (next.bestReactionMs === null || slash.reactionMs < next.bestReactionMs) {
      next.bestReactionMs = slash.reactionMs;
    }
  }

  // 殿堂入りTOP10更新
  const entry: HallOfFameEntry = {
    id: `hof_${now}_${Math.random().toString(36).slice(2, 6)}`,
    weaponId: weapon.definition.id,
    weaponNo: weapon.definition.no,
    weaponName: weapon.definition.name,
    categoryName: WEAPON_CATEGORY_MAP[weapon.definition.category].name,
    materialName: weapon.material.material.name,
    qualityGrade: weapon.material.quality.grade,
    mutationLabel: weapon.material.mutation.type !== 'none' ? weapon.material.mutation.label : '',
    damageStr: slash.damage.toString(),
    formattedDamage: slash.formattedDamage,
    slashGradeLabel: slash.gradeLabel,
    reactionMs: slash.reactionMs,
    overallRank: slash.overallRank,
    recordedAt: now,
  };

  next.hallOfFame.push(entry);
  next.hallOfFame.sort((a, b) => {
    const ba = BigInt(a.damageStr || '0');
    const bb = BigInt(b.damageStr || '0');
    if (bb > ba) return 1;
    if (bb < ba) return -1;
    return b.recordedAt - a.recordedAt;
  });
  next.hallOfFame = next.hallOfFame.slice(0, MAX_HALL_OF_FAME);

  // 称号解除判定
  const newlyUnlockedTitles = evaluateNewTitles({ save: next, weapon, slash });
  if (newlyUnlockedTitles.length > 0) {
    next.unlockedTitles = Array.from(
      new Set([...next.unlockedTitles, ...newlyUnlockedTitles.map((t) => t.id)])
    );
  }

  persistSaveData(next);
  return { nextSave: next, newlyUnlockedTitles, isNewBestDamage };
}
