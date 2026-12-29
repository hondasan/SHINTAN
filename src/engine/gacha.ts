import {
  ALL_MATERIALS,
  MUTATION_CONFIG,
  QUALITY_CONFIG,
  QUALITY_ORDER,
} from '../data/materials';
import {
  GachaRollResult,
  GachaUpgradeStep,
  MutationConfig,
  MutationType,
  QualityConfig,
  QualityGrade,
} from '../types/game';

function pickWeighted<T>(items: T[], getWeight: (item: T) => number): T {
  const total = items.reduce((acc, item) => acc + Math.max(0, getWeight(item)), 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= Math.max(0, getWeight(item));
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function getQualityWeight(q: QualityConfig): number {
  return q.weight;
}

function getMutationWeight(m: MutationConfig): number {
  return m.weight;
}

export function rollQuality(): QualityConfig {
  const list = QUALITY_ORDER.map((g) => QUALITY_CONFIG[g]);
  return pickWeighted(list, getQualityWeight);
}

export function rollMutation(): MutationConfig {
  const list = Object.values(MUTATION_CONFIG) as MutationConfig[];
  return pickWeighted(list, getMutationWeight);
}

function buildUpgradeSteps(
  grade: QualityGrade,
  mutation: MutationType
): GachaUpgradeStep[] {
  const isRareMut = mutation === 'aurora' || mutation === 'mythic' || mutation === 'starfall';
  const gradeIdx = QUALITY_ORDER.indexOf(grade);

  // 低レアでも稀にフェイクのヒビだけ入れる
  if (gradeIdx <= 2 && !isRareMut) {
    return [
      {
        visualGrade: grade,
        label: QUALITY_CONFIG[grade].label,
        effect: gradeIdx === 2 ? 'crack' : 'normal',
        delayMs: 520,
      },
    ];
  }

  // Aランク：25%で金昇格風演出
  if (grade === 'A' && !isRareMut) {
    if (Math.random() < 0.45) {
      return [
        { visualGrade: 'C', label: '並……？', effect: 'crack', delayMs: 420 },
        { visualGrade: 'A', label: '昇格！上質', effect: 'gold', delayMs: 650 },
      ];
    }
    return [{ visualGrade: 'A', label: '上質', effect: 'crack', delayMs: 550 }];
  }

  // Sランク：高確率で金昇格演出
  if (grade === 'S' && !isRareMut) {
    return [
      { visualGrade: 'B', label: '良……！？', effect: 'crack', delayMs: 420 },
      { visualGrade: 'S', label: '金昇格！極上', effect: 'gold', delayMs: 750 },
    ];
  }

  // SSランク：金 → 落雷で逸品
  if (grade === 'SS' && !isRareMut) {
    return [
      { visualGrade: 'A', label: '上質……？', effect: 'crack', delayMs: 380 },
      { visualGrade: 'S', label: '金昇格！極上', effect: 'gold', delayMs: 600 },
      { visualGrade: 'SS', label: '雷鳴昇格！逸品', effect: 'lightning', delayMs: 900 },
    ];
  }

  // SSS または超希少変異：3〜4段階のドーパミン全開・虹昇格！
  return [
    { visualGrade: 'C', label: '並の原石……', effect: 'crack', delayMs: 380 },
    { visualGrade: 'S', label: '異変発生！極上昇格', effect: 'gold', delayMs: 560 },
    { visualGrade: 'SS', label: '落雷暗転！逸品突破', effect: 'lightning', delayMs: 720 },
    {
      visualGrade: 'SSS',
      label: mutation === 'mythic' ? '神話顕現！！' : '虹昇格・神域覚醒！！',
      effect: 'rainbow',
      delayMs: 1100,
    },
  ];
}

export function rollMaterialGacha(): GachaRollResult {
  // ティアごとに適度に重み付け（高ティアも時々出て気持ちよく上振れ）
  const tierWeights: Record<number, number> = {
    1: 26,
    2: 26,
    3: 22,
    4: 16,
    5: 10,
  };

  const material = pickWeighted(ALL_MATERIALS, (m) => tierWeights[m.tier] ?? 10);
  const quality = rollQuality();
  const mutation = rollMutation();
  const rollPower = Math.max(
    1,
    Math.round(material.basePower * quality.multiplier * mutation.multiplier)
  );

  return {
    rolled: {
      material,
      quality,
      mutation,
      rollPower,
      rolledAt: Date.now(),
    },
    steps: buildUpgradeSteps(quality.grade, mutation.type),
  };
}
