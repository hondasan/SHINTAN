import { ForgedWeapon, OverallRank, SlashGrade, SlashResult } from '../types/game';
import { formatJapaneseDamage, getDamageTier } from '../utils/formatNumber';

export const SLASH_GRADE_META: Record<
  SlashGrade,
  { label: string; multiplier: number; color: string }
> = {
  foul: { label: 'お手つき', multiplier: 0.02, color: '#8f867b' },
  shallow: { label: '浅手', multiplier: 0.45, color: '#b5a898' },
  strike: { label: '一太刀', multiplier: 3.5, color: '#e8dfd1' },
  keen: { label: '鋭閃', multiplier: 18, color: '#6ec8ff' },
  iaido: { label: '極・居合', multiplier: 95, color: '#ffd147' },
  divine: { label: '神域見切り', multiplier: 520, color: '#fff2ad' },
};

export function evaluateSlashGrade(reactionMs: number, foul: boolean): SlashGrade {
  if (foul || reactionMs > 900) return 'foul';
  if (reactionMs <= 170) return 'divine';
  if (reactionMs <= 230) return 'iaido';
  if (reactionMs <= 310) return 'keen';
  if (reactionMs <= 430) return 'strike';
  return 'shallow';
}

function overallRankFromDamage(damage: bigint): OverallRank {
  if (damage >= 10n ** 16n) return '神域';
  if (damage >= 10n ** 13n) return 'SSS';
  if (damage >= 10n ** 10n) return 'SS';
  if (damage >= 10n ** 8n) return 'S';
  if (damage >= 10n ** 6n) return 'A';
  if (damage >= 50_000n) return 'B';
  if (damage >= 3_000n) return 'C';
  if (damage >= 100n) return 'D';
  return 'E';
}

/**
 * 1桁（1〜9）から兆・京・垓・𥝱超えまでを自然にカバーする BigInt ベース計算
 */
export function calculateSlashDamage(
  weapon: ForgedWeapon,
  reactionMs: number,
  foul: boolean,
  fixedVariance?: number
): SlashResult {
  const grade = evaluateSlashGrade(reactionMs, foul);
  const meta = SLASH_GRADE_META[grade];

  const materialPower = weapon.material.material.basePower;
  const qualityMult = weapon.material.quality.multiplier;
  const mutationMult = weapon.material.mutation.multiplier;
  const weaponMult = weapon.definition.baseMultiplier * weapon.individualMultiplier;

  // 鍛造完成度倍率（0.18 〜 360）：職人技で劇的に化ける指数カーブ
  const forgeRatio = Math.max(0, Math.min(1, weapon.forgeScore / 100));
  const forgeMult = Number((0.18 + Math.pow(forgeRatio, 3.2) * 360).toFixed(3));

  // さらに高レア×高鍛造の相乗（共鳴ボーナス）：億→兆→京→垓へ爆発させる
  const qualityStars = weapon.material.quality.stars; // 1..7
  const synergyPow =
    (qualityStars >= 5 ? (qualityStars - 4) * 1.45 : 0) +
    (weapon.forgeScore >= 85 ? 1.1 : 0) +
    (weapon.definition.isUnique ? 0.65 : 0) +
    (weapon.material.mutation.type === 'mythic'
      ? 2.2
      : weapon.material.mutation.type === 'aurora'
      ? 1.2
      : 0) +
    (grade === 'divine' ? 1.6 : grade === 'iaido' ? 0.7 : 0);

  const synergyMult = Math.pow(10, synergyPow);
  const variance = fixedVariance ?? 0.92 + Math.random() * 0.16;

  // float でまず対数空間＋積を計算してから BigInt 化（超巨大値でも桁落ちしない）
  const log10Total =
    Math.log10(Math.max(0.0001, materialPower)) +
    Math.log10(Math.max(0.0001, qualityMult)) +
    Math.log10(Math.max(0.0001, mutationMult)) +
    Math.log10(Math.max(0.0001, weaponMult)) +
    Math.log10(Math.max(0.0001, forgeMult)) +
    Math.log10(Math.max(0.0001, meta.multiplier)) +
    Math.log10(Math.max(0.0001, synergyMult)) +
    Math.log10(Math.max(0.0001, variance)) -
    0.15; // 最低域で1〜9が出やすい基準オフセット

  let damage: bigint;
  if (log10Total <= 0) {
    damage = BigInt(Math.max(1, Math.min(9, Math.round(Math.pow(10, log10Total)))));
  } else if (log10Total < 14) {
    damage = BigInt(Math.max(1, Math.round(Math.pow(10, log10Total))));
  } else {
    // 10^14 以上は仮数部(10桁精度) × 10^exp で厳密な BigInt を構築
    const exp = Math.floor(log10Total);
    const frac = log10Total - exp;
    const mantissaInt = BigInt(Math.round(Math.pow(10, frac) * 1_000_000_000));
    const pow = exp - 9;
    damage = pow >= 0 ? mantissaInt * 10n ** BigInt(pow) : mantissaInt / 10n ** BigInt(-pow);
  }

  if (damage < 1n) damage = 1n;

  const tierInfo = getDamageTier(damage);

  return {
    reactionMs: foul ? Math.max(0, Math.round(reactionMs)) : Math.max(1, Math.round(reactionMs)),
    foul,
    grade,
    gradeLabel: meta.label,
    gradeMultiplier: meta.multiplier,
    damage,
    formattedDamage: formatJapaneseDamage(damage),
    tier: tierInfo.tier,
    tierLabel: tierInfo.label,
    overallRank: overallRankFromDamage(damage),
    breakdown: {
      materialPower,
      qualityMult,
      mutationMult,
      weaponMult: Number(weaponMult.toFixed(2)),
      forgeMult,
      slashMult: meta.multiplier,
      variance: Number(variance.toFixed(2)),
    },
  };
}
