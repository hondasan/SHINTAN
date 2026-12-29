import {
  ElementType,
  MaterialDefinition,
  MutationConfig,
  MutationType,
  QualityConfig,
  QualityGrade,
} from '../types/game';

export interface ElementMeta {
  id: ElementType;
  name: string;
  kanji: string;
  color: string;
  accent: string;
  glow: string;
  description: string;
}

export const ELEMENT_CONFIG: Record<ElementType, ElementMeta> = {
  steel: {
    id: 'steel',
    name: '鋼鉄・伝統',
    kanji: '鋼',
    color: '#c4ccd4',
    accent: '#7f8ea3',
    glow: '#dce7f5',
    description: 'いにしえのたたら製鉄が生み出す正統なる地金',
  },
  flame: {
    id: 'flame',
    name: '業火・溶岩',
    kanji: '炎',
    color: '#ff6a33',
    accent: '#b82514',
    glow: '#ffb347',
    description: '噴火口と煉獄の熱を閉じ込めた燃える鉱石',
  },
  thunder: {
    id: 'thunder',
    name: '雷鳴・蒼穹',
    kanji: '雷',
    color: '#6ec8ff',
    accent: '#2874d9',
    glow: '#b8ebff',
    description: '落雷と嵐のエネルギーを帯びた疾風迅雷の鉄',
  },
  frost: {
    id: 'frost',
    name: '氷雪・深海',
    kanji: '氷',
    color: '#8ee8f8',
    accent: '#2b7a9e',
    glow: '#e0faff',
    description: '万年雪と深海の圧力で鍛えられた冷冽なる鋼',
  },
  demon: {
    id: 'demon',
    name: '妖魔・怨念',
    kanji: '妖',
    color: '#d9538f',
    accent: '#59163c',
    glow: '#ff3b7f',
    description: '鬼神の血と呪詛が染み込んだ妖しく危険な鉄',
  },
  sacred: {
    id: 'sacred',
    name: '神聖・霊木',
    kanji: '神',
    color: '#f5dc82',
    accent: '#c4962e',
    glow: '#fff3c4',
    description: '神社の御神域や天界から授けられし清浄な霊鉄',
  },
  dragon: {
    id: 'dragon',
    name: '龍鱗・神獣',
    kanji: '龍',
    color: '#5ed6a8',
    accent: '#1b6b57',
    glow: '#a8ffdc',
    description: '古龍や伝説の霊獣の鱗・骨・牙から採れた超鋼',
  },
  cosmos: {
    id: 'cosmos',
    name: '星辰・宇宙',
    kanji: '星',
    color: '#b38cff',
    accent: '#4d2b9e',
    glow: '#e3c8ff',
    description: '隕石や銀河の欠片、次元の裂け目から降った星鉄',
  },
  curio: {
    id: 'curio',
    name: '珍奇・異界',
    kanji: '奇',
    color: '#d4a373',
    accent: '#6b4c35',
    glow: '#ffe0b5',
    description: '日用品から伝説のガラクタまで予想不能な異色素材',
  },
};

export const ELEMENT_ORDER: ElementType[] = [
  'steel',
  'flame',
  'thunder',
  'frost',
  'demon',
  'sacred',
  'dragon',
  'cosmos',
  'curio',
];

export const QUALITY_CONFIG: Record<QualityGrade, QualityConfig> = {
  D: {
    grade: 'D',
    label: '粗悪',
    multiplier: 0.25,
    weight: 22,
    color: '#8f867b',
    bgGradient: 'linear-gradient(135deg, #2c2824 0%, #191614 100%)',
    stars: 1,
  },
  C: {
    grade: 'C',
    label: '並',
    multiplier: 1.0,
    weight: 28,
    color: '#c9bfb0',
    bgGradient: 'linear-gradient(135deg, #3c3630 0%, #1e1b18 100%)',
    stars: 2,
  },
  B: {
    grade: 'B',
    label: '良',
    multiplier: 3.2,
    weight: 22,
    color: '#6ec49e',
    bgGradient: 'linear-gradient(135deg, #1b3b30 0%, #0f1d18 100%)',
    stars: 3,
  },
  A: {
    grade: 'A',
    label: '上質',
    multiplier: 11.0,
    weight: 14,
    color: '#6eb5ff',
    bgGradient: 'linear-gradient(135deg, #1a3352 0%, #0f1826 100%)',
    stars: 4,
  },
  S: {
    grade: 'S',
    label: '極上',
    multiplier: 45.0,
    weight: 8.2,
    color: '#f0b840',
    bgGradient: 'linear-gradient(135deg, #4f3a14 0%, #241908 100%)',
    stars: 5,
  },
  SS: {
    grade: 'SS',
    label: '逸品',
    multiplier: 240.0,
    weight: 4.1,
    color: '#ff7043',
    bgGradient: 'linear-gradient(135deg, #592018 0%, #240c0a 100%)',
    stars: 6,
  },
  SSS: {
    grade: 'SSS',
    label: '神域',
    multiplier: 1800.0,
    weight: 1.7,
    color: '#ffe89a',
    bgGradient: 'linear-gradient(135deg, #5c2a6e 0%, #4d220f 50%, #1c1026 100%)',
    stars: 7,
  },
};

export const QUALITY_ORDER: QualityGrade[] = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];

export const MUTATION_CONFIG: Record<MutationType, MutationConfig> = {
  none: {
    type: 'none',
    label: '通常',
    prefix: '',
    multiplier: 1,
    weight: 84,
    color: '#c9bfb0',
    glowColor: 'transparent',
    description: '変異のない純粋な素材',
  },
  cursed: {
    type: 'cursed',
    label: '呪われし',
    prefix: '【怨】',
    multiplier: 3.5,
    weight: 4.5,
    color: '#ff4f8b',
    glowColor: 'rgba(255, 45, 117, 0.55)',
    description: '禍々しい妖気が宿り、振るう者の魂と引き換えに威力を増す',
  },
  golden: {
    type: 'golden',
    label: '黄金変質',
    prefix: '【金】',
    multiplier: 6.0,
    weight: 4.0,
    color: '#ffd75a',
    glowColor: 'rgba(255, 215, 90, 0.6)',
    description: '内部構造が神の黄金へと置き換わった奇跡の鉱石',
  },
  crimson: {
    type: 'crimson',
    label: '深紅覚醒',
    prefix: '【紅】',
    multiplier: 11.0,
    weight: 3.0,
    color: '#ff4d2e',
    glowColor: 'rgba(255, 64, 32, 0.65)',
    description: '熾烈な紅蓮の脈動が目を覚ました超高密度鋼',
  },
  starfall: {
    type: 'starfall',
    label: '星降り',
    prefix: '【星】',
    multiplier: 18.0,
    weight: 2.3,
    color: '#b794ff',
    glowColor: 'rgba(170, 120, 255, 0.65)',
    description: '幾億光年を渡り、星の記憶を結晶化させた変異体',
  },
  aurora: {
    type: 'aurora',
    label: '極光',
    prefix: '【極光】',
    multiplier: 32.0,
    weight: 1.5,
    color: '#6df5ff',
    glowColor: 'rgba(100, 245, 255, 0.7)',
    description: '七色のオーロラを永遠に封じ込めた幻の結晶鉄',
  },
  mythic: {
    type: 'mythic',
    label: '神話顕現',
    prefix: '【神話】',
    multiplier: 65.0,
    weight: 0.7,
    color: '#fff4c2',
    glowColor: 'rgba(255, 240, 160, 0.85)',
    description: '世界の理から外れ、神話そのものが物質化した至高の奇跡',
  },
};

interface RawMaterial {
  name: string;
  basePower: number;
  tier: 1 | 2 | 3 | 4 | 5;
  lore: string;
}

const RAW_MATERIALS: Record<ElementType, RawMaterial[]> = {
  steel: [
    { name: '河原の砂鉄', basePower: 8, tier: 1, lore: '川底で拾ったごく普通の砂鉄。不純物がやや多い。' },
    { name: '古びた釘束', basePower: 11, tier: 1, lore: '解体された古民家から出た錆びた鉄釘の束。' },
    { name: '包丁鉄の欠片', basePower: 15, tier: 1, lore: '町鍛冶が打ち余した実用鉄。扱いやすい地金。' },
    { name: '赤鉄鉱の原石', basePower: 22, tier: 2, lore: '鉄分を豊富に含む重厚な赤褐色の鉱石。' },
    { name: '備前砂鉄', basePower: 32, tier: 2, lore: '名刀の産地から届いた良質な粒の細かい砂鉄。' },
    { name: '南蛮鉄の塊', basePower: 48, tier: 2, lore: '遥か異国より船で渡来した粘り強い黒鉄。' },
    { name: '奥出雲・真砂鉄', basePower: 74, tier: 3, lore: '不純物が極めて少ない伝統たたらの極上原料。' },
    { name: '折り返し玉鋼', basePower: 110, tier: 3, lore: '三日三晩の操業で生まれた白く輝く至高の玉鋼。' },
    { name: 'ダマスカス古鋼', basePower: 165, tier: 4, lore: '失われた製法で美しい波紋を刻む伝説の鋼。' },
    { name: '白銀の霊鋼', basePower: 250, tier: 4, lore: '月光の下で鍛えられ、決して錆びぬ純白の鋼。' },
    { name: '黒曜玉鋼', basePower: 420, tier: 5, lore: '深淵の黒と鏡面の冴えを併せ持つ幻の玉鋼。' },
    { name: '始原の天鋼', basePower: 760, tier: 5, lore: 'すべての名刀の祖となったと言われる神代の鋼。' },
  ],
  flame: [
    { name: '焚き火の燃え滓', basePower: 10, tier: 1, lore: '冷めかけた灰に混じる小さな金属粒。' },
    { name: '火山灰の鉄砂', basePower: 16, tier: 1, lore: 'わずかに硫黄と熱を帯びた黒い砂鉄。' },
    { name: '炭焼き窯の鉄片', basePower: 24, tier: 2, lore: '幾度も高温に晒され焼き締まった鉄。' },
    { name: '紅蓮の溶岩鉱', basePower: 38, tier: 2, lore: '冷えてもなお芯がほのかに赤い火山鉱石。' },
    { name: '黒焔石', basePower: 58, tier: 2, lore: '叩くたび激しい橙の火花が爆ぜる硬石。' },
    { name: '炎獄の赤鉄', basePower: 88, tier: 3, lore: '地下マグマ層で千年結晶化した熱鉄。' },
    { name: '迦具土の残り火', basePower: 135, tier: 3, lore: '火の神が通り過ぎた地に宿る燃える鉱片。' },
    { name: '朱雀の尾羽鉄', basePower: 210, tier: 4, lore: '南方守護神の羽根のように熱く輝く霊鉄。' },
    { name: '焦熱のマグマ核', basePower: 320, tier: 4, lore: '触れるだけで水が蒸発する灼熱の心臓部。' },
    { name: '煉獄の黒灰鋼', basePower: 480, tier: 5, lore: 'あらゆる鋼を溶かす極高温に耐え抜いた黒鋼。' },
    { name: '鳳凰の灰鉄', basePower: 740, tier: 5, lore: '幾度砕けても再生する不死鳥の灰から生まれた鉄。' },
    { name: '太陽の黒点核', basePower: 1080, tier: 5, lore: '天を焦がす恒星の灼熱が凝縮された禁断の火鉄。' },
  ],
  thunder: [
    { name: '静電帯びた鉄屑', basePower: 10, tier: 1, lore: '触ると指先がパチッと鳴る不思議な鉄屑。' },
    { name: '古銅線の束', basePower: 16, tier: 1, lore: '雷を落としやすい古い導線の塊。' },
    { name: '雷打ちの松炭', basePower: 25, tier: 2, lore: '落雷に撃たれた巨木から採れた霊炭。' },
    { name: '蒼雷鉱', basePower: 40, tier: 2, lore: '雨雲の下で青白く明滅する導電鉱石。' },
    { name: '迅雷の閃砂', basePower: 62, tier: 2, lore: '稲妻が砂を焼いた跡にできるガラス鉄。' },
    { name: '鳴神の欠片', basePower: 96, tier: 3, lore: '雷鳴が響く山頂で拾われた硬質な蒼鋼。' },
    { name: '嵐雲の電鉄', basePower: 145, tier: 3, lore: '常に微弱な電流と風切り音を放つ霊鉄。' },
    { name: '雷獣の爪鉄', basePower: 225, tier: 4, lore: '雷と共に落ちたという幻獣の爪から精錬。' },
    { name: '紫電の嵐核', basePower: 340, tier: 4, lore: '紫の稲光が閉じ込められた高圧結晶。' },
    { name: '天鼓の鳴り鋼', basePower: 520, tier: 5, lore: '抜刀するだけで遠雷が轟く神秘の鋼。' },
    { name: '建御雷の雷晶', basePower: 780, tier: 5, lore: '雷神の剣気を受けた聖石から採れた極光鉄。' },
    { name: '蒼穹・劫雷核', basePower: 1120, tier: 5, lore: '一撃で暗雲を裂く天災そのものの雷核。' },
  ],
  frost: [
    { name: '井戸底の冷鉄', basePower: 9, tier: 1, lore: '真夏でもひんやりと湿った鉄片。' },
    { name: '流氷の黒砂', basePower: 15, tier: 1, lore: '北の海から流れ着いた冷たい砂鉄。' },
    { name: '霜柱の結晶鉄', basePower: 24, tier: 2, lore: '凍てつく朝の土壌から生まれた繊細な鉱石。' },
    { name: '深海圧の鉄塊', basePower: 38, tier: 2, lore: '光の届かぬ海溝で押し固められた黒鋼。' },
    { name: '銀氷鉱', basePower: 58, tier: 2, lore: '白銀の霜を纏い続ける雪山の霊石。' },
    { name: '永久凍土鋼', basePower: 92, tier: 3, lore: '一万年の氷の下で眠っていた純粋な鋼。' },
    { name: '珊瑚竜の冷骨', basePower: 140, tier: 3, lore: '深海に沈む巨大生物の化石から得た素材。' },
    { name: '吹雪の涙晶', basePower: 215, tier: 4, lore: '猛吹雪の中心でしか結実せぬ透明な氷鉄。' },
    { name: '万年氷鉄', basePower: 330, tier: 4, lore: '炎に翳してもなお溶けぬ奇跡の絶対冷鋼。' },
    { name: '海神の藍玉鋼', basePower: 500, tier: 5, lore: '大洋の怒りを湛えた深い群青の霊鋼。' },
    { name: '白夜の氷河核', basePower: 760, tier: 5, lore: '極北の氷原を統べる永遠の結晶。' },
    { name: '絶対零度の星氷', basePower: 1090, tier: 5, lore: '触れるものの時間さえ凍てつかせる終末の氷鉄。' },
  ],
  demon: [
    { name: '欠けた墓石片', basePower: 12, tier: 1, lore: 'どこか薄気味寒い気配を放つ古い石鉄。' },
    { name: '黒鴉の羽鉄', basePower: 18, tier: 1, lore: '不吉な鳴き声の響く森で見つかった黒砂。' },
    { name: '錆びた鎖の片', basePower: 28, tier: 2, lore: '何かを縛っていたらしい禍々しい鉄環。' },
    { name: '血錆の鉄塊', basePower: 45, tier: 2, lore: '何度拭っても赤黒い錆が滲み出る怪鉄。' },
    { name: '百鬼の骨粉', basePower: 68, tier: 2, lore: '闇夜の辻で集めた妖気を含む骨の砂。' },
    { name: '怨嗟の黒鋼', basePower: 105, tier: 3, lore: '無念を抱いた武人の想いが溶け込んだ鋼。' },
    { name: '鬼の角鉄', basePower: 160, tier: 3, lore: '剛力なる鬼の折れた角から精製された鉄。' },
    { name: '修羅の赤黒鉄', basePower: 245, tier: 4, lore: '戦場を駆けるたびに鋭さを増す危険な鉱石。' },
    { name: '呪面の破片', basePower: 375, tier: 4, lore: '古の儀式で使われた封印仮面のかけら。' },
    { name: '九尾の妖炎核', basePower: 570, tier: 5, lore: '惑わしの紫炎を燃やす大妖の霊核。' },
    { name: '黄泉比良の黒鉄', basePower: 830, tier: 5, lore: '生と死の境界で拾い上げた禁忌の鋼。' },
    { name: '羅刹天の魔心', basePower: 1180, tier: 5, lore: '神さえ喰らう闇の鼓動が刻まれた呪鉄。' },
  ],
  sacred: [
    { name: '参道の小石鉄', basePower: 9, tier: 1, lore: '長年の祈りがわずかに染みた清らかな砂鉄。' },
    { name: '古鈴の青銅片', basePower: 15, tier: 1, lore: '神社の軒先で鳴り続けた鈴の欠片。' },
    { name: '御神木の化石', basePower: 24, tier: 2, lore: '千年の樹齢を経て鉱物化した神聖な木核。' },
    { name: '浄化の白砂鉄', basePower: 39, tier: 2, lore: '霊峰の湧き水で洗い清められた白い鉄砂。' },
    { name: '金剛の数珠片', basePower: 60, tier: 2, lore: '高僧が祈りを捧げ続けた輝く珠の破片。' },
    { name: '注連縄の霊金', basePower: 94, tier: 3, lore: '邪を払う結界の中心に埋められていた金鉄。' },
    { name: '神鏡の破片', basePower: 148, tier: 3, lore: '真実のみを映すという古鏡の銀片。' },
    { name: '天女の羽衣鉄', basePower: 230, tier: 4, lore: '羽のように軽く、光の刃を生む神秘の鉄。' },
    { name: '金箔・聖域鋼', basePower: 350, tier: 4, lore: '神殿の柱を飾っていた純金混じりの霊鋼。' },
    { name: 'アマテラスの陽片', basePower: 540, tier: 5, lore: '闇を払い朝を呼ぶまばゆき黄金の結晶。' },
    { name: '高天原の白金', basePower: 810, tier: 5, lore: '天上の鍛冶師のみが扱うことを許された神鉄。' },
    { name: '神代・八咫の霊核', basePower: 1150, tier: 5, lore: '森羅万象を照らす究極の神聖エネルギー核。' },
  ],
  dragon: [
    { name: '川蛇の脱け殻', basePower: 11, tier: 1, lore: '少し固めな蛇の殻。本当に鉄なのかは謎。' },
    { name: '古鱗の化石', basePower: 17, tier: 1, lore: '地層から出た大トカゲらしき鱗片。' },
    { name: '飛竜の骨鉄', basePower: 27, tier: 2, lore: '軽く強靭な翼竜種の骨を焼いた素材。' },
    { name: '翠鱗の欠片', basePower: 42, tier: 2, lore: '深い森の主が残したエメラルド色の鱗。' },
    { name: '白虎の牙鉄', basePower: 66, tier: 2, lore: '西方を守る霊獣の鋭き牙から鍛えた鉄。' },
    { name: '麒麟の角片', basePower: 102, tier: 3, lore: '瑞獣の角は黄金と鋼の輝きを放つ。' },
    { name: '玄武の甲鉄', basePower: 158, tier: 3, lore: 'いかなる攻撃も弾く重厚なる霊亀の甲殻。' },
    { name: '青龍の逆鱗', basePower: 250, tier: 4, lore: '触れると嵐が起きるという蒼き逆鱗。' },
    { name: '八岐大蛇の尾骨', basePower: 385, tier: 4, lore: '八つの首を従えた巨蛇の硬質な霊骨。' },
    { name: '黒龍の心臓鉄', basePower: 590, tier: 5, lore: '今なお熱く鼓動を打つ龍族の核。' },
    { name: '古龍の逆鱗', basePower: 860, tier: 5, lore: '千年の眠りにつく原初龍の黄金逆鱗。' },
    { name: '応龍・創世の鱗', basePower: 1200, tier: 5, lore: '大地と天河を拓いた神龍の最高位鱗片。' },
  ],
  cosmos: [
    { name: '流れ星の塵', basePower: 12, tier: 1, lore: '屋根に積もった極小の宇宙由来の鉄粉。' },
    { name: '黒い隕石片', basePower: 19, tier: 1, lore: '大気圏で焼けた焦げ臭い石鉄の破片。' },
    { name: '月光石の砂鉄', basePower: 30, tier: 2, lore: '満月の夜だけ淡く青白く光る砂鉄。' },
    { name: 'オクタヘドライト', basePower: 48, tier: 2, lore: '独特の幾何学模様を持つ美しい鉄隕石。' },
    { name: '彗星の尾晶', basePower: 74, tier: 2, lore: '数百年に一度訪れる氷と金属の結晶。' },
    { name: '星屑鉄', basePower: 118, tier: 3, lore: '夜空の瞬きをそのまま固めたような銀紫鋼。' },
    { name: 'オリハルコン', basePower: 182, tier: 3, lore: '伝説の超文明が遺した幻の宇宙合金。' },
    { name: '星雲の虹鋼', basePower: 280, tier: 4, lore: '揺らめく銀河の色を閉じ込めた幻想金属。' },
    { name: '中性子星の欠片', basePower: 430, tier: 4, lore: '小指ほどで山一つほどの密度を持つ超重鉄。' },
    { name: '超新星の残骸', basePower: 650, tier: 5, lore: '星が燃え尽きた瞬間に生まれた全元素の結晶。' },
    { name: '虚無の欠片', basePower: 910, tier: 5, lore: '光すら吸い込む空間の裂け目から得た黒星鉄。' },
    { name: '銀河中心の特異核', basePower: 1260, tier: 5, lore: '時間と空間の境界を断ち切る究極の星核。' },
  ],
  curio: [
    { name: '錆びたフライパン', basePower: 5, tier: 1, lore: '焦げ付きと油が染みた年季入りのフライパン。' },
    { name: '曲がったスプーン', basePower: 6, tier: 1, lore: '誰かが念力で曲げた後そのまま放置された。' },
    { name: '空き缶のプレス塊', basePower: 8, tier: 1, lore: '綺麗に潰されたアルミとスチールの混合物。' },
    { name: '壊れたやかん', basePower: 12, tier: 1, lore: '底に穴が空いているが叩けばなんとかなる？' },
    { name: '鉄製のおでん鍋', basePower: 19, tier: 2, lore: '出汁の香りと奇跡の熱伝導を秘めた鍋。' },
    { name: '古びたマンホール', basePower: 33, tier: 2, lore: '町を守り続けた重厚な鋳鉄製フタ。' },
    { name: '謎の歯車ボックス', basePower: 52, tier: 2, lore: 'どこから来たか不明な精密からくり部品。' },
    { name: '伝説の鉄アレイ', basePower: 85, tier: 3, lore: '鍛冶屋の裏庭に転がっていた異様に重い塊。' },
    { name: '黄金のしゃもじ片', basePower: 150, tier: 3, lore: 'かつて将軍の炊飯器を飾ったとされる珍宝。' },
    { name: '勇者の折れた鍋蓋', basePower: 290, tier: 4, lore: '魔王の一撃を受け止めたという不思議な鉄蓋。' },
    { name: '神製マンホール極', basePower: 540, tier: 5, lore: '裏面に古代の封印術式が彫られた超規格外品。' },
    { name: '世界最強の文鎮', basePower: 980, tier: 5, lore: '紙を絶対に飛ばさないという一点に全力を注いだ至宝。' },
  ],
};

export const ALL_MATERIALS: MaterialDefinition[] = (() => {
  const list: MaterialDefinition[] = [];
  let no = 1;
  for (const el of ELEMENT_ORDER) {
    const meta = ELEMENT_CONFIG[el];
    for (const raw of RAW_MATERIALS[el]) {
      list.push({
        id: `mat_${String(no).padStart(3, '0')}`,
        no,
        name: raw.name,
        element: el,
        basePower: raw.basePower,
        tier: raw.tier,
        primaryColor: meta.color,
        accentColor: meta.accent,
        glowColor: meta.glow,
        lore: raw.lore,
      });
      no++;
    }
  }
  return list;
})();

export const MATERIAL_BY_ID: Record<string, MaterialDefinition> = Object.fromEntries(
  ALL_MATERIALS.map((m) => [m.id, m])
);
