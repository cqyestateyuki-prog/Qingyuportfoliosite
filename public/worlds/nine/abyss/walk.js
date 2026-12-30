/**
 * 往下走的这一路:人踩在哪一级、镜头从哪边看。时间就是「走到第几站」p:
 * 0 井口 · 1–5 五场吵架 · 6 满墙的人一起喊 · 7 两个影子比高矮 · 8 井底。
 * 人从第 6 级一直走到底,一级三小步(怎么走在 gait.js);镜头绕着他转一整圈,每一站换一个看法。
 */
import { clamp, mix, smooth } from '../lib/realm.js';
export const N = 34, A0 = 34, TR = .94, DR = .95, TW = 2.35 * Math.PI / 180, ZB = -DR * (N - 1) - 1.6, RAD = Math.PI / 180, ASP = 16 / 9, SCALE = 1.45, LAST = 8;
export const half = (k) => A0 - TR * k;
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), lerp = (a, b, k) => a.map((x, i) => mix(x, b[i], k)), sg = (x) => (x < 0 ? -1 : 1);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (q) => { const l = Math.hypot(...q); return q.map((x) => x / l); };
export const turn = (x, y, k) => { const a = Math.cos(TW * k), b = Math.sin(TW * k); return [a * x + b * y, a * y - b * x]; }, ring = (x, y, k) => { const q = turn(x, y, k); return Math.max(Math.abs(q[0]), Math.abs(q[1])); };

// ── 人 ── d 是走了几步(连续):0–33 是第几级台阶,再往后几步在井底的地上
const FLOOR = [[-.50, -2.30], [.78, -1.62], [1.30, -.50], [1.05, .55]]; export const NODES = []; // 镜头跟着这条线;脚踩在哪里看 gait.js
for (let q = 0; q < N; q++) { const th = TW * q, x = .16 * (32 - q), y = -(half(q) + .42); NODES.push([Math.cos(th) * x - Math.sin(th) * y, Math.sin(th) * x + Math.cos(th) * y, -DR * q]); }
for (const f of FLOOR) NODES.push([...f, ZB]);
export const TOP = NODES.length - 1, STEPS = [6, 9, 13, 17, 20, 24, 28, 31, TOP];
// 经过每一站的值,中间圆滑过去,不冲过头
export const flow = (K, p) => { const i = Math.min(K.length - 2, Math.max(0, Math.floor(p))), u = clamp(p - i), a = K[Math.max(0, i - 1)], b = K[i], d = K[i + 1], e = K[Math.min(K.length - 1, i + 2)], one = (x, y) => (x * y <= 0 ? 0 : 2 * x * y / (x + y)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * (i ? one(b - a, d - b) : 0) + (3 * u2 - 2 * u3) * d + (u3 - u2) * (i < K.length - 2 ? one(d - b, e - d) : 0); };
export const stepsAt = (p) => { const i = Math.min(STEPS.length - 2, Math.floor(p)); return mix(STEPS[i], STEPS[i + 1], clamp(p - i)); }; // 一站之内步子一样大,快慢全由 p 决定
export function body(d) { const i = Math.min(TOP - 1, Math.max(0, Math.floor(d))), f = d - i, a = NODES[i], b = NODES[i + 1]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], smooth(.05, .82, f))]; }
// 镜头跟的是一条顺滑的路,不跟着脚一级一级往下顿;正好经过每一级,所以每一站停下来的画面不变
export function track(d) { const i = Math.min(TOP - 1, Math.max(0, Math.floor(d))), u = clamp(d - i), n = (k) => NODES[clamp(k, 0, TOP)], [a, b, c, e] = [n(i - 1), n(i), n(i + 1), n(i + 2)]; return b.map((y, j) => y + .5 * u * (c[j] - a[j] + u * (2 * a[j] - 5 * y + 4 * c[j] - e[j] + u * (3 * (y - c[j]) + e[j] - a[j])))); }
export const heading = (d) => { const a = body(clamp(d - .6, 0, TOP)), b = body(clamp(d + .6, 0, TOP)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
// ── 踏石 ── 大台阶一级高 .95,腿只有 1.1 长,一步下不去。他走的这条线上每级垫两块石头,分成三小步,和真的楼梯一样陡;最底下那一级高 1.6,垫四块。
// x 沿着边的位置(那一级自己的坐标),cut 每一小步多深
export const SUB = 3, STONE = .72, STAIR = [null], FOOT = { w: .60, run: .315, n: 4, rise: 1.6 / 5, x: -.16 };
for (let k = 1; k < N; k++) { const a = turn(NODES[k - 1][0], NODES[k - 1][1], k), b = .16 * (32 - k), x = mix(a[0], b, .5); let lo = .5, hi = 1.6; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, c = Math.cos(TW * k), s = Math.sin(TW * k), y = -(half(k) + m); if (ring(c * x - s * y, s * x + c * y, k - 1) < half(k - 1)) lo = m; else hi = m; } STAIR.push({ x1: mix(a[0], b, 1 / 3), x2: mix(a[0], b, 2 / 3), cut: lo / SUB }); }
const at33 = (x, y, z) => { const c = Math.cos(TW * 33), s = Math.sin(TW * 33); return [c * x - s * y, s * x + c * y, z]; };
export const floorSpots = [...[1, 2, 3, 4].map((i) => at33(FOOT.x + .02 * i, -(half(33) - FOOT.run * (i - .41)), -DR * 33 - FOOT.rise * i)), at33(.0, -1.48, ZB), at33(.34, -1.18, ZB)];
/** 这一点正下方的石头有多高 */
export function ground(x, y) {
  for (let k = 0; k < N; k++) { const q = turn(x, y, k), a = Math.max(Math.abs(q[0]), Math.abs(q[1])) - half(k); if (a < 0) continue; const s = STAIR[k], u = -q[1] - half(k); return !s ? -DR * k : Math.abs(q[0] - s.x1) <= STONE && u >= 2 * s.cut ? -DR * (k - 2 / 3) : Math.abs(q[0] - s.x2) <= STONE && u >= s.cut ? -DR * (k - 1 / 3) : -DR * k; }
  const q = turn(x, y, 33), n = Math.ceil((q[1] + half(33)) / FOOT.run); return Math.abs(q[0] - FOOT.x) <= FOOT.w && n >= 0 && n <= FOOT.n ? -DR * 33 - FOOT.rise * Math.max(1, n) : ZB;
}

// ── 镜头 ── 绕着人,「前」是从人到井心的方向:a 在他哪一边(度,0 正后方,90 右手边,180 正前方),r 多远,h 比脚下高多少;看向 t(往前、往右、往上);tan 视野;roll 歪多少;lean 俯看时人斜多少
const inward = (d) => { const w = track(Math.min(d, 31)); return Math.atan2(-w[1], -w[0]); };
const abs = (i, e, t, tan, turn) => { const w = NODES[STEPS[i]], y = inward(STEPS[i]) / RAD, x = e[0] - w[0], z = e[1] - w[1]; let a = Math.atan2(z, x) / RAD - y - 180; while (a < turn - 180) a += 360; while (a > turn + 180) a -= 360; const v = add(t, w, -1), f = [Math.cos(y * RAD), Math.sin(y * RAD)]; return { a, r: Math.hypot(x, z), h: e[2] - w[2], t: [v[0] * f[0] + v[1] * f[1], v[0] * f[1] - v[1] * f[0], v[2]], tan, roll: 0, lean: 0 }; };
const wide = [
  { a: -22, r: 6.2, h: 10.5, t: [10, 3.4, -9], tan: .84, roll: -.10, lean: .35 },
  { a: 62, r: 6, h: 8, t: [8.4, -5, -5.5], tan: .95, roll: 0, lean: .30 },
  { a: 18, r: 4.4, h: 5.6, t: [8, 2.2, -3.4], tan: 1.0, roll: 0, lean: .12 },
  { a: 92, r: 5.2, h: 1.5, t: [2.2, 0, 1.6], tan: .92, roll: 0, lean: 0 },
  { a: 170, r: 7.5, h: 1.2, t: [-1.5, .4, 2.5], tan: .92, roll: 0, lean: 0 },
  { a: 290, r: 4.8, h: 7.4, t: [6, 5, -2.8], tan: .95, roll: .20, lean: .20 },
  { a: 340, r: 4.6, h: 5.0, t: [5, 1.0, -.2], tan: 1.05, roll: 0, lean: .08 },
  { a: 400, r: 4.6, h: 3.8, t: [6, -.6, 0], tan: 1.0, roll: 0, lean: 0 },
  abs(8, [-2.62, -2.62, ZB + 1.25], [.6, .7, ZB + 2.5], 18 / 17, 360),
];
const slim = wide.map((q, i) => ({ ...q, ...[{ tan: 1.0 }, { tan: 1.05 }, { tan: 1.1, t: [10, 1.0, -1.4] }, { tan: 1.05, t: [1.5, 0, 1.6] }, { tan: 1.1 }, { tan: 1.0, t: [6.7, 4.1, -2.8] }, { tan: 1.2 }, {}, {}][i] }));
export const CAMS = { l: wide, p: slim };
const soft = (x, lim) => (x < lim - .8 ? x : lim - .8 * Math.exp(-(x - lim + .8) / .8)); // 快碰到石头的时候,慢慢贴着走
function guard(e) { const k = -e[2] / DR; if (k < -1 || k > 32) return e; const q = ring(e[0], e[1], k), l = soft(q, half(k) - .9), m = mix(1, l / Math.max(q, .01), smooth(-1, 0, k) * smooth(32, 31, k)); return [e[0] * m, e[1] * m, e[2]]; }
export function shot(set, p) { // 走到 p 时的镜头:{ e, r, u, f, tan, lean }
  const C = CAMS[set], view = (p, d) => { const w = track(d), y = inward(d), g = (k) => flow(C.map((q) => q[k]), p), a = (g('a') + 180) * RAD + y, r = g('r'), t = [0, 1, 2].map((j) => flow(C.map((q) => q.t[j]), p)), f = [Math.cos(y), Math.sin(y)]; return { e: guard([w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, w[2] + g('h')]), t: [w[0] + f[0] * t[0] + f[1] * t[1], w[1] + f[1] * t[0] - f[0] * t[1], w[2] + t[2]], tan: g('tan'), roll: g('roll'), lean: g('lean') }; };
  let q = view(Math.min(p, 7), stepsAt(Math.min(p, 7))); if (p > 7) { const b = view(8, TOP), u = p - 7; q = { e: lerp(q.e, b.e, u), t: lerp(q.t, b.t, u), tan: mix(q.tan, b.tan, u), roll: 0, lean: 0 }; } // 最后一段落到井底,人绕着火种走,镜头不跟着他转
  return { ...frame(q.e, q.t, q.tan, q.roll), lean: q.lean };
}
export function frame(e, t, tan, roll = 0) { const f = unit(add(t, e, -1)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f), c = Math.cos(roll), s = Math.sin(roll); return { e, f, r: r.map((x, i) => x * c + u[i] * s), u: u.map((x, i) => x * c - r[i] * s), tan }; }
export const seen = (V, p) => { const d = add(p, V.e, -1), z = Math.max(.1, dot(d, V.f)); return [.5 + dot(d, V.r) / z / V.tan * .5, .5 - dot(d, V.u) / z / V.tan * .5 * ASP, z]; };
// 点在不在井里的空气中:离台阶还有多远(负的就是钻进石头了)
export const room = (p) => { if (p[2] > 0) return p[2] + 1; const k = clamp(Math.floor(-p[2] / DR), 0, N - 1); return Math.min(half(k) - ring(p[0], p[1], k), p[2] - ZB); };
export function cast(V, u, v) { // 画面上的一点落在石头的哪里:和着色器里同一套走法
  const ro = V.e, q0 = (u - .5) * 2 * V.tan, q1 = -(v - .5) * 2 / ASP * V.tan, rd = unit([0, 1, 2].map((i) => V.f[i] + V.r[i] * q0 + V.u[i] * q1)), at = (t) => ro.map((x, i) => x + rd[i] * t); let j = -1; if (ro[2] < 0) for (let i = 0; i < N; i++) if (ro[2] < -DR * i) j = i;
  for (let i = 0; i < 46; i++) {
    if (j < 0) { if (rd[2] >= 0) return null; const p = at(-ro[2] / rd[2]); if (ring(p[0], p[1], 0) < A0) { j = 0; continue; } return p; }
    const a = half(j), q = turn(ro[0], ro[1], j), d = turn(rd[0], rd[1], j), tw = Math.min((sg(d[0]) * a - q[0]) / (d[0] || 1e-9), (sg(d[1]) * a - q[1]) / (d[1] || 1e-9)), zf = j > N - 1.5 ? ZB : -DR * (j + 1), tz = rd[2] < 0 ? (zf - ro[2]) / rd[2] : (-DR * j - ro[2]) / (rd[2] || 1e-9);
    if (tw < tz) return at(tw); if (rd[2] < 0) { const p = at(tz); if (j > N - 1.5) return p; if (ring(p[0], p[1], j + 1) < half(j + 1)) { j++; continue; } return p; } j--;
  }
  return null;
}
export const lift = (p) => ((Math.hypot(p[0], p[1]) - 3) + (p[2] - ZB - 1.6)) * .5 / .95; // 从井底往上数第几级
export function onStairs(az, T) { // 方位 az(弧度)、第 T 级(从井底数,连续)那个地方在哪
  const c = Math.cos(az), s = Math.sin(az), r = (k) => { const f = az - TW * k; return half(k) / Math.max(Math.abs(Math.cos(f)), Math.abs(Math.sin(f))); };
  for (let k = N - 1; k >= 0; k--) { const a = r(k), b = k ? r(k - 1) : a + 20, t0 = lift([a, 0, -DR * k]), t1 = lift([b, 0, -DR * k]); if (T <= t1) { if (T >= t0) { const R = mix(a, b, (T - t0) / Math.max(1e-6, t1 - t0)); return [c * R, s * R, -DR * k]; } const lo = lift([a, 0, k > N - 1.5 ? ZB : -DR * (k + 1)]); return [c * a, s * a, mix(k > N - 1.5 ? ZB : -DR * (k + 1), -DR * k, clamp((T - lo) / Math.max(1e-6, t0 - lo)))]; } }
  return [c * 40, s * 40, 0];
}
