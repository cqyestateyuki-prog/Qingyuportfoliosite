/**
 * 纸上的铅笔画,全部用线现画,没有图片素材,也没有字。
 * 每一页都是一个被划掉的梦想:想当船长的、想开店的、想上台的……发烫的那一页,画的是一个人给自己做了一对翅膀,从山坡上往月亮跳。
 *
 * 画布的三个颜色通道各管一件事(纸和铅笔的质感由着色器做):R 铅笔线  G 划掉的那几道  B 画活过来以后会发光的线
 * 纸面坐标:宽 0–1,高 0–1.4,上小下大。
 */
export const TALL = 1.4;
const RED = [1, 0, 0], GREEN = [0, 1, 0], BLUE = [0, 0, 1];
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const noise = (s) => { const f = Math.floor(s), k = s - f, h = (n) => { const q = Math.sin(n * 127.1) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }, u = k * k * (3 - 2 * k); return h(f) + (h(f + 1) - h(f)) * u; };

/** 把几个点连成顺滑的线 */
export function curve(P, n = 14, closed = false) {
  if (P.length < 3) { const o = []; for (let i = 0; i <= n; i++) o.push([mix(P[0][0], P[1][0], i / n), mix(P[0][1], P[1][1], i / n)]); return o; }
  const at = (i) => closed ? P[(i + P.length) % P.length] : i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= P.length ? [2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]] : P[i], o = [];
  for (let i = 0; i < (closed ? P.length : P.length - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } }
  o.push(closed ? o[0] : P[P.length - 1]); return o;
}
const ink = (c, a) => { const v = Math.round(255 * clamp(a)); return `rgb(${c[0] * v},${c[1] * v},${c[2] * v})`; }; // 笔不透明、取最亮:一条线自己重叠的地方不会变深
const ring = (x, y, r, k = 1, n = 9) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU - 1.2), y + r * k * Math.sin(i / n * TAU - 1.2)]);

export class Pencil {
  constructor(g, S) { this.g = g; g.globalCompositeOperation = 'lighten'; this.S = S; this.seed = 1; this.col = RED; this.fat = 1; this.skip = 1; this.once = false; }
  /** 一笔:起笔收笔轻,中间重,手会抖一点;描两遍,第二遍不完全重合 */
  line(P, { w = 3, a = .8, shake = 1, smooth = true, closed = false, passes = 2, from = 0, to = 1 } = {}) {
    const { g, S } = this, L = smooth ? curve(P, 14, closed) : curve([P[0], P[1]], 20), z = this.seed++ * 17.3, u = S / 1000; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let q = 0; q < (this.once ? 1 : passes); q++) {
      const n = L.length, off = q ? 1.6 : 0, i0 = Math.floor(from * (n - 1)), i1 = Math.ceil(to * (n - 1)); let prev = null;
      for (let i = i0; i <= i1; i = i < i1 ? Math.min(i1, i + this.skip) : i1 + 1) {
        const t = i / (n - 1), x = L[i][0] * S + (noise(z + i * .16 + q * 9) * 1.5 * shake + off * noise(z + q * 31 + i * .05)) * u, y = L[i][1] * S + (noise(z + 50 + i * .16 + q * 9) * 1.5 * shake + off * noise(z + 77 + q * 31 + i * .05)) * u;
        if (prev) { const press = (closed ? 1 : ss(0, .10, t) * ss(1, .86, t) * .55 + .45) * (.82 + .30 * noise(z + 9 + i * .11)); g.strokeStyle = ink(this.col, a * press * (q ? .55 : 1)); g.lineWidth = Math.max(.6, w * this.fat * u * (.70 + .40 * press)); g.beginPath(); g.moveTo(...prev); g.lineTo(x, y); g.stroke(); } prev = [x, y];
      }
    }
  }
  many(list, o) { for (const P of list) this.line(P, o); }
  /** 排线:在一块椭圆里斜着排 */
  hatch(x, y, rx, ry, n, { ang = -.9, a = .35, w = 2, side = 0 } = {}) { const c = Math.cos(ang), s = Math.sin(ang); for (let i = 0; i < n; i++) { const t = (i + .5) / n * 2 - 1, h = Math.sqrt(1 - t * t), l0 = side ? mix(-h, h, side) : -h * .92, l1 = h * .92; this.line([[x + (c * l0 - s * t) * rx, y + (s * l0 + c * t) * ry], [x + (c * l1 - s * t) * rx, y + (s * l1 + c * t) * ry]], { w, a, smooth: false, passes: 1 }); } }
  star(x, y, r, o = {}) { const k = 5, P = []; for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 + i * TAU * 2 / k; P.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } for (let i = 0; i < k; i++) this.line([P[i], P[i + 1]], { w: 2, a: .7, smooth: false, passes: 1, ...o }); }
}

// ── 手写的字:每个人一种笔迹。字体都是 OFL 许可,在 fonts/ 里 ──
export const HANDS = [['Reenie', 'ReenieBeanie'], ['Grace', 'CoveredByYourGrace'], ['Rainbow', 'OvertheRainbow'], ['JustMe', 'JustMeAgainDownHere']];
export const loadHands = (base) => Promise.all(HANDS.map(([n, f]) => new FontFace(n, `url(${new URL(`fonts/${f}.ttf`, base).href})`).load().then((x) => document.fonts.add(x)).catch(() => { /* 字体没到就用系统的手写体 */ })));
export function write(p, text, x, y, size, { font = 'Reenie', a = .9, ang = 0, wide = 9 } = {}) { // 一个字母一个字母写,每个都歪一点点
  const { g, S } = p; g.save(); g.translate(x * S, y * S); g.rotate(ang); g.textBaseline = 'alphabetic'; g.font = `${size * S}px ${font}, "Bradley Hand", cursive`; const full = g.measureText(text).width, k = Math.min(1, wide * S / full); g.scale(k, k); g.fillStyle = ink(RED, a); let q = p.seed++ * 13.7, at = 0;
  for (let i = 0; i < text.length; i++) { at = g.measureText(text.slice(0, i)).width; g.save(); g.translate(at, noise(q + i * .55) * size * S * .035); g.rotate(noise(q + 60 + i * .8) * .035); g.fillText(text[i], 0, 0); g.restore(); } g.restore(); return full * k / S;
}

// ── 划掉的那几道:一笔来回划过去 ──
export const STRIKE = (() => { const L = curve([[.12, .47], [.50, .50], [.90, .56], [.60, .63], [.13, .66], [.48, .72], [.91, .76], [.55, .85], [.15, .88], [.50, .93], [.86, .95]], 26); const M = curve([[.045, 1.300], [.35, 1.292], [.70, 1.305], [.955, 1.283], [.62, 1.322], [.13, 1.326]], 24), all = [...L, ...M].map((p, i) => [p[0] + .004 * noise(i * .4), p[1] + .005 * noise(40 + i * .33), 1, i === L.length ? 1 : 0]); return all; })(); // 每一点:x、y、还剩多少、是不是新起的一笔

// ── 发烫的那一页 ──
export const HOP = (k) => { const e = ss(0, 1, k); return [mix(.415, .60, e) + .05 * Math.sin(e * 3.1), mix(.735, .40, e) - .05 * Math.sin(e * 3.1), mix(1, .80, e), mix(-.12, -.40, ss(0, .5, k)) * (1 - .35 * ss(.6, 1, k))]; }; // 位置、大小、朝向
export function still(p) { // 不动的部分:山坡、房子、月亮、星星
  p.seed = 11; p.col = RED;
  p.line([[.06, 1.10], [.16, 1.03], [.27, .965], [.36, .945], [.405, .965], [.43, 1.03], [.455, 1.12], [.52, 1.175], [.66, 1.195], [.80, 1.185], [.945, 1.20]], { w: 4.2, a: .85 });
  for (let i = 0; i < 17; i++) { const t = i / 16, x = mix(.10, .39, t), y = mix(1.105, .985, Math.sqrt(t)) + .02 + .05 * ((i * 7) % 5) / 5; p.line([[x, y], [x + .012, y - .022]], { w: 2, a: .5, smooth: false, passes: 1 }); p.line([[x + .016, y + .002], [x + .024, y - .018]], { w: 2, a: .42, smooth: false, passes: 1 }); }
  for (let i = 0; i < 9; i++) p.line([[.425 + i * .004, 1.02 + i * .016], [.35 - i * .008, 1.055 + i * .017]], { w: 2, a: .30, smooth: false, passes: 1 }); // 崖边的影子
  // 山下的家
  p.many([[[.695, 1.183], [.695, 1.105]], [[.80, 1.183], [.80, 1.105]], [[.675, 1.112], [.748, 1.048]], [[.82, 1.112], [.748, 1.048]], [[.695, 1.107], [.80, 1.107]], [[.735, 1.183], [.735, 1.140]], [[.762, 1.183], [.762, 1.140]], [[.735, 1.140], [.762, 1.140]], [[.783, 1.078], [.783, 1.044]], [[.797, 1.088], [.797, 1.044]], [[.780, 1.044], [.800, 1.044]]], { w: 2.8, a: .75, smooth: false });
  p.line([[.79, 1.03], [.803, 1.005], [.785, .985], [.80, .955], [.822, .935]], { w: 2.2, a: .45, passes: 1 });
  p.many([[[.885, 1.19], [.885, 1.13]], [[.60, 1.19], [.60, 1.145]]], { w: 2.6, a: .7, smooth: false }); p.line(ring(.885, 1.105, .030, 1.2), { w: 2.4, a: .65, closed: true }); p.line(ring(.60, 1.125, .022, 1.2), { w: 2.4, a: .6, closed: true });
  // 月亮和星星
  p.line(ring(.735, .265, .118), { w: 4, a: .85, closed: true }); p.hatch(.735, .265, .108, .108, 15, { a: .30, w: 2.2, side: .56 }); p.line(ring(.70, .235, .020, .8, 7), { w: 2, a: .45, closed: true, passes: 1 }); p.line(ring(.752, .305, .013, .8, 7), { w: 2, a: .4, closed: true, passes: 1 });
  write(p, 'one day I\'ll make her fly', .065, 1.325, .098, { wide: .87, ang: -.012 }); // 当年一个人做不出会动的画,就划掉了
  for (const [x, y, r] of [[.16, .20, .026], [.34, .12, .019], [.24, .36, .015], [.50, .22, .017], [.10, .52, .016], [.90, .47, .018], [.42, .40, .012], [.90, .12, .015]]) p.star(x, y, r);
}
/** 会动的那个人,画在边长 SPAN 的方块中间。在纸上的位置由 HOP(k) 定:k 0 刚从崖边跳起来 → 1 到月亮跟前。flap:翅膀的相位;glow:线有多亮 */
export const SPAN = .66; // 小人那块画布在纸上有多宽
export function flyer(p, flap, glow, boil = 0) {
  const X = SPAN / 2, Y = SPAN / 2 + .02, Z = 1, T = 0, c = Math.cos(T), s = Math.sin(T), at = (x, y) => [X + (x * c - y * s) * Z, Y + (x * s + y * c) * Z], A = (L) => L.map((q) => at(...q)), f = Math.sin(flap), up = mix(-.15, 1, .5 + .5 * f);
  for (const [col, al] of [[RED, 1 - .75 * glow], [BLUE, glow]]) { if (al < .02) continue; p.col = col; p.seed = 101 + boil * 40; const o = (w, a, m = {}) => ({ w, a: a * al, ...m });
    for (const side of [-1, 1]) { // 翅膀:一根弯竹条,底下排着一片片纸羽毛,越往外越长
      const far = side < 0 ? .88 : 1, root = [side * .016, -.022], a0 = mix(-.22, .92, up), dir = (q) => [side * Math.cos(q) * far, -Math.sin(q)], arm = (e) => { const d0 = dir(a0 + .55), d1 = dir(a0 - .10); return [root[0] + (d0[0] * .5 * e + d1[0] * .5 * e * e) * .29, root[1] + (d0[1] * .5 * e + d1[1] * .5 * e * e) * .29]; };
      p.line(A([0, .3, .6, .85, 1].map(arm)), o(4, .95));
      const n = 7; for (let i = 0; i < n; i++) { const e = mix(.16, 1, i / (n - 1)), b = arm(e), q = a0 - mix(1.75, .28, Math.pow(i / (n - 1), .8)) - .10 * f, l = mix(.085, .150, Math.sin(Math.pow(i / (n - 1), .8) * 2.2)), d = dir(q), c0 = [d[1], -d[0]], w = .017, at2 = (t, h) => [b[0] + d[0] * l * t + c0[0] * w * h, b[1] + d[1] * l * t + c0[1] * w * h];
        p.line(A([at2(0, -.5), at2(.45, -1), at2(.85, -.8), at2(1, 0), at2(.85, .8), at2(.45, 1), at2(0, .5)]), o(2.5, .8)); p.line(A([at2(.08, 0), at2(.82, 0)]), o(1.5, .30, { smooth: false, passes: 1 })); }
    }
    p.line(A(ring(0, -.078, .032, 1.08)), o(3.2, .9, { closed: true })); p.line(A([[-.030, -.090], [-.012, -.114], [.016, -.112], [.033, -.086]]), o(3, .7)); p.line(A([[-.026, -.098], [-.040, -.084], [-.052, -.088]]), o(2.2, .5, { passes: 1 })); // 头、头发
    p.line(A([[-.014, -.045], [-.030, .010], [-.046, .066], [-.012, .076], [.030, .070], [.046, .058], [.030, .006], [.014, -.045]]), o(3.2, .9)); // 衣服
    p.line(A([[-.012, -.050], [.020, -.046], [.050, -.054 + .008 * f], [.080, -.040 - .012 * f], [.104, -.052 + .012 * f]]), o(2.8, .75)); // 围巾
    p.line(A([[-.022, .072], [-.034, .104], [-.056, .128]]), o(3, .85)); p.line(A([[.014, .072], [.006, .110], [-.012, .140]]), o(3, .85)); // 两条腿往后收
  }
  p.col = RED;
}
/** 划掉的线。每一点还剩多少由 STRIKE[i][2] 决定 */
export function strike(p, all = 1) {
  const { g, S } = p, u = S / 1000; g.lineCap = 'round'; for (let q = 0; q < 2; q++) for (let i = 1; i < STRIKE.length; i++) { if (STRIKE[i][3]) continue; const a = STRIKE[i - 1], b = STRIKE[i], k = Math.min(a[2], b[2]) * all; if (k < .02) continue; const d = q * 3 * u, w = (q ? 5 : 10.5) * u * (.80 + .25 * noise(i * .13 + q * 7)); g.strokeStyle = ink(GREEN, k * (.86 + .16 * noise(i * .21)) * (q ? .7 : 1)); g.lineWidth = w * (.45 + .55 * k); g.beginPath(); g.moveTo(a[0] * S + d * noise(i * .09), a[1] * S + d); g.lineTo(b[0] * S + d * noise(i * .09 + .09), b[1] * S + d); g.stroke(); }
}

// ── 别人的十二页:一句话,一幅小画,都被划掉了。话在 pages.js ──
const D1 = { w: 9, a: .75, passes: 1, shake: 2 }, DS = { ...D1, smooth: false }, box = (x, y, w, h) => [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + h]], [[x + w, y + h], [x, y + h]], [[x, y + h], [x, y]]], DOODLE = { // 画在 1×1 的方块里
  note: (p) => { p.line(ring(.28, .80, .12, .75), { ...D1, closed: true }); p.line(ring(.74, .70, .12, .75), { ...D1, closed: true }); p.many([[[.40, .78], [.40, .18]], [[.86, .68], [.86, .08]], [[.40, .18], [.86, .08]], [[.40, .31], [.86, .21]]], DS); },
  chess: (p) => { p.line([[.24, .84], [.34, .60], [.28, .48], [.16, .50], [.13, .42], [.34, .24], [.40, .10], [.52, .20], [.68, .38], [.70, .62], [.76, .84]], D1); p.many([[[.16, .86], [.84, .86]], [[.14, .97], [.86, .97]], [[.16, .86], [.14, .97]], [[.84, .86], [.86, .97]]], DS); p.line(ring(.40, .34, .02), { ...D1, closed: true }); },
  film: (p) => { p.many(box(.08, .42, .56, .44), DS); p.line(ring(.24, .26, .14), { ...D1, closed: true }); p.line(ring(.52, .24, .16), { ...D1, closed: true }); p.many([[[.64, .56], [.92, .44]], [[.92, .44], [.92, .84]], [[.92, .84], [.64, .72]]], DS); },
  pencil: (p) => { p.many([[[.20, .66], [.70, .14]], [[.34, .80], [.84, .28]], [[.70, .14], [.84, .28]], [[.20, .66], [.12, .90]], [[.12, .90], [.34, .80]], [[.62, .22], [.76, .36]]], DS); p.line([[.12, .90], [.34, .98], [.52, .88], [.70, .98], [.90, .90]], D1); },
  book: (p) => { p.line([[.50, .24], [.34, .14], [.08, .18]], D1); p.line([[.50, .24], [.66, .14], [.92, .18]], D1); p.line([[.50, .86], [.34, .76], [.08, .80]], D1); p.line([[.50, .86], [.66, .76], [.92, .80]], D1); p.many([[[.50, .24], [.50, .86]], [[.08, .18], [.08, .80]], [[.92, .18], [.92, .80]], [[.17, .34], [.40, .37]], [[.17, .47], [.40, .50]], [[.60, .37], [.83, .34]]], DS); },
  pad: (p) => { p.line([[.22, .30], [.50, .33], [.78, .30], [.95, .60], [.88, .84], [.70, .68], [.50, .66], [.30, .68], [.12, .84], [.05, .60], [.22, .30]], D1); p.many([[[.28, .40], [.28, .58]], [[.19, .49], [.37, .49]]], DS); p.line(ring(.68, .52, .04), { ...D1, closed: true }); p.line(ring(.79, .43, .04), { ...D1, closed: true }); },
  record: (p) => { p.line(ring(.46, .54, .40), { ...D1, closed: true }); p.line(ring(.46, .54, .25), { ...D1, closed: true, a: .45 }); p.line(ring(.46, .54, .11), { ...D1, closed: true }); p.line([[.94, .10], [.90, .40], [.68, .62]], D1); },
  chair: (p) => { p.many([[[.06, .60], [.94, .60]], [[.06, .68], [.94, .68]], [[.06, .60], [.06, .68]], [[.94, .60], [.94, .68]], [[.12, .36], [.88, .36]], [[.12, .46], [.88, .46]], [[.18, .30], [.18, .60]], [[.82, .30], [.82, .60]], [[.16, .68], [.14, .96]], [[.84, .68], [.86, .96]]], DS); p.line([[.72, .02], [.62, .07], [.61, .17], [.70, .24], [.67, .13], [.72, .02]], D1); p.line([[-.05, .97], [.50, .99], [1.05, .97]], { ...D1, a: .4 }); }, // 长椅和月亮
  flower: (p) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.line(ring(.50 + .17 * Math.cos(a), .30 + .17 * Math.sin(a), .09), { ...D1, closed: true }); } p.line(ring(.50, .30, .07), { ...D1, closed: true }); p.line([[.50, .56], [.48, .78], [.52, .99]], D1); p.line([[.50, .84], [.70, .66], [.80, .74], [.50, .88]], D1); },
  castle: (p) => { p.many([[[.14, .92], [.14, .40]], [[.86, .92], [.86, .40]], [[.08, .92], [.92, .92]], [[.14, .40], [.26, .40]], [[.26, .40], [.26, .52]], [[.26, .52], [.42, .52]], [[.42, .52], [.42, .38]], [[.42, .38], [.58, .38]], [[.58, .38], [.58, .52]], [[.58, .52], [.74, .52]], [[.74, .52], [.74, .40]], [[.74, .40], [.86, .40]], [[.50, .38], [.50, .06]], [[.50, .06], [.72, .14]], [[.72, .14], [.50, .22]]], DS); p.line([[.41, .92], [.42, .72], [.50, .66], [.58, .72], [.59, .92]], D1); },
  door: (p) => { p.many(box(.16, .08, .44, .86), DS); p.line(ring(.50, .54, .025), { ...D1, closed: true }); p.many([[[.70, .48], [.72, .84]], [[.70, .48], [.94, .72]], [[.72, .84], [.80, .74]], [[.80, .74], [.94, .72]], [[.81, .76], [.89, .92]]], DS); },
  drawer: (p) => { p.many([...box(.10, .16, .80, .78), [[.10, .42], [.90, .42]], [[.10, .68], [.90, .68]], [[.42, .30], [.58, .30]], [[.42, .81], [.58, .81]], [[.04, .48], [.96, .48]], [[.04, .48], [.04, .66]], [[.96, .48], [.96, .66]], [[.42, .57], [.58, .57]], [[.24, .48], [.28, .38]], [[.28, .38], [.52, .36]], [[.52, .36], [.54, .48]]], DS); },
};
export const COLS = 4, ROWS = 3;
export function others(make, list, w = 320) {
  const h = Math.round(w * TALL), cv = make(w * COLS, h * ROWS), g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w * COLS, h * ROWS);
  list.forEach((e, i) => { g.save(); g.beginPath(); g.rect((i % COLS) * w, Math.floor(i / COLS) * h, w, h); g.clip(); g.translate((i % COLS) * w, Math.floor(i / COLS) * h); const p = new Pencil(g, w); p.seed = 200 + i * 60;
    for (let y = .26; y < 1.36; y += .165) p.line([[.0, y], [1, y]], { w: 3, a: .16, smooth: false, passes: 1, shake: .3 }); // 笔记本的横线
    const [font, sz0] = [['Grace', .160], ['JustMe', .185], ['Rainbow', .120], ['Reenie', .190]][i % 4], y0 = e.t.length < 3 ? .41 : .245, sz = sz0 * Math.min(1, .85 / Math.max(...e.t.map((q) => { g.font = `${sz0 * w}px ${font}`; return g.measureText(q).width / w; }))), ends = e.t.map((s, k) => write(p, s, .075, y0 + k * .165, sz, { font, a: 1, wide: .85, ang: -.008 + .016 * ((i * 3 + k) % 3) / 2 }));
    g.save(); g.translate((i % 3 === 1 ? .16 : .46) * w, .81 * w); const q = new Pencil(g, w * .42); q.seed = 900 + i * 40; q.fat = 1.5; DOODLE[e.d](q); g.restore();
    p.col = GREEN; e.t.forEach((_, k) => { const y = y0 + k * .165 - .045, r = .05 * (((i + k) * 7 % 5) / 5 - .5); p.line([[.045, y + r], [.075 + ends[k] + .05, y - r]], { w: 11, a: 1, passes: 1, smooth: false }); });
    if (i % 3 === 0) p.line([[.40, 1.24], [.92, .86]], { w: 11, a: .9, passes: 1, smooth: false }); g.restore(); });
  return cv;
}
