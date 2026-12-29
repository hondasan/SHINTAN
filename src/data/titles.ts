import { TitleContext, TitleDefinition } from '../types/game';
import { WEAPON_BY_ID } from './weapons';

const countDiscoveredWeapons = (ctx: TitleContext) =>
  Object.keys(ctx.save.discoveredWeapons).length;
const countDiscoveredMaterials = (ctx: TitleContext) =>
  Object.keys(ctx.save.discoveredMaterials).length;
const countUniqueDiscovered = (ctx: TitleContext) =>
  Object.keys(ctx.save.discoveredWeapons).filter((id) => WEAPON_BY_ID[id]?.isUnique).length;
const countCurioDiscovered = (ctx: TitleContext) =>
  Object.keys(ctx.save.discoveredWeapons).filter((id) => WEAPON_BY_ID[id]?.category === 'curio').length;

const bestDmg = (ctx: TitleContext): bigint => {
  try {
    return BigInt(ctx.save.bestDamage || '0');
  } catch {
    return 0n;
  }
};

export const ALL_TITLES: TitleDefinition[] = [
  // 初期 (1)
  {
    id: 'apprentice',
    name: '見習い鍛冶師',
    rarity: 'common',
    description: '炉の前に立ったばかりの新米職人。すべての伝説はここから始まる。',
    hint: '初期から所持',
    check: () => true,
  },
  // ダメージ系 (10)
  {
    id: 'single_digit_miracle',
    name: '一桁の奇跡',
    rarity: 'rare',
    description: '超巨大な神を斬りつけて、まさかの1〜9ダメージを記録した伝説の男。',
    hint: '1〜9ダメージを出す',
    check: (ctx) => Boolean(ctx.slash && ctx.slash.damage >= 1n && ctx.slash.damage <= 9n),
  },
  {
    id: 'dmg_1k',
    name: '火花を散らす者',
    rarity: 'common',
    description: '神鎧に確かな傷を刻み始めた一人前の斬手。',
    hint: '1,000ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 1_000n,
  },
  {
    id: 'dmg_10k',
    name: '初陣の斬手',
    rarity: 'common',
    description: '一万の壁を打ち破った期待の刀鍛冶。',
    hint: '1万ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10_000n,
  },
  {
    id: 'dmg_1m',
    name: '百万の豪剣',
    rarity: 'rare',
    description: '紅蓮の業火を吹き上げる百万ダメージ級の名工。',
    hint: '100万ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 1_000_000n,
  },
  {
    id: 'dmg_100m',
    name: '億を斬る者',
    rarity: 'epic',
    description: '荒神の神鎧を雷鳴と共に砕く、億超えの一閃を放ちし者。',
    hint: '1億ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 8n,
  },
  {
    id: 'dmg_10b',
    name: '百億の閃光',
    rarity: 'epic',
    description: 'その一太刀はもはや天災に等しい。',
    hint: '100億ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 10n,
  },
  {
    id: 'dmg_1t',
    name: '兆を裂く鬼才',
    rarity: 'legend',
    description: '画面と荒神を真っ二つに断ち割る、兆の境地に至った天才。',
    hint: '1兆ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 12n,
  },
  {
    id: 'dmg_100t',
    name: '百兆の覇剣',
    rarity: 'legend',
    description: '歴史に名を刻むどころか、歴史そのものを書き換える一撃。',
    hint: '100兆ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 14n,
  },
  {
    id: 'dmg_1q',
    name: '京を超えし神鍛',
    rarity: 'mythic',
    description: '次元の壁さえ両断する「京」ダメージの到達者。',
    hint: '1京ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 16n,
  },
  {
    id: 'dmg_1g',
    name: '垓の破壊神',
    rarity: 'mythic',
    description: '神話の神々をも震え上がらせる「垓」の領域に到達せし者。',
    hint: '1垓ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 20n,
  },
  {
    id: 'dmg_1jo',
    name: '次元を超えし創世鍛冶',
    rarity: 'mythic',
    description: 'すべてを超越し、新たな宇宙を鍛え上げる究極の鍛冶神。',
    hint: '1𥝱ダメージ以上を達成',
    check: (ctx) => bestDmg(ctx) >= 10n ** 24n,
  },

  // 技術系 (10)
  {
    id: 'slash_foul',
    name: '早すぎた抜刀',
    rarity: 'common',
    description: '張り詰めた空気に耐え切れず、閃光の前に抜いてしまった。',
    hint: '試し斬りでお手つきする',
    check: (ctx) => Boolean(ctx.slash?.foul),
  },
  {
    id: 'slash_keen',
    name: '鋭閃の達人',
    rarity: 'rare',
    description: '310ms以内の鋭き反応で荒神の懐を斬り裂いた。',
    hint: '試し斬りで「鋭閃(310ms以内)」以上を達成',
    check: (ctx) => Boolean(ctx.slash && !ctx.slash.foul && ctx.slash.reactionMs <= 310),
  },
  {
    id: 'slash_iaido',
    name: '明鏡止水',
    rarity: 'epic',
    description: '心静かに閃光のみを捉える、230ms以内の極・居合の体現者。',
    hint: '試し斬りで「極・居合(230ms以内)」を達成',
    check: (ctx) => Boolean(ctx.slash && !ctx.slash.foul && ctx.slash.reactionMs <= 230),
  },
  {
    id: 'slash_divine',
    name: '刹那の神域',
    rarity: 'mythic',
    description: '170ms以内という極限の反射速度で抜刀した伝説の見切り士。',
    hint: '試し斬りで「神域見切り(170ms以内)」を達成',
    check: (ctx) => Boolean(ctx.slash && !ctx.slash.foul && ctx.slash.reactionMs <= 170),
  },
  {
    id: 'hammer_5combo',
    name: '鉄音のリズム',
    rarity: 'common',
    description: '折り返し鍛錬で5連続以上の神打を響かせた。',
    hint: '折り返し鍛錬で最大コンボ5以上',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.hammer.maxCombo >= 5),
  },
  {
    id: 'hammer_10perfect',
    name: '十連神打',
    rarity: 'legend',
    description: '全10打すべてで神打(PERFECT)を叩き込んだ完璧なる鉄の旋律。',
    hint: '鍛錬10打をすべてPERFECTにする',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.hammer.perfectCount >= 10),
  },
  {
    id: 'smelt_divine_fire',
    name: '神火の掌握者',
    rarity: 'epic',
    description: '白熱を超える極細の神火ゾーンを自在に維持し続けた。',
    hint: '火入れで神火率50%以上を達成',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.smelt.divineFireRatio >= 0.5),
  },
  {
    id: 'quench_perfect',
    name: '水火相克の極',
    rarity: 'rare',
    description: '赤熱の鋼を完璧な一瞬で水へ沈め、最高の焼き入れを成し遂げた。',
    hint: '焼き入れ判定でPERFECTを出す',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.smelt.quenchGrade === 'perfect'),
  },
  {
    id: 'sharpen_mirror',
    name: '鏡面の研ぎ師',
    rarity: 'epic',
    description: '三段階の砥石を極め、刃文を冴え渡らせた極上の研ぎ。',
    hint: '研ぎスコア95以上を達成',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.sharpen.score >= 95),
  },
  {
    id: 'flawless_master',
    name: '無欠の名工',
    rarity: 'legend',
    description: '火入れ・鍛錬・研ぎの全工程で圧倒的高精度を叩き出した匠。',
    hint: '全工程スコア90以上を達成',
    check: (ctx) =>
      Boolean(
        ctx.weapon &&
          ctx.weapon.smelt.score >= 90 &&
          ctx.weapon.hammer.score >= 90 &&
          ctx.weapon.sharpen.score >= 90
      ),
  },

  // ガチャ・変異系 (5)
  {
    id: 'quality_s',
    name: '目利きの鍛冶',
    rarity: 'rare',
    description: '極上(S)以上の希少な素材を引き当てた強運の持ち主。',
    hint: '品質S以上の素材を獲得',
    check: (ctx) =>
      Boolean(
        ctx.weapon &&
          ['S', 'SS', 'SSS'].includes(ctx.weapon.material.quality.grade)
      ),
  },
  {
    id: 'quality_sss',
    name: '神域を引き当てし者',
    rarity: 'legend',
    description: '万に一つの神域(SSS)品質を炉へ投じた奇跡の剛運。',
    hint: '品質SSSの素材を獲得',
    check: (ctx) => ctx.weapon?.material.quality.grade === 'SSS',
  },
  {
    id: 'mutation_any',
    name: '異変の目撃者',
    rarity: 'rare',
    description: '希少変異を遂げた特別な素材で鍛造を行った。',
    hint: '変異付きの素材で鍛造',
    check: (ctx) => Boolean(ctx.weapon && ctx.weapon.material.mutation.type !== 'none'),
  },
  {
    id: 'mutation_cursed',
    name: '呪いを宿す匠',
    rarity: 'epic',
    description: '【怨】の変異素材を恐れず打ち上げた闇の鍛冶師。',
    hint: '呪われし変異素材で鍛造',
    check: (ctx) => ctx.weapon?.material.mutation.type === 'cursed',
  },
  {
    id: 'mutation_mythic',
    name: '神話の呼び手',
    rarity: 'mythic',
    description: '幻の【神話顕現】を引き当て、神話そのものを鍛え上げた。',
    hint: '神話顕現の変異素材で鍛造',
    check: (ctx) => ctx.weapon?.material.mutation.type === 'mythic',
  },

  // 収集・累計系 (13)
  {
    id: 'unique_first',
    name: '銘を継ぐ者',
    rarity: 'epic',
    description: '120種の特別ユニーク武器のいずれかを鍛え上げた。',
    hint: 'ユニーク武器を1種発見',
    check: (ctx) => countUniqueDiscovered(ctx) >= 1,
  },
  {
    id: 'unique_10',
    name: '伝説の収集家',
    rarity: 'legend',
    description: '10種以上の伝説・ユニーク武器を図鑑に刻んだ。',
    hint: 'ユニーク武器を10種発見',
    check: (ctx) => countUniqueDiscovered(ctx) >= 10,
  },
  {
    id: 'curio_crafter',
    name: '珍品職人',
    rarity: 'rare',
    description: 'もはや武器かどうかも怪しい異形の珍品を世に送り出した。',
    hint: '珍品カテゴリの武器を完成させる',
    check: (ctx) => countCurioDiscovered(ctx) >= 1,
  },
  {
    id: 'curio_collector',
    name: 'ガラクタ錬金術師',
    rarity: 'epic',
    description: '珍品ばかりを5種以上生み出した異端の天才。',
    hint: '珍品カテゴリの武器を5種発見',
    check: (ctx) => countCurioDiscovered(ctx) >= 5,
  },
  {
    id: 'forges_5',
    name: '炉前の常連',
    rarity: 'common',
    description: '累計5回の鍛造を終え、炎の色がわかり始めた。',
    hint: '累計5回鍛造する',
    check: (ctx) => ctx.save.totalForges >= 5,
  },
  {
    id: 'forges_20',
    name: '鉄に愛されし者',
    rarity: 'rare',
    description: '累計20回の鍛造を達成。手に馴染む金槌の重み。',
    hint: '累計20回鍛造する',
    check: (ctx) => ctx.save.totalForges >= 20,
  },
  {
    id: 'forges_50',
    name: '業物の量産機',
    rarity: 'epic',
    description: '累計50回の鍛造を達成。工房の火は絶えることを知らない。',
    hint: '累計50回鍛造する',
    check: (ctx) => ctx.save.totalForges >= 50,
  },
  {
    id: 'forges_100',
    name: '百鍛千錬の鬼',
    rarity: 'legend',
    description: '累計100回の鍛造を達成した、真の職人魂。',
    hint: '累計100回鍛造する',
    check: (ctx) => ctx.save.totalForges >= 100,
  },
  {
    id: 'dex_10',
    name: '十刀の系譜',
    rarity: 'common',
    description: '武器図鑑に10種以上を登録した。',
    hint: '武器図鑑10種発見',
    check: (ctx) => countDiscoveredWeapons(ctx) >= 10,
  },
  {
    id: 'dex_50',
    name: '五十嵐の刀匠',
    rarity: 'rare',
    description: '武器図鑑に50種以上を登録した。',
    hint: '武器図鑑50種発見',
    check: (ctx) => countDiscoveredWeapons(ctx) >= 50,
  },
  {
    id: 'dex_100',
    name: '百刀繚乱',
    rarity: 'epic',
    description: '武器図鑑に100種以上を登録した大業師。',
    hint: '武器図鑑100種発見',
    check: (ctx) => countDiscoveredWeapons(ctx) >= 100,
  },
  {
    id: 'dex_300',
    name: '三百銘の図書館',
    rarity: 'legend',
    description: '300種を超える武器をその手で生み出した伝説の鍛冶師。',
    hint: '武器図鑑300種発見',
    check: (ctx) => countDiscoveredWeapons(ctx) >= 300,
  },
  {
    id: 'dex_1000',
    name: '千刀の覇者',
    rarity: 'mythic',
    description: '実に1,000種以上の武器を創り上げた、史上空前の鍛造王。',
    hint: '武器図鑑1,000種発見',
    check: (ctx) => countDiscoveredWeapons(ctx) >= 1000,
  },
  {
    id: 'mat_25',
    name: '鉱石探求者',
    rarity: 'rare',
    description: '25種以上の素材を炉へ投入した。',
    hint: '素材図鑑25種発見',
    check: (ctx) => countDiscoveredMaterials(ctx) >= 25,
  },
  {
    id: 'mat_108',
    name: '百八素材の求道者',
    rarity: 'mythic',
    description: '全108種の素材をすべて収集・鍛造した究極の探索者。',
    hint: '素材図鑑108種コンプリート',
    check: (ctx) => countDiscoveredMaterials(ctx) >= 108,
  },
];

export const TITLE_BY_ID: Record<string, TitleDefinition> = Object.fromEntries(
  ALL_TITLES.map((t) => [t.id, t])
);

export function evaluateNewTitles(ctx: TitleContext): TitleDefinition[] {
  const already = new Set(ctx.save.unlockedTitles);
  const newlyUnlocked: TitleDefinition[] = [];
  for (const title of ALL_TITLES) {
    if (!already.has(title.id) && title.check(ctx)) {
      newlyUnlocked.push(title);
    }
  }
  return newlyUnlocked;
}
