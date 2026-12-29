import { WEAPON_CATEGORY_MAP } from '../data/weapons';
import { ForgedWeapon, SlashResult, TitleDefinition } from '../types/game';
import { getDamageTier } from '../utils/formatNumber';
import { drawWeapon } from './weaponRenderer';

/**
 * 1200x630 の重厚な和風リザルトカードを PNG ダウンロード
 */
export function exportResultCardPng(
  weapon: ForgedWeapon,
  slash: SlashResult,
  equippedTitle?: TitleDefinition
): void {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tierInfo = getDamageTier(slash.damage);

  // 漆黒背景
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#090807');
  bg.addColorStop(0.5, '#191210');
  bg.addColorStop(1, '#080607');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 光彩
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.44, 30, W * 0.5, H * 0.44, 520);
  glow.addColorStop(0, `${tierInfo.glow}44`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 二重金箔フレーム
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  // タイトルロゴ
  ctx.fillStyle = '#d4af37';
  ctx.font = '700 26px "Shippori Mincho", serif';
  ctx.textAlign = 'left';
  ctx.fillText('神鍛 —SHINTAN—', 58, 78);

  if (equippedTitle) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e8dfd1';
    ctx.font = '600 20px "Shippori Mincho", serif';
    ctx.fillText(`称号「${equippedTitle.name}」`, W - 58, 78);
  }

  // 武器ビジュアル
  drawWeapon(ctx, weapon, {
    cx: W * 0.5,
    cy: 268,
    length: 760,
    angle: -0.05,
    time: 0.7,
    lightX: 0.15,
    showAura: true,
    polishProgress: 1,
  });

  // 武器銘
  const catName = WEAPON_CATEGORY_MAP[weapon.definition.category].name;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8ea';
  ctx.font = '800 46px "Yuji Syuku", "Shippori Mincho", serif';
  ctx.fillText(weapon.definition.name, W * 0.5, 412);

  // 素材＆カテゴリ
  const mutStr =
    weapon.material.mutation.type !== 'none' ? ` ${weapon.material.mutation.prefix}` : '';
  ctx.fillStyle = '#cfc3b0';
  ctx.font = '500 22px "Shippori Mincho", serif';
  ctx.fillText(
    `No.${String(weapon.definition.no).padStart(4, '0')} ｜ ${catName} ｜ 素材：${weapon.material.material.name}（${weapon.material.quality.label} ${weapon.material.quality.grade}）${mutStr}`,
    W * 0.5,
    450
  );

  // ダメージ大きくドドン
  ctx.fillStyle = tierInfo.color;
  ctx.shadowColor = tierInfo.glow;
  ctx.shadowBlur = 24;
  ctx.font = '800 68px "Shippori Mincho", serif';
  ctx.fillText(`${slash.formattedDamage} ダメージ`, W * 0.5, 534);
  ctx.shadowBlur = 0;

  // 下部ステータス
  ctx.fillStyle = '#d4af37';
  ctx.font = '700 22px "Shippori Mincho", serif';
  ctx.fillText(
    `総合ランク：${slash.overallRank}   ／   見切り：${slash.gradeLabel}（${slash.foul ? 'お手つき' : `${slash.reactionMs}ms`}）   ／   鍛造精度：${weapon.forgeScore}点`,
    W * 0.5,
    578
  );

  const link = document.createElement('a');
  link.download = `shintan_${weapon.definition.no}_${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
