import { ForgedWeapon, HamonType, WeaponCategoryId } from '../types/game';

export interface WeaponDrawOptions {
  /** 中心座標X */
  cx: number;
  /** 中心座標Y */
  cy: number;
  /** 武器の全長スケール（px） */
  length: number;
  /** 回転角（ラジアン、0で右向き水平） */
  angle?: number;
  /** 時間（秒） */
  time?: number;
  /** ポインタ光の相対位置 X (-1..1) */
  lightX?: number;
  /** ポインタ光の相対位置 Y (-1..1) */
  lightY?: number;
  /** 研ぎ工程の酸化皮膜除去率 (1=完全鏡面, 0=真っ黒な黒皮) */
  polishProgress?: number;
  /** 鍛造中の成形進行度 (0=インゴット塊, 1=完全武器) */
  forgeShapeProgress?: number;
  /** オーラを描画するか */
  showAura?: boolean;
  /** 赤熱度 (0..1) 鍛錬中など */
  heatGlow?: number;
}

interface ShapeStyle {
  curve: number;
  bladeWidth: number;
  hiltRatio: number;
  tipSharpness: number;
  isPolearm?: boolean;
  isAxe?: boolean;
  isScythe?: boolean;
  isHammer?: boolean;
  isKanabo?: boolean;
  isDoubleBlade?: boolean;
  isDual?: boolean;
  isKusarigama?: boolean;
  isCurio?: boolean;
  isRapier?: boolean;
  hasCrossguard?: boolean;
}

const CATEGORY_SHAPES: Record<WeaponCategoryId, ShapeStyle> = {
  uchigatana: { curve: 26, bladeWidth: 16, hiltRatio: 0.25, tipSharpness: 1.0 },
  tachi: { curve: 42, bladeWidth: 15, hiltRatio: 0.25, tipSharpness: 1.0 },
  odachi: { curve: 46, bladeWidth: 19, hiltRatio: 0.28, tipSharpness: 1.05 },
  wakizashi: { curve: 18, bladeWidth: 16, hiltRatio: 0.26, tipSharpness: 1.0 },
  tanto: { curve: 6, bladeWidth: 20, hiltRatio: 0.3, tipSharpness: 0.9 },
  naginata: { curve: 32, bladeWidth: 24, hiltRatio: 0.56, tipSharpness: 1.1, isPolearm: true },
  yari: { curve: 0, bladeWidth: 18, hiltRatio: 0.62, tipSharpness: 1.4, isPolearm: true },
  zanbato: { curve: 12, bladeWidth: 34, hiltRatio: 0.26, tipSharpness: 0.85 },
  dual_blades: { curve: 20, bladeWidth: 15, hiltRatio: 0.25, tipSharpness: 1.0, isDual: true },
  kusarigama: { curve: 50, bladeWidth: 16, hiltRatio: 0.45, tipSharpness: 1.0, isKusarigama: true },
  kanabo: { curve: 0, bladeWidth: 30, hiltRatio: 0.28, tipSharpness: 0.2, isKanabo: true },
  shinobi: { curve: 0, bladeWidth: 15, hiltRatio: 0.26, tipSharpness: 0.85 },
  greatsword: { curve: 0, bladeWidth: 36, hiltRatio: 0.24, tipSharpness: 1.1, hasCrossguard: true },
  battle_axe: { curve: 0, bladeWidth: 46, hiltRatio: 0.58, tipSharpness: 1.0, isAxe: true },
  scythe: { curve: 88, bladeWidth: 28, hiltRatio: 0.64, tipSharpness: 1.3, isScythe: true },
  lance: { curve: 0, bladeWidth: 28, hiltRatio: 0.34, tipSharpness: 1.8, isPolearm: true, hasCrossguard: true },
  rapier: { curve: 0, bladeWidth: 7.5, hiltRatio: 0.22, tipSharpness: 1.4, isRapier: true, hasCrossguard: true },
  runeblade: { curve: 0, bladeWidth: 26, hiltRatio: 0.24, tipSharpness: 1.2, hasCrossguard: true },
  warhammer: { curve: 0, bladeWidth: 48, hiltRatio: 0.62, tipSharpness: 0.2, isHammer: true },
  twinblade: { curve: 0, bladeWidth: 18, hiltRatio: 0.2, tipSharpness: 1.2, isDoubleBlade: true },
  scimitar: { curve: 56, bladeWidth: 24, hiltRatio: 0.23, tipSharpness: 1.1, hasCrossguard: true },
  dragonslayer: { curve: 0, bladeWidth: 50, hiltRatio: 0.22, tipSharpness: 1.25, hasCrossguard: true },
  sacred_blade: { curve: 4, bladeWidth: 28, hiltRatio: 0.24, tipSharpness: 1.3, hasCrossguard: true },
  curio: { curve: 8, bladeWidth: 42, hiltRatio: 0.35, tipSharpness: 0.5, isCurio: true },
};

function traceBladePath(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  style: ShapeStyle,
  scale: number
): void {
  const len = x1 - x0;
  const w = style.bladeWidth * scale;
  const curve = style.curve * scale;

  ctx.beginPath();
  if (style.isAxe) {
    // 三日月型の豪快な戦斧
    const headX = x1 - len * 0.22;
    ctx.moveTo(headX - w * 0.35, -w * 0.18);
    ctx.quadraticCurveTo(headX + w * 0.15, -w * 0.85, x1 + w * 0.12, -w * 1.15);
    ctx.quadraticCurveTo(headX + w * 0.52, 0, x1 + w * 0.12, w * 1.15);
    ctx.quadraticCurveTo(headX + w * 0.15, w * 0.85, headX - w * 0.35, w * 0.18);
    ctx.closePath();
    return;
  }
  if (style.isScythe) {
    // 大鎌の湾曲大刃
    ctx.moveTo(x1 - len * 0.08, -w * 0.18);
    ctx.quadraticCurveTo(x1 - len * 0.02, w * 0.8, x1 - len * 0.44, w * 2.8);
    ctx.quadraticCurveTo(x1 - len * 0.16, w * 1.15, x1 - len * 0.18, -w * 0.12);
    ctx.closePath();
    return;
  }
  if (style.isHammer) {
    // 重厚な大鎚ヘッド
    const hw = w * 0.85;
    const hh = w * 1.35;
    ctx.roundRect(x1 - hw * 1.15, -hh, hw * 1.35, hh * 2, 6 * scale);
    return;
  }
  if (style.isKanabo) {
    // 先端が太い金砕棒
    ctx.moveTo(x0, -w * 0.32);
    ctx.lineTo(x1 - w * 0.2, -w * 0.68);
    ctx.quadraticCurveTo(x1 + w * 0.28, 0, x1 - w * 0.2, w * 0.68);
    ctx.lineTo(x0, w * 0.32);
    ctx.closePath();
    return;
  }
  if (style.isCurio) {
    // 珍品：お玉/しゃもじ/鉄鍋風のユニークシルエット
    const headX = x1 - len * 0.26;
    ctx.moveTo(x0, -w * 0.18);
    ctx.lineTo(headX, -w * 0.22);
    ctx.quadraticCurveTo(headX + w * 0.4, -w * 0.92, x1 + w * 0.06, -w * 0.68);
    ctx.quadraticCurveTo(x1 + w * 0.4, 0, x1 + w * 0.06, w * 0.68);
    ctx.quadraticCurveTo(headX + w * 0.4, w * 0.92, headX, w * 0.22);
    ctx.lineTo(x0, w * 0.18);
    ctx.closePath();
    return;
  }
  if (style.isPolearm && curve === 0) {
    // 槍・聖槍（左右対称の鋭利な穂先＋十文字枝刃）
    ctx.moveTo(x0, -w * 0.22);
    ctx.lineTo(x0 + len * 0.22, -w * 0.68);
    ctx.lineTo(x0 + len * 0.28, -w * 0.28);
    ctx.lineTo(x1, 0);
    ctx.lineTo(x0 + len * 0.28, w * 0.28);
    ctx.lineTo(x0 + len * 0.22, w * 0.68);
    ctx.lineTo(x0, w * 0.22);
    ctx.closePath();
    return;
  }
  if (style.hasCrossguard && curve === 0) {
    // 西洋両刃剣・大剣・龍殺剣・神剣・細剣
    const tipX = x1 - len * 0.12 * Math.min(1.5, style.tipSharpness);
    ctx.moveTo(x0, -w * 0.56);
    ctx.lineTo(tipX, -w * 0.42);
    ctx.lineTo(x1, 0);
    ctx.lineTo(tipX, w * 0.42);
    ctx.lineTo(x0, w * 0.56);
    ctx.closePath();
    return;
  }

  // 日本刀・曲刀・薙刀・鎖鎌の優美な反り刀身
  const midX = x0 + len * 0.52;
  const tipBaseX = x1 - len * 0.08 * style.tipSharpness;
  ctx.moveTo(x0, -w * 0.48);
  ctx.quadraticCurveTo(midX, -w * 0.42 - curve, x1, -curve * 1.15 - w * 0.16);
  ctx.quadraticCurveTo(tipBaseX + len * 0.04, -curve * 0.9 + w * 0.25, tipBaseX, -curve * 0.72 + w * 0.52);
  ctx.quadraticCurveTo(midX, w * 0.58 - curve, x0, w * 0.52);
  ctx.closePath();
}

function drawHamon(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  style: ShapeStyle,
  hamon: HamonType,
  edgeColor: string,
  scale: number,
  t: number
): void {
  const len = x1 - x0;
  const w = style.bladeWidth * scale;
  const curve = style.curve * scale;
  if (style.isAxe || style.isHammer || style.isKanabo || style.isCurio) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = edgeColor;
  ctx.fillStyle = edgeColor;
  ctx.globalAlpha = hamon === 'nebula' || hamon === 'flame' ? 0.62 : 0.46;
  ctx.lineWidth = Math.max(1.5, 2.6 * scale);

  const steps = Math.max(12, Math.floor(len / 10));
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + len * u;
    // 反りカーブに沿った刃寄りライン
    const qCurve = 2 * (1 - u) * u * (-curve) + u * u * (-curve * 0.9);
    let wave = 0;
    switch (hamon) {
      case 'suguha':
        wave = 0;
        break;
      case 'midare':
        wave = Math.sin(u * Math.PI * 12) * w * 0.16;
        break;
      case 'choji':
        wave = -Math.abs(Math.sin(u * Math.PI * 18)) * w * 0.24;
        break;
      case 'hitatsura':
        wave = Math.sin(u * Math.PI * 14 + Math.cos(u * 20)) * w * 0.28;
        break;
      case 'lightning':
        wave = ((i % 2 === 0 ? 1 : -1) * w * 0.22);
        break;
      case 'flame':
        wave = -Math.abs(Math.sin(u * Math.PI * 10 + t * 2.2)) * w * 0.34;
        break;
      case 'nebula':
        wave = Math.sin(u * Math.PI * 8 + t * 1.4) * w * 0.26;
        break;
      case 'void':
        wave = Math.cos(u * Math.PI * 16 - t * 2) * w * 0.24;
        break;
    }
    const y = qCurve + w * 0.16 + wave;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (hamon === 'nebula' || hamon === 'void') {
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      const sx = x0 + len * u;
      const sy = 2 * (1 - u) * u * (-curve) + u * u * (-curve * 0.9) + Math.sin(u * 15 + t) * w * 0.15;
      ctx.globalAlpha = 0.45 + Math.sin(t * 3 + i) * 0.3;
      ctx.beginPath();
      ctx.arc(sx, sy, (2 + (i % 3)) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSingleWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: ForgedWeapon,
  style: ShapeStyle,
  len: number,
  options: WeaponDrawOptions
): void {
  const scale = len / 460;
  const t = options.time ?? 0;
  const lightX = options.lightX ?? Math.sin(t * 1.2) * 0.65;
  const polish = options.polishProgress ?? 1;
  const heat = options.heatGlow ?? 0;
  const def = weapon.definition;

  const xStart = -len * 0.5;
  const xEnd = len * 0.5;
  const hiltLen = len * style.hiltRatio;
  const bladeX0 = xStart + hiltLen;
  const bladeX1 = xEnd;

  // ===== オーラ発光 =====
  if (options.showAura && weapon.auraIntensity > 0.15 && def.auraColor !== 'transparent') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.8 + Math.sin(t * 3.4) * 0.2;
    const auraR = len * 0.42 * pulse;
    const grad = ctx.createRadialGradient(
      (bladeX0 + bladeX1) * 0.5,
      -style.curve * scale * 0.4,
      10,
      (bladeX0 + bladeX1) * 0.5,
      -style.curve * scale * 0.4,
      auraR
    );
    grad.addColorStop(0, def.auraColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = Math.min(0.45, weapon.auraIntensity * 0.42);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(
      (bladeX0 + bladeX1) * 0.5,
      -style.curve * scale * 0.4,
      Math.max(1, len * 0.44),
      Math.max(36, style.bladeWidth * scale * 2.8),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  // ===== 柄（つか） / 長柄 =====
  const hiltH = Math.max(8, (style.isPolearm || style.isAxe || style.isHammer || style.isScythe ? 11 : 15) * scale);
  const hiltGrad = ctx.createLinearGradient(xStart, -hiltH, xStart, hiltH);
  hiltGrad.addColorStop(0, '#3a3029');
  hiltGrad.addColorStop(0.5, def.hiltColor);
  hiltGrad.addColorStop(1, '#0d0a09');
  ctx.fillStyle = hiltGrad;
  ctx.beginPath();
  ctx.roundRect(xStart, -hiltH * 0.55, hiltLen + 4 * scale, hiltH * 1.1, 3 * scale);
  ctx.fill();

  // 菱巻き組紐（柄巻）
  if (!style.isPolearm && !style.isAxe && !style.isHammer && !style.isScythe) {
    ctx.save();
    ctx.strokeStyle = def.cordColor;
    ctx.lineWidth = Math.max(1.8, 3.2 * scale);
    const wrapCount = Math.max(5, Math.floor(hiltLen / (14 * scale)));
    const step = (hiltLen - 8 * scale) / wrapCount;
    for (let i = 0; i < wrapCount; i++) {
      const wx = xStart + 4 * scale + i * step;
      ctx.beginPath();
      ctx.moveTo(wx, -hiltH * 0.56);
      ctx.lineTo(wx + step * 0.72, hiltH * 0.56);
      ctx.moveTo(wx + step * 0.72, -hiltH * 0.56);
      ctx.lineTo(wx, hiltH * 0.56);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // 長柄の金輪飾り
    ctx.fillStyle = def.accentColor;
    ctx.fillRect(bladeX0 - 16 * scale, -hiltH * 0.72, 16 * scale, hiltH * 1.44);
    ctx.fillRect(xStart + 10 * scale, -hiltH * 0.68, 10 * scale, hiltH * 1.36);
  }

  // 柄頭（頭金具）
  ctx.fillStyle = def.accentColor;
  ctx.beginPath();
  ctx.roundRect(xStart - 5 * scale, -hiltH * 0.68, 9 * scale, hiltH * 1.36, 3 * scale);
  ctx.fill();

  // ===== 刀身本体 =====
  ctx.save();
  traceBladePath(ctx, style.isAxe || style.isHammer || style.isScythe ? bladeX0 - len * 0.05 : bladeX0, bladeX1, style, scale);

  // 金属グラデーション
  const bladeGrad = ctx.createLinearGradient(
    bladeX0,
    -style.bladeWidth * scale,
    bladeX0,
    style.bladeWidth * scale
  );
  if (heat > 0.05) {
    // 鍛造中の赤熱鋼色
    bladeGrad.addColorStop(0, '#ff4500');
    bladeGrad.addColorStop(0.5, heat > 0.7 ? '#fff2b8' : '#ffa726');
    bladeGrad.addColorStop(1, '#b8250a');
  } else {
    bladeGrad.addColorStop(0, def.bladeColor);
    bladeGrad.addColorStop(0.42, '#f5f2eb');
    bladeGrad.addColorStop(0.56, def.bladeColor);
    bladeGrad.addColorStop(1, def.edgeColor);
  }
  ctx.fillStyle = bladeGrad;
  ctx.fill();

  // 刀身内部クリップ（ダマスカス杢目・刃文・スペキュラ・黒皮マスク）
  ctx.clip();

  // ダマスカス杢目（鍛錬コンボが高いほど緻密）
  if (weapon.damascusLayers >= 120 && polish > 0.3 && heat < 0.2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = Math.max(0.8, 1.2 * scale);
    const layerLines = Math.min(12, Math.floor(weapon.damascusLayers / 90));
    for (let l = 0; l < layerLines; l++) {
      ctx.beginPath();
      const oy = (l - layerLines / 2) * 3.8 * scale;
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const px = bladeX0 + (bladeX1 - bladeX0) * u;
        const py = oy + Math.sin(u * Math.PI * 6 + l * 0.9) * 3.5 * scale - style.curve * scale * u * u;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 刃文（研ぎ進度に応じて浮かび上がる）
  if (polish > 0.28 && heat < 0.2) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (polish - 0.25) / 0.65);
    drawHamon(ctx, bladeX0, bladeX1, style, weapon.hamon, def.edgeColor, scale, t);
    ctx.restore();
  }

  // ポインタ連動リアルタイム金属スペキュラ光沢
  if (heat < 0.3) {
    const specX = (bladeX0 + bladeX1) * 0.5 + lightX * (bladeX1 - bladeX0) * 0.45;
    const specW = 58 * scale;
    const specGrad = ctx.createLinearGradient(specX - specW, -40, specX + specW, 40);
    specGrad.addColorStop(0, 'rgba(255,255,255,0)');
    specGrad.addColorStop(0.5, `rgba(255,255,255,${0.25 + polish * 0.55})`);
    specGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = specGrad;
    ctx.fillRect(bladeX0 - 40, -style.bladeWidth * scale * 4, (bladeX1 - bladeX0) + 80, style.bladeWidth * scale * 8);
    ctx.restore();
  }

  // 金砕棒の鋲（スパイク）
  if (style.isKanabo) {
    ctx.fillStyle = def.accentColor;
    for (let i = 1; i <= 6; i++) {
      const sx = bladeX0 + ((bladeX1 - bladeX0) / 7) * i;
      ctx.beginPath();
      ctx.arc(sx, -style.bladeWidth * scale * 0.32, 3.5 * scale, 0, Math.PI * 2);
      ctx.arc(sx, style.bladeWidth * scale * 0.32, 3.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 研ぎ工程用：黒皮（酸化皮膜）オーバーレイ
  if (polish < 0.99) {
    const remain = 1 - polish;
    const maskX = bladeX0 + (bladeX1 - bladeX0) * polish;
    ctx.fillStyle = `rgba(28, 24, 22, ${0.42 + remain * 0.52})`;
    ctx.fillRect(bladeX0 - 10, -200, (bladeX1 - bladeX0) + 20, 400);
    // 左から徐々に剥がれた境目をピカッと表現
    if (polish > 0.05) {
      const clearGrad = ctx.createLinearGradient(maskX - 30, 0, maskX + 30, 0);
      clearGrad.addColorStop(0, 'rgba(255,255,255,0)');
      clearGrad.addColorStop(0.5, 'rgba(255,245,210,0.45)');
      clearGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = clearGrad;
      ctx.fillRect(maskX - 30, -200, 60, 400);
    }
  }

  ctx.restore();

  // 刀身の繊細な輪郭線
  ctx.save();
  traceBladePath(ctx, style.isAxe || style.isHammer || style.isScythe ? bladeX0 - len * 0.05 : bladeX0, bladeX1, style, scale);
  ctx.strokeStyle = heat > 0.2 ? '#ffe08a' : 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(0.8, 1.3 * scale);
  ctx.stroke();
  ctx.restore();

  // ===== 鍔（つば） / クロスガード =====
  if (!style.isPolearm && !style.isAxe && !style.isHammer && !style.isScythe && !style.isKanabo && !style.isCurio) {
    ctx.save();
    ctx.translate(bladeX0, 0);
    if (style.hasCrossguard) {
      ctx.fillStyle = def.accentColor;
      ctx.beginPath();
      ctx.roundRect(-7 * scale, -44 * scale, 14 * scale, 88 * scale, 4 * scale);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // 装飾宝玉
      ctx.fillStyle = def.edgeColor;
      ctx.beginPath();
      ctx.arc(0, 0, 7 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // ハバキ
      ctx.fillStyle = '#c9a644';
      ctx.fillRect(0, -style.bladeWidth * scale * 0.56, 15 * scale, style.bladeWidth * scale * 1.12);
      // 丸鍔
      ctx.fillStyle = def.accentColor;
      ctx.beginPath();
      ctx.ellipse(-2 * scale, 0, 7 * scale, 26 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1f1810';
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: ForgedWeapon,
  options: WeaponDrawOptions
): void {
  const { cx, cy, length, angle = 0 } = options;
  const baseStyle = CATEGORY_SHAPES[weapon.definition.category] ?? CATEGORY_SHAPES.uchigatana;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // 鍛造中の成形中（インゴット塊から伸びる）
  const shapeP = options.forgeShapeProgress ?? 1;
  if (shapeP < 0.99) {
    const curLen = length * (0.36 + shapeP * 0.64);
    const stretchY = 1.55 - shapeP * 0.55;
    ctx.scale(1, stretchY);
    drawSingleWeapon(ctx, weapon, baseStyle, curLen, options);
    ctx.restore();
    return;
  }

  if (baseStyle.isDual) {
    // 双刀：2本をクロス気味に華麗配置
    ctx.save();
    ctx.translate(0, -24 * (length / 460));
    ctx.rotate(-0.08);
    drawSingleWeapon(ctx, weapon, { ...baseStyle, isDual: false }, length * 0.88, options);
    ctx.restore();

    ctx.save();
    ctx.translate(-14 * (length / 460), 26 * (length / 460));
    ctx.rotate(0.08);
    drawSingleWeapon(ctx, weapon, { ...baseStyle, isDual: false }, length * 0.88, options);
    ctx.restore();
  } else if (baseStyle.isDoubleBlade) {
    // 双刃剣：左右対称の両刃
    drawSingleWeapon(ctx, weapon, { ...baseStyle, isDoubleBlade: false, hiltRatio: 0.14 }, length * 0.54, options);
    ctx.save();
    ctx.scale(-1, 1);
    drawSingleWeapon(ctx, weapon, { ...baseStyle, isDoubleBlade: false, hiltRatio: 0.14 }, length * 0.54, options);
    ctx.restore();
  } else if (baseStyle.isKusarigama) {
    // 鎖鎌：鎌＋鎖＋分銅
    drawSingleWeapon(ctx, weapon, { ...baseStyle, isKusarigama: false }, length * 0.68, options);
    ctx.save();
    ctx.strokeStyle = '#b0b8c2';
    ctx.lineWidth = Math.max(2, 3 * (length / 460));
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(-length * 0.34, 0);
    ctx.quadraticCurveTo(-length * 0.15, 55, length * 0.08, 42);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = weapon.definition.accentColor;
    ctx.beginPath();
    ctx.arc(length * 0.08, 42, 11 * (length / 460), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    drawSingleWeapon(ctx, weapon, baseStyle, length, options);
  }

  ctx.restore();
}
