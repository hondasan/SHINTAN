export type GamePhase =
  | 'title'
  | 'gacha'
  | 'smelt'
  | 'hammer'
  | 'sharpen'
  | 'reveal'
  | 'slash'
  | 'result';

export type ElementType =
  | 'steel'
  | 'flame'
  | 'thunder'
  | 'frost'
  | 'demon'
  | 'sacred'
  | 'dragon'
  | 'cosmos'
  | 'curio';

export type QualityGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export type MutationType =
  | 'none'
  | 'cursed'
  | 'golden'
  | 'starfall'
  | 'crimson'
  | 'aurora'
  | 'mythic';

export type WeaponCategoryId =
  | 'uchigatana'
  | 'tachi'
  | 'odachi'
  | 'wakizashi'
  | 'tanto'
  | 'naginata'
  | 'yari'
  | 'zanbato'
  | 'dual_blades'
  | 'kusarigama'
  | 'kanabo'
  | 'shinobi'
  | 'greatsword'
  | 'battle_axe'
  | 'scythe'
  | 'lance'
  | 'rapier'
  | 'runeblade'
  | 'warhammer'
  | 'twinblade'
  | 'scimitar'
  | 'dragonslayer'
  | 'sacred_blade'
  | 'curio';

export type HamonType =
  | 'suguha'
  | 'midare'
  | 'choji'
  | 'hitatsura'
  | 'lightning'
  | 'flame'
  | 'nebula'
  | 'void';

export type OverallRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | '神域';

export type HitGrade = 'miss' | 'ok' | 'good' | 'great' | 'perfect';

export type SlashGrade =
  | 'foul'
  | 'shallow'
  | 'strike'
  | 'keen'
  | 'iaido'
  | 'divine';

export type QuenchGrade = 'failed' | 'soft' | 'good' | 'perfect';

export interface MaterialDefinition {
  id: string;
  no: number;
  name: string;
  element: ElementType;
  basePower: number;
  tier: 1 | 2 | 3 | 4 | 5;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
  lore: string;
}

export interface QualityConfig {
  grade: QualityGrade;
  label: string;
  multiplier: number;
  weight: number;
  color: string;
  bgGradient: string;
  stars: number;
}

export interface MutationConfig {
  type: MutationType;
  label: string;
  prefix: string;
  multiplier: number;
  weight: number;
  color: string;
  glowColor: string;
  description: string;
}

export interface RolledMaterial {
  material: MaterialDefinition;
  quality: QualityConfig;
  mutation: MutationConfig;
  rollPower: number;
  rolledAt: number;
}

export interface GachaUpgradeStep {
  visualGrade: QualityGrade;
  label: string;
  effect: 'normal' | 'crack' | 'gold' | 'lightning' | 'rainbow';
  delayMs: number;
}

export interface GachaRollResult {
  rolled: RolledMaterial;
  steps: GachaUpgradeStep[];
}

export interface WeaponCategoryMeta {
  id: WeaponCategoryId;
  name: string;
  shortName: string;
  style: 'japanese' | 'polearm' | 'heavy' | 'western' | 'mystic' | 'curio';
  powerTendency: number;
  lengthFactor: number;
  description: string;
}

export interface WeaponDefinition {
  id: string;
  no: number;
  name: string;
  category: WeaponCategoryId;
  element: ElementType;
  forgeTier: 0 | 1 | 2 | 3 | 4; // 0: 荒削り/失敗, 1: 実用, 2: 名物, 3: 業物, 4: 神域
  baseMultiplier: number;
  hamon: HamonType;
  bladeColor: string;
  edgeColor: string;
  hiltColor: string;
  cordColor: string;
  accentColor: string;
  auraColor: string;
  lore: string;
  isUnique: boolean;
  uniqueCondition?: {
    elements?: ElementType[];
    categories?: WeaponCategoryId[];
    minForgeTier?: number;
    maxForgeTier?: number;
    requireMutation?: boolean;
    requireCurio?: boolean;
    requireOverheat?: boolean;
  };
}

export interface SmeltResult {
  score: number; // 0..100
  idealRatio: number; // 0..1
  divineFireRatio: number; // 0..1
  overheated: boolean;
  underheated: boolean;
  overheatSeconds: number;
  quenchGrade: QuenchGrade;
  quenchScore: number; // 0..100
  durationMs: number;
}

export interface HammerHit {
  index: number;
  grade: HitGrade;
  offsetMs: number;
  comboAfter: number;
}

export interface HammerResult {
  score: number; // 0..100
  hits: HammerHit[];
  perfectCount: number;
  greatCount: number;
  missCount: number;
  maxCombo: number;
  averageOffsetMs: number;
}

export interface SharpenResult {
  score: number; // 0..100
  coarseScore: number;
  mediumScore: number;
  finishScore: number;
  strokeCount: number;
  lusterRatio: number; // 0..1
  durationMs: number;
}

export interface ForgedWeapon {
  definition: WeaponDefinition;
  material: RolledMaterial;
  smelt: SmeltResult;
  hammer: HammerResult;
  sharpen: SharpenResult;
  forgeScore: number; // 0..100
  forgeRank: OverallRank;
  hamon: HamonType;
  damascusLayers: number;
  individualMultiplier: number; // 個体差 0.85〜1.35
  auraIntensity: number; // 0..1
  isNewDiscovery: boolean;
  createdAt: number;
}

export interface SlashResult {
  reactionMs: number;
  foul: boolean;
  grade: SlashGrade;
  gradeLabel: string;
  gradeMultiplier: number;
  damage: bigint;
  formattedDamage: string;
  tier: 0 | 1 | 2 | 3 | 4 | 5;
  tierLabel: string;
  overallRank: OverallRank;
  breakdown: {
    materialPower: number;
    qualityMult: number;
    mutationMult: number;
    weaponMult: number;
    forgeMult: number;
    slashMult: number;
    variance: number;
  };
}

export interface TitleContext {
  save: SaveData;
  weapon?: ForgedWeapon;
  slash?: SlashResult;
}

export interface TitleDefinition {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legend' | 'mythic';
  description: string;
  hint: string;
  check: (ctx: TitleContext) => boolean;
}

export interface HallOfFameEntry {
  id: string;
  weaponId: string;
  weaponNo: number;
  weaponName: string;
  categoryName: string;
  materialName: string;
  qualityGrade: QualityGrade;
  mutationLabel: string;
  damageStr: string;
  formattedDamage: string;
  slashGradeLabel: string;
  reactionMs: number;
  overallRank: OverallRank;
  recordedAt: number;
}

export interface SaveData {
  version: 1;
  discoveredWeapons: Record<string, { count: number; bestDamage: string; firstAt: number }>;
  discoveredMaterials: Record<string, { count: number; bestQuality: QualityGrade; firstAt: number }>;
  unlockedTitles: string[];
  equippedTitleId: string;
  hallOfFame: HallOfFameEntry[];
  totalForges: number;
  totalSlashes: number;
  bestDamage: string;
  bestReactionMs: number | null;
  volume: number;
  muted: boolean;
}
