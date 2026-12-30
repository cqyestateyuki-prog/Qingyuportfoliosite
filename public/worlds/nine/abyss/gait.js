/**
 * 走路。每一只脚都踩在真的石头上:落下以后钉住不动,轮到它时才抬起来,贴着台阶的边越过去,落到再下一块。
 * 大台阶一级 .95 高,快赶上他的腿长,一步下不去;所以他走的这条线上每级垫了两块踏石(walk.js 的 STAIR),一级走三小步。
 * 落脚点编号 m:3 的倍数是大台阶(m = 3×级数),中间是踏石,99 以后是最底下那几块和地面。
 * 顺序:镜头走到哪儿 → 该不该迈步 → 脚 → 骨盆(由两条腿够得着的高度决定)→ 反算膝盖 → 直身长袍垂下来,下摆晚一点跟着腿摆。
 */
import { clamp, mix, smooth } from '../lib/realm.js';
import { NODES, SCALE as S, STAIR, SUB, heading, ground, floorSpots, turn, half, DR, TW } from './walk.js';
const A = .40 * S, B = .36 * S, REACH = A + B, ANK = .045 * S, HIP = .80 * S, MID = .0855 * S, TOE = .16 * S, SIDE = .080 * S, PI = Math.PI;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dir = (a) => [Math.cos(a), Math.sin(a)], add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };

// ── 落脚点 ── 脚掌正中的位置,一小步一个
export const SPOT = [], LASTM = 106;
const out = (x, y, k) => { const a = Math.cos(TW * k), b = Math.sin(TW * k); return [a * x - b * y, b * x + a * y]; };
for (let k = 0; k <= 33; k++) {
  const q = STAIR[k]; if (!q) { SPOT[0] = NODES[0].slice(); continue; } const y = (n) => -(half(k) + q.cut * (n + .41)); // 脚往外放一点,脚跟不蹭后面的石头
  SPOT[3 * k - 2] = [...out(q.x1, y(2), k), -DR * (k - 2 / 3)]; SPOT[3 * k - 1] = [...out(q.x2, y(1), k), -DR * (k - 1 / 3)]; SPOT[3 * k] = [...out(.16 * (32 - k), y(0), k), -DR * k];
}
floorSpots.forEach((q, i) => { SPOT[100 + i] = q; }); { const f = dir(.95 + PI / 2), n = NODES[NODES.length - 1]; SPOT[LASTM] = [n[0] + f[0] * MID, n[1] + f[1] * MID, n[2]]; }
export const count = (d) => (d <= 33 ? SUB * d : 99 + (d - 33) * 1.75); // 镜头走到第 d 级,该走到第几个落脚点
const along = (s) => { const i = clamp(Math.floor(s), 0, LASTM - 1), u = clamp(s - i), n = (k) => SPOT[clamp(k, 0, LASTM)], a = n(i - 1), b = n(i), c = n(i + 1), e = n(i + 2); return [0, 1].map((j) => b[j] + .5 * u * (c[j] - a[j] + u * (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j] + u * (3 * (b[j] - c[j]) + e[j] - a[j])))); };
const course = (s) => { const d = s / SUB, a = along(clamp(s - 1.8, 0, LASTM)), b = along(clamp(s + 1.8, 0, LASTM)), t = Math.atan2(b[1] - a[1], b[0] - a[0]), h = d < 32 ? heading(d) : t, y = h + wrap(t - h) * smooth(31, 32, d); return y + wrap(.95 + PI / 2 - y) * smooth(LASTM - 2.4, LASTM, s); }; // 往下走时脸朝哪边

// 脚底下最高的石头
const under = (x, y, yaw) => { const f = dir(yaw); let z = -99; for (const a of [-.150, -.075, 0, .075, .150]) for (const b of [-.055, .055]) z = Math.max(z, ground(x + f[0] * a - f[1] * b, y + f[1] * a + f[0] * b)); return z; };
const ARC = 28;
function plan(from, to, y0, y1, low) { // low:原地挪脚,身子前面是空的,脚从那边绕一点 // 一次迈步:像一根绷紧的线,从起点拉过每一道台阶边,落到终点
  const dy = wrap(y1 - y0), P = [], c = from[2] > to[2] + .05 ? [0, .84] : from[2] < to[2] - .05 ? [.16, 1] : [0, 1], go = Array.from({ length: ARC + 1 }, (_, i) => clamp((i / ARC - c[0]) / (c[1] - c[0]))); // 下楼时先到位再放下,上楼时先抬起再往前
  for (let i = 0; i <= ARC; i++) { const u = i / ARC, e = mix(go[i], go[i] * go[i] * (3 - 2 * go[i]), .5), b = low ? 4 * e * (1 - e) : 0, x = mix(from[0], to[0], e) + b * (low?.[0] || 0), y = mix(from[1], to[1], e) + b * (low?.[1] || 0); P.push([u, i === 0 ? from[2] : i === ARC ? to[2] : (go[i] < .04 ? from[2] : go[i] > .96 ? to[2] : Math.min(under(x, y, y0 + dy * u), Math.max(from[2], to[2]))) + (low ? .035 : .030)]); }
  if (low) P[ARC >> 1][1] = Math.max(P[ARC >> 1][1], Math.max(from[2], to[2]) + .06);
  const H = []; for (const q of P) { while (H.length > 1) { const [a, b] = H.slice(-2); if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= 0) H.pop(); else break; } H.push(q); }
  const z = P.map(([u]) => { let i = 1; while (i < H.length - 1 && H[i][0] < u) i++; const a = H[i - 1], b = H[i]; return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); }); let r = z.slice(); for (let n = 0; n < 5; n++) r = r.map((v, i) => (i && i < ARC ? Math.max((r[i - 1] + 2 * v + r[i + 1]) / 4, P[i][1] - .015) : v));
  return { from, to, y0, dy, go, low, z: r };
}
const fly = (q, u) => { const h = u * u * (3 - 2 * u) * .55 + u * .45, i = Math.min(ARC - 1, Math.floor(h * ARC)), k = h * ARC - i; const g = mix(q.go[i], q.go[i + 1], k), e = mix(g, g * g * (3 - 2 * g), .5); const b = q.low ? 4 * e * (1 - e) : 0; return [mix(q.from[0], q.to[0], e) + b * (q.low?.[0] || 0), mix(q.from[1], q.to[1], e) + b * (q.low?.[1] || 0), mix(q.z[i], q.z[i + 1], k)]; };

export function walker() {
  const g = { feet: [], s: 0, face: 0, faceV: 0, sway: 0, z: 0, zv: 0, arm: 0, go: 0, last: 0, hem: 0, idle: 0, xy: [0, 0], v: 0, tilt: 0 };
  const seat = (m, side, yaw) => { const f = dir(yaw), c = SPOT[m]; return [c[0] + f[1] * side * SIDE, c[1] - f[0] * side * SIDE, c[2]]; };
  g.put = (m) => { const yaw = course(m); g.feet = [1, -1].map((side) => ({ side, m, p: seat(m, side, yaw), yaw, lift: 0, u: 1, T: .3, q: null })); Object.assign(g, { s: m, face: 0, faceV: 0, sway: 0, zv: 0, arm: 0, go: 0, v: 0, tilt: 0, mean: m, flow: null }); g.yaw = yaw; { const c = along(m), f = dir(yaw); g.xy = [c[0] - f[0] * MID, c[1] - f[1] * MID]; } g.z = SPOT[m][2] + HIP; g.hem = 0; };
  /** want 镜头走到第几个落脚点(连续),goal 这一站的落脚点,rate 每秒几步 */
  g.step = (want, goal, rate, dt) => {
    if (!g.feet.length || Math.abs(want - g.s) > 9) g.put(Math.round(clamp(want, 0, LASTM)));
    const [R, L] = g.feet, busy = g.feet.find((q) => q.q), lo = Math.min(R.m, L.m), hi = Math.max(R.m, L.m), way = goal > hi ? 1 : goal < lo ? -1 : 0, up = way < 0 || (goal < hi && goal <= lo && hi !== lo && g.face > 1.6) || (way === 0 && lo !== hi && g.dir < 0 && goal <= lo); g.dir = way || g.dir || 1;
    // 往回走先转过身来;到了再转回去看着井里
    const face = up ? PI : 0, w = 7.2; g.faceV += ((face - g.face) * w * w - 2 * w * g.faceV) * dt; g.face = clamp(g.face + g.faceV * dt, 0, PI); const off = Math.abs(face - g.face);
    const yawAt = (s) => course(s) + (face > 1 ? PI : 0);
    if (!busy) {
      let f = null, to = 0, yaw = 0, turnStep = false; const mean = (R.m + L.m) / 2;
      if (way && off < 1.1) { const sg = way, back = sg > 0 ? (R.m === L.m ? null : R.m < L.m ? R : L) : (R.m === L.m ? null : R.m > L.m ? R : L), foot = back || (g.last === R.side ? L : R), lead = sg > 0 ? hi : lo; if ((want - mean) * sg > .12) { f = foot; to = lead + sg; yaw = yawAt(to); } }
      else if (R.m !== L.m) { const keep = way ? (way > 0 ? hi : lo) : goal, back = R.m === keep ? L : R; { f = back; to = back === R ? L.m : R.m; yaw = way ? back.yaw : yawAt(to); } } // 收步,并拢站稳
      if (!f && R.m === L.m) { const t = course(R.m) + g.face, e = g.feet.map((q) => Math.abs(wrap(t - q.yaw))), far = course(R.m) + face, i = e[0] >= e[1] ? 0 : 1; if (e[i] > .45 || (off < .25 && Math.abs(wrap(far - g.feet[i].yaw)) > .06)) { f = g.feet[i]; to = f.m; const r = wrap(far - f.yaw), q = Math.abs(r) > 2.2 ? (face > 1 ? 1 : -1) * Math.abs(r) : r; yaw = f.yaw + clamp(q, -1.7, 1.7); turnStep = true; } } // 原地转身:一脚一脚挪
      if (f) { f.q = plan(f.p, seat(to, f.side, yaw), f.yaw, yaw, turnStep && dir(course(to)).map((x) => x * .10)); f.u = 0; f.m0 = f.m; f.m = to; f.y1 = yaw; f.up = to < f.m0; const late = clamp(Math.abs(want - mean) - .55, 0, 1); f.T = turnStep ? .26 : clamp(.84 / Math.max(rate, .1), .25, .40) * (1 - .30 * late); g.last = f.side; }
    }
    let mean = 0; for (const q of g.feet) { if (q.q) { q.u = Math.min(1, q.u + dt / q.T); q.p = fly(q.q, q.u); q.yaw = q.q.y0 + q.q.dy * smooth(.1, .9, q.u); mean += mix(q.m0, q.m, q.u); if (q.u >= 1) { q.p = q.q.to; q.yaw = q.y1; q.q = null; } } else mean += q.m; } mean /= 2;
    const air = g.feet.find((q) => q.q), hold = air && (air === R ? L : R), moving = air ? 1 : 0; g.go += (Math.max(moving, clamp(rate / 1.2)) * (hi === lo && !air ? 0 : 1) - g.go) * (1 - Math.exp(-dt * 7));
    // 脚跟:落地前脚尖先够下去,身子过去以后脚跟先离地。脚尖那一点始终不动
    for (const q of g.feet) { const other = q === R ? L : R; let t = 0; if (q.q) t = mix(.42, q.up || q.m === q.m0 ? .0 : .26, smooth(.05, .5, q.u)) * (q.m === q.m0 ? .4 : 1); else if (other.q && other.m !== other.m0) t = (other.up ? .25 : .34) * smooth(.45, 1, other.u) * ((other.m - q.m) * (other.up ? -1 : 1) > 0 ? 1 : 0); else if (!other.q && (other.m - q.m) * (g.dir || 1) > 0) t = g.dir < 0 ? .36 : .42; q.lift += (t - q.lift) * (1 - Math.exp(-dt * (q.q ? 16 : t > q.lift ? 14 : 20))); }
    // 骨盆:跟着镜头匀速往前,但不离开两只脚
    g.v += ((mean - (g.mean ?? mean)) / Math.max(dt, 1e-4) - g.v) * (1 - Math.exp(-dt * 6)); g.mean = mean; const pull = g.v / 13, lag = want - mean, sT = mean + .30 * Math.tanh(lag / .30) + clamp(pull, -.25, .25), e = 1 - Math.exp(-dt * 13); g.s += (sT - g.s) * e; const yaw = course(g.s) + g.face, f = dir(yaw), r = [f[1], -f[0]];
    g.sway += ((hold ? hold.side : 0) * .035 * S - g.sway) * (1 - Math.exp(-dt * 7)); const c = along(g.s); const back = MID - .05 * g.go * (1 - .5 * smooth(1.2, 2.6, g.face)); g.xy = [c[0] - f[0] * back + r[0] * g.sway, c[1] - f[1] * back + r[1] * g.sway]; g.yaw = yaw;
    let sp = 0; for (const q of g.feet) { const df = dir(q.yaw); sp += q.side * (q.p[0] * f[0] + q.p[1] * f[1]); } g.arm += (clamp(sp / .62, -1, 1) - g.arm) * (1 - Math.exp(-dt * 10));
  };
  const ankle = (q) => { const f = dir(q.yaw), l = MID + (TOE - MID) , c = Math.cos(q.lift), s = Math.sin(q.lift), toe = add(q.p, [f[0], f[1], 0], TOE - MID); return { toe: [toe[0], toe[1], toe[2] + .031 * S], an: [toe[0] - f[0] * TOE * c, toe[1] - f[1] * TOE * c, toe[2] + ANK + TOE * s] }; };
  /** 把 lib 里的人摆到台阶上。lean, ld:俯看的镜头里,上身朝画面上方斜一点 */
  g.pelvis = (dt, lean, ld) => {
    const f = dir(g.yaw), r = [f[1], -f[0], 0], sink = Math.sin(lean) * .84 * S, base = [g.xy[0] + ld[0] * sink, g.xy[1] + ld[1] * sink]; let z = 99, hard = 99;
    const std = mix(.9935, .985, g.go); for (const q of g.feet) { const lim = q.q && q.m !== q.m0 ? mix(std, .945, smooth(.1, .5, q.u) * smooth(1.3, 1, q.u)) : std, a = ankle(q).an, h = [base[0] + r[0] * q.side * .07 * S, base[1] + r[1] * q.side * .07 * S], d2 = (h[0] - a[0]) ** 2 + (h[1] - a[1]) ** 2, t = a[2] + Math.sqrt(Math.max(.04, (lim * REACH) ** 2 - d2)); hard = Math.min(hard, a[2] + Math.sqrt(Math.max(.03, (mix(.999, .986, g.go) * REACH) ** 2 - d2))); const k = .05, m = clamp(.5 + .5 * (t - z) / k); z = z > 90 ? t : mix(t, z, m) - k * m * (1 - m); }
    if (!dt) { g.z = z; g.zv = 0; } else { const w = 27, n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) { g.zv += ((z - g.z) * w * w - 2 * w * g.zv) * dt / n; g.z += g.zv * dt / n; } if (g.z > hard) { g.z = hard; g.zv = Math.min(g.zv, 0); } }
    g.base = base; return [base[0], base[1], g.z - HIP];
  };
  g.dress = (fig, lean, ld, dt = 0) => {
    const f = [...dir(g.yaw), 0], r = [f[1], -f[0], 0], P = [g.base[0], g.base[1], g.z], up = [0, 0, 1];
    if (lean > .001) { const c = Math.cos(lean), s = Math.sin(lean); for (let i = 0; i < fig.length; i += 4) { const x = fig[i] - P[0], y = fig[i + 1] - P[1], z = fig[i + 2] - P[2], a = x * ld[0] + y * ld[1], b = a * c + z * s; fig[i] += ld[0] * (b - a); fig[i + 1] += ld[1] * (b - a); fig[i + 2] = P[2] - a * s + z * c; } }
    // 长袍:一件垂着的直身袍子,从腰到下摆是直的,长短不变。膝盖在里面,只让前片顶出一点点;下摆晚半拍跟着腿前后摆
    const climb = smooth(1.2, 2.6, g.face), waist = (h, y) => [0, 1, 2].map((i) => P[i] + f[i] * y * S + (i === 2 ? h * S : 0)), t = .16 * g.go * (1 - 2 * climb), nz = unit([f[0] * Math.sin(t), f[1] * Math.sin(t), Math.cos(t)]), hem = dot(P, nz) - (.40 - .02 * g.go) * S; fig.hem = [...nz, hem];
    const want = []; for (const q of g.feet) {
      const at = q.side > 0 ? 7 : 11, { an, toe } = ankle(q), hip = add(P, r, q.side * .07 * S), v = add(an, hip, -1), l = Math.min(len(v), .9995 * REACH), w = unit(v), a = (A * A + l * l - B * B) / (2 * l), h = Math.sqrt(Math.max(0, A * A - a * a)), fd = [...dir(g.yaw + .5 * clamp(wrap(q.yaw - g.yaw), -1.6, 1.6)), 0], n = unit(add(fd, w, -dot(fd, w))), kn = add(add(hip, w, a), n, h);
      const hk = dot(kn, nz) - hem, ha = dot(an, nz) - hem, u = hk > .03 && ha < hk ? clamp((hk - .03) / (hk - ha), 0, .8) : 0, top = kn.map((x, i) => mix(x, an[i], u)); want.push([dot(add(top, P, -1), f), dot(add(kn, P, -1), f)]); q.knee = kn; q.bend = Math.acos(clamp((A * A + B * B - l * l) / (2 * A * B), -1, 1)); // 小腿只画袍子外面那一截
      fig.set([...top, mix(.064, .042, u) * S, ...an, .042 * S], at * 8); const heel = add(an, unit(add(toe, an, -1)), .02 * S); fig.set([...heel.map((x, i) => (i === 2 ? x - .005 * S * Math.cos(q.lift) : x)), .040 * S, ...toe, .031 * S], (at + 1) * 8);
    }
    const push = want.map(([shin, knee]) => Math.max(clamp(shin * .45, -.10, .13), clamp(knee - mix(.145, .115, climb), -.10, mix(.21, .31, climb))) * g.go); if (!g.flow || !dt) g.flow = push.map((x) => [x, 0]); else { const w = 20, n = Math.max(1, Math.ceil(dt * 120)); push.forEach((x, i) => { const q = g.flow[i]; for (let k = 0; k < n; k++) { q[1] += ((x - q[0]) * w * w - 2 * w * q[1]) * dt / n; q[0] += q[1] * dt / n; } }); }
    const end = (y, side, z) => [0, 1, 2].map((i) => P[i] + f[i] * y + r[i] * side * S + (i === 2 ? z * S : 0)), Q = (i, a, ra, b, rb) => fig.set([...a, ra * S, ...b, rb * S], i * 8), [a, b] = g.flow.map((q) => q[0]);
    const lead = (a + b) / 2 + Math.hypot(a - b, .03) / 2; Q(4, waist(.26, 0), .124, end(-clamp(lead * .55 - .01, -.02, .065) * g.go * (1 - .7 * climb), 0, -.46), .196); /* 前片往前时后片往后让一点,整件袍子的中线才是竖直的 */ Q(5, waist(.18, .01), .118, end(a, .02, -.44), .176); Q(6, waist(.18, .01), .118, end(b, -.02, -.44), .176);
    return P;
  };
  return g;
}
