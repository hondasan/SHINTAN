import { getBossDrawable, getSceneAsset } from './assets';
import { drawLightningBolt } from './particles';

export type BossVisualState = 'idle' | 'tense' | 'flash' | 'hit' | 'split';

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  yBias = 0.5
): void {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (iw <= 0 || ih <= 0) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (w - dw) * 0.5;
  const dy = (h - dh) * yBias;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * 鍛冶場の背景シーン（煤けた木造の梁・赤熱する炭火の炉・金床リムライト）
 */
export function drawForgeScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  heat01 = 0.55
): void {
  const heat = Math.max(0.15, Math.min(1.25, heat01));
  const flicker = 0.92 + Math.sin(t * 7.3) * 0.05 + Math.sin(t * 17.1) * 0.03;
  const cx = w * 0.5;
  const hearthY = h * 0.56;

  const forgeImg = getSceneAsset('forge');
  if (forgeImg) {
    drawCoverImage(ctx, forgeImg, w, h, 0.52);

    // 炉熱に連動した暗め＆温度コントラストオーバーレイ
    ctx.fillStyle = `rgba(8, 5, 4, ${Math.max(0.18, 0.48 - heat * 0.22)})`;
    ctx.fillRect(0, 0, w, h);

    // リアルタイム炉火ボリュームライト
    const gCol = Math.min(245, Math.round(65 + heat * 125));
    const bCol = Math.min(210, Math.round(16 + Math.max(0, heat - 0.6) * 200));
    const glowR = Math.max(w, h) * (0.36 + heat * 0.16) * flicker;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(cx, hearthY, 8, cx, hearthY, glowR);
    glow.addColorStop(0, `rgba(255, ${Math.min(255, gCol + 70)}, ${bCol + 30}, ${0.42 * heat})`);
    glow.addColorStop(0.35, `rgba(235, ${gCol}, 18, ${0.22 * heat})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    const vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.28, cx, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // 漆黒〜暗煤ベース（フォールバック）
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#070606');
  bg.addColorStop(0.45, '#120d0b');
  bg.addColorStop(1, '#090706');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 奥の煤けた板壁（縦木目）
  ctx.save();
  const plankCount = Math.max(12, Math.floor(w / 68));
  const plankW = w / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = 8 + ((i * 37) % 10);
    ctx.fillStyle = `rgb(${shade + 5}, ${shade}, ${shade - 2})`;
    ctx.fillRect(i * plankW, 0, plankW - 2, h * 0.78);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(i * plankW + plankW - 2, 0, 2, h * 0.78);
  }
  ctx.restore();

  // 天井の重厚な木造梁
  ctx.fillStyle = '#0c0908';
  ctx.fillRect(0, 0, w, h * 0.12);
  ctx.fillRect(0, h * 0.18, w, h * 0.045);
  ctx.fillStyle = 'rgba(255, 110, 40, 0.06)';
  ctx.fillRect(0, h * 0.225, w, 2);

  // 左右の柱
  const pillarW = Math.max(26, w * 0.048);
  const drawPillar = (px: number) => {
    const pg = ctx.createLinearGradient(px, 0, px + pillarW, 0);
    pg.addColorStop(0, '#060505');
    pg.addColorStop(0.7, '#1a120e');
    pg.addColorStop(1, `rgba(217, 72, 24, ${0.14 * heat})`);
    ctx.fillStyle = pg;
    ctx.fillRect(px, 0, pillarW, h);
  };
  drawPillar(w * 0.06);
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  drawPillar(w * 0.06);
  ctx.restore();

  // 炉からの巨大なボリュームライト（温度に応じて赤→橙→白金へ変化）
  const rCol = Math.min(255, Math.round(215 + heat * 40));
  const gCol = Math.min(245, Math.round(55 + heat * 125));
  const bCol = Math.min(210, Math.round(12 + Math.max(0, heat - 0.6) * 200));

  const glowR = Math.max(w, h) * (0.48 + heat * 0.16) * flicker;
  const hearthGlow = ctx.createRadialGradient(cx, hearthY, 8, cx, hearthY, glowR);
  hearthGlow.addColorStop(0, `rgba(255, ${Math.min(255, gCol + 80)}, ${bCol + 40}, ${0.52 * heat})`);
  hearthGlow.addColorStop(0.28, `rgba(${rCol}, ${gCol}, ${bCol}, ${0.32 * heat})`);
  hearthGlow.addColorStop(0.65, `rgba(140, 28, 12, ${0.14 * heat})`);
  hearthGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = hearthGlow;
  ctx.fillRect(0, 0, w, h);

  // 石積みの炉枠
  const hearthW = Math.min(w * 0.64, 620);
  const hearthH = Math.max(120, h * 0.24);
  const hx = cx - hearthW / 2;
  const hy = hearthY - hearthH * 0.3;

  ctx.fillStyle = '#141110';
  ctx.beginPath();
  ctx.roundRect(hx, hy, hearthW, hearthH, [10, 10, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = `rgba(${rCol}, ${gCol}, 40, ${0.28 * heat})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 赤熱する炭火群
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const coalCount = 26;
  for (let i = 0; i < coalCount; i++) {
    const u = (i / (coalCount - 1)) - 0.5;
    const dist = Math.abs(u) * 2;
    const colHeat = Math.max(0.1, heat * (1 - dist * 0.55) * (0.85 + Math.sin(t * 5.2 + i * 1.9) * 0.15));
    const bx = cx + u * hearthW * 0.84;
    const by = hy + 28 + Math.sin(i * 3.1) * 14 + dist * 16;
    const br = (22 + ((i * 19) % 24)) * (0.8 + colHeat * 0.35);

    const cg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    cg.addColorStop(0, `rgba(255, ${Math.min(255, Math.round(140 + colHeat * 115))}, ${Math.round(colHeat * 180)}, ${Math.min(0.9, colHeat * 0.85)})`);
    cg.addColorStop(0.5, `rgba(235, ${Math.round(45 + colHeat * 75)}, 8, ${colHeat * 0.45})`);
    cg.addColorStop(1, 'rgba(80, 0, 0, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 揺らぐ柔らかな炎の舌（自然な曲線）
  const flameCount = 11;
  for (let i = 0; i < flameCount; i++) {
    const u = (i / (flameCount - 1)) - 0.5;
    const fx = cx + u * hearthW * 0.64;
    const fh = (70 + heat * 150) * (1 - Math.abs(u) * 0.85) * (0.8 + Math.sin(t * 7.2 + i * 2.1) * 0.2);
    const sway = Math.sin(t * 5.4 + i * 1.6) * 24;
    const fg = ctx.createRadialGradient(fx + sway * 0.3, hy + 24 - fh * 0.38, 6, fx, hy + 24 - fh * 0.2, fh * 0.65);
    fg.addColorStop(0, `rgba(255, ${Math.round(180 + heat * 65)}, ${Math.round(80 + heat * 110)}, ${0.32 * heat})`);
    fg.addColorStop(0.5, `rgba(245, 72, 16, ${0.18 * heat})`);
    fg.addColorStop(1, 'rgba(180, 16, 0, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(fx + sway * 0.2, hy + 26 - fh * 0.35, Math.max(12, 34 + Math.abs(u) * 14), Math.max(20, fh * 0.62), sway * 0.008, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 床面
  const floorY = h * 0.72;
  const fg = ctx.createLinearGradient(0, floorY, 0, h);
  fg.addColorStop(0, '#140e0b');
  fg.addColorStop(0.35, '#0c0908');
  fg.addColorStop(1, '#050404');
  ctx.fillStyle = fg;
  ctx.fillRect(0, floorY, w, h - floorY);

  // 床に反射する炉の赤光
  const ref = ctx.createRadialGradient(cx, floorY + 20, 10, cx, floorY + 40, w * 0.45);
  ref.addColorStop(0, `rgba(255, ${gCol}, 20, ${0.18 * heat})`);
  ref.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ref;
  ctx.fillRect(0, floorY, w, h - floorY);

  // 手前下部の周辺減光（重厚感）
  const vig = ctx.createRadialGradient(cx, h * 0.48, Math.min(w, h) * 0.25, cx, h * 0.5, Math.max(w, h) * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * 研ぎ場の背景シーン（格子窓の月光・濡れた天然砥石・木桶の水面）
 */
export function drawWhetstoneScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  stage: 0 | 1 | 2
): void {
  const cx = w * 0.5;
  const whetImg = getSceneAsset('whetstone');
  if (whetImg) {
    drawCoverImage(ctx, whetImg, w, h, 0.58);
    ctx.fillStyle = 'rgba(6, 10, 14, 0.34)';
    ctx.fillRect(0, 0, w, h);

    // 仕上砥へ向かうにつれて月光シャフトを澄ませて強調
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beamAlpha = stage === 2 ? 0.16 : stage === 1 ? 0.1 : 0.06;
    const beam = ctx.createLinearGradient(w * 0.18, 0, w * 0.65, h * 0.85);
    beam.addColorStop(0, `rgba(210, 238, 255, ${beamAlpha})`);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, 0);
    ctx.lineTo(w * 0.38, 0);
    ctx.lineTo(w * 0.8, h);
    ctx.lineTo(w * 0.25, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const vig = ctx.createRadialGradient(cx, h * 0.48, Math.min(w, h) * 0.28, cx, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#070a0f');
  bg.addColorStop(0.55, '#0d1117');
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 格子窓からの月光シャフト
  const beamColor =
    stage === 2
      ? 'rgba(215, 240, 255, 0.14)'
      : stage === 1
      ? 'rgba(175, 215, 245, 0.11)'
      : 'rgba(140, 170, 200, 0.08)';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(w * 0.18, 0, w * 0.65, h * 0.85);
  beam.addColorStop(0, beamColor);
  beam.addColorStop(0.6, 'rgba(160, 200, 235, 0.04)');
  beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(w * 0.12, 0);
  ctx.lineTo(w * 0.36, 0);
  ctx.lineTo(w * 0.82, h);
  ctx.lineTo(w * 0.25, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 背景の木製格子（シルエット）
  ctx.strokeStyle = 'rgba(180, 205, 230, 0.07)';
  ctx.lineWidth = 3;
  const winX = w * 0.14;
  const winY = h * 0.06;
  const winW = Math.min(220, w * 0.24);
  const winH = Math.min(180, h * 0.24);
  ctx.fillStyle = 'rgba(140, 185, 225, 0.06)';
  ctx.fillRect(winX, winY, winW, winH);
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(winX + (winW / 6) * i, winY);
    ctx.lineTo(winX + (winW / 6) * i, winY + winH);
    ctx.stroke();
  }
  for (let j = 1; j <= 3; j++) {
    ctx.beginPath();
    ctx.moveTo(winX, winY + (winH / 4) * j);
    ctx.lineTo(winX + winW, winY + (winH / 4) * j);
    ctx.stroke();
  }

  // 右端の水桶（波紋）
  const okeX = w * 0.86;
  const okeY = h * 0.78;
  const okeR = Math.min(82, w * 0.11);
  ctx.fillStyle = '#14110f';
  ctx.beginPath();
  ctx.ellipse(okeX, okeY, okeR, okeR * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.18)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 2; r++) {
    const raw = (Math.max(0, t) * 0.45 + r * 0.5) % 1;
    const prog = Math.max(0.02, Math.min(0.99, raw));
    const rx = Math.max(1, okeR * 0.85 * prog);
    const ry = Math.max(1, okeR * 0.34 * prog);
    ctx.globalAlpha = (1 - prog) * 0.4;
    ctx.beginPath();
    ctx.ellipse(okeX, okeY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 天然砥石（中央下の重厚な台座＋石面）
  const stoneW = Math.min(w * 0.78, 720);
  const stoneH = Math.max(54, h * 0.095);
  const sx = cx - stoneW / 2;
  const sy = h * 0.56;

  // 木製台座
  ctx.fillStyle = '#1d140e';
  ctx.beginPath();
  ctx.roundRect(sx - 24, sy + stoneH * 0.65, stoneW + 48, 38, 6);
  ctx.fill();

  // 砥石カラー（粗砥:暗褐 / 中砥:灰蒼 / 仕上砥:淡白金）
  const stoneTop = stage === 0 ? '#5c4b3f' : stage === 1 ? '#5e6b73' : '#b5aa94';
  const stoneSide = stage === 0 ? '#382c24' : stage === 1 ? '#364047' : '#7a7160';

  const stGrad = ctx.createLinearGradient(sx, sy, sx, sy + stoneH);
  stGrad.addColorStop(0, stoneTop);
  stGrad.addColorStop(1, stoneSide);
  ctx.fillStyle = stGrad;
  ctx.beginPath();
  ctx.roundRect(sx, sy, stoneW, stoneH, 6);
  ctx.fill();

  // 濡れ光沢
  const wet = ctx.createLinearGradient(sx, sy, sx + stoneW, sy);
  wet.addColorStop(0, 'rgba(255,255,255,0)');
  wet.addColorStop(0.5 + Math.sin(t * 1.1) * 0.15, 'rgba(220,245,255,0.22)');
  wet.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = wet;
  ctx.fillRect(sx + 8, sy + 2, stoneW - 16, stoneH * 0.45);

  // 周辺減光
  const vig = ctx.createRadialGradient(cx, h * 0.45, Math.min(w, h) * 0.28, cx, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * 決戦の聖域背景（雷雲渦巻く夜空・崩れ大鳥居・遠雷）
 */
export function drawArenaScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  stormIntensity = 0.65
): void {
  const cx = w * 0.5;
  const arenaImg = getSceneAsset('arena');
  if (arenaImg) {
    drawCoverImage(ctx, arenaImg, w, h, 0.5);
    ctx.fillStyle = `rgba(6, 3, 6, ${stormIntensity > 0.85 ? 0.32 : 0.22})`;
    ctx.fillRect(0, 0, w, h);

    // 紅蓮の地平グロー＆雷鳴パルス
    const horizonGlow = ctx.createRadialGradient(cx, h * 0.62, 16, cx, h * 0.62, Math.max(w, h) * 0.52);
    horizonGlow.addColorStop(0, `rgba(217, 56, 30, ${0.22 * stormIntensity})`);
    horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    if (stormIntensity > 0.35 && Math.sin(t * 11.7) > 0.96) {
      const lx = w * (0.14 + ((Math.floor(t * 3) * 0.37) % 0.72));
      drawLightningBolt(ctx, lx, 0, lx + (Math.random() - 0.5) * 90, h * 0.62, '#ff7d52', 2.4, 46);
    }

    const vig = ctx.createRadialGradient(cx, h * 0.48, Math.min(w, h) * 0.28, cx, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#040308');
  sky.addColorStop(0.45, '#12080d');
  sky.addColorStop(0.78, '#260b0e');
  sky.addColorStop(1, '#090507');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 紅蓮の地平光
  const horizonGlow = ctx.createRadialGradient(cx, h * 0.78, 12, cx, h * 0.78, Math.max(w, h) * 0.55);
  horizonGlow.addColorStop(0, `rgba(217, 56, 30, ${0.32 * stormIntensity})`);
  horizonGlow.addColorStop(0.5, `rgba(120, 20, 32, ${0.18 * stormIntensity})`);
  horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 0, w, h);

  // 渦巻く暗雲の多層
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const cloudY = h * (0.08 + i * 0.11);
    const drift = ((t * (10 + i * 3)) % (w * 1.4)) - w * 0.2;
    const cg = ctx.createRadialGradient(drift, cloudY, 20, drift, cloudY, w * 0.42);
    cg.addColorStop(0, i % 2 === 0 ? 'rgba(28, 18, 30, 0.55)' : 'rgba(42, 16, 22, 0.4)');
    cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, w, h * 0.68);
  }
  ctx.restore();

  // 遠雷（時々走る赤い稲妻）
  if (stormIntensity > 0.35 && Math.sin(t * 11.7) > 0.965) {
    const lx = w * (0.15 + ((Math.floor(t * 3) * 0.37) % 0.7));
    drawLightningBolt(ctx, lx, 0, lx + (Math.random() - 0.5) * 90, h * 0.62, '#ff6e4a', 2.2, 46);
  }

  // 霊峰シルエット
  ctx.fillStyle = '#090609';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.8);
  ctx.lineTo(w * 0.18, h * 0.67);
  ctx.lineTo(w * 0.34, h * 0.76);
  ctx.lineTo(w * 0.5, h * 0.61);
  ctx.lineTo(w * 0.68, h * 0.75);
  ctx.lineTo(w * 0.84, h * 0.65);
  ctx.lineTo(w, h * 0.82);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // 崩れた大鳥居の遠景シルエット
  const ty = h * 0.76;
  const th = Math.min(210, h * 0.28);
  const tw = th * 1.12;
  ctx.save();
  ctx.fillStyle = '#0b0608';
  ctx.strokeStyle = `rgba(217, 56, 30, ${0.22 * stormIntensity})`;
  ctx.lineWidth = 1.5;
  // 左柱
  ctx.fillRect(cx - tw * 0.34, ty - th, 14, th + 30);
  // 右柱（やや傾き崩れ）
  ctx.save();
  ctx.translate(cx + tw * 0.32, ty);
  ctx.rotate(0.06);
  ctx.fillRect(-7, -th * 0.94, 14, th + 20);
  ctx.restore();
  // 笠木
  ctx.fillRect(cx - tw * 0.55, ty - th - 6, tw * 1.1, 14);
  ctx.strokeRect(cx - tw * 0.55, ty - th - 6, tw * 1.1, 14);
  // 貫
  ctx.fillRect(cx - tw * 0.44, ty - th * 0.76, tw * 0.88, 9);
  ctx.restore();

  // 低く這う霧の海
  const mist = ctx.createLinearGradient(0, h * 0.72, 0, h);
  mist.addColorStop(0, 'rgba(30, 12, 16, 0)');
  mist.addColorStop(0.55, 'rgba(38, 16, 20, 0.45)');
  mist.addColorStop(1, 'rgba(6, 4, 6, 0.92)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
}

/**
 * 超巨大な破壊神「黒天の荒神・マガツミコト」プロシージャル高精細描画
 */
export function drawMagatsumikoto(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  t: number,
  state: BossVisualState,
  damageTier = 0
): void {
  const breathe = Math.sin(t * (state === 'tense' ? 3.2 : 1.4)) * 7;
  const jitterX = state === 'hit' ? (Math.random() - 0.5) * 18 : 0;
  const jitterY = state === 'hit' ? (Math.random() - 0.5) * 12 : 0;

  ctx.save();
  ctx.translate(cx + jitterX, cy + breathe + jitterY);

  // ===== Nano Banana フォトリアル・マガツミコト描画（最優先） =====
  const bossDrawable = getBossDrawable();
  if (bossDrawable) {
    const imgSize = 680 * scale;

    // 背後で脈動する神環・紅蓮オーラ
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraR = imgSize * 0.5;
    const aura = ctx.createRadialGradient(0, -imgSize * 0.08, imgSize * 0.08, 0, -imgSize * 0.08, auraR);
    aura.addColorStop(0, state === 'flash' ? 'rgba(255, 240, 170, 0.55)' : `rgba(217, 56, 30, ${state === 'tense' ? 0.36 : 0.22})`);
    aura.addColorStop(0.55, `rgba(212, 175, 55, ${state === 'tense' ? 0.16 : 0.08})`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -imgSize * 0.08, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ボス本体描画（外側黒透過済みなら通常合成で超重厚に！）
    const isCutout = bossDrawable instanceof HTMLCanvasElement;
    ctx.save();
    if (!isCutout) {
      ctx.globalCompositeOperation = 'lighten';
    }
    const tensionScale = state === 'tense' ? 1.03 + Math.sin(t * 6) * 0.012 : 1.0;
    ctx.scale(tensionScale, tensionScale);
    ctx.drawImage(bossDrawable, -imgSize * 0.5, -imgSize * 0.48, imgSize, imgSize);
    ctx.restore();

    // 居合閃光時の眼・神環ブースト
    if (state === 'flash') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fg = ctx.createRadialGradient(0, -imgSize * 0.16, 4, 0, -imgSize * 0.16, imgSize * 0.26);
      fg.addColorStop(0, '#fffce0');
      fg.addColorStop(0.45, 'rgba(255, 190, 60, 0.55)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, -imgSize * 0.16, imgSize * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 緊張時の紅雷＆被弾時の裂傷
    if ((state === 'tense' || state === 'idle') && Math.sin(t * 9.1) > (state === 'tense' ? 0.52 : 0.86)) {
      const sx = (Math.random() - 0.5) * imgSize * 0.6;
      drawLightningBolt(ctx, sx, -imgSize * 0.38, sx * 0.6 + (Math.random() - 0.5) * 90, imgSize * 0.22, '#ff6238', 2.4, 34);
    }

    if ((state === 'hit' || state === 'split') && damageTier >= 2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = damageTier >= 4 ? '#fff4c2' : '#ff8c2b';
      ctx.lineWidth = 3 + damageTier * 1.1;
      ctx.beginPath();
      ctx.moveTo(-imgSize * 0.24, imgSize * 0.2);
      ctx.lineTo(imgSize * 0.26, -imgSize * 0.18);
      ctx.stroke();
      ctx.restore();
    }
    if ((state === 'hit' || state === 'split') && damageTier >= 3) {
      drawLightningBolt(ctx, -imgSize * 0.3, -imgSize * 0.28, imgSize * 0.3, imgSize * 0.28, '#ffd147', 3.6, 42);
    }

    ctx.restore();
    return;
  }

  ctx.scale(scale, scale);

  // ===== 背後の巨大神環（光背） =====
  const haloR = 235;
  ctx.save();
  ctx.translate(0, -45);
  ctx.rotate(t * (state === 'tense' ? 0.24 : 0.1));

  // 外周オーラ
  const haloGlow = ctx.createRadialGradient(0, 0, haloR * 0.65, 0, 0, haloR * 1.45);
  const eyeRed = state === 'flash' ? 255 : 225;
  haloGlow.addColorStop(0, `rgba(212, 175, 55, ${state === 'tense' ? 0.32 : 0.18})`);
  haloGlow.addColorStop(0.55, `rgba(${eyeRed}, 52, 24, 0.14)`);
  haloGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = haloGlow;
  ctx.beginPath();
  ctx.arc(0, 0, haloR * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // 割れた金箔神環リング
  ctx.strokeStyle = state === 'flash' ? '#fff4c2' : '#d4af37';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0.18, Math.PI * 0.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, haloR, Math.PI * 1.08, Math.PI * 1.88);
  ctx.stroke();

  // 神環の炎勾玉・雷珠
  const orbCount = 8;
  for (let i = 0; i < orbCount; i++) {
    const ang = (Math.PI * 2 * i) / orbCount;
    const ox = Math.cos(ang) * haloR;
    const oy = Math.sin(ang) * haloR;
    ctx.fillStyle = i % 2 === 0 ? '#ffd147' : '#ff4d24';
    ctx.beginPath();
    ctx.arc(ox, oy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120b09';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // ===== 暗黒のマント・瘴気の裾（多層グラデーション） =====
  const auraPlume = ctx.createRadialGradient(0, -10, 40, 0, 20, 310);
  auraPlume.addColorStop(0, `rgba(180, 32, 20, ${state === 'tense' ? 0.28 : 0.16})`);
  auraPlume.addColorStop(0.55, 'rgba(60, 10, 24, 0.22)');
  auraPlume.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraPlume;
  ctx.beginPath();
  ctx.arc(0, 20, 310, 0, Math.PI * 2);
  ctx.fill();

  const cloakGrad = ctx.createLinearGradient(0, -110, 0, 340);
  cloakGrad.addColorStop(0, '#120c0e');
  cloakGrad.addColorStop(0.55, '#070506');
  cloakGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-185, -38);
  ctx.quadraticCurveTo(-290 + Math.sin(t * 2) * 14, 150, -260, 340);
  ctx.lineTo(260, 340);
  ctx.quadraticCurveTo(290 - Math.sin(t * 2) * 14, 150, 185, -38);
  ctx.closePath();
  ctx.fill();

  // ===== 巨大な腕・籠手（力強い構え） =====
  const drawArm = (side: -1 | 1) => {
    ctx.save();
    ctx.scale(side, 1);
    const armGrad = ctx.createLinearGradient(115, 20, 195, 190);
    armGrad.addColorStop(0, '#221a1a');
    armGrad.addColorStop(0.55, '#0e0b0c');
    armGrad.addColorStop(1, '#261414');
    ctx.fillStyle = armGrad;
    ctx.beginPath();
    ctx.moveTo(118, 25);
    ctx.quadraticCurveTo(188, 65, 198, 175);
    ctx.lineTo(148, 188);
    ctx.quadraticCurveTo(138, 110, 102, 72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };
  drawArm(-1);
  drawArm(1);

  // ===== 巨大な大袖（肩鎧・重厚曲面） =====
  const drawPauldron = (side: -1 | 1) => {
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(154, -52);
    ctx.rotate(0.28);
    for (let layer = 0; layer < 5; layer++) {
      const ly = layer * 24;
      const lw = 118 - layer * 6;
      const pg = ctx.createLinearGradient(-lw / 2, ly, lw / 2, ly + 26);
      pg.addColorStop(0, '#362925');
      pg.addColorStop(0.4, '#140f0f');
      pg.addColorStop(0.8, '#2b1212');
      pg.addColorStop(1, '#0c0808');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-lw / 2, ly + 4);
      ctx.quadraticCurveTo(0, ly - 5, lw / 2, ly + 4);
      ctx.lineTo(lw / 2 - 3, ly + 25);
      ctx.quadraticCurveTo(0, ly + 17, -lw / 2 + 3, ly + 25);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = layer === 0 ? '#f0c850' : '#8a6b1f';
      ctx.lineWidth = layer === 0 ? 2.6 : 1.4;
      ctx.stroke();
      // 朱色の威し糸（細やかな縦模様）
      ctx.fillStyle = '#b82520';
      for (let k = -2; k <= 2; k++) {
        ctx.fillRect(k * 18 - 3, ly + 7, 6, 11);
      }
    }
    ctx.restore();
  };
  drawPauldron(-1);
  drawPauldron(1);

  // ===== 首元・喉輪（重厚な陰影） =====
  const neckGrad = ctx.createLinearGradient(-46, -88, 46, -50);
  neckGrad.addColorStop(0, '#0c0909');
  neckGrad.addColorStop(0.5, '#2b201e');
  neckGrad.addColorStop(1, '#0c0909');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(-54, -84);
  ctx.lineTo(54, -84);
  ctx.lineTo(74, -46);
  ctx.lineTo(-74, -46);
  ctx.closePath();
  ctx.fill();

  // ===== 胴体（漆黒の大鎧・立体胸板） =====
  const torsoGrad = ctx.createLinearGradient(-145, -70, 145, 225);
  torsoGrad.addColorStop(0, '#2c2321');
  torsoGrad.addColorStop(0.32, '#141010');
  torsoGrad.addColorStop(0.52, '#241819');
  torsoGrad.addColorStop(0.75, '#0e0a0b');
  torsoGrad.addColorStop(1, '#060506');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-132, -56);
  ctx.quadraticCurveTo(0, -78, 132, -56);
  ctx.quadraticCurveTo(122, 72, 108, 186);
  ctx.quadraticCurveTo(0, 236, -108, 186);
  ctx.quadraticCurveTo(-122, 72, -132, -56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a236';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 胸板の立体的な金属ハイライトと陰影
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 224, 140, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-108, -32);
  ctx.quadraticCurveTo(0, -10, 108, -32);
  ctx.moveTo(-98, 2);
  ctx.quadraticCurveTo(-48, 38, -22, 104);
  ctx.moveTo(98, 2);
  ctx.quadraticCurveTo(48, 38, 22, 104);
  ctx.stroke();
  ctx.restore();

  // 胸中央の荒神紋（金箔＆紅蓮の核）
  const corePulse = 0.72 + Math.sin(t * (state === 'tense' ? 7 : 3)) * 0.28;
  const coreGlow = ctx.createRadialGradient(0, 32, 4, 0, 32, 72);
  coreGlow.addColorStop(0, `rgba(255, 235, 160, ${0.98 * corePulse})`);
  coreGlow.addColorStop(0.35, `rgba(235, 68, 26, ${0.72 * corePulse})`);
  coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(0, 32, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f0c850';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(48, 32);
  ctx.lineTo(0, 88);
  ctx.lineTo(-48, 32);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 235, 160, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(32, 32);
  ctx.lineTo(0, 74);
  ctx.lineTo(-32, 32);
  ctx.closePath();
  ctx.stroke();

  // 注連縄風の巨大な金帯
  ctx.save();
  ctx.strokeStyle = '#b88e2e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-110, 108);
  ctx.quadraticCurveTo(0, 132, 110, 108);
  ctx.stroke();
  ctx.strokeStyle = '#ffe285';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 10]);
  ctx.stroke();
  ctx.restore();

  // 草摺（腰鎧）の重層装飾
  for (let i = 0; i < 3; i++) {
    const yy = 136 + i * 24;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-98 + i * 4, yy);
    ctx.quadraticCurveTo(0, yy + 10, 98 - i * 4, yy);
    ctx.stroke();
    ctx.fillStyle = '#a8221e';
    for (let k = -2; k <= 2; k++) {
      ctx.fillRect(k * 32 - 6, yy + 2, 12, 7);
    }
  }

  // ===== 頭部・鬼神の双角兜＆面頬 =====
  ctx.save();
  ctx.translate(0, -124);

  // 巨大な双角（黒金グラデーション）
  const drawHorn = (side: -1 | 1) => {
    ctx.save();
    ctx.scale(side, 1);
    const hg = ctx.createLinearGradient(25, -18, 128, -145);
    hg.addColorStop(0, '#1a1412');
    hg.addColorStop(0.55, '#c99f2c');
    hg.addColorStop(1, '#fff0b3');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(24, -14);
    ctx.quadraticCurveTo(96, -24, 132, -138);
    ctx.quadraticCurveTo(86, -86, 48, -42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#33240a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  };
  drawHorn(-1);
  drawHorn(1);

  // 兜の鉢と錣（しころ）
  ctx.fillStyle = '#141010';
  ctx.beginPath();
  ctx.arc(0, 0, 56, Math.PI, 0);
  ctx.lineTo(74, 48);
  ctx.lineTo(44, 62);
  ctx.lineTo(-44, 62);
  ctx.lineTo(-74, 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 中央前立（三日月・金箔）
  ctx.fillStyle = '#f5cc42';
  ctx.beginPath();
  ctx.moveTo(0, -86);
  ctx.quadraticCurveTo(22, -40, 0, -24);
  ctx.quadraticCurveTo(-22, -40, 0, -86);
  ctx.fill();

  // 鬼神の面頬（顔面）
  const maskGrad = ctx.createLinearGradient(-38, -20, 38, 46);
  maskGrad.addColorStop(0, '#2a1c1c');
  maskGrad.addColorStop(0.5, '#0e090a');
  maskGrad.addColorStop(1, '#261414');
  ctx.fillStyle = maskGrad;
  ctx.beginPath();
  ctx.moveTo(-42, -16);
  ctx.lineTo(42, -16);
  ctx.lineTo(34, 44);
  ctx.lineTo(0, 62);
  ctx.lineTo(-34, 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9c7822';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 紅蓮〜黄金に燃える眼光
  const eyeIntensity = state === 'flash' ? 1.5 : state === 'tense' ? 1.25 : 0.95;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const drawEye = (side: -1 | 1) => {
    const ex = side * 18;
    const ey = 6;
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 22 * eyeIntensity);
    eg.addColorStop(0, '#fffce0');
    eg.addColorStop(0.35, state === 'flash' ? '#ffe066' : '#ff3d1f');
    eg.addColorStop(1, 'rgba(255, 0, 0, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, 22 * eyeIntensity, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.moveTo(ex - side * 11, ey + 2);
    ctx.lineTo(ex + side * 11, ey - 5);
    ctx.lineTo(ex + side * 6, ey + 4);
    ctx.closePath();
    ctx.fill();
  };
  drawEye(-1);
  drawEye(1);
  ctx.restore();

  ctx.restore();

  // ===== ダメージに応じた鎧のヒビ割れ・発光裂傷 =====
  if (state === 'hit' || state === 'split') {
    if (damageTier >= 2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = damageTier >= 4 ? '#fff4c2' : '#ff8c2b';
      ctx.lineWidth = 2.5 + damageTier * 0.9;
      ctx.beginPath();
      ctx.moveTo(-125, 115);
      ctx.lineTo(132, -88);
      ctx.stroke();
      ctx.restore();
    }
    if (damageTier >= 3) {
      drawLightningBolt(ctx, -180, -140, 175, 160, '#ffaa42', 3.2, 42);
    }
  }

  // 通常・緊張時の周囲黒雷
  if ((state === 'tense' || state === 'idle') && Math.sin(t * 9.3) > (state === 'tense' ? 0.55 : 0.88)) {
    const sx = (Math.random() - 0.5) * 320;
    drawLightningBolt(ctx, sx, -180, sx * 0.7 + (Math.random() - 0.5) * 90, 150, '#ff5933', 2, 28);
  }

  ctx.restore();
}
