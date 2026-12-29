import {
  WEAPON_CATEGORIES,
  UNIQUE_WEAPON_LIST,
  findStandardWeapon,
} from '../data/weapons';
import {
  ForgedWeapon,
  HammerResult,
  HamonType,
  OverallRank,
  RolledMaterial,
  SharpenResult,
  SmeltResult,
  WeaponCategoryId,
} from '../types/game';

export function scoreToRank(score: number): OverallRank {
  if (score >= 97) return '神域';
  if (score >= 91) return 'SSS';
  if (score >= 84) return 'SS';
  if (score >= 76) return 'S';
  if (score >= 66) return 'A';
  if (score >= 54) return 'B';
  if (score >= 40) return 'C';
  if (score >= 25) return 'D';
  return 'E';
}

function chooseWeaponCategory(
  material: RolledMaterial,
  smelt: SmeltResult,
  hammer: HammerResult,
  sharpen: SharpenResult,
  forgeScore: number
): WeaponCategoryId {
  // 珍品素材で低スコアまたは運要素で珍品カテゴリ
  if (material.material.element === 'curio' && (forgeScore < 72 || Math.random() < 0.35)) {
    return 'curio';
  }
  // 極端な失敗鍛造 → 珍品/失敗作へ分岐
  if (forgeScore < 24 || (smelt.underheated && hammer.missCount >= 5)) {
    return Math.random() < 0.65 ? 'curio' : 'tanto';
  }

  // 鍛造のクセ＋素材系統で幅広い24カテゴリに割り振る
  const candidates: { id: WeaponCategoryId; weight: number }[] = [];

  const isHighTier = forgeScore >= 82;
  const isHeavy = hammer.maxCombo >= 4 && smelt.score >= 55;
  const isPrecise = sharpen.score >= 70 && hammer.perfectCount >= 4;
  const el = material.material.element;

  for (const cat of WEAPON_CATEGORIES) {
    let w = 10;
    if (cat.id === 'curio') {
      w = el === 'curio' ? 18 : 1.5;
    } else if (cat.id === 'sacred_blade') {
      w = isHighTier ? (el === 'sacred' || el === 'cosmos' ? 20 : 8) : 0.8;
    } else if (cat.id === 'dragonslayer') {
      w = isHeavy && isHighTier ? (el === 'dragon' || el === 'flame' ? 22 : 9) : 1.5;
    } else if (cat.style === 'japanese') {
      w = el === 'steel' || el === 'demon' ? 15 : 10;
      if (isPrecise) w += 4;
    } else if (cat.style === 'heavy') {
      w = isHeavy ? 14 : 7;
    } else if (cat.style === 'polearm') {
      w = el === 'thunder' || el === 'frost' ? 14 : 9;
    } else if (cat.style === 'western') {
      w = el === 'sacred' || el === 'steel' ? 12 : 8;
    } else if (cat.style === 'mystic') {
      w = el === 'cosmos' || el === 'demon' || el === 'sacred' ? 15 : 8;
    }
    candidates.push({ id: cat.id, weight: w });
  }

  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * total;
  for (const c of candidates) {
    r -= c.weight;
    if (r <= 0) return c.id;
  }
  return 'uchigatana';
}

function chooseForgeTier(forgeScore: number): 0 | 1 | 2 | 3 | 4 {
  if (forgeScore < 30) return 0;
  if (forgeScore < 54) return 1;
  if (forgeScore < 74) return 2;
  if (forgeScore < 89) return 3;
  return 4;
}

function pickHamon(
  base: HamonType,
  hammer: HammerResult,
  smelt: SmeltResult,
  material: RolledMaterial
): HamonType {
  if (material.mutation.type === 'mythic' || material.mutation.type === 'aurora') {
    return 'nebula';
  }
  if (material.mutation.type === 'cursed' || smelt.overheatSeconds >= 2.2) {
    return 'void';
  }
  if (smelt.divineFireRatio >= 0.45 && hammer.maxCombo >= 7) {
    if (material.material.element === 'thunder') return 'lightning';
    if (material.material.element === 'flame') return 'flame';
    return 'hitatsura';
  }
  return base;
}

export function resolveForgedWeapon(
  material: RolledMaterial,
  smelt: SmeltResult,
  hammer: HammerResult,
  sharpen: SharpenResult,
  alreadyDiscoveredIds: Set<string>
): ForgedWeapon {
  // 総合鍛造スコア（0〜100）
  const forgeScore = Math.round(
    smelt.score * 0.30 + hammer.score * 0.40 + sharpen.score * 0.30
  );
  const forgeTier = chooseForgeTier(forgeScore);
  const category = chooseWeaponCategory(material, smelt, hammer, sharpen, forgeScore);

  // 特別ユニーク武器への昇華判定（120種）
  let chosenDef = findStandardWeapon(category, material.material.element, forgeTier);

  const uniqueCandidates = UNIQUE_WEAPON_LIST.filter((u) => {
    const cond = u.uniqueCondition;
    if (cond?.requireOverheat && !smelt.overheated) return false;
    if (cond?.requireCurio && material.material.element !== 'curio' && category !== 'curio') {
      return false;
    }
    if (cond?.minForgeTier !== undefined && forgeTier < cond.minForgeTier) return false;
    if (cond?.maxForgeTier !== undefined && forgeTier > cond.maxForgeTier) return false;

    const elMatch = u.element === material.material.element;
    const tierClose = Math.abs(u.forgeTier - forgeTier) <= 1;
    return elMatch && tierClose;
  });

  // 高品質・高鍛造・変異ありほど伝説のユニーク武器に出会いやすい
  const qualityBonus =
    material.quality.grade === 'SSS'
      ? 0.42
      : material.quality.grade === 'SS'
      ? 0.32
      : material.quality.grade === 'S'
      ? 0.24
      : 0.14;
  const mutBonus = material.mutation.type !== 'none' ? 0.18 : 0;
  const overheatForced =
    smelt.overheated && forgeTier <= 1 && Math.random() < 0.45;
  const uniqueChance = Math.min(0.75, qualityBonus + mutBonus + (forgeTier === 4 ? 0.2 : 0));

  if (overheatForced) {
    const overheatDef = UNIQUE_WEAPON_LIST.find((u) => u.uniqueCondition?.requireOverheat);
    if (overheatDef) chosenDef = overheatDef;
  } else if (uniqueCandidates.length > 0 && Math.random() < uniqueChance) {
    chosenDef = uniqueCandidates[Math.floor(Math.random() * uniqueCandidates.length)];
  }

  // 個体差（0.88 〜 1.38）
  const individualMultiplier = Number(
    (0.88 + Math.random() * 0.32 + (forgeScore >= 90 ? 0.18 : 0)).toFixed(3)
  );

  const damascusLayers = Math.max(
    1,
    Math.round(hammer.maxCombo * 64 + hammer.perfectCount * 128 + sharpen.lusterRatio * 256)
  );

  const auraIntensity = Math.min(
    1,
    Math.max(
      0,
      (chosenDef.forgeTier * 0.18) +
        (material.quality.stars - 1) * 0.08 +
        (material.mutation.type !== 'none' ? 0.22 : 0)
    )
  );

  return {
    definition: chosenDef,
    material,
    smelt,
    hammer,
    sharpen,
    forgeScore,
    forgeRank: scoreToRank(forgeScore),
    hamon: pickHamon(chosenDef.hamon, hammer, smelt, material),
    damascusLayers,
    individualMultiplier,
    auraIntensity,
    isNewDiscovery: !alreadyDiscoveredIds.has(chosenDef.id),
    createdAt: Date.now(),
  };
}
