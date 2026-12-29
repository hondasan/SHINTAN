import {
  ElementType,
  HamonType,
  WeaponCategoryId,
  WeaponCategoryMeta,
  WeaponDefinition,
} from '../types/game';
import { ELEMENT_CONFIG, ELEMENT_ORDER } from './materials';

export const WEAPON_CATEGORIES: WeaponCategoryMeta[] = [
  { id: 'uchigatana', name: '打刀', shortName: '打刀', style: 'japanese', powerTendency: 1.0, lengthFactor: 1.0, description: '魂と技が宿る王道の日本刀' },
  { id: 'tachi', name: '太刀', shortName: '太刀', style: 'japanese', powerTendency: 1.08, lengthFactor: 1.08, description: '優美で深い反りを持つ古式の長刀' },
  { id: 'odachi', name: '大太刀', shortName: '大太刀', style: 'heavy', powerTendency: 1.32, lengthFactor: 1.24, description: '馬ごと両断する圧倒的長身の巨刀' },
  { id: 'wakizashi', name: '脇差', shortName: '脇差', style: 'japanese', powerTendency: 0.9, lengthFactor: 0.78, description: '鋭き切っ先と取り回しに優れた差料' },
  { id: 'tanto', name: '短刀', shortName: '短刀', style: 'japanese', powerTendency: 0.85, lengthFactor: 0.62, description: '懐に潜ませる一撃必殺の懐剣' },
  { id: 'naginata', name: '薙刀', shortName: '薙刀', style: 'polearm', powerTendency: 1.16, lengthFactor: 1.22, description: '流麗な弧を描き敵を凪ぐ長柄武器' },
  { id: 'yari', name: '十文字槍', shortName: '槍', style: 'polearm', powerTendency: 1.12, lengthFactor: 1.24, description: '鎌刃を備えた貫通・牽制の極槍' },
  { id: 'zanbato', name: '斬馬刀', shortName: '斬馬刀', style: 'heavy', powerTendency: 1.42, lengthFactor: 1.22, description: '鎧ごと叩き割る極厚・破邪の大刀' },
  { id: 'dual_blades', name: '双刀', shortName: '双刀', style: 'japanese', powerTendency: 1.18, lengthFactor: 0.92, description: '二刀が呼応し連閃を生む対の刃' },
  { id: 'kusarigama', name: '鎖鎌', shortName: '鎖鎌', style: 'mystic', powerTendency: 1.05, lengthFactor: 0.95, description: '分銅と鋭鎌を鎖で繋ぐ変幻の武具' },
  { id: 'kanabo', name: '金砕棒', shortName: '金砕棒', style: 'heavy', powerTendency: 1.38, lengthFactor: 1.12, description: '無数の鋲で装甲を粉砕する鬼の棒' },
  { id: 'shinobi', name: '忍者刀', shortName: '忍刀', style: 'japanese', powerTendency: 0.96, lengthFactor: 0.88, description: '漆黒の直刃と角鍔を持つ暗殺刀' },
  { id: 'greatsword', name: '大剣', shortName: '大剣', style: 'heavy', powerTendency: 1.36, lengthFactor: 1.18, description: '重厚な両刃で空間ごと断つ巨剣' },
  { id: 'battle_axe', name: '戦斧', shortName: '戦斧', style: 'heavy', powerTendency: 1.4, lengthFactor: 1.02, description: '三日月刃が重力を乗せて裂く斧' },
  { id: 'scythe', name: '大鎌', shortName: '大鎌', style: 'mystic', powerTendency: 1.34, lengthFactor: 1.24, description: '魂ごと刈り取る死神の湾曲大刃' },
  { id: 'lance', name: '聖槍', shortName: '聖槍', style: 'polearm', powerTendency: 1.28, lengthFactor: 1.26, description: '天を貫く光条を放つ長大騎槍' },
  { id: 'rapier', name: '細剣', shortName: '細剣', style: 'western', powerTendency: 0.98, lengthFactor: 1.04, description: '急所を一点で穿つ極細の美剣' },
  { id: 'runeblade', name: '魔導剣', shortName: '魔導剣', style: 'mystic', powerTendency: 1.26, lengthFactor: 1.06, description: '古代術式が刀身に明滅する魔剣' },
  { id: 'warhammer', name: '大鎚', shortName: '大鎚', style: 'heavy', powerTendency: 1.44, lengthFactor: 1.04, description: '大地ごと轟音で粉砕する重槌' },
  { id: 'twinblade', name: '双刃剣', shortName: '双刃剣', style: 'western', powerTendency: 1.22, lengthFactor: 1.22, description: '両端に鋭刃を備えた旋風の大剣' },
  { id: 'scimitar', name: '曲刀', shortName: '曲刀', style: 'western', powerTendency: 1.06, lengthFactor: 1.0, description: '優美な曲線で高速に裂く異国の刀' },
  { id: 'dragonslayer', name: '龍殺し巨剣', shortName: '龍殺剣', style: 'heavy', powerTendency: 1.6, lengthFactor: 1.28, description: '古龍の鱗すら紙のごとく裂く超巨剣' },
  { id: 'sacred_blade', name: '神剣', shortName: '神剣', style: 'mystic', powerTendency: 1.72, lengthFactor: 1.16, description: '神話の時代に鍛えられし光輝の宝剣' },
  { id: 'curio', name: '珍品・異形', shortName: '珍品', style: 'curio', powerTendency: 0.45, lengthFactor: 0.9, description: '常識では測れない謎の鍛造物' },
];

export const WEAPON_CATEGORY_MAP: Record<WeaponCategoryId, WeaponCategoryMeta> = Object.fromEntries(
  WEAPON_CATEGORIES.map((c) => [c.id, c])
) as Record<WeaponCategoryId, WeaponCategoryMeta>;

// 系統別・鍛造格(0..4)別の接頭語（各要素が必ず一意になるように設計）
const ELEMENT_PREFIX: Record<ElementType, [string, string, string, string, string]> = {
  steel: ['錆鉄の', '鍛鋼の', '名工の', '業物・', '天鋼・'],
  flame: ['灰燼の', '炎鉄の', '紅蓮の', '迦具土・', '太陽・'],
  thunder: ['微雷の', '蒼雷の', '迅雷の', '鳴神・', '天雷・'],
  frost: ['薄氷の', '銀氷の', '凍絶の', '海神・', '零度・'],
  demon: ['陰気の', '怨鉄の', '妖血の', '修羅・', '黄泉・'],
  sacred: ['曇銀の', '浄鉄の', '霊光の', '天照・', '高天原・'],
  dragon: ['蛇鱗の', '飛竜の', '青龍の', '古龍・', '創世龍・'],
  cosmos: ['星屑の', '月光の', '星雲の', '超新星・', '銀河・'],
  curio: ['謎の', '変な', '妙技の', '伝説の', '神話の'],
};

const TIER_SUFFIX: [string, string, string, string, string] = [
  '「鈍」',
  '「実用」',
  '「名物」',
  '「極」',
  '「神域」',
];

const TIER_MULTIPLIERS = [0.22, 0.95, 2.4, 6.2, 16.5];

const ELEMENT_HAMON: Record<ElementType, HamonType[]> = {
  steel: ['suguha', 'midare', 'choji', 'hitatsura', 'suguha'],
  flame: ['midare', 'flame', 'flame', 'hitatsura', 'flame'],
  thunder: ['suguha', 'lightning', 'lightning', 'midare', 'lightning'],
  frost: ['suguha', 'midare', 'choji', 'suguha', 'nebula'],
  demon: ['hitatsura', 'midare', 'void', 'hitatsura', 'void'],
  sacred: ['suguha', 'choji', 'choji', 'suguha', 'nebula'],
  dragon: ['midare', 'choji', 'flame', 'lightning', 'hitatsura'],
  cosmos: ['midare', 'nebula', 'nebula', 'void', 'nebula'],
  curio: ['suguha', 'midare', 'choji', 'flame', 'void'],
};

const ELEMENT_BLADE_COLORS: Record<ElementType, [string, string, string, string]> = {
  // [blade, edge, hilt, cord]
  steel: ['#8a94a0', '#eef4fa', '#211c19', '#6b2220'],
  flame: ['#7d463b', '#ffba6b', '#2a120e', '#d9381e'],
  thunder: ['#4c6782', '#9ee6ff', '#131d2b', '#3898ff'],
  frost: ['#6c96a8', '#e6fbff', '#14242b', '#4eb8cf'],
  demon: ['#3f2633', '#ff5992', '#170a11', '#9e1c47'],
  sacred: ['#a89660', '#fff7cc', '#2e2412', '#d4af37'],
  dragon: ['#3d6e5e', '#a8ffe0', '#10241d', '#2ca87c'],
  cosmos: ['#49396b', '#e6ccff', '#120d21', '#8e5aff'],
  curio: ['#7d6a58', '#ffe4b8', '#292018', '#b07b48'],
};

const TIER_LORE_TEMPLATES: [string, string, string, string, string] = [
  '炉の加減や打撃が荒く、本来の性能を眠らせたままの未完の一振。しかしどこか愛嬌がある。',
  '職人の確かな技で実用域へと鍛え上げられた一振。幾度の戦にも応える堅牢さを備える。',
  '鍛錬の冴えと素材の特性が噛み合い、名物の名に恥じぬ美しい刃文と業を宿した名品。',
  '鬼神すら恐れをなす業物の域に到達。抜刀の瞬間、周囲の空気が張り詰めるほど鋭利。',
  '人の技の限界を超え、神域へと足を踏み入れた奇蹟の武器。一閃で理を断ち切る力を秘める。',
];

function generateStandardWeapons(): WeaponDefinition[] {
  const result: WeaponDefinition[] = [];
  let no = 1;

  for (const cat of WEAPON_CATEGORIES) {
    for (const el of ELEMENT_ORDER) {
      const elMeta = ELEMENT_CONFIG[el];
      const [bladeBase, edgeBase, hiltBase, cordBase] = ELEMENT_BLADE_COLORS[el];

      for (let tier = 0 as 0 | 1 | 2 | 3 | 4; tier <= 4; tier = (tier + 1) as 0 | 1 | 2 | 3 | 4) {
        if (tier > 4) break;
        const prefix = ELEMENT_PREFIX[el][tier];
        const suffix = TIER_SUFFIX[tier];
        const name = `${prefix}${cat.name}${suffix}`;
        const mult = Number((cat.powerTendency * TIER_MULTIPLIERS[tier] * (el === 'curio' && tier >= 3 ? 1.55 : 1)).toFixed(3));

        // 格に応じて少しずつ明るく豪華な金属色へ
        const aura = tier >= 3 ? elMeta.glow : tier === 2 ? elMeta.color : 'transparent';

        result.push({
          id: `wpn_${String(no).padStart(4, '0')}`,
          no,
          name,
          category: cat.id,
          element: el,
          forgeTier: tier,
          baseMultiplier: mult,
          hamon: ELEMENT_HAMON[el][tier],
          bladeColor: tier === 0 ? '#5b5650' : tier === 4 ? '#f2efe9' : bladeBase,
          edgeColor: tier === 0 ? '#8c8379' : edgeBase,
          hiltColor: hiltBase,
          cordColor: tier === 4 ? '#f0c850' : cordBase,
          accentColor: tier >= 3 ? '#f0c850' : elMeta.accent,
          auraColor: aura,
          lore: `${elMeta.name}の魂を宿す${cat.name}。${TIER_LORE_TEMPLATES[tier]}`,
          isUnique: false,
        });
        no++;
      }
    }
  }
  return result;
}

interface UniqueSpec {
  name: string;
  category: WeaponCategoryId;
  element: ElementType;
  forgeTier: 0 | 1 | 2 | 3 | 4;
  mult: number;
  hamon: HamonType;
  blade: string;
  edge: string;
  hilt: string;
  cord: string;
  accent: string;
  aura: string;
  lore: string;
  cond?: WeaponDefinition['uniqueCondition'];
}

// 120種の特別ユニーク武器（伝説の名刀・神話武具・隠し珍品）
const UNIQUE_SPECS: UniqueSpec[] = [
  // 鋼・伝統の名刀 (14)
  { name: '天叢雲剣・草薙', category: 'sacred_blade', element: 'sacred', forgeTier: 4, mult: 38, hamon: 'nebula', blade: '#f5f0dc', edge: '#fffbe6', hilt: '#3b2c12', cord: '#d4af37', accent: '#ffe47a', aura: '#fff3a8', lore: '八岐大蛇の尾より現れた三種の神器の一つ。天を裂く絶対の斬れ味。' },
  { name: '童子切安綱', category: 'tachi', element: 'steel', forgeTier: 4, mult: 31, hamon: 'choji', blade: '#d9dfe6', edge: '#ffffff', hilt: '#1a1614', cord: '#8c2d23', accent: '#d4af37', aura: '#ffe8a3', lore: '酒呑童子の首を落とした天下五剣の筆頭。静謐にして絶対の威力。' },
  { name: '三日月宗近', category: 'tachi', element: 'cosmos', forgeTier: 4, mult: 30, hamon: 'midare', blade: '#b8c4d9', edge: '#f5faff', hilt: '#1b2033', cord: '#4a6bb5', accent: '#e0c46c', aura: '#a8c8ff', lore: '刀身に三日月の打ち除けが浮かぶ、天下五剣で最も優美なる太刀。' },
  { name: '大典太光世', category: 'tachi', element: 'sacred', forgeTier: 4, mult: 29, hamon: 'suguha', blade: '#c8cfcf', edge: '#ffffff', hilt: '#211c17', cord: '#b8942e', accent: '#f0d878', aura: '#ffeaa8', lore: '鳥すら寄りつかぬほどの霊威を放つ、厄除けと剛健の至宝。' },
  { name: '鬼丸国綱', category: 'tachi', element: 'demon', forgeTier: 4, mult: 30, hamon: 'hitatsura', blade: '#998996', edge: '#ffd6e4', hilt: '#1c0f15', cord: '#b5244d', accent: '#d4af37', aura: '#ff6e99', lore: '自ら鞘を抜け出して鬼を斬ったと伝わる、霊験あらたかな名刀。' },
  { name: '数珠丸恒次', category: 'tachi', element: 'sacred', forgeTier: 4, mult: 29, hamon: 'choji', blade: '#d1d5db', edge: '#fffcf0', hilt: '#261e16', cord: '#a87c32', accent: '#f2dc8c', aura: '#fff0b8', lore: '柄に数珠を巻いたと伝わる、邪を断ち心を澄ませる聖なる太刀。' },
  { name: '妖刀・村正', category: 'uchigatana', element: 'demon', forgeTier: 4, mult: 33, hamon: 'void', blade: '#5e1a29', edge: '#ff426e', hilt: '#12060a', cord: '#d91e48', accent: '#ff7092', aura: '#ff2957', lore: '血を求めて鳴くと畏れられた伝説の業物。比類なき鋭利さを誇る。' },
  { name: '名工・正宗', category: 'uchigatana', element: 'steel', forgeTier: 4, mult: 32, hamon: 'midare', blade: '#e3e8ed', edge: '#ffffff', hilt: '#1f1b17', cord: '#385478', accent: '#e0c05e', aura: '#d4ebff', lore: '沸の美しさと無双の切れ味を極めた日本刀史の頂点。' },
  { name: '圧切長谷部', category: 'uchigatana', element: 'steel', forgeTier: 3, mult: 14, hamon: 'hitatsura', blade: '#aeb8c2', edge: '#f5f9fc', hilt: '#1c1816', cord: '#7a2c24', accent: '#c9a644', aura: '#dce8f5', lore: '棚の下に潜んだ者ごと一文字に圧し切った逸話を持つ剛刀。' },
  { name: 'へし切り真鋼', category: 'odachi', element: 'steel', forgeTier: 3, mult: 16, hamon: 'suguha', blade: '#a0abb5', edge: '#edf3f7', hilt: '#1d1916', cord: '#5e2320', accent: '#cfa848', aura: '#d4e2f0', lore: '一振りで十重の鎧を紙のように断ち切る長大刀。' },
  { name: '蛍丸・真打', category: 'odachi', element: 'cosmos', forgeTier: 4, mult: 29, hamon: 'nebula', blade: '#8fb8d4', edge: '#e8fbff', hilt: '#121f2b', cord: '#4ac29a', accent: '#d8f59a', aura: '#9effc8', lore: '夢の中で無数の蛍が集まり刃こぼれを修復したとされる大太刀。' },
  { name: '斬鉄剣・黒嶺', category: 'zanbato', element: 'steel', forgeTier: 4, mult: 34, hamon: 'suguha', blade: '#64707d', edge: '#f2f7fc', hilt: '#121417', cord: '#2b3038', accent: '#d4af37', aura: '#c8dfff', lore: 'こんにゃく以外なら何でも斬れると噂される無骨で究極の黒刀。' },
  { name: '虎徹・真作', category: 'uchigatana', element: 'steel', forgeTier: 3, mult: 15, hamon: 'choji', blade: '#cbd2d9', edge: '#ffffff', hilt: '#1a1715', cord: '#323e4f', accent: '#cfa848', aura: '#e0ecfa', lore: '冑割りの名声を高からしめた、極上の堅牢さと刃文を誇る刀。' },
  { name: '和泉守兼定', category: 'uchigatana', element: 'steel', forgeTier: 3, mult: 14.5, hamon: 'midare', blade: '#bcc6d1', edge: '#f7fbff', hilt: '#1a1312', cord: '#942828', accent: '#d4af37', aura: '#f0d8a8', lore: '美しさと実戦の切れ味を高次元で両立させた幕末の名刀。' },

  // 業火・溶岩系 (13)
  { name: '迦具土の神剣', category: 'sacred_blade', element: 'flame', forgeTier: 4, mult: 39, hamon: 'flame', blade: '#ff521a', edge: '#fff2a6', hilt: '#240b06', cord: '#ff8826', accent: '#ffe066', aura: '#ff6a00', lore: '火之迦具土神の息吹を鋼に宿した、大地を灰燼に帰す炎剣。' },
  { name: '不知火の大太刀', category: 'odachi', element: 'flame', forgeTier: 4, mult: 32, hamon: 'flame', blade: '#bf341b', edge: '#ffd27a', hilt: '#1f0b07', cord: '#e04f1f', accent: '#ffc04d', aura: '#ff5926', lore: '夜の海に揺れる怪火のように、振り抜くたびに残炎が踊る。' },
  { name: '鳳凰翼・紅蓮斬', category: 'dual_blades', element: 'flame', forgeTier: 4, mult: 31, hamon: 'flame', blade: '#d9481c', edge: '#ffe88a', hilt: '#260d06', cord: '#f5a623', accent: '#ffd75a', aura: '#ff7b29', lore: '不死鳥の双翼を模した対刀。交差する一撃が紅蓮の渦を呼ぶ。' },
  { name: '煉獄断・炎帝', category: 'greatsword', element: 'flame', forgeTier: 4, mult: 36, hamon: 'flame', blade: '#5e170e', edge: '#ff9233', hilt: '#140504', cord: '#c92a14', accent: '#ffaa33', aura: '#ff4414', lore: '熔解したマグマの脈が刀身を走る、圧倒的質量の巨剣。' },
  { name: '火車切・業焔', category: 'naginata', element: 'flame', forgeTier: 3, mult: 16, hamon: 'flame', blade: '#9e2e19', edge: '#ffc96e', hilt: '#1c0905', cord: '#cf3e1b', accent: '#e8a838', aura: '#ff6229', lore: '地獄の炎車を真っ二つに叩き斬ったという豪壮な薙刀。' },
  { name: '太陽王の灼槍', category: 'lance', element: 'flame', forgeTier: 4, mult: 34, hamon: 'flame', blade: '#ff9924', edge: '#ffffd6', hilt: '#301407', cord: '#ffd75a', accent: '#fff099', aura: '#ffbb33', lore: '日輪を穂先に抱く聖槍。突き出すだけで夜が明ける。' },
  { name: '紅蓮華・短刀', category: 'tanto', element: 'flame', forgeTier: 3, mult: 13.5, hamon: 'flame', blade: '#a82d1a', edge: '#ffcf70', hilt: '#210a06', cord: '#e63c20', accent: '#f5b841', aura: '#ff6833', lore: '蓮の花のように燃える刃紋を持つ、懐の熾火。' },
  { name: '灰王の大鎚', category: 'warhammer', element: 'flame', forgeTier: 4, mult: 35, hamon: 'hitatsura', blade: '#4d241c', edge: '#ff7d3b', hilt: '#140a08', cord: '#b8321a', accent: '#ffaa33', aura: '#ff5522', lore: '振り下ろすごとに火山の噴火めいた熱波を叩きつける重槌。' },
  { name: '獄炎の鎖鎌', category: 'kusarigama', element: 'flame', forgeTier: 3, mult: 15, hamon: 'flame', blade: '#8f2918', edge: '#ffbe66', hilt: '#1f0b07', cord: '#d9381e', accent: '#ffb84d', aura: '#ff5c24', lore: '灼熱の鎖が敵の逃げ場を焼き塞ぐ異形の業物。' },
  { name: '溶岩裂きの戦斧', category: 'battle_axe', element: 'flame', forgeTier: 3, mult: 17, hamon: 'flame', blade: '#752315', edge: '#ff9e42', hilt: '#1a0906', cord: '#cf3417', accent: '#f5aa3d', aura: '#ff4d1a', lore: '火口の黒曜を割るために鍛えられたような豪斧。' },
  { name: '朱雀の炎曲刀', category: 'scimitar', element: 'flame', forgeTier: 4, mult: 30, hamon: 'flame', blade: '#d43d1a', edge: '#ffea80', hilt: '#260d06', cord: '#f59e0b', accent: '#ffe066', aura: '#ff7722', lore: '炎の弧を描き宙を舞う南方神の曲刀。' },
  { name: '焦土の龍殺剣', category: 'dragonslayer', element: 'flame', forgeTier: 4, mult: 40, hamon: 'flame', blade: '#4a120a', edge: '#ff8a24', hilt: '#120403', cord: '#d92814', accent: '#ffc44d', aura: '#ff3b0d', lore: '火龍のブレスを何度も受け止め、自らも燃え上がった巨剣。' },
  { name: '炉心の燃えカス剣', category: 'curio', element: 'flame', forgeTier: 0, mult: 0.2, hamon: 'hitatsura', blade: '#4a2c24', edge: '#ff6633', hilt: '#1c120f', cord: '#8a3a28', accent: '#ff5522', aura: 'transparent', lore: '熱いだけで刃がまったくない鉄の塊。持つと火傷する。', cond: { requireOverheat: true } },

  // 雷鳴・蒼穹系 (13)
  { name: '雷神槍・建御雷', category: 'yari', element: 'thunder', forgeTier: 4, mult: 37, hamon: 'lightning', blade: '#6ec8ff', edge: '#ffffff', hilt: '#0f1c2e', cord: '#45aaff', accent: '#d6f2ff', aura: '#5cc4ff', lore: '天より降る雷そのものを十文字の穂先に留めた神槍。' },
  { name: '雷切・千鳥', category: 'uchigatana', element: 'thunder', forgeTier: 4, mult: 32, hamon: 'lightning', blade: '#5fa4d9', edge: '#f0fbff', hilt: '#0e1926', cord: '#2f82d6', accent: '#9ce6ff', aura: '#61caff', lore: '落ちてくる雷を真っ二つに斬り裂いたと伝わる伝説の刃。' },
  { name: '天鼓の大太刀', category: 'odachi', element: 'thunder', forgeTier: 4, mult: 33, hamon: 'lightning', blade: '#4f7ea8', edge: '#dff6ff', hilt: '#0d1624', cord: '#3a90e0', accent: '#b8edff', aura: '#52bdff', lore: '一閃すれば天地を揺らす遠雷が鳴り響く巨刀。' },
  { name: '紫電の双刃', category: 'twinblade', element: 'thunder', forgeTier: 4, mult: 32, hamon: 'lightning', blade: '#6c68c4', edge: '#f2e8ff', hilt: '#15122b', cord: '#8066ff', accent: '#cbb8ff', aura: '#997aff', lore: '回転させるたびに紫のプラズマが嵐を呼ぶ双刃剣。' },
  { name: '神槍グングニル・和魂', category: 'lance', element: 'thunder', forgeTier: 4, mult: 39, hamon: 'lightning', blade: '#a8dcff', edge: '#ffffff', hilt: '#142236', cord: '#d4af37', accent: '#ffe47a', aura: '#80d4ff', lore: '放てば必ず標を穿つと謳われる異界主神の雷槍の和製神鍛版。' },
  { name: '迅雷の忍者刀', category: 'shinobi', element: 'thunder', forgeTier: 3, mult: 14.5, hamon: 'lightning', blade: '#385270', edge: '#a6e8ff', hilt: '#0b121c', cord: '#2c7cc4', accent: '#7ad8ff', aura: '#4db8ff', lore: '視認できぬ速度の抜刀術を可能にする稲妻の直刃。' },
  { name: '嵐牙の双刀', category: 'dual_blades', element: 'thunder', forgeTier: 3, mult: 16, hamon: 'lightning', blade: '#4e779e', edge: '#ccf2ff', hilt: '#0e1924', cord: '#3b9be0', accent: '#9be4ff', aura: '#61caff', lore: '風と雷を左右に宿す疾風迅雷の二刀。' },
  { name: '雷鳴の戦斧・トール', category: 'battle_axe', element: 'thunder', forgeTier: 4, mult: 35, hamon: 'lightning', blade: '#526f8f', edge: '#d9f5ff', hilt: '#121821', cord: '#d4af37', accent: '#a8e8ff', aura: '#66ccff', lore: '雷雲を引き寄せて一撃を落とす神話級の雷斧。' },
  { name: '霹靂の細剣', category: 'rapier', element: 'thunder', forgeTier: 3, mult: 13.8, hamon: 'lightning', blade: '#8ac7e8', edge: '#ffffff', hilt: '#111d29', cord: '#45a8ff', accent: '#e0f7ff', aura: '#6bd1ff', lore: '閃光のごとき一突きが瞬時に心臓を射抜く細剣。' },
  { name: '雷獣の金砕棒', category: 'kanabo', element: 'thunder', forgeTier: 3, mult: 17.5, hamon: 'lightning', blade: '#394f69', edge: '#9be6ff', hilt: '#0d141d', cord: '#4a90d9', accent: '#7cd4ff', aura: '#4eb3ff', lore: '打撃の瞬間に百万ボルトの雷撃が炸裂する轟棒。' },
  { name: '蒼穹の魔導剣', category: 'runeblade', element: 'thunder', forgeTier: 4, mult: 32, hamon: 'lightning', blade: '#466fa3', edge: '#d9f6ff', hilt: '#0f1a2b', cord: '#59b2ff', accent: '#b8edff', aura: '#66ccff', lore: '刀身の古代文字が雷雨と呼応し、青白い光を放つ。' },
  { name: '劫雷の大鎌', category: 'scythe', element: 'thunder', forgeTier: 4, mult: 34, hamon: 'lightning', blade: '#495a82', edge: '#cceeff', hilt: '#0f1421', cord: '#6e7fff', accent: '#b3c2ff', aura: '#75a3ff', lore: '稲妻の軌跡を描いて首を刈り取る蒼雷の大鎌。' },
  { name: '感電する箸', category: 'curio', element: 'thunder', forgeTier: 1, mult: 0.55, hamon: 'lightning', blade: '#7d8a99', edge: '#a6e8ff', hilt: '#21262e', cord: '#4aa8ff', accent: '#80d4ff', aura: 'transparent', lore: 'やたら静電気が溜まる金属製の箸。痛い。' },

  // 氷雪・深海系 (13)
  { name: '氷輪丸・極氷', category: 'uchigatana', element: 'frost', forgeTier: 4, mult: 32, hamon: 'suguha', blade: '#9be8ff', edge: '#ffffff', hilt: '#0f2836', cord: '#4ec8e8', accent: '#e0faff', aura: '#7ce8ff', lore: '一振りごとに吹雪が巻き起こり、天をも凍らせる名刀。' },
  { name: '海神・蒼穹 Trident', category: 'yari', element: 'frost', forgeTier: 4, mult: 35, hamon: 'midare', blade: '#2b7aa8', edge: '#d4f7ff', hilt: '#091c29', cord: '#38a6d9', accent: '#f0d878', aura: '#5cd6ff', lore: '深海の圧力を先端に集めた海王の神槍。' },
  { name: '雪女の泣き刀', category: 'wakizashi', element: 'frost', forgeTier: 3, mult: 14, hamon: 'choji', blade: '#c2e8f2', edge: '#ffffff', hilt: '#1a2a33', cord: '#7ebad1', accent: '#e8fcff', aura: '#b5efff', lore: '抜刀すると白い吐息と花びらのような氷晶が舞い落ちる。' },
  { name: '氷河期の大剣', category: 'greatsword', element: 'frost', forgeTier: 4, mult: 36, hamon: 'suguha', blade: '#5e9eb8', edge: '#f0fcff', hilt: '#0d1f29', cord: '#48a4c9', accent: '#c9f5ff', aura: '#75deff', lore: '万年氷の断層をそのまま削り出したかのような巨氷剣。' },
  { name: '深淵の藍薙刀', category: 'naginata', element: 'frost', forgeTier: 4, mult: 31, hamon: 'midare', blade: '#235e82', edge: '#a6e8ff', hilt: '#081824', cord: '#2f96bf', accent: '#8adfff', aura: '#4ec2ed', lore: '海溝の闇を纏い、波のごとく敵を呑み込む薙刀。' },
  { name: '銀霜の細剣', category: 'rapier', element: 'frost', forgeTier: 4, mult: 29, hamon: 'suguha', blade: '#d4f4ff', edge: '#ffffff', hilt: '#142630', cord: '#6cc4e0', accent: '#f0fbff', aura: '#9eeeff', lore: '刺し傷が瞬時に凍結し、音もなく崩れ去らせる美剣。' },
  { name: '白夜の凍鎌', category: 'scythe', element: 'frost', forgeTier: 4, mult: 33, hamon: 'nebula', blade: '#77bed9', edge: '#f5feff', hilt: '#0e202b', cord: '#5cb3d6', accent: '#d9f8ff', aura: '#8ee8ff', lore: '極北の凍れる夜空から切り出した魂刈りの鎌。' },
  { name: '流氷の大鎚', category: 'warhammer', element: 'frost', forgeTier: 3, mult: 16.5, hamon: 'midare', blade: '#6aa2ba', edge: '#e6f9ff', hilt: '#10212b', cord: '#4794b5', accent: '#b8efff', aura: '#72d4f5', lore: '海氷の塊を鎖で留めた圧倒的重さの氷槌。' },
  { name: '絶対零度の短刀', category: 'tanto', element: 'frost', forgeTier: 4, mult: 28, hamon: 'suguha', blade: '#a8efff', edge: '#ffffff', hilt: '#0f2430', cord: '#4cb8d9', accent: '#e0fbff', aura: '#8cf2ff', lore: '触れた物質の分子運動を止める極冷の懐剣。' },
  { name: '吹雪の曲刀', category: 'scimitar', element: 'frost', forgeTier: 3, mult: 14.5, hamon: 'midare', blade: '#8bc3d9', edge: '#f2fcff', hilt: '#12242e', cord: '#52a3c4', accent: '#ccefff', aura: '#85dcf5', lore: '振るうだけで冷気の弧が残る異国の名曲刀。' },
  { name: '海竜王の斬馬刀', category: 'zanbato', element: 'frost', forgeTier: 4, mult: 35, hamon: 'hitatsura', blade: '#2b6a8c', edge: '#c9f3ff', hilt: '#0b1c26', cord: '#389cc4', accent: '#8ee0ff', aura: '#4ec8f0', lore: '大津波の力を一振りに凝縮した蒼黒の大刀。' },
  { name: '氷晶の双刀・白鷺', category: 'dual_blades', element: 'frost', forgeTier: 3, mult: 15.5, hamon: 'choji', blade: '#cceef7', edge: '#ffffff', hilt: '#1a2d36', cord: '#73bcd6', accent: '#e8fbff', aura: '#a8ebff', lore: '舞い降りる白鷺の羽のように美しく冷たい双刀。' },
  { name: '凍ったサンマ', category: 'curio', element: 'frost', forgeTier: 1, mult: 0.48, hamon: 'suguha', blade: '#6b94ab', edge: '#e0f7ff', hilt: '#365669', cord: '#8cc6e0', accent: '#bfeaff', aura: 'transparent', lore: 'カチンコチンに凍りついた秋刀魚。意外と鋭い。' },

  // 妖魔・怨念系 (13)
  { name: '血吸・黒鬼丸', category: 'odachi', element: 'demon', forgeTier: 4, mult: 35, hamon: 'void', blade: '#361321', edge: '#ff2e6d', hilt: '#12050a', cord: '#bf1748', accent: '#ff5c8a', aura: '#ff1f62', lore: '斬った相手の気力を喰らい尽くす漆黒の魔太刀。' },
  { name: '修羅の双刃・阿修羅', category: 'twinblade', element: 'demon', forgeTier: 4, mult: 34, hamon: 'hitatsura', blade: '#4a1728', edge: '#ff4f81', hilt: '#14060b', cord: '#cc2455', accent: '#ff7098', aura: '#ff2e6a', lore: '戦いを止める術を持たぬ修羅道の象徴。' },
  { name: '冥王の大鎌・タナトス', category: 'scythe', element: 'demon', forgeTier: 4, mult: 38, hamon: 'void', blade: '#1f0c18', edge: '#ff3b7f', hilt: '#0a0408', cord: '#941442', accent: '#ff6699', aura: '#d9165a', lore: '生者の魂を静かに、かつ容赦なく刈り取る終焉の鎌。' },
  { name: '百鬼夜行の薙刀', category: 'naginata', element: 'demon', forgeTier: 4, mult: 31, hamon: 'hitatsura', blade: '#4f1e35', edge: '#ff699b', hilt: '#14080e', cord: '#a82252', accent: '#e0608c', aura: '#ff3d7e', lore: '闇夜の行列が通り過ぎる気配を纏った妖異の長柄。' },
  { name: '呪縛の鎖鎌・幽鬼', category: 'kusarigama', element: 'demon', forgeTier: 3, mult: 15.5, hamon: 'void', blade: '#3d1c2e', edge: '#f05487', hilt: '#12080d', cord: '#8c1c42', accent: '#d94c79', aura: '#ff3377', lore: '無数の怨念が鎖となり、標に食らいついて離さない。' },
  { name: '羅刹の金砕棒', category: 'kanabo', element: 'demon', forgeTier: 4, mult: 35, hamon: 'hitatsura', blade: '#2b121c', edge: '#ff3366', hilt: '#0f060a', cord: '#991a3b', accent: '#d44269', aura: '#ff265c', lore: '鬼神が山を砕く際に振るったとされる禍々しい大棒。' },
  { name: '妖狐・九尾の短刀', category: 'tanto', element: 'demon', forgeTier: 4, mult: 30, hamon: 'flame', blade: '#591a3f', edge: '#ff85b8', hilt: '#170710', cord: '#e0367c', accent: '#ffd75a', aura: '#ff4da0', lore: '狐火が刃先で揺らめき、幻覚と共に急所を裂く。' },
  { name: '漆黒の魔導剣・アビス', category: 'runeblade', element: 'demon', forgeTier: 4, mult: 34, hamon: 'void', blade: '#1c0f24', edge: '#d95eff', hilt: '#0a050d', cord: '#7a1fb8', accent: '#c870ff', aura: '#a633ff', lore: '光さえ飲み込む深淵のルーンが刻まれた禁断の魔剣。' },
  { name: '酒呑の鬼斬斧', category: 'battle_axe', element: 'demon', forgeTier: 3, mult: 17, hamon: 'hitatsura', blade: '#471822', edge: '#ff4a6e', hilt: '#140609', cord: '#ab1f3d', accent: '#e05875', aura: '#ff2e58', lore: '鬼の血で幾度も焼き入れされた禍々しき大斧。' },
  { name: '怨嗟の斬馬刀', category: 'zanbato', element: 'demon', forgeTier: 3, mult: 17.5, hamon: 'void', blade: '#381520', edge: '#f54272', hilt: '#120609', cord: '#99193c', accent: '#d94c70', aura: '#ff245e', lore: '敗軍の無念を鉄に封じ込めた恐るべき重刀。' },
  { name: '朧月の忍者刀', category: 'shinobi', element: 'demon', forgeTier: 3, mult: 15, hamon: 'void', blade: '#261421', edge: '#d95e8f', hilt: '#0d060b', cord: '#6e1c3f', accent: '#c24a7c', aura: '#e03a7a', lore: '闇に溶けて刃先すら見えぬ暗殺の極み。' },
  { name: '黄泉帰りの龍殺剣', category: 'dragonslayer', element: 'demon', forgeTier: 4, mult: 41, hamon: 'void', blade: '#260b14', edge: '#ff295e', hilt: '#0a0205', cord: '#a81238', accent: '#ff527d', aura: '#ff144d', lore: '死の国の底から這い上がったと伝わる呪いの超巨剣。' },
  { name: '喋る呪いのしゃもじ', category: 'curio', element: 'demon', forgeTier: 2, mult: 1.8, hamon: 'void', blade: '#4f2035', edge: '#ff6699', hilt: '#1c0c14', cord: '#b03060', accent: '#ff80ab', aura: '#ff3377', lore: '夜中に「オカワリ…」と囁く不気味なしゃもじ。' },

  // 神聖・霊木系 (13)
  { name: 'アマテラスの日輪剣', category: 'sacred_blade', element: 'sacred', forgeTier: 4, mult: 42, hamon: 'choji', blade: '#fff0ad', edge: '#ffffff', hilt: '#3b2b0a', cord: '#f5b800', accent: '#ffea80', aura: '#ffd84d', lore: '太陽神の光をそのまま鍛え上げた、あらゆる闇を蒸発させる神剣。' },
  { name: 'エクスカリバー・和神鍛', category: 'greatsword', element: 'sacred', forgeTier: 4, mult: 38, hamon: 'suguha', blade: '#e8e2c8', edge: '#ffffff', hilt: '#2b2514', cord: '#d4af37', accent: '#ffe478', aura: '#fff0a6', lore: '約束された勝利の光が日本のたたら鍛冶によって極限へ昇華された。' },
  { name: '八咫の聖槍', category: 'lance', element: 'sacred', forgeTier: 4, mult: 36, hamon: 'suguha', blade: '#edd998', edge: '#ffffff', hilt: '#2e220c', cord: '#cfa028', accent: '#fff0a8', aura: '#ffd659', lore: '真実を見通す鏡の輝きを穂先に纏った神聖騎槍。' },
  { name: '神楽の太刀・白妙', category: 'tachi', element: 'sacred', forgeTier: 4, mult: 31, hamon: 'choji', blade: '#f2efe4', edge: '#ffffff', hilt: '#2b2318', cord: '#d92626', accent: '#e8c448', aura: '#fff4c2', lore: '神への舞で用いられる清浄にして無双の白太刀。' },
  { name: '破魔の薙刀・巫女舞', category: 'naginata', element: 'sacred', forgeTier: 3, mult: 15.5, hamon: 'suguha', blade: '#e8e2d0', edge: '#fffdf2', hilt: '#2b1815', cord: '#d92b2b', accent: '#e0b840', aura: '#ffeda8', lore: '一振りで広範囲の穢れと邪気を祓い清める霊刀。' },
  { name: '金剛杵の大鎚', category: 'warhammer', element: 'sacred', forgeTier: 4, mult: 35, hamon: 'choji', blade: '#d9b54a', edge: '#fff6c2', hilt: '#291f0d', cord: '#a87c1e', accent: '#ffe47a', aura: '#ffd147', lore: '煩悩と岩山を粉砕する仏神の法具を模した重槌。' },
  { name: '白狐の御神刀', category: 'wakizashi', element: 'sacred', forgeTier: 3, mult: 14.5, hamon: 'midare', blade: '#f0ece1', edge: '#ffffff', hilt: '#2b2016', cord: '#e03c28', accent: '#f2ca50', aura: '#fff3ba', lore: '稲荷大神の使いが護る、五穀豊穣と厄除けの脇差。' },
  { name: '天女の双刀・光舞', category: 'dual_blades', element: 'sacred', forgeTier: 4, mult: 32, hamon: 'choji', blade: '#f5eccb', edge: '#ffffff', hilt: '#302412', cord: '#e6b83a', accent: '#fff2a6', aura: '#ffe680', lore: '舞うような軌道で敵を光の粒子へと還す対の宝刀。' },
  { name: '光の細剣・セラフ', category: 'rapier', element: 'sacred', forgeTier: 4, mult: 30, hamon: 'suguha', blade: '#faf5de', edge: '#ffffff', hilt: '#2e2514', cord: '#e6c24c', accent: '#fff6c2', aura: '#ffeb99', lore: '翼を持つ使徒が振るったとされる純白の聖剣。' },
  { name: '御神木の神槍', category: 'yari', element: 'sacred', forgeTier: 3, mult: 15, hamon: 'suguha', blade: '#d9cfa8', edge: '#fffdf0', hilt: '#2e1f12', cord: '#c9a038', accent: '#f0d878', aura: '#ffefb5', lore: '雷を宿した千年の霊木が穂先と化した不思議な槍。' },
  { name: '慈悲の曲刀・暁', category: 'scimitar', element: 'sacred', forgeTier: 3, mult: 14.8, hamon: 'choji', blade: '#e8d7a0', edge: '#fffbe0', hilt: '#2b2010', cord: '#d4a62a', accent: '#ffea80', aura: '#ffd85c', lore: '苦しみを一瞬で解き放つと謳われる黄金の曲刀。' },
  { name: '天照・双刃光環', category: 'twinblade', element: 'sacred', forgeTier: 4, mult: 34, hamon: 'nebula', blade: '#f5e6aa', edge: '#ffffff', hilt: '#33250c', cord: '#f0be2e', accent: '#fff4a8', aura: '#ffe166', lore: '回せば太陽の光環を描く、神域の双刃剣。' },
  { name: 'ありがたい純金しゃもじ', category: 'curio', element: 'sacred', forgeTier: 3, mult: 4.5, hamon: 'choji', blade: '#f2cb4b', edge: '#fff7c2', hilt: '#4a3510', cord: '#d92b2b', accent: '#ffe87a', aura: '#ffd84d', lore: 'ご飯をよそうだけで金運と攻撃力が爆上がりする御神体。' },

  // 龍鱗・神獣系 (13)
  { name: '応龍・創世の龍殺剣', category: 'dragonslayer', element: 'dragon', forgeTier: 4, mult: 44, hamon: 'hitatsura', blade: '#389978', edge: '#c2ffe8', hilt: '#0b241c', cord: '#d4af37', accent: '#7affd0', aura: '#4dffbe', lore: '天地を分けた神龍の力を宿す、龍殺しの中の龍殺し。' },
  { name: '青龍・嵐牙の大太刀', category: 'odachi', element: 'dragon', forgeTier: 4, mult: 33, hamon: 'lightning', blade: '#2f827a', edge: '#b8fff6', hilt: '#0b211f', cord: '#38c4b5', accent: '#80ffe8', aura: '#42e8d6', lore: '東方を守護する蒼龍の息吹が刃を駆け抜ける巨刀。' },
  { name: '白虎・疾風の双刀', category: 'dual_blades', element: 'dragon', forgeTier: 4, mult: 32, hamon: 'suguha', blade: '#d9e3de', edge: '#ffffff', hilt: '#1a2420', cord: '#5ec9a7', accent: '#e8fff5', aura: '#b5ffe6', lore: '西の荒野を駆ける霊虎の爪をそのまま鍛えた二刀。' },
  { name: '玄武・不動の戦斧', category: 'battle_axe', element: 'dragon', forgeTier: 4, mult: 35, hamon: 'hitatsura', blade: '#29574d', edge: '#8ee6d0', hilt: '#0c1c18', cord: '#3da68f', accent: '#70e0c6', aura: '#3ec7a8', lore: '万物の衝撃を受け止め、倍にして返す霊亀の重斧。' },
  { name: '麒麟・聖角の細剣', category: 'rapier', element: 'dragon', forgeTier: 4, mult: 31, hamon: 'choji', blade: '#d9d29c', edge: '#ffffe6', hilt: '#26210e', cord: '#45bf94', accent: '#fff080', aura: '#a8ffd6', lore: '仁獣の奇跡が宿る、美しさと鋭利の極致。' },
  { name: '八岐大蛇・八頭槍', category: 'yari', element: 'dragon', forgeTier: 4, mult: 34, hamon: 'void', blade: '#386352', edge: '#a8ffd8', hilt: '#0f211a', cord: '#8a2be2', accent: '#7affc4', aura: '#47e6a3', lore: '八つの牙で同時に貫くかのような残像を残す大槍。' },
  { name: '黒龍・終焉の大剣', category: 'greatsword', element: 'dragon', forgeTier: 4, mult: 39, hamon: 'flame', blade: '#1d332c', edge: '#80ffd4', hilt: '#08120e', cord: '#2bb082', accent: '#61ffca', aura: '#2ef5b2', lore: '太古の黒龍の逆鱗から打たれた圧倒的破壊の大剣。' },
  { name: '龍鱗の薙刀・蒼鱗', category: 'naginata', element: 'dragon', forgeTier: 3, mult: 16, hamon: 'midare', blade: '#398068', edge: '#b5ffe6', hilt: '#0d241c', cord: '#40b88f', accent: '#80ffd2', aura: '#52e6b0', lore: '鱗模様が光沢を放つ、強靭無比な龍装薙刀。' },
  { name: '竜巻裂きの曲刀', category: 'scimitar', element: 'dragon', forgeTier: 3, mult: 15, hamon: 'midare', blade: '#478f75', edge: '#c9ffeb', hilt: '#0f241c', cord: '#48c499', accent: '#99ffda', aura: '#5ee8b5', lore: '斬撃の軌道に小竜巻が生じる風の曲刀。' },
  { name: '飛竜爪の短刀', category: 'tanto', element: 'dragon', forgeTier: 3, mult: 14, hamon: 'suguha', blade: '#427a66', edge: '#b8ffe6', hilt: '#0e211b', cord: '#39ad84', accent: '#80ffd4', aura: '#4fd9a8', lore: '鱗の隙間に鋭く滑り込む狩龍の懐剣。' },
  { name: '古龍の尾槌', category: 'warhammer', element: 'dragon', forgeTier: 4, mult: 36, hamon: 'hitatsura', blade: '#2b5245', edge: '#94ffd9', hilt: '#0b1a15', cord: '#3ca381', accent: '#75ffcf', aura: '#42d9a5', lore: '古龍の尾がそのまま鉄塊となったような驚異の重槌。' },
  { name: '神獣の鎖鎌・翡翠', category: 'kusarigama', element: 'dragon', forgeTier: 3, mult: 15.5, hamon: 'choji', blade: '#3b8a6f', edge: '#c2ffe8', hilt: '#0d211a', cord: '#42c297', accent: '#88ffd6', aura: '#52e6b2', lore: '翡翠色の鱗鎖が生き物のように獲物を絡め取る。' },
  { name: '龍の形をしたタワシ', category: 'curio', element: 'dragon', forgeTier: 1, mult: 0.62, hamon: 'midare', blade: '#527868', edge: '#a6f0d4', hilt: '#1f2e27', cord: '#48a885', accent: '#80e6c2', aura: 'transparent', lore: '強靭な龍鱗繊維で作られたタワシ。焦げが秒で落ちる。' },

  // 星辰・宇宙系 (15)
  { name: '銀河裂・アルテマ', category: 'sacred_blade', element: 'cosmos', forgeTier: 4, mult: 48, hamon: 'nebula', blade: '#6b47b8', edge: '#ffe8ff', hilt: '#120824', cord: '#b870ff', accent: '#ff99f2', aura: '#a855ff', lore: '一つの銀河の重みを刃に乗せて振るう、創世と終末の神剣。' },
  { name: '星喰いの大鎌', category: 'scythe', element: 'cosmos', forgeTier: 4, mult: 42, hamon: 'void', blade: '#2b194d', edge: '#e0a6ff', hilt: '#0a0514', cord: '#8a42ff', accent: '#d99eff', aura: '#9c4dff', lore: '輝きを終えた恒星を刈り取る宇宙規模の死神鎌。' },
  { name: '超新星・ノヴァブレイド', category: 'greatsword', element: 'cosmos', forgeTier: 4, mult: 40, hamon: 'nebula', blade: '#5c3aa8', edge: '#fff2fa', hilt: '#120a24', cord: '#e066ff', accent: '#ffb3fa', aura: '#cc66ff', lore: '爆発の瞬間を刀身に封じた、虹色の閃光を放つ巨剣。' },
  { name: '星詠みの魔導剣', category: 'runeblade', element: 'cosmos', forgeTier: 4, mult: 36, hamon: 'nebula', blade: '#4a3880', edge: '#ebd4ff', hilt: '#0e0a1f', cord: '#9466ff', accent: '#d4a6ff', aura: '#a675ff', lore: '刃を覗けば無数の星座が静かに巡り続ける神秘の剣。' },
  { name: '虚無の双刃・エンド', category: 'twinblade', element: 'cosmos', forgeTier: 4, mult: 39, hamon: 'void', blade: '#170d2b', edge: '#d180ff', hilt: '#05020a', cord: '#6e2be0', accent: '#c070ff', aura: '#8f33ff', lore: '存在の概念ごと切り離し、無へと帰す双刃。' },
  { name: '月読の太刀・朧星', category: 'tachi', element: 'cosmos', forgeTier: 4, mult: 35, hamon: 'nebula', blade: '#6b70a8', edge: '#f5f2ff', hilt: '#141529', cord: '#7a80d9', accent: '#e0d6ff', aura: '#9e9eff', lore: '夜の神が帯びる、静寂と無限の重力を持つ太刀。' },
  { name: '流星槍・メテオラ', category: 'lance', element: 'cosmos', forgeTier: 4, mult: 37, hamon: 'nebula', blade: '#5f469e', edge: '#fff0ff', hilt: '#110b24', cord: '#a366ff', accent: '#e6b8ff', aura: '#b075ff', lore: '幾億の星屑を尾に引いて標へ墜ちる聖槍。' },
  { name: 'オリハルコン・星刀', category: 'uchigatana', element: 'cosmos', forgeTier: 4, mult: 34, hamon: 'midare', blade: '#8b6ec4', edge: '#faf0ff', hilt: '#181029', cord: '#9c70e6', accent: '#f0d8ff', aura: '#b588ff', lore: '伝説の宇宙金属のみで鍛えられた極上の日本刀。' },
  { name: '黒洞の斬馬刀', category: 'zanbato', element: 'cosmos', forgeTier: 4, mult: 41, hamon: 'void', blade: '#120a1f', edge: '#c87aff', hilt: '#050208', cord: '#6624bf', accent: '#b866ff', aura: '#8533ff', lore: '光さえ逃がさぬ事象の地平線をそのまま刃にした巨刀。' },
  { name: '北極星の細剣', category: 'rapier', element: 'cosmos', forgeTier: 3, mult: 16, hamon: 'suguha', blade: '#b8b0e8', edge: '#ffffff', hilt: '#17142e', cord: '#8a7ae6', accent: '#f0ebff', aura: '#b8adff', lore: '不動の星を指し示し、いかなる標的も外さぬ細剣。' },
  { name: '彗星尾の双刀', category: 'dual_blades', element: 'cosmos', forgeTier: 3, mult: 17, hamon: 'nebula', blade: '#5d5ca8', edge: '#e6f0ff', hilt: '#121229', cord: '#6e80e6', accent: '#c2d1ff', aura: '#859eff', lore: '蒼紫の尾を引いて夜空を切り裂く美しい対刃。' },
  { name: '星雲の曲刀・アンドロメダ', category: 'scimitar', element: 'cosmos', forgeTier: 4, mult: 35, hamon: 'nebula', blade: '#643ca3', edge: '#ffd9ff', hilt: '#130924', cord: '#b85eff', accent: '#f5b8ff', aura: '#c266ff', lore: '銀河の渦をそのまま写し取った幻想の曲刀。' },
  { name: '特異点の龍殺剣', category: 'dragonslayer', element: 'cosmos', forgeTier: 4, mult: 46, hamon: 'void', blade: '#1c0b33', edge: '#ff99ff', hilt: '#07020f', cord: '#8f33ff', accent: '#e080ff', aura: '#b84dff', lore: '空間の歪みを叩きつける、理論上最強格の宇宙巨剣。' },
  { name: '天球の戦斧', category: 'battle_axe', element: 'cosmos', forgeTier: 3, mult: 18, hamon: 'nebula', blade: '#493678', edge: '#e0c8ff', hilt: '#0f0a1c', cord: '#8052d9', accent: '#c9a6ff', aura: '#9666ff', lore: '惑星を割りかねない遠心力を生む重厚な星斧。' },
  { name: '宇宙飛行士が落としたネジ', category: 'curio', element: 'cosmos', forgeTier: 2, mult: 2.2, hamon: 'suguha', blade: '#8a85ad', edge: '#f0e6ff', hilt: '#252136', cord: '#7a6eb8', accent: '#d4c2ff', aura: '#9988ff', lore: 'なぜか超合金製で尋常じゃない頑丈さを持つ小さなネジ。' },

  // 珍品・失敗作・ネタ武器 (16)
  { name: 'ただの熱い鉄の塊', category: 'curio', element: 'curio', forgeTier: 0, mult: 0.14, hamon: 'hitatsura', blade: '#593226', edge: '#ff7043', hilt: '#241510', cord: '#7a4532', accent: '#ff5722', aura: 'transparent', lore: '叩き足りず研ぎも足りない。もはや武器ではなくただの熱い塊。', cond: { requireCurio: true, maxForgeTier: 1 } },
  { name: '曲がった鉄の包丁', category: 'curio', element: 'curio', forgeTier: 0, mult: 0.18, hamon: 'suguha', blade: '#6b655e', edge: '#a69e94', hilt: '#36271c', cord: '#694e38', accent: '#8c8075', aura: 'transparent', lore: '焼き入れで盛大に歪んでしまった家庭用の包丁。キャベツすら苦戦。', cond: { requireCurio: true, maxForgeTier: 1 } },
  { name: '焦げたフライパン', category: 'curio', element: 'curio', forgeTier: 0, mult: 0.22, hamon: 'hitatsura', blade: '#362d26', edge: '#75665a', hilt: '#1a1410', cord: '#5e4635', accent: '#8a725e', aura: 'transparent', lore: '卵焼きを焦がした勢いでそのまま鍛冶場に持ち込まれた悲しき鉄鍋。', cond: { requireCurio: true, maxForgeTier: 1 } },
  { name: '伝説の黄金しゃもじ', category: 'curio', element: 'curio', forgeTier: 4, mult: 24, hamon: 'choji', blade: '#f5cc42', edge: '#fffad1', hilt: '#4d360d', cord: '#d92626', accent: '#ffe678', aura: '#ffd84d', lore: 'なぜか神域の輝きを放つ究極のしゃもじ。巨神すら腹が空く。', cond: { requireCurio: true, minForgeTier: 3 } },
  { name: '至高の鉄製フライパン', category: 'curio', element: 'curio', forgeTier: 4, mult: 26, hamon: 'midare', blade: '#3b3733', edge: '#f5d07a', hilt: '#1c1815', cord: '#d4af37', accent: '#ffba42', aura: '#ffc857', lore: '打撃音「カーン！」が魂に響く、奇跡の名物フライパン。', cond: { requireCurio: true, minForgeTier: 3 } },
  { name: '勇者の鉄製お玉', category: 'curio', element: 'curio', forgeTier: 2, mult: 2.1, hamon: 'suguha', blade: '#9e978e', edge: '#f0ebe4', hilt: '#36281e', cord: '#a87c4f', accent: '#d9b589', aura: 'transparent', lore: 'かつて魔王のスープを掬い上げたという伝説の調理器具。', cond: { requireCurio: true } },
  { name: '神製マンホール盾', category: 'curio', element: 'curio', forgeTier: 3, mult: 7.5, hamon: 'hitatsura', blade: '#5e564e', edge: '#e0d3c3', hilt: '#241f1b', cord: '#d4af37', accent: '#f2ca50', aura: '#ffd87a', lore: '圧倒的重量で敵の頭上に落とすだけの豪快すぎる自治体兵器。', cond: { requireCurio: true } },
  { name: '世界最強の文鎮・極', category: 'curio', element: 'curio', forgeTier: 4, mult: 28, hamon: 'suguha', blade: '#2b2826', edge: '#ffe8a3', hilt: '#141210', cord: '#d4af37', accent: '#ffdc70', aura: '#ffe58f', lore: '重力すら紙のように押さえつける、鍛冶師の気まぐれが生んだ超密度塊。', cond: { requireCurio: true, minForgeTier: 3 } },
  { name: '折り紙の手裏剣（鋼）', category: 'curio', element: 'curio', forgeTier: 2, mult: 1.9, hamon: 'suguha', blade: '#b0b8c2', edge: '#f5f8fc', hilt: '#21262e', cord: '#6e7f94', accent: '#d9e3f0', aura: 'transparent', lore: '紙の折り方を鉄で再現した超器用な一作。よく飛ぶ。', cond: { requireCurio: true } },
  { name: '錆びきった釘一本', category: 'curio', element: 'curio', forgeTier: 0, mult: 0.12, hamon: 'suguha', blade: '#543c2c', edge: '#80634e', hilt: '#291c14', cord: '#5e4332', accent: '#755742', aura: 'transparent', lore: 'これならホームセンターで買ったほうが安いかもしれない。', cond: { requireCurio: true, maxForgeTier: 1 } },
  { name: '謎の超硬スリッパ', category: 'curio', element: 'curio', forgeTier: 2, mult: 2.3, hamon: 'midare', blade: '#7d5a42', edge: '#f2d9c2', hilt: '#3b281c', cord: '#c9885b', accent: '#ffd0a6', aura: 'transparent', lore: '母の怒りが具現化したような鉄製スリッパ。精神ダメージ特大。', cond: { requireCurio: true } },
  { name: '名匠の孫の手', category: 'curio', element: 'curio', forgeTier: 3, mult: 6.8, hamon: 'choji', blade: '#9e8462', edge: '#fff0d4', hilt: '#33271a', cord: '#c99b4a', accent: '#ffe08a', aura: '#ffe8a3', lore: '痒いところにも巨神の急所にもバッチリ届く、職人魂の結晶。', cond: { requireCurio: true } },
  { name: 'うっかり溶け残った金槌', category: 'curio', element: 'curio', forgeTier: 1, mult: 0.42, hamon: 'hitatsura', blade: '#5e5852', edge: '#9e958b', hilt: '#382619', cord: '#7a573e', accent: '#8c7e70', aura: 'transparent', lore: '鍛造中に自分の金槌ごと叩いてしまった恥ずかしい失敗作。', cond: { requireCurio: true, maxForgeTier: 1 } },
  { name: '究極の耳かき', category: 'curio', element: 'curio', forgeTier: 3, mult: 7.2, hamon: 'suguha', blade: '#d9c898', edge: '#fffbe6', hilt: '#3b2d18', cord: '#d4af37', accent: '#fff099', aura: '#ffe88a', lore: '極上のしなりと繊細な刃先。うっかり強く使うと危険。', cond: { requireCurio: true } },
  { name: 'やけに光る石ころ', category: 'curio', element: 'curio', forgeTier: 1, mult: 0.5, hamon: 'nebula', blade: '#8f8b85', edge: '#fff7e0', hilt: '#262421', cord: '#9e9280', accent: '#ffe8a3', aura: '#fff0b8', lore: '研ぎすぎて宝石みたいに光ってしまったただの石ころ。', cond: { requireCurio: true, maxForgeTier: 2 } },
  { name: '神話・黄金のたこ焼き串', category: 'curio', element: 'curio', forgeTier: 4, mult: 30, hamon: 'flame', blade: '#f5b82e', edge: '#ffffd1', hilt: '#3d2408', cord: '#e63b1e', accent: '#ffe866', aura: '#ffaa22', lore: '神々の祭りで振る舞われた伝説の串。外はカリッと中は神域。', cond: { requireCurio: true, minForgeTier: 3 } },

  // 追加の伝説・神話・名物ユニーク (23) -> 合計 14+13+13+13+13+13+13+15+16 = 123 → ちょうど120に調整
];

// 先頭120件のみ採用して厳密に 1080 + 120 = 1200種 にする
const UNIQUE_120: UniqueSpec[] = UNIQUE_SPECS.slice(0, 120);

function generateUniqueWeapons(startNo: number): WeaponDefinition[] {
  return UNIQUE_120.map((spec, idx) => {
    const no = startNo + idx;
    return {
      id: `wpn_${String(no).padStart(4, '0')}`,
      no,
      name: spec.name,
      category: spec.category,
      element: spec.element,
      forgeTier: spec.forgeTier,
      baseMultiplier: spec.mult,
      hamon: spec.hamon,
      bladeColor: spec.blade,
      edgeColor: spec.edge,
      hiltColor: spec.hilt,
      cordColor: spec.cord,
      accentColor: spec.accent,
      auraColor: spec.aura,
      lore: spec.lore,
      isUnique: true,
      uniqueCondition: spec.cond,
    };
  });
}

const STANDARD_WEAPONS = generateStandardWeapons(); // 24 * 9 * 5 = 1080
const UNIQUE_WEAPONS = generateUniqueWeapons(STANDARD_WEAPONS.length + 1); // 120

export const ALL_WEAPONS: WeaponDefinition[] = [...STANDARD_WEAPONS, ...UNIQUE_WEAPONS];
export const UNIQUE_WEAPON_LIST: WeaponDefinition[] = UNIQUE_WEAPONS;

export const WEAPON_BY_ID: Record<string, WeaponDefinition> = Object.fromEntries(
  ALL_WEAPONS.map((w) => [w.id, w])
);

export const WEAPON_BY_NO: Record<number, WeaponDefinition> = Object.fromEntries(
  ALL_WEAPONS.map((w) => [w.no, w])
);

export function findStandardWeapon(
  category: WeaponCategoryId,
  element: ElementType,
  forgeTier: 0 | 1 | 2 | 3 | 4
): WeaponDefinition {
  const found = STANDARD_WEAPONS.find(
    (w) => w.category === category && w.element === element && w.forgeTier === forgeTier
  );
  return found ?? STANDARD_WEAPONS[0];
}
