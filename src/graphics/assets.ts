export type SceneAssetKey = 'boss' | 'forge' | 'whetstone' | 'arena';

const ASSET_PATHS: Record<SceneAssetKey, string> = {
  boss: 'assets/boss-magatsumikoto.jpg',
  forge: 'assets/bg-forge.jpg',
  whetstone: 'assets/bg-whetstone.jpg',
  arena: 'assets/bg-shrine-arena.jpg',
};

const loadedImages: Partial<Record<SceneAssetKey, HTMLImageElement>> = {};
const failedKeys = new Set<SceneAssetKey>();
let bossCutoutCanvas: HTMLCanvasElement | null = null;
let started = false;

function resolveUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relPath}`;
}

/**
 * 純黒背景のボス画像を綺麗に透過合成する：
 * - 鎧内部（中央胴体・兜・腕の保護領域）は完全不透明をキープして脇や胸の穴抜けをゼロにする
 * - 外周の光背オーラと四辺は輝度ベースの滑らかなソフトフェードで背景へ自然に溶かす
 */
function buildBossCutout(img: HTMLImageElement): HTMLCanvasElement | null {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w <= 0 || h <= 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 厳格な外側黒背景だけ BFS で検出（閾値を極低にして黒布への食い込みを防ぐ）
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isPureBlackBg = (idx: number) => {
      const p = idx * 4;
      return Math.max(data[p], data[p + 1], data[p + 2]) <= 8;
    };

    const push = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (visited[idx] || !isPureBlackBg(idx)) return;
      visited[idx] = 1;
      queue[tail++] = idx;
    };

    for (let x = 0; x < w; x++) {
      push(x, 0);
      push(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      push(0, y);
      push(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w;
      const y = (idx - x) / w;
      push(x - 1, y);
      push(x + 1, y);
      push(x, y - 1);
      push(x, y + 1);
    }

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      // 下端の切り落とし部分を柔らかくフェードアウト
      const bottomFade = ny > 0.72 ? Math.max(0, Math.min(1, (0.89 - ny) / 0.17)) : 1;

      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const idx = y * w + x;
        const p = idx * 4;
        const lum = Math.max(data[p], data[p + 1], data[p + 2]);

        // 鎧の本体保護ゾーン（脇・腹・腕の黒布を穴抜けさせない）
        const inTorsoProtect =
          nx >= 0.31 && nx <= 0.69 && ny >= 0.37 && ny <= 0.79;

        if (visited[idx] && !inTorsoProtect) {
          data[p + 3] = 0;
          continue;
        }

        let alpha = 255;
        if (!inTorsoProtect) {
          // 光背・外縁の暗部のみ滑らかにフェザー（赤雷・金のオーラはそのまま美しく残る）
          const dx = (nx - 0.5) / 0.44;
          const dy = (ny - 0.48) / 0.42;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.58) {
            const lumAlpha = Math.max(0, Math.min(1, (lum - 6) / 48));
            const edgeBlend = Math.min(1, (dist - 0.58) / 0.25);
            const eff = 1 - edgeBlend * (1 - lumAlpha);
            alpha = Math.round(255 * eff);
          }
        }

        data[p + 3] = Math.round(alpha * bottomFade);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  } catch {
    return null;
  }
}

export function preloadSceneAssets(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;

  (Object.keys(ASSET_PATHS) as SceneAssetKey[]).forEach((key) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth > 0) {
        loadedImages[key] = img;
        if (key === 'boss') {
          bossCutoutCanvas = buildBossCutout(img);
        }
      } else {
        failedKeys.add(key);
      }
    };
    img.onerror = () => {
      failedKeys.add(key);
    };
    img.src = resolveUrl(ASSET_PATHS[key]);
  });
}

export function getSceneAsset(key: SceneAssetKey): HTMLImageElement | null {
  if (failedKeys.has(key)) return null;
  const img = loadedImages[key];
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return img;
}

export function getBossDrawable(): HTMLCanvasElement | HTMLImageElement | null {
  if (bossCutoutCanvas) return bossCutoutCanvas;
  return getSceneAsset('boss');
}
