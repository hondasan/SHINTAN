import { ALL_MATERIALS, ELEMENT_ORDER, MUTATION_CONFIG, QUALITY_CONFIG } from '../src/data/materials';
import { ALL_TITLES } from '../src/data/titles';
import { ALL_WEAPONS, UNIQUE_WEAPON_LIST, WEAPON_CATEGORIES } from '../src/data/weapons';
import { calculateSlashDamage, evaluateSlashGrade } from '../src/engine/damage';
import { ForgedWeapon } from '../src/types/game';
import { formatJapaneseDamage } from '../src/utils/formatNumber';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`❌ ASSERT FAILED: ${msg}`);
    process.exit(1);
  }
}

console.log('=== 神鍛 —SHINTAN— データ＆ロジック検証 ===');

// 1. 素材チェック
assert(ALL_MATERIALS.length === 108, `素材数が108ではありません: ${ALL_MATERIALS.length}`);
const matIds = new Set(ALL_MATERIALS.map((m) => m.id));
assert(matIds.size === 108, '素材IDに重複があります');
for (const el of ELEMENT_ORDER) {
  const count = ALL_MATERIALS.filter((m) => m.element === el).length;
  assert(count === 12, `系統 ${el} の素材数が12ではありません: ${count}`);
}
console.log(`✅ 素材検証OK: 全 ${ALL_MATERIALS.length} 種（9系統 × 12種、ID重複なし）`);

// 2. 武器チェック
assert(WEAPON_CATEGORIES.length === 24, `武器カテゴリ数が24ではありません: ${WEAPON_CATEGORIES.length}`);
assert(ALL_WEAPONS.length === 1200, `武器総数が1200ではありません: ${ALL_WEAPONS.length}`);
const wIds = new Set(ALL_WEAPONS.map((w) => w.id));
const wNos = new Set(ALL_WEAPONS.map((w) => w.no));
const wNames = new Set(ALL_WEAPONS.map((w) => w.name));
assert(wIds.size === 1200, '武器IDに重複があります');
assert(wNos.size === 1200, '武器番号に重複があります');
assert(wNames.size === 1200, `武器名に重複があります (${wNames.size}/1200)`);
assert(ALL_WEAPONS.every((w) => w.name.trim().length > 0), '空の武器名があります');
assert(UNIQUE_WEAPON_LIST.length === 120, `ユニーク武器数が120ではありません: ${UNIQUE_WEAPON_LIST.length}`);
console.log(`✅ 武器検証OK: 全 ${ALL_WEAPONS.length} 種（24カテゴリ / 系統1080＋伝説ユニーク120、ID/番号/名称重複なし）`);

// 3. 称号チェック
assert(ALL_TITLES.length >= 40, `称号数が40未満です: ${ALL_TITLES.length}`);
const tIds = new Set(ALL_TITLES.map((t) => t.id));
assert(tIds.size === ALL_TITLES.length, '称号IDに重複があります');
console.log(`✅ 称号検証OK: 全 ${ALL_TITLES.length} 種（ID重複なし）`);

// 4. 日本語単位フォーマッタ検証
const fmtCases: [bigint, string][] = [
  [7n, '7'],
  [9999n, '9,999'],
  [12450n, '1万2,450'],
  [358000000n, '3億5,800万'],
  [42900000000000n, '42兆9,000億'],
  [185000000000000000n, '18京5,000兆'],
  [320000000000000000000n, '3垓2,000京'],
];
for (const [val, expected] of fmtCases) {
  const actual = formatJapaneseDamage(val);
  assert(actual === expected, `フォーマット不一致: ${val} => got "${actual}", expected "${expected}"`);
}
console.log('✅ 日本語単位フォーマッタ検証OK');

// 5. ダメージ計算レンジ検証（1桁 〜 兆・京・垓）
const makeWeapon = (
  matIdx: number,
  grade: keyof typeof QUALITY_CONFIG,
  mut: keyof typeof MUTATION_CONFIG,
  wpnIdx: number,
  forgeScore: number
): ForgedWeapon => ({
  definition: ALL_WEAPONS[wpnIdx],
  material: {
    material: ALL_MATERIALS[matIdx],
    quality: QUALITY_CONFIG[grade],
    mutation: MUTATION_CONFIG[mut],
    rollPower: 1,
    rolledAt: 0,
  },
  smelt: {
    score: forgeScore,
    idealRatio: forgeScore / 100,
    divineFireRatio: forgeScore / 100,
    overheated: false,
    underheated: forgeScore < 20,
    overheatSeconds: 0,
    quenchGrade: forgeScore >= 90 ? 'perfect' : 'failed',
    quenchScore: forgeScore,
    durationMs: 10000,
  },
  hammer: {
    score: forgeScore,
    hits: [],
    perfectCount: forgeScore >= 90 ? 10 : 0,
    greatCount: 0,
    missCount: forgeScore < 20 ? 8 : 0,
    maxCombo: forgeScore >= 90 ? 10 : 0,
    averageOffsetMs: 30,
  },
  sharpen: {
    score: forgeScore,
    coarseScore: forgeScore,
    mediumScore: forgeScore,
    finishScore: forgeScore,
    strokeCount: 16,
    lusterRatio: forgeScore / 100,
    durationMs: 10000,
  },
  forgeScore,
  forgeRank: forgeScore >= 97 ? '神域' : 'E',
  hamon: 'suguha',
  damascusLayers: 100,
  individualMultiplier: 1.0,
  auraIntensity: 0.5,
  isNewDiscovery: true,
  createdAt: 0,
});

const worst = calculateSlashDamage(makeWeapon(96, 'D', 'none', 1079, 10), 0, true, 1.0);
const mid = calculateSlashDamage(makeWeapon(6, 'B', 'none', 10, 62), 180, false, 1.0);
const high = calculateSlashDamage(makeWeapon(10, 'S', 'golden', 1080, 88), 65, false, 1.0);
const mythic = calculateSlashDamage(makeWeapon(95, 'SSS', 'mythic', 1080, 100), 18, false, 1.0);

console.log(`  最低域 (粗悪D×失敗×お手つき): ${worst.formattedDamage} (${worst.damage})`);
console.log(`  通常域 (良B×普通×一太刀):     ${mid.formattedDamage} (${mid.damage})`);
console.log(`  上級域 (極上S×金×極居合):     ${high.formattedDamage} (${high.damage})`);
console.log(`  神域極 (SSS×神話×神域見切り): ${mythic.formattedDamage} (${mythic.damage})`);

assert(worst.damage >= 1n && worst.damage <= 9n, `最低域ダメージが1桁ではありません: ${worst.damage}`);
assert(mid.damage >= 10_000n, `通常域が低すぎます: ${mid.damage}`);
assert(high.damage >= 10n ** 10n, `上級域が低すぎます: ${high.damage}`);
assert(mythic.damage >= 10n ** 20n, `最高域が垓未満です: ${mythic.damage}`);

// 6. 新居合反応速度閾値検証
assert(evaluateSlashGrade(150, false) === 'divine', '150msは神域見切りのはず');
assert(evaluateSlashGrade(170, false) === 'divine', '170msは神域見切りのはず');
assert(evaluateSlashGrade(210, false) === 'iaido', '210msは極・居合のはず');
assert(evaluateSlashGrade(290, false) === 'keen', '290msは鋭閃のはず');
assert(evaluateSlashGrade(390, false) === 'strike', '390msは一太刀のはず');
assert(evaluateSlashGrade(550, false) === 'shallow', '550msは浅手のはず');
assert(evaluateSlashGrade(950, false) === 'foul', '950msはお手つきのはず');
assert(evaluateSlashGrade(100, true) === 'foul', '早押しはお手つきのはず');
console.log('✅ 居合見切り新閾値（170/230/310/430/900ms）検証OK');

console.log('🎉 すべての検証に合格しました！');
