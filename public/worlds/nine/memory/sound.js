/**
 * 梦循塔的声音「划掉的旋律」。全部现场合成,没有录音,也没有音频文件,不联网。
 *
 * 往下落的时候,和弦一直三度三度往下走,永远落不到底,而且每个和弦都缺同一个音:A。那个 A 就是还热着的那一页,离它越近越清楚。
 * 纸上有一段旋律,被划掉的音只剩闷闷的一下;擦掉一点,就有一个音重新响起来。擦干净,旋律完整了,小人带着它一级一级往上飞,到天窗那一刻落在 D 上。
 *
 * const S = sound();            // 不带按钮;在点击里调用 S.start()
 * const S = sound(R);           // 带右下角的小喇叭,和「渊」那件一样
 * S.set({ phase, near, rub, left, tour, rise, found, pan });   // 每帧
 * S.hit('turn' | 'no' | 'take' | 'wake' | 'land', v = 1);
 */
const BEAT = 9.4 / 12, E = BEAT / 2; // 飞行 9.4 秒正好 4 小节 3/4 拍,约 77 拍/分;E 是一个八分音符

// ── 音(MIDI 编号,62 = D4)──
const FALL = [ // 没有一个和弦里有 A
  { pad: [59, 62, 66, 73], pool: [86, 85, 83, 78, 76, 74, 71, 66] },  // Bm9
  { pad: [55, 62, 66, 71], pool: [86, 83, 79, 78, 74, 71, 67, 62] },  // Gmaj7
  { pad: [52, 59, 62, 66], pool: [83, 79, 78, 76, 74, 71, 67, 64] },  // Em9
  { pad: [54, 61, 64, 71], pool: [85, 83, 78, 76, 73, 71, 66, 64] },  // F#m7(11),没有三音 A
];
const RUB = [{ pad: [55, 62, 66, 71] }, { pad: [52, 59, 62, 67] }, { pad: [57, 62, 64, 71] }]; // Gmaj7、Em7、A7sus 的样子,一直不解决
const TUNE = [[0, 69], [1, 74], [2, 76], [3, 78], [5, 76], [6, 81], [8, 78], [9, 76], [10, 71], [11, 74]], LOOP = 12; // 划掉的那段旋律:[第几个八分音符, 音]
const FLY = [ // 低音 G A B C# → D,一级一级往上
  { pad: [55, 62, 66, 71], arp: [55, 62, 67, 71, 74, 78], cell: [69, 74, 76, 78] },
  { pad: [57, 64, 69, 73], arp: [57, 64, 69, 73, 76, 81], cell: [71, 76, 78, 81] },
  { pad: [59, 66, 69, 74], arp: [59, 66, 69, 74, 78, 81], cell: [74, 78, 81, 83] },
  { pad: [61, 64, 69, 76], arp: [61, 64, 69, 71, 76, 81], cell: [76, 81, 83, 85] },
];
const LIGHT = { pad: [50, 57, 62, 66, 69, 76], pool: [74, 76, 78, 81, 86] };
const HOLD = [LIGHT, { pad: [55, 62, 66, 69, 74], pool: [71, 74, 78, 81, 83] }, { pad: [54, 57, 62, 69, 76], pool: [69, 74, 76, 81, 86] }, { pad: [55, 59, 64, 69, 74], pool: [71, 74, 76, 79, 83] }]; // D6/9、Gmaj9、D/F#、G6/9
const FLOORS = [8, 12, 16, 20, 24, 28, 32, 36]; // 书架一层层亮

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export function sound(R = null, opt = {}) {
  const rnd = opt.random || Math.random;
  let ac = opt.ctx || null, on = false, kit = null, G = null, building = null, last = {}, state = null, seenAt = 0, asleep = false, napping = 0;
  let phase = null, since = 0, grid = 0, step = 0, chord = null, pads = [], list = [], cur = 0, t0 = 0, took = -9, woke = -9, landed = false, lit = -1, back = 0, bell = 0, holdAt = 0, idle = 0, sung = 0, nextTune = 0, turnAt = -9, foldAt = -9, pages = [];

  // ── 声音通道 ──
  const wire = () => {
    const c = ac, node = (g, to) => { const x = c.createGain(); x.gain.value = g; if (to) x.connect(to); return x; };
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = .006; comp.release.value = .28; const post = node(.55, c.destination); comp.connect(post);
    const out = node(0, comp), low = c.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 95; low.Q.value = .5; low.connect(out);
    const room = c.createConvolver(); room.normalize = false; room.buffer = buf(kit.room); const wet = node(1, low); room.connect(wet);
    const bus = (dry, send) => { const g = node(1); g.connect(node(dry, low)); if (send) g.connect(node(send, room)); return g; };
    const tone = c.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 1500; tone.Q.value = .3; tone.connect(bus(.85, .34));
    G = { out, tone, pad: node(.18, tone), harp: bus(.86, .42), glass: bus(.42, .62), paper: bus(.80, .16) };
    const loop = (b, to) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(to); s.start(); return s; };
    { // 热着的那一页:很轻的一声 A,像有人含着嘴哼
      const pan = c.createStereoPanner(), open = c.createBiquadFilter(), breath = node(.8), lv = node(0); open.type = 'lowpass'; open.frequency.value = 500; open.Q.value = .4; open.connect(breath); breath.connect(lv); lv.connect(pan); pan.connect(bus(.9, .45));
      const wave = c.createPeriodicWave(new Float32Array(8), new Float32Array([0, .55, 1, .20, .34, .08, .10, .03])), vib = c.createOscillator(), dep = node(3.2); vib.frequency.value = 4.7; vib.connect(dep); vib.start();
      for (const d of [-2.2, 2.2]) { const o = c.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = 220; o.detune.value = d; dep.connect(o.detune); o.connect(open); o.start(); }
      const lfo = c.createOscillator(); lfo.frequency.value = .191; lfo.connect(node(.2, breath.gain)); lfo.start(); G.hum = { pan, open, lv }; // 和画面里那一页的明暗同一个快慢
    }
    { const lv = node(0), f = c.createBiquadFilter(), pan = c.createStereoPanner(); f.type = 'lowpass'; f.frequency.value = 1200; f.Q.value = .3; f.connect(lv); lv.connect(pan); pan.connect(G.paper); G.rub = { src: loop(kit.rub, f), f, lv, pan }; }
  };
  const buf = (chs) => { const b = ac.createBuffer(chs.length, chs[0].length, ac.sampleRate); chs.forEach((d, i) => b.copyToChannel(d, i)); return b; };
  const build = () => building || (building = baked(ac.sampleRate).then((k) => {
    kit = { ...k, harp: k.harp.map(([m, d]) => [m, buf([d])]), glass: k.glass.map(([m, d]) => [m, buf([d])]), cool: k.cool.map(([m, a, b]) => [m, buf([a, b])]), warm: k.warm.map(([m, a, b]) => [m, buf([a, b])]), tap: buf([k.tap]), flip: buf([k.flip]), rub: buf([k.rub]) };
    wire(); return true;
  }));

  // ── 乐器 ──
  const pick = (set, m) => set.reduce((a, b) => Math.abs(b[0] - m) < Math.abs(a[0] - m) ? b : a);
  const one = (b, rate, t, v, pan, to) => { t = Math.max(t, ac.currentTime + .004); const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; p.pan.value = clamp(pan, -1, 1); s.connect(g); g.connect(p); p.connect(to); s.start(t); s.onended = () => p.disconnect(); };
  const note = (kind, m, t, v, pan = 0) => { const [b, d] = pick(kit[kind], m); one(d, 2 ** ((m - b) / 12), t, v, pan, G[kind]); };
  const harp = (m, t, v, pan) => note('harp', m, t + (rnd() - .5) * .014, v * (.92 + rnd() * .16), pan), glass = (m, t, v, pan) => note('glass', m, t, v, pan);
  const tap = (t, v, pan = 0) => one(kit.tap, .86 + rnd() * .3, t, v, pan, G.paper), flip = (t, v, pan = 0) => one(kit.flip, .85 + rnd() * .3, t, v, pan, G.paper);
  /** 一个长音。warm 0 是冷的玻璃,1 是人声;自己会收尾,也可以提前放开 */
  const long = (m, t, v, up, warm, pan, keep = 0, down = 1) => {
    const end = ac.createGain(), hs = []; end.gain.value = 1; const p = ac.createStereoPanner(); p.pan.value = pan; end.connect(p); p.connect(G.pad);
    for (const [k, w] of [['cool', Math.cos(warm * Math.PI / 2)], ['warm', Math.sin(warm * Math.PI / 2)]]) { if (w < .05) continue; const [b, d] = pick(kit[k], m), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = d; s.loop = true; s.playbackRate.value = 2 ** ((m - b) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * w * .55, t + up * .5); g.gain.linearRampToValueAtTime(v * w, t + up); s.connect(g); g.connect(end); s.start(t, rnd() * d.duration * .9); hs.push(s); }
    let gone = false; const h = { off: (at, tc) => { if (gone) return; gone = true; end.gain.setTargetAtTime(0, at, tc); hs.forEach((s) => s.stop(at + tc * 8)); } }; if (hs[0]) hs[0].onended = () => p.disconnect(); if (keep) h.off(t + up + keep, down); return h;
  };
  const settle = (c, t, { up = 2.8, down = .9, warm = 0, v = 1 } = {}) => { pads.forEach((p) => p.off(t + .1, down)); pads = c.pad.map((m, i) => long(m, t, v * [.95, .85, .8, .62, .55, .42][i] * (m < 57 ? .8 : 1), up * (1 + i * .12), warm, (i % 2 ? 1 : -1) * (.12 + i * .11))); chord = c; };

  // ── 往下落 ──
  const falling = (n, t, s) => {
    if (n % 18 === 0) settle(FALL[(n / 18) % 4], t, { up: 3.2, down: 1.1, v: .85 });
    const pool = (FALL[Math.floor(n / 18) % 4]).pool, hush = 1 - .55 * s.near;
    [[14, 0], [18, 5], [22, 11]].forEach(([every, at], i) => { if (n % every === at && rnd() < .55 + .4 * hush) pages.push({ i: Math.floor(rnd() * 3) + (i === 2 ? 1 : 0), n: 3 + Math.floor(rnd() * 3), next: n, gap: i === 1 ? 1 : 2, v: .22 + rnd() * .12, pan: rnd() * 1.5 - .75, d: (rnd() - .5) * .2 }); }); // 三种不一样长的循环,凑不到一起,所以听不出重复
    for (const p of pages) if (p.next === n) { const m = pool[p.i]; if (m) (p.gap === 1 ? glass : harp)(m, t, p.v * hush, p.pan); p.i++; p.n--; p.v *= .84; p.pan += p.d; p.next += p.gap + (p.n === 1 ? 1 : 0); }
    pages = pages.filter((p) => p.n > 0 && p.next > n);
    if (s.near > .42 && n % 12 < 3 && back <= 0) { const q = TUNE[n % 12]; if (s.near > .42 + .16 * (n % 12)) harp(q[1], t, .13 + .16 * s.near, s.pan * .6); } // 靠近了,漏出旋律的开头
    if (back > 0) back--;
  };
  // ── 擦 ──
  const rubbing = (n, t, s) => {
    const k = n % LOOP, open = clamp((1 - s.left) / .84), many = Math.round(open * TUNE.length), round = Math.floor(n / LOOP);
    if (k === 0) settle(RUB[open > .5 ? 2 : round % 2], t, { up: 1.6, down: .7, warm: .25 + .6 * open, v: .85 + .2 * open });
    const stuck = n - idle > 26; if (stuck && round % 2) return; // 停手太久就少说一点
    const i = TUNE.findIndex((q) => q[0] === k); if (i < 0) return; if (i <= many) harp(TUNE[i][1], t, (stuck ? .28 : .46) + .08 * open, (i / 9 - .5) * .5); else tap(t, stuck ? .10 : .19, (i / 9 - .5) * .5);
  };
  const freed = (s, now) => { const many = Math.round(clamp((1 - s.left) / .84) * TUNE.length); while (sung < many && sung < TUNE.length) { bell = Math.max(bell + E / 2, grid - E + Math.ceil((now + .02 - (grid - E)) / (E / 2)) * (E / 2)); glass(TUNE[sung][1] + 12, bell, .17, (rnd() - .5) * .7); sung++; idle = step; } };
  // ── 小人醒了(3.35 秒),然后飞(9.4 秒)──
  const waking = () => { const L = [[0, (t) => settle(RUB[2], t, { up: 2.9, down: .8, warm: .9, v: 1.05 })], [.05, (t) => harp(69, t, .34, 0)]]; let at = .45, i = 0; while (at < 3.0) { const k = at / 3.35, m = [81, 83][i % 2], v = .05 + .11 * k; L.push([at, (t) => glass(m, t, v, .12 * (i % 2 ? 1 : -1))]); at += .27 - .175 * Math.min(1, k * 1.25); i++; } // 翅膀越扇越快
    [[62, .22], [64, .27], [66, .33]].forEach(([m, v], j) => L.push([3.35 - E * (3 - j), (t) => harp(m, t, v, -.15 + .1 * j)])); return L.sort((a, b) => a[0] - b[0]); };
  const flight = () => {
    const L = [], pan = () => last.pan || 0; FLY.forEach((c, b) => {
      const at = b * 6 * E, up = b / 3; L.push([at, (t) => settle(c, t, { up: 1.1, down: .55, warm: 1, v: .95 + .32 * up })]); L.push([at, (t) => harp(c.pad[0], t, .40 + .08 * b, 0)]);
      c.arp.forEach((m, i) => { if (i) L.push([at + i * E, (t) => harp(m, t, .17 + .05 * up + .012 * i, (i % 2 ? .45 : -.45))]); if (b > 1) L.push([at + (i + .5) * E, (t) => glass(c.arp[(i + 2) % 6] + 12, t, .05 + .03 * up, (i % 2 ? -.6 : .6))]); });
      c.cell.forEach((m, i) => L.push([at + i * E, (t) => { harp(m, t, .44 + .05 * b + (i === 3 ? .05 : 0), pan() * .5); if (b > 0) glass(m + (b < 3 ? 12 : 0), t, .10 + .03 * b, pan() * .7); }]));
    });
    L.push([9.4, (t) => light(t)]); return L.sort((a, b) => a[0] - b[0]);
  };
  const light = (t, soft = 1) => { landed = true; holdAt = t; settle(LIGHT, t, { up: soft < 1 ? 2.5 : .40, down: .6, warm: 1, v: 1.45 * soft }); [50, 57, 62, 69, 74, 78, 81, 86].forEach((m, i) => harp(m, t - .10 + i * .021, (i === 7 ? .46 : .28) * soft, -.5 + i / 7)); glass(86, t + .05, .20 * soft, 0); [[4, 78], [6, 81], [9, 86], [10, 90]].forEach(([n, m], i) => glass(m, t + n * E, (.15 - .025 * i) * soft, .2 * (i % 2 ? 1 : -1))); };
  const floors = (s, now) => { if (phase !== 'back' && phase !== 'alive') return; const n = FLOORS.filter((z) => s.rise >= z).length; while (lit < n) { lit++; if (lit < 1) continue; const c = chord || LIGHT, m = c.pad[(lit - 1) % c.pad.length] + (lit > 4 ? 12 : 0); long(m, now + .01, .42, .35, 1, lit % 2 ? -.6 : .6, .25, .7); } }; // 亮一层,多一个声部
  // ── 光留着:可以一直待下去 ──
  const holding = (n, t) => {
    const age = t - holdAt, soft = .60 + .40 * Math.exp(-age / 28); if (n > 0 && n % 24 === 0) { settle(HOLD[(n / 24) % 4], t, { up: 3.6, down: 1.5, warm: 1, v: .88 * soft }); }
    const c = HOLD[Math.floor(n / 24) % 4]; if (n === 12) nextTune = 12; const k = n - nextTune; if (n >= 12 && k >= 0 && k < LOOP * 2) { const q = TUNE.find((x) => x[0] * 2 === k); if (q && (nextTune === 12 || k < 8 || rnd() < .75)) harp(q[1], t + .02 * rnd(), .42 * soft, .1); if (k === LOOP * 2 - 1) nextTune = n + 25 + Math.floor(rnd() * 4) * 12; } // 旋律慢一倍唱,唱完歇很久
    else if (n > 12 && rnd() < .085) glass(c.pool[Math.floor(rnd() * c.pool.length)], t, (.06 + .06 * rnd()) * soft, rnd() * 1.4 - .7);
  };

  // ── 每帧 ──
  const enter = (p, s, now) => {
    const was = phase; phase = p; since = now; list = []; cur = 0; pages = []; if (grid < now) grid = now + .06; step = 0;
    if (p === 'fall') { lit = -1; landed = false; if (was) { back = 14; if (was === 'hold') { [[74, .30], [71, .24], [66, .18]].forEach(([m, v], i) => harp(m, now + .5 + i * E * 1.5, v, .2 * i)); [0, 1, 2].forEach((i) => tap(now + .5 + (4.5 + i) * E, .16 - .04 * i, .3)); } } } // 放手以后,旋律又一个音一个音被划掉
    if (p === 'come') { settle(RUB[0], now + .02, { up: 1.5, down: .8, warm: .25, v: .9 }); if (now - took > 1) hits.take(1, now); }
    if (p === 'rub') { sung = 0; idle = 0; bell = 0; if (!chord || !pads.length) settle(RUB[0], now, { warm: .25 }); }
    if (p === 'alive') { t0 = now; list = waking(); if (now - woke > 1) hits.wake(1, now); }
    if (p === 'back') { t0 = now - Math.max(0, s.tour); lit = 0; landed = false; list = flight(); while (cur < list.length && list[cur][0] < s.tour - .08) cur++; }
    if (p === 'hold') { if (!landed) light(now + .02, was === 'back' ? 1 : .6); grid = holdAt; while (grid < now) { grid += E; step++; } }
  };
  const hits = {
    turn: (v, t) => { if (t - turnAt < .11) return; turnAt = t; flip(t, .30 * v, last.pan || 0); const c = chord?.pool || FALL[0].pool; glass(c[2 + Math.floor(rnd() * 4)] - 12, t + .07, .20 * v, 0); }, // 别人的梦:空的,短的
    no: (v, t) => { flip(t, .22 * v); tap(t + .02, .34 * v); glass(66, t + .03, .15 * v, 0); glass(59, t + .20, .15 * v, 0); tap(t + .20, .22 * v); },
    take: (v, t) => { if (t - took < 1) return; took = t; flip(t, .20 * v); harp(69, t + .02, .42 * v, 0); harp(74, t + .02 + E, .40 * v, 0); glass(81, t + .02 + E * 2, .12 * v, 0); },
    wake: (v, t) => { if (t - woke < 1) return; woke = t; [74, 78, 81].forEach((m, i) => glass(m, t + .03 + i * .09, .13 * v, (i - 1) * .3)); },
    land: (v, t) => { if (t - foldAt < 1) return; foldAt = t; flip(t, .15 * v, -.2); const c = phase === 'back' && chord ? chord.pad : LIGHT.pad; harp(c[0], t, .24 * v, -.2); harp(c[1], t + .05, .20 * v, -.2); },
  };
  const aim = (key, p, v, tc) => { if (Math.abs((last[key] ?? 1e9) - v) < Math.abs(v) * .004 + 1e-5) return; last[key] = v; p.setTargetAtTime(v, ac.currentTime, tc); };
  const run = (x) => {
    const now = ac.currentTime, ahead = now + .30, s = { near: clamp(x.near || 0), rub: clamp(x.rub || 0), left: clamp(x.left ?? 1), tour: x.tour ?? -1, rise: x.rise || 0, found: clamp(x.found || 0), pan: clamp(x.pan || 0, -1, 1) }; last.pan = s.pan;
    if (x.phase !== phase) enter(x.phase, s, now); const age = now - since;
    if (grid < now - .4) { const n = Math.ceil((now - grid) / E); grid += n * E; step += n; } // 卡顿过:不补弹,接着走
    if (phase === 'alive' || phase === 'back') {
      if (phase === 'back' && s.tour > 0) { const e = now - s.tour - t0; t0 += Math.abs(e) > .25 ? e : e * .15; } // 跟着小人真正飞到的地方走
      while (cur < list.length && t0 + list[cur][0] < ahead) { const [at, f] = list[cur++]; if (t0 + at > now - .15) f(Math.max(now + .005, t0 + at)); } grid = Math.max(grid, now);
    } else while (grid < ahead) { const t = Math.max(grid, now + .005); if (phase === 'fall') falling(step, t, s); else if (phase === 'rub') rubbing(step, t, s); else if (phase === 'hold') holding(step, t); grid += E; step++; }
    if (phase === 'rub') freed(s, now); floors(s, now);
    const hum = phase === 'fall' ? .012 + .080 * s.near ** 1.35 : phase === 'come' ? .085 : phase === 'rub' ? .055 : phase === 'alive' ? .035 : 0;
    aim('hum', G.hum.lv.gain, hum, phase === 'back' ? .9 : .28); aim('hpan', G.hum.pan.pan, phase === 'fall' ? s.pan * .85 : 0, .15); aim('hopen', G.hum.open.frequency, 420 + 1100 * s.near ** 1.5, .3);
    aim('rub', G.rub.lv.gain, phase === 'rub' ? .30 * s.rub ** .8 : 0, s.rub > (last.r || 0) ? .025 : .07); last.r = s.rub; aim('rubf', G.rub.f.frequency, 800 + 1500 * s.rub, .05); aim('rubp', G.rub.pan.pan, phase === 'rub' ? s.pan * .4 : 0, .08);
    const fly = phase === 'back' ? ramp(0, 9.4, s.tour > 0 ? s.tour : age) : 0; aim('tone', G.tone.frequency, phase === 'fall' ? 1500 : phase === 'come' ? 1500 : phase === 'rub' ? 1500 + 700 * (1 - s.left) : phase === 'alive' ? 2300 : phase === 'back' ? 2300 + 1500 * fly : 2200 + 1400 * Math.exp(-age / 9), .5);
    aim('pad', G.pad.gain, phase === 'fall' ? .225 * (1 - .32 * s.near) : phase === 'come' ? .20 : phase === 'rub' ? .22 + .08 * (1 - s.left) : phase === 'alive' ? .33 : phase === 'back' ? .38 + .14 * fly : .32 + .22 * Math.exp(-age / 8), .5);
  };

  // ── 开、关、切到别的页面 ──
  const level = () => { if (G) { const up = on && !asleep && !(typeof document !== 'undefined' && document.hidden && !opt.ctx); G.out.gain.cancelScheduledValues(ac.currentTime); G.out.gain.setTargetAtTime(up ? 1 : 0, ac.currentTime, up ? .45 : .09); } };
  const nap = (ms) => { clearTimeout(napping); napping = setTimeout(() => { if (ac && (!on || document.hidden)) ac.suspend(); }, ms); };
  const S = {
    get on() { return on; }, get graph() { return G; }, ready: null, // graph 只给测试用
    start() { if (on) return S.ready; const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!ac) { if (!C) return Promise.resolve(false); ac = new C(); } on = true; clearTimeout(napping); if (!opt.ctx) ac.resume(); seenAt = 0; S.ready = build().then(() => { level(); return true; }); face(); return S.ready; },
    stop() { if (!on) return; on = false; level(); if (!opt.ctx) nap(700); face(); },
    set(x) { state = x; if (!on || !G || (!opt.ctx && ac.state !== 'running')) return; seenAt = opt.ctx ? 0 : performance.now(); if (asleep) { asleep = false; level(); } run(x); },
    hit(name, v = 1) { if (!on || !G || !hits[name] || (!opt.ctx && ac.state !== 'running')) return; hits[name](v, ac.currentTime); },
  };
  let face = () => {};
  if (!opt.ctx && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { level(); nap(250); } else if (on) { clearTimeout(napping); ac.resume(); level(); } });
    setInterval(() => { if (on && G && seenAt && !asleep && !document.hidden && performance.now() - seenAt > 2500) { asleep = true; level(); } }, 1000); // 画面停了(比如滚出了屏幕),声音也慢慢停
  }
  if (R && typeof document !== 'undefined') { // 和「渊」同一个小喇叭
    const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'position:fixed;right:16px;bottom:16px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.55);background:rgba(10,18,46,.45);color:#fff;cursor:pointer;padding:0;z-index:2';
    face = () => { const t = on ? (R.zh ? '关掉声音' : 'Turn sound off') : (R.zh ? '打开声音' : 'Turn sound on'); b.setAttribute('aria-label', t); b.title = t; b.setAttribute('aria-pressed', on); b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5z"/>${on ? '<path d="M15.4 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/>' : '<path d="M16 9.8l4.4 4.4M20.4 9.8L16 14.2"/>'}</svg>`; };
    face(); document.body.append(b); b.addEventListener('click', () => { on ? S.stop() : S.start(); });
  }
  return S;
}

/** 乐器是开声音那一刻在后台线程里算出来的,画面不会卡;开不了后台线程就在原地算 */
function baked(sr) {
  return new Promise((ok) => { let w = null, url = ''; const plain = () => { if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; }, here = () => { plain(); ok(bake(sr)); };
    try { url = URL.createObjectURL(new Blob([`onmessage=(e)=>{const k=(${bake.toString()})(e.data);postMessage(k)}`], { type: 'text/javascript' })); w = new Worker(url); w.onmessage = (e) => { plain(); ok(e.data); }; w.onerror = (e) => { e.preventDefault?.(); here(); }; w.postMessage(sr); } catch { here(); } });
}

/** 所有乐器。这个函数不能用外面的东西(它会被整个搬进后台线程) */
function bake(sr) {
  let seed = 20261224; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, hz = (m) => 440 * 2 ** ((m - 69) / 12), TAU = Math.PI * 2;
  const top = (d, v) => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= v / m; return d; }, tail = (d, s) => { const n = Math.floor(s * sr); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= .5 - .5 * Math.cos(Math.PI * i / n); return d; };
  const ring = (d, f, a, t60) => { if (f > sr * .42) return; const r = Math.exp(-6.9078 / (t60 * sr)), w = TAU * f / sr, c = 2 * r * Math.cos(w), q = r * r; let y1 = 0, y0 = a * Math.sin(w) * r; for (let i = 1; i < d.length; i++) { d[i] += y0; const y = c * y0 - q * y1; y1 = y0; y0 = y; } }; // 一个慢慢停下来的正弦
  const soft = (d, s) => { const k = Math.exp(-1 / (s * sr)); let e = 1; for (let i = 0; i < d.length; i++) { d[i] *= 1 - e; e *= k; } return d; };
  const harp = [], glass = [], cool = [], warm = [];
  for (let m = 50; m <= 92; m += 3) {
    const f = hz(m), T = Math.min(4.6, Math.max(1.5, 4.4 * (196 / f) ** .5)), d = new Float32Array(Math.floor(sr * Math.min(4.4, T))); // 拨弦:小竖琴,垫了一层纸
    for (let n = 1; n < 15; n++) { const g = n * f * Math.sqrt(1 + 7e-5 * n * n), a = Math.abs(Math.sin(Math.PI * n * .29)) / n ** 1.2 * Math.exp(-g / 2600); if (a < 1e-4) continue; ring(d, g, a, T / (1 + .34 * (n - 1))); ring(d, g * 1.0009, a * .38, T * 1.1 / (1 + .30 * (n - 1))); }
    soft(d, .0028); let lp = 0; for (let i = 0, N = Math.floor(sr * .03); i < N; i++) { lp += ((rnd() * 2 - 1) - lp) * .16; d[i] += lp * .10 * Math.sin(Math.PI * i / N) ** 2; } harp.push([m, tail(top(d, .5 * (m > 80 ? 1 - (m - 80) * .025 : 1)), .25)]);
    const e = new Float32Array(Math.floor(sr * 2)), k = Math.min(1, (523 / f) ** .4); for (const [r, a, t] of [[1, 1, 1.7 * k], [1.0013, .3, 1.9 * k], [2, .08, .8], [3.01, .13, .45], [5.4, .035, .14]]) ring(e, f * r, a, t); glass.push([m, tail(top(soft(e, .005), .5), .2)]); // 冷的:空心,很快就没了
  }
  // 傅里叶:只在整数格子上放能量,所以首尾天生接得上
  const N = 1 << 18, fft = (re, im) => { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let L = 2; L <= N; L <<= 1) { const h = L >> 1, cs = new Float64Array(h), sn = new Float64Array(h); for (let k = 0; k < h; k++) { cs[k] = Math.cos(TAU * k / L); sn[k] = Math.sin(TAU * k / L); } for (let i = 0; i < N; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * cs[k] - im[b] * sn[k], y = re[b] * sn[k] + im[b] * cs[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } };
  const wave = (mag, rms) => { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 1; i < N / 2; i++) if (mag[i] > 1e-7) { const p = rnd() * TAU; re[i] = mag[i] * Math.cos(p); im[i] = mag[i] * Math.sin(p); } fft(re, im); let s = 0; for (const x of re) s += x * x; s = rms / Math.sqrt(s / N); return Float32Array.from(re, (x) => x * s); };
  const spread = (f, amp, cents) => { const mag = new Float64Array(N / 2), bin = sr / N; for (let n = 1; n < 40 && n * f < 9000; n++) { const a = amp(n, n * f); if (a < 1e-4) continue; const c = n * f / bin, w = Math.max(.7, (2 ** (cents / 1200) - 1) * f * n ** .85 / bin), r = Math.ceil(w * 4); for (let i = Math.max(1, Math.floor(c - r)); i < c + r && i < N / 2; i++) mag[i] += a / Math.sqrt(w) * Math.exp(-(((i - c) / w) ** 2)); } return mag; };
  const half = (d) => { const o = new Float32Array(N); o.set(d.subarray(N / 2)); o.set(d.subarray(0, N / 2), N / 2); return o; }, hill = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
  for (let m = 53; m <= 78; m += 6) {
    const f = hz(m), a = wave(spread(f, (n) => [0, 1, .16, .26, .05, .09, .02, .03][n] || 0, 11), .16); cool.push([m, a, half(a)]);
    const b = wave(spread(f, (n, g) => (hill(g, 420, 260) + .62 * hill(g, 820, 330) + .10 * hill(g, 2500, 500) + .07) / n ** .75, 21), .16); warm.push([m, b, half(b)]);
  }
  { const mag = new Float64Array(N / 2), bin = sr / N; for (let i = 1; i < N / 2; i++) mag[i] = Math.exp(-((Math.log2(i * bin / 1150) / .95) ** 2)) / Math.sqrt(i * bin); const e = new Float64Array(N / 2); for (let i = 1; i < N / 2; i++) { const f = i * bin; e[i] = f < 90 ? Math.exp(-(((f - 24) / 22) ** 2)) : 0; } const g = wave(e, .42); var rub = wave(mag, .2); for (let i = 0; i < N; i++) rub[i] *= Math.max(.12, 1 + g[i]); } // 铅笔擦过纸面,有颗粒
  const tap = new Float32Array(Math.floor(sr * .22)); { ring(tap, 214, 1, .09); ring(tap, 391, .5, .05); let a = 0, b = 0; for (let i = 0; i < tap.length; i++) { a += ((rnd() * 2 - 1) - a) * .13; b += (a - b) * .13; tap[i] += b * 3.4 * Math.exp(-i / sr / .012); } soft(tap, .0022); tail(top(tap, .5), .05); } // 被划掉的音:闷闷的一下
  const flip = new Float32Array(Math.floor(sr * .34)); { let l = 0, b = 0, lo = 0; for (let i = 0; i < flip.length; i++) { const x = i / flip.length, f = 2 * Math.sin(Math.PI * (650 + 1500 * Math.sin(Math.PI * x) ** 2) / sr), h = (rnd() * 2 - 1) - l - b * .9; b += f * h; l += f * b; lo += (b - lo) * .22; flip[i] = lo * (Math.sin(Math.PI * Math.min(1, x / .55)) ** 2 * .6 + Math.sin(Math.PI * clip((x - .3) / .7)) ** 2); } function clip(v) { return Math.min(1, Math.max(0, v)); } tail(top(flip, .5), .03); }
  const room = [0, 1].map(() => { const n = Math.floor(sr * 3.4), d = new Float32Array(n), pre = Math.floor(sr * .022); let a = 0, b = 0, h = 0, h2 = 0; for (let i = pre; i < n; i++) { const t = (i - pre) / sr, k = 1 - Math.exp(-TAU * (900 + 4600 * Math.exp(-t / .55)) / sr); a += ((rnd() * 2 - 1) - a) * k; b += (a - b) * k; h += (b - h) * (TAU * 210 / sr); h2 += (b - h - h2) * (TAU * 150 / sr); d[i] = (b - h - h2) * Math.exp(-6.9078 * t / 3.3) * (1 - Math.exp(-t / .035)); } for (let j = 0; j < 9; j++) { const at = pre + Math.floor(sr * (.006 + .085 * rnd())), v = .06 * (rnd() < .5 ? -1 : 1) * (1 - j / 12); for (let i = 0; i < 40; i++) d[at + i] += v * Math.sin(Math.PI * i / 40) ** 2; } tail(d, .4); let s = 0; for (const x of d) s += x * x; s = 1 / Math.sqrt(s); for (let i = 0; i < n; i++) d[i] *= s; return d; }); // 圆塔的回声
  return { harp, glass, cool, warm, rub, tap, flip, room };
}
