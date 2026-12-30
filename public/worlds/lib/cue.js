/**
 * 操作提示:像游戏那样,用光标和一次示范告诉人这里能做什么。画面里没有文字。
 *
 * 九域共用一套光标,学会一次,到哪一域都认得。圆点、圆圈、线宽、快慢处处相同,只有动作标记不同:
 *   hold  按住   圈外多一道浅圈,按下去两圈合在一起,从正上方顺时针填满
 *   tap   点一下 圈外四道短线,往外散
 *   drag  拖     一支箭头,指着该去的方向
 *   brush 拂     左右各一个尖角
 *   still 停住   圈断成三段,停得越久合得越拢
 *   again 再来   圈变成一个绕回来的箭头
 * 圈是一枚小月亮(和网站的光标同一枚):平时是月牙,亮的一边朝移动的方向,停下来转回左上;能动手、按下去时变满圆。
 * 圆点永远是指针的准确位置。粗线永远是进度。指着能动的东西,圈会张开一点;按下去,圈会收一下再弹回来。
 * 示范:没人动手的时候,画面里那圈光自己做一遍动作,画面跟着给一点反应。人一动手它就让开,学会了就不再出现。
 *
 * 每一域只写 cue(R):{ kind: hold|tap|drag|brush|still|again|none, k: 进度 0–1, hot: 指着能动的东西, at: 示范放在底图的哪里, to: 拖到哪里 }
 */
const TAU = Math.PI * 2, UP = -Math.PI / 2, KINDS = ['hold', 'tap', 'drag', 'brush', 'still', 'again'], SZ = 184, MID = SZ / 2;
const RING = 17, HOT = 3, HELD = 22, PRESSED = 14, TOUCH = 48, LINE = 1.8, FILL = 3.6; // 全套只有这几个尺寸
const INK = '20,26,70', WHITE = '255,255,255', GOLD = '255,226,146', PALE = '92,152,236', LIT = -Math.PI * .75; // 深描边:亮底上靠它看清
const to = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function sprite() {
  const el = document.createElement('canvas'); el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;left:0;top:0;width:${SZ}px;height:${SZ}px;pointer-events:none;will-change:transform;opacity:1;display:block;touch-action:none;transition:none;visibility:hidden`; document.body.append(el);
  return { el, g: el.getContext('2d'), w: Object.fromEntries(KINDS.map((k) => [k, 0])), a: 0, r: RING, rv: 0, d: 2.8, k: 0, ka: 0, on: 0, hot: 0, hint: 0, ox: 0, oy: 0, x: 0, y: 0, dir: 0, jig: 0, big: 0, rip: [], la: LIT, full: 0, t: 0, seen: false };
}
function draw(s, warm, calm) {
  const el = s.el, g = s.g, d = Math.min(devicePixelRatio || 1, 2), n = Math.round(SZ * d); if (s.a < .004) { if (s.seen) { el.style.visibility = 'hidden'; s.seen = false; } return; }
  if (el.width !== n) el.width = el.height = n; if (!s.seen) { el.style.visibility = 'visible'; s.seen = true; }
  el.style.transform = `translate3d(${(s.x - MID).toFixed(2)}px,${(s.y - MID).toFixed(2)}px,0)`;
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, SZ, SZ); g.lineCap = 'round'; g.lineJoin = 'round';
  // 每一笔都是一样的画法:先深色描边,把中间挖空,再画亮线。淡下去的时候芯子还是白的,不会发灰
  const line = (path, a, w = LINE, col = WHITE) => { a *= s.a; if (a < .006) return; a = Math.min(1, a); g.beginPath(); path(); for (const [c, ww, op] of [[`rgba(${INK},${a * .66})`, w + 2.2, 'source-over'], ['#000', w - .3, 'destination-out'], [`rgba(${col},${a})`, w, 'source-over']]) { g.globalCompositeOperation = op; g.lineWidth = ww; g.strokeStyle = c; g.stroke(); } g.globalCompositeOperation = 'source-over'; };
  const cx = MID + s.ox, cy = MID + s.oy, r = Math.max(4, s.r), W = s.w, T = s.t, lit = .88 + .12 * Math.max(s.hot, s.on), hint = s.hint * (1 - s.on), cyc = (T / 1.7) % 1, beat = calm ? .35 : cyc;
  const ring = (R, a0 = 0, a1 = TAU) => () => g.arc(cx, cy, R, a0, a1), P = (a, R) => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
  const moon = (R, a) => { a = Math.min(1, a * s.a); if (a < .006) return; const f = s.full, th = 1.6 - .5 * f, sh = 1.65 * (1 - f) + .1 * f;
    g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.lineWidth = 3.4; g.strokeStyle = `rgba(${INK},${a * .5})`; g.stroke(); g.lineWidth = 1; g.strokeStyle = `rgba(${WHITE},${a * (.4 + .3 * f)})`; g.stroke();
    g.beginPath(); g.arc(cx, cy, R + .8, 0, TAU); g.arc(cx - Math.cos(s.la) * sh, cy - Math.sin(s.la) * sh, Math.max(.5, R + .8 - th), 0, TAU, true); g.shadowColor = `rgba(200,184,255,${a * .9})`; g.shadowBlur = (4 + 5 * f) * d; g.fillStyle = `rgba(${WHITE},${a})`; g.fill('evenodd');
    const o = calm ? -.9 : T * (.7 + 1.6 * f), q = 2.8 + f, b = a * (1 - Math.max(W.tap, W.drag, W.brush)), sx = cx + Math.cos(o) * (R + 7), sy = cy + Math.sin(o) * (R + 7); g.beginPath(); for (let i = 0; i < 8; i++) { const e = i * TAU / 8, l = i % 2 ? q * .3 : q; g.lineTo(sx + Math.cos(e) * l, sy + Math.sin(e) * l); } g.closePath(); g.fillStyle = `rgba(${WHITE},${b})`; g.fill(); g.shadowBlur = 0; };
  const whole = 1 - Math.max(W.still, W.again), k = Math.min(1, s.k), arc = (a) => (a > .004);

  // hold:外圈就是要填满的那一圈
  if (W.hold > .02) { const gap = 7 * (1 - s.on); line(ring(r + gap), W.hold * (.55 - .05 * s.on)); if (!calm && hint > .02) line(ring(r + 7 + 13 * (1 - sm(0, .72, cyc))), W.hold * hint * .8 * sm(0, .22, cyc) * (1 - sm(.68, .95, cyc))); }
  // 圈
  if (whole > .02) moon(r, whole * lit * (1 - W.hold * s.on * .55));
  // still:三段,越停越拢
  if (W.still > .02) { const open = .66 * (1 - k), spin = calm ? 0 : T * .22; for (let i = 0; i < 3; i++) { const j = calm ? 0 : s.jig, a = UP + spin + i * TAU / 3 + j * .22 * Math.sin(T * 23 + i * 2.1), jr = r + j * 3.5 * Math.sin(T * 27 + i * 2.4); line(() => g.arc(cx, cy, jr, a + open / 2, a + TAU / 3 - open / 2), W.still * lit); } }
  // again:绕回来的箭头
  if (W.again > .02) { const a0 = UP + .62, a1 = UP + TAU - .30, [x, y] = P(a1, r), q = a1 + Math.PI / 2 + .18, l = 7; line(() => { g.arc(cx, cy, r, a0, a1); for (const e of [-1, 1]) { g.moveTo(x, y); g.lineTo(x - Math.cos(q + e * .68) * l, y - Math.sin(q + e * .68) * l); } }, W.again * lit); }
  // tap:四道短线
  if (W.tap > .02) { const o = r + 5 + 1.5 * s.hot + 2.5 * hint * Math.sin(Math.PI * sm(0, .8, beat)) - 4 * s.on, l = 4.5 + 1.5 * s.hot; line(() => { for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * TAU / 4; g.moveTo(...P(a, o)); g.lineTo(...P(a, o + l)); } }, W.tap * lit * (1 - .6 * s.on)); if (!calm && hint > .02) line(ring(r + 18 * sm(0, .9, cyc)), W.tap * hint * .65 * sm(0, .08, cyc) * (1 - sm(.12, .92, cyc))); }
  // drag / brush
  const slide = calm ? 1.5 : 4 * (.5 - .5 * Math.cos(T * 3.4)), head = (a, R, l) => { const [x, y] = P(a, R); for (const e of [-1, 1]) { g.moveTo(x - Math.cos(a + e * .72) * l, y - Math.sin(a + e * .72) * l); g.lineTo(x, y); } };
  if (W.drag > .02) line(() => { const R = r + 17 + slide * (1 - .5 * s.on); g.moveTo(...P(s.dir, r + 6)); g.lineTo(...P(s.dir, R)); head(s.dir, R, 7); }, W.drag * lit);
  if (W.brush > .02) line(() => { for (const e of [0, Math.PI]) head(s.dir + e, r + 10 + slide, 7); }, W.brush * lit);
  // 进度:粗线,正上方开始,顺时针
  if (s.ka > .01 && arc(k)) line(ring(r, UP, UP + TAU * k), s.ka, FILL, warm ? GOLD : PALE);
  // 按下、点中时散出去的一圈
  for (const q of s.rip) { const e = 1 - Math.pow(1 - q.t, 2.4); line(() => g.arc(MID + q.x, MID + q.y, 8 + 34 * e, 0, TAU), (1 - q.t) * .8); }
  // 圆点:准确位置
  g.beginPath(); g.arc(MID, MID, s.d + 1.5, 0, TAU); g.fillStyle = `rgba(${INK},${.70 * s.a})`; g.fill(); g.beginPath(); g.arc(MID, MID, s.d, 0, TAU); g.fillStyle = `rgba(255,255,255,${Math.min(1, s.a * 1.15)})`; g.fill();
}

export function cues(R, def) {
  const cv = R.cv, me = sprite(), ghost = sprite(), demo = R.demo = { on: false, press: false, u: .5, v: .5, t: 0, n: 0, kind: '' }; let gt = -1.1, loops = 0, held = 0, hot = false, kind0 = '', px = 0, py = 0, was = false, touch = false;
  R.hot = (v) => { hot = v; }; R.learned = false;
  const at = (box, u, v) => [box.left + (u - R.view[0]) / R.view[2] * box.width, box.top + (v - R.view[1]) / R.view[3] * box.height];
  const tune = (s, dt, q) => { // 所有状态都平滑过渡,没有突变
    s.t += dt; s.a = to(s.a, q.show ? q.a ?? 1 : 0, q.show ? 9 : 7, dt); for (const k of KINDS) s.w[k] = to(s.w[k], q.kind === k ? 1 : 0, 9, dt);
    s.on = to(s.on, q.on ? 1 : 0, q.on ? 15 : 8, dt); s.hot = to(s.hot, q.hot ? 1 : 0, 10, dt); s.hint = to(s.hint, q.hint ? 1 : 0, 4, dt); s.k = to(s.k, q.k || 0, 14, dt); s.ka = to(s.ka, q.k > .01 && (q.on || q.keep || s.k > .03) ? 1 : 0, 8, dt); s.jig = to(s.jig, q.jig || 0, 10, dt);
    const goal = q.big ? TOUCH * (q.on ? 1 : .9) : q.on ? (q.kind === 'hold' ? HELD : PRESSED) : RING + HOT * (q.hot ? 1 : 0); // 圈是一根弹簧:按下收一下,松开弹回来
    if (R.calm) { s.r = to(s.r, goal, 14, dt); s.rv = 0; } else { const w = 21; s.rv += ((goal - s.r) * w * w - 1.36 * w * s.rv) * dt; s.r += s.rv * dt; }
    s.d = to(s.d, q.on ? 3.6 : 2.8, 14, dt); s.full = to(s.full, q.on || q.hot ? 1 : 0, 9, dt);
    { const go = Math.hypot(s.ox, s.oy) > 2.5, e = (go ? Math.atan2(-s.oy, -s.ox) : LIT) - s.la; s.la += Math.atan2(Math.sin(e), Math.cos(e)) * (1 - Math.exp(-dt * (go ? 7 : 2.6))); }
    if (q.dir !== undefined) { const e = Math.atan2(Math.sin(q.dir - s.dir), Math.cos(q.dir - s.dir)); s.dir += e * (1 - Math.exp(-dt * 8)); } for (const p of s.rip) p.t += dt / .7; s.rip = s.rip.filter((p) => p.t < 1);
  };
  const place = (s, x, y, dt, lag) => { const dx = x - s.x, dy = y - s.y; if (s.a < .02) { s.ox = s.oy = 0; } else { s.ox -= dx; s.oy -= dy; } s.x = x; s.y = y; const e = Math.exp(-dt * lag), l = Math.hypot(s.ox * e, s.oy * e), m = l > 11 ? 11 / l : 1; s.ox *= e * m; s.oy *= e * m; }; // 圈慢半拍跟上来,但圆点始终在圈里
  const press = (s) => { s.rip.push({ x: 0, y: 0, t: 0 }); if (!R.calm) s.rv -= 210; };

  return (dt) => {
    const c = def.cue?.(R) || { kind: 'none' }, box = cv.getBoundingClientRect(), p = R.ptr, on = R.down || R.keys; if (c.hot !== undefined) hot = c.hot;
    if (c.kind !== kind0) { kind0 = c.kind; gt = Math.min(gt, -.9); }
    held = on ? held + dt : 0; if (c.kind === 'hold' && held > .7) R.learned = true;
    // 光标
    const real = p && !R.demoOnly; touch = p ? p.type === 'touch' : touch; const showMe = !!real && c.kind !== 'none' && (!touch || R.down);
    cv.style.cursor = showMe && !touch ? 'none' : ''; if (real) { px = box.left + p.x * box.width; py = box.top + p.y * box.height; } place(me, px, py, dt, 15);
    if (on && !was && real) press(me); was = on;
    tune(me, dt, { show: showMe, a: demo.on ? .5 : 1, kind: c.kind, on: R.down, hot: hot && !R.down, hint: !R.learned || R.idle > 5, k: c.k, keep: c.keep, dir: c.dir, jig: c.jig, big: touch });
    // 示范。人在动就让开;键盘按着时,进度圈显示在示范的位置
    R.cueAt = c.at; const a0 = c.at || [.5, .5], act = c.kind !== 'none', free = act && !on && !(c.kind === 'again' && showMe) && (!p || R.idle > (R.learned ? 14 : 3.2)) && (!R.learned || c.kind === 'again' ? R.idle > (c.kind === 'again' ? 3 : 0) : R.idle > 14);
    if (R.keys && act) { if (!demo.key) press(ghost); demo.key = true; gt = -1; demo.on = demo.press = false; const [x, y] = at(box, ...a0); place(ghost, x, y, dt, 15); tune(ghost, dt, { show: true, kind: c.kind, on: true, k: c.k, dir: c.dir }); }
    else if (!free || R.state) { demo.key = false; demo.on = demo.press = false; gt = -.6; loops = R.idle < .2 ? 0 : loops; tune(ghost, dt, { show: false, kind: c.kind, k: 0, dir: c.dir }); }
    else {
      demo.key = false; gt += dt; const L = { hold: 4.0, tap: 2.3, drag: 3.6, brush: 3.8, still: 5.2, again: 2.6 }[c.kind] || 3; let [u, v] = a0, down = false, k = 0, jig = 0, show = gt > 0 && gt < L - .35; const T = gt;
      if (c.kind === 'hold') { down = T > .8 && T < 3.3; k = down ? sm(.8, 3.2, T) : 0; }
      if (c.kind === 'tap' || c.kind === 'again') down = T > 1.05 && T < 1.35;
      if (c.kind === 'drag' && c.to) { const e = sm(.9, 2.9, T); u += (c.to[0] - u) * e; v += (c.to[1] - v) * e; down = T > .7 && T < 3.0; }
      if (c.kind === 'brush') { const e = sm(.5, 3.2, T), sw = c.sweep || [.07, .012]; u += sw[0] * Math.sin(e * TAU * 1.25); v += sw[1] * Math.cos(e * TAU * .625) - sw[1]; }
      if (c.kind === 'still') { const j = 1 - sm(.5, 1.7, T); u += (.016 * Math.sin(T * 9) + .010 * Math.sin(T * 14.3)) * j; v += .016 * Math.cos(T * 11) * j; jig = j * .8; k = sm(1.7, 4.4, T); }
      if (R.calm) { [u, v] = a0; down = false; jig = 0; }
      demo.tap = down && !demo.press && c.kind !== 'hold'; if (down && !demo.press) press(ghost);
      demo.on = show; demo.press = down && !R.calm; demo.u = u; demo.v = v; demo.t = T; demo.kind = c.kind; if (demo.tap) def.demo?.(R, demo);
      const [x, y] = at(box, u, v); if (ghost.a < .02) { ghost.x = x; ghost.y = y; } place(ghost, x, y, dt, 16); tune(ghost, dt, { show, kind: c.kind, on: down, hot: true, hint: !down, k, dir: c.dir, jig });
      if (gt > L) { gt = -Math.min(9, 1.4 + 1.5 * loops++); demo.n++; }
    }
    draw(me, def.warm !== false, R.calm); draw(ghost, def.warm !== false, R.calm);
  };
}
