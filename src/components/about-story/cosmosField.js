/**
 * cosmosField — 第一幕"星云凝成星点"的背景画布数据。
 * 同一片星云:分界左边画成连续的光(ℝ²),右边按网格采样成大小不一的光点(ℤ²)。
 * 颜色取自 cosmos/palettes.js 的夜版调色板。
 * 这里只负责算一次(进页面 / 尺寸变化时),每帧怎么画在 SplitStage 里。
 */

const A = [7, 5, 18];
const B = [46, 32, 82];
const C = [108, 97, 184];
const D = [181, 171, 232];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c) => `rgb(${c.map((v) => Math.round(v)).join(',')})`;
export const nebColor = (v) => (v < 0.45 ? mix(A, B, v / 0.45) : v < 0.8 ? mix(B, C, (v - 0.45) / 0.35) : mix(C, D, (v - 0.8) / 0.2));

// 星云团:[x 占宽, y 占高, 半径占长边, 亮度]
const BLOBS = [
  [0.44, 0.52, 0.23, 1], [0.6, 0.37, 0.17, 0.8], [0.36, 0.78, 0.18, 0.7],
  [0.68, 0.71, 0.15, 0.6], [0.21, 0.33, 0.18, 0.45], [0.82, 0.29, 0.14, 0.5],
];

export function makeField(W, H, gain = 0.62) {
  const L = Math.max(W, H);
  const blobs = BLOBS.map(([x, y, r, w]) => [x * W, y * H, 2 * (r * L) ** 2, w]);
  return (x, y) => {
    let v = 0;
    for (const [bx, by, rr, w] of blobs) v += w * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / rr);
    return Math.min(1, v * gain);
  };
}

/** 连续星云:1/4 分辨率逐像素算,放大时浏览器平滑插值,本来就该是糊的 */
export function buildNebula(W, H, field) {
  const q = 4;
  const w = Math.ceil(W / q);
  const h = Math.ceil(H / q);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const c = nebColor(field(x * q, y * q));
      const k = (y * w + x) * 4;
      img.data[k] = c[0];
      img.data[k + 1] = c[1];
      img.data[k + 2] = c[2];
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

export function buildStars(W, H, seed = 5) {
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const n = Math.round((W * H) / 6500);
  return Array.from({ length: n }, () => [r() * W, r() * H, r() * 1.1 + 0.3, r() * 0.7 + 0.2]);
}

/** 网格光点,按颜色分组(同色一次 fill,每帧几千个点也画得动) */
export function buildDots(W, H, S, field, scale = 0.3) {
  const groups = new Map();
  const push = (color, x, y, rad) => {
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(x, y, rad);
  };
  for (let y = S / 2; y < H; y += S) {
    for (let x = S / 2; x < W; x += S) {
      const v = field(x, y) * 0.76;
      const rad = v * S * scale;
      if (rad >= 0.7) push(rgb(nebColor(Math.round(Math.min(1, v + 0.22) * 12) / 12)), x, y, rad);
    }
  }
  return [...groups.entries()];
}
