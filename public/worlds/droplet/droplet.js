/* 水滴透镜 · ME OS
   一滴水停在失焦的纸页上。水自己什么都不显示,只有透过它,纸上的念头才清楚。
   纯 WebGL2,没有依赖。?x=0.42&y=0.5 把水滴钉在画面的某处(截图用)。 */
import { MAX_BEADS, QUAD_VS, CAUSTIC_VS, CAUSTIC_FS, PAPER_FS, BLUR_FS, MAIN_FS } from './shaders.js';

const cv = document.getElementById('c');
const query = new URLSearchParams(location.search);
const pin = query.has('x') || query.has('y') ? [parseFloat(query.get('x') ?? '.5'), parseFloat(query.get('y') ?? '.5')] : null;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
if (!gl) document.body.classList.add('plain');
else start().catch((e) => { console.warn('[droplet]', e.message); document.body.classList.add('plain'); });

/* ── 版面:设计稿单位,横幅 1600×1000,竖幅 760×1500 ── */
const LAND = {
  w: 1600, h: 1000, drop: 158,
  latin: { size: 66, x: 262, lines: [['Let the possibilities expand.', 408], ['Let the interface disappear.', 502]] },
  column: { size: 41, step: 55, y: 262, cols: [['把过去的想法，', 1322], ['带回此刻。', 1244]] },
  foot: { size: 27, x: 266, y: 742, text: '每一条记录，都有来处。', track: 7 },
  mark: { size: 25, x: 266, y: 220, text: 'ME OS', track: 8 },
  rest: [806, 484], from: [330, 470],
  path: [[806, 484], [520, 392], [930, 392], [1290, 470], [1240, 380], [420, 734], [350, 486], [806, 484]],
};
const PORT = {
  w: 760, h: 1500, drop: 128,
  latin: { size: 58, x: 92, lines: [['Let the possibilities', 470], ['expand.', 548], ['Let the interface', 660], ['disappear.', 738]] },
  column: { size: 38, step: 51, y: 900, cols: [['把过去的想法，', 628], ['带回此刻。', 556]] },
  foot: { size: 23, x: 94, y: 1228, text: '每一条记录，都有来处。', track: 6 },
  mark: { size: 18, x: 94, y: 300, text: 'ME OS', track: 6 },
  rest: [210, 722], from: [96, 650],
  path: [[210, 722], [330, 454], [250, 640], [590, 1010], [240, 1220], [210, 722]],
};

async function start() {
  await Promise.all([
    document.fonts.load('500 40px "Page Italic"', 'Let'), document.fonts.load('500 40px "Page Roman"', 'ME'),
    document.fonts.load('400 40px "Page Song"', '把过去的想法'),
  ]).catch(() => {});

  const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const linearHalf = half;                       // RGBA16F 在 WebGL2 里本来就能线性过滤
  const OUT = linearHalf ? 1 : 1 / 9;
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = (vs, fs) => {
    const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 0, 'aGrid'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const P = {
    caust: program(CAUSTIC_VS, CAUSTIC_FS.replace('OUT_SCALE', OUT.toFixed(6))),
    paper: program(QUAD_VS, PAPER_FS), blur: program(QUAD_VS, BLUR_FS), main: program(QUAD_VS, MAIN_FS),
  };

  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const vaoQuad = gl.createVertexArray(); gl.bindVertexArray(vaoQuad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // 光的网格
  const coarse = matchMedia('(pointer: coarse)').matches, GX = coarse ? 260 : 460, GY = coarse ? 200 : 340;
  const verts = new Float32Array((GX + 1) * (GY + 1) * 2), idx = new Uint32Array(GX * GY * 6);
  for (let y = 0, k = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { verts[k++] = x / GX; verts[k++] = y / GY; }
  for (let y = 0, k = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
    const a = y * (GX + 1) + x, b = a + 1, c = a + GX + 1, d = c + 1; idx.set([a, c, b, b, c, d], k); k += 6;
  }
  const vaoGrid = gl.createVertexArray(); gl.bindVertexArray(vaoGrid);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  const target = (w, h, fmt, mip) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, fmt, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  };
  const drop1 = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); } };
  const upload = (canvas) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  };
  const bind = (unit, tex, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); };

  /* ── 页面 ── */
  let W = 0, H = 0, dpr = 1, quality = 1, baked = '', pxU = 1, U = 1, org = [0, 0], page = LAND, sharp, soft, caust, R0 = 100;

  function setPage(ctx, k) {                   // 排字。k:设计稿单位 → 贴图像素
    const g = page, X = (x) => (org[0] / U + x) * k, Y = (y) => (org[1] / U + y) * k;
    const run = (text, x, y, size, font, track) => {
      ctx.font = `${size * k}px ${font}`;
      if (!track) { ctx.fillText(text, X(x), Y(y)); return; }
      let cx = X(x); for (const ch of text) { ctx.fillText(ch, cx, Y(y)); cx += ctx.measureText(ch).width + track * k; }
    };
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
    for (const [text, y] of g.latin.lines) run(text, g.latin.x, y, g.latin.size, '"Page Italic", "Iowan Old Style", serif');
    ctx.globalAlpha = .92;
    ctx.font = `${g.column.size * k}px "Page Song", "Songti SC", serif`;
    for (const [text, x] of g.column.cols) [...text].forEach((ch, i) => {
      const mark = ch === '，' || ch === '。', s = g.column.size;   // 竖排时标点挪到格子右上
      ctx.fillText(ch, X(x + (mark ? s * .58 : 0)), Y(g.column.y + g.column.step * (i - (mark ? .16 : 0)) + s * (mark ? .28 : .86)));
    });
    ctx.globalAlpha = 1; run(g.foot.text, g.foot.x, g.foot.y, g.foot.size, '"Page Song", "Songti SC", serif', g.foot.track);
    ctx.globalAlpha = 1; run(g.mark.text, g.mark.x, g.mark.y, g.mark.size, '"Page Roman", "Iowan Old Style", serif', g.mark.track);
    ctx.globalAlpha = 1;
  }
  function drawFibres(ctx, w, h, k) {          // 纸纤维:几千根弯弯的短线,有的高有的低
    let s = 20261222; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h); ctx.lineCap = 'round';
    const n = Math.min(9000, Math.round((w / k) * (h / k) / 210));
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, a = rnd() * 6.283, l = (10 + 74 * rnd() * rnd()) * k, bend = (rnd() - .5) * 1.7, up = rnd() < .56;
      ctx.strokeStyle = up ? `rgba(255,255,255,${.07 + .22 * rnd() * rnd()})` : `rgba(0,0,0,${.05 + .16 * rnd() * rnd()})`;
      ctx.lineWidth = (.5 + 1.5 * rnd() * rnd()) * k;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a + bend) * l * .55, y + Math.sin(a + bend) * l * .55, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
  }
  function resize() {
    const cw = Math.max(1, cv.clientWidth), ch = Math.max(1, cv.clientHeight);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const full = Math.min(dpr, Math.max(1, Math.sqrt(4.6e6 / (cw * ch))));   // 大屏全屏时别把显卡喂撑
    dpr = Math.max(.8, full * quality);
    const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (w === W && h === H) return;
    const keep = W ? [main.x / W, main.y / H] : null;
    W = cv.width = w; H = cv.height = h;
    page = w / h < .95 ? PORT : LAND;
    U = Math.min(w / page.w, h / page.h); org = [(w - page.w * U) / 2, (h - page.h * U) / 2];
    R0 = Math.max(page.drop * U, 40 * dpr);

    const key = `${cw}x${ch}x${full}`;
    [caust].forEach(drop1); const cs = clamp(1400 / Math.max(w, h), .3, 1); caust = target(Math.round(w * cs), Math.round(h * cs), half ? gl.RGBA16F : gl.RGBA8);
    if (keep) carry(keep, w, h);
    if (key === baked) return;                  // 只是降了精度:纸不用重烘
    baked = key;
    const over = full / dpr * clamp(4096 / (Math.max(cw, ch) * full), .5, 1.45), tw = Math.round(w * over), th = Math.round(h * over), k = U * over;
    pxU = U;
    const c1 = document.createElement('canvas'); c1.width = tw; c1.height = th;
    const x1 = c1.getContext('2d', { willReadFrequently: false }); x1.fillStyle = '#000'; x1.fillRect(0, 0, tw, th); setPage(x1, k);
    const c2 = document.createElement('canvas'); c2.width = tw; c2.height = th; drawFibres(c2.getContext('2d'), tw, th, k);
    const ink = upload(c1), fib = upload(c2);

    [sharp, soft].forEach(drop1);
    sharp = target(tw, th, gl.RGBA8, true);
    const sw = Math.round(cw * full * .6), sh = Math.round(ch * full * .6), mid = target(sw, sh, gl.RGBA8); soft = target(sw, sh, gl.RGBA8);

    gl.disable(gl.BLEND); gl.bindVertexArray(vaoQuad);
    gl.useProgram(P.paper.p); gl.bindFramebuffer(gl.FRAMEBUFFER, sharp.fb); gl.viewport(0, 0, tw, th);
    bind(0, fib, P.paper.u.uFib); bind(1, ink, P.paper.u.uInk);
    gl.uniform2f(P.paper.u.uRes, w, h); gl.uniform2f(P.paper.u.uOrg, org[0], org[1]); gl.uniform1f(P.paper.u.uU, U);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, sharp.tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(P.blur.p); gl.viewport(0, 0, sw, sh);
    for (const [dst, src, dx, dy] of [[mid, sharp, 1 / w, 0], [soft, mid, 0, 1 / h]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); bind(0, src.tex, P.blur.u.uSrc);
      gl.uniform2f(P.blur.u.uDir, dx, dy); gl.uniform2f(P.blur.u.uSigma, 1.1 * pxU, 4.5 * pxU); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    drop1(mid); gl.deleteTexture(ink); gl.deleteTexture(fib);
  }
  function carry([fx, fy], w, h) {              // 尺寸变了,水留在原来的地方
    main.x = fx * w; main.y = fy * h; goal = [main.x, main.y];
    for (const b of beads) { b.x *= w / b.w; b.y *= h / b.h; b.r *= U / b.u; b.r0 *= U / b.u; b.w = w; b.h = h; b.u = U; }
  }
  const at = ([x, y]) => [org[0] + x * U, org[1] + y * U];

  /* ── 水 ── */
  const main = { x: 0, y: 0, vx: 0, vy: 0, extra: 0, ex: 0, ey: 0, evx: 0, evy: 0, lx: 0, ly: 0, plump: 1, pv: 0 };
  const beads = [];
  let goal = [0, 0], clock = 0, still = 0, lastTouch = -1e9, lastShed = 0, born = 0, walk = 0, held = false, shed = 0;

  function bead(x, y, r, o = {}) {
    if (beads.length >= MAX_BEADS) return null;
    const b = { x, y, vx: 0, vy: 0, r, r0: r, age: 0, life: 26 + 16 * Math.random(), grow: 0, w: W, h: H, u: U, free: 0, ...o };
    if (b.grow) b.r = .01; beads.push(b); return b;
  }
  function scatter() {                         // 雾留下的几颗露珠
    const d = at(page.rest), list = [[1.52, .74, .125], [1.80, .50, .062], [-1.36, 1.02, .085], [1.30, -1.18, .05], [-2.15, -.92, .068]];
    for (const [x, y, r] of list) bead(d[0] + x * R0, d[1] + y * R0, r * R0, { life: 70 + 50 * Math.random() });
  }

  function step(dt, now) {
    /* 目标:有人在动就跟人,没人动就自己极慢地走 */
    const idle = now - lastTouch, t = now - born;
    if (!pin && !held) {
      if (lastTouch < 0 && t < 3.2 && !calm.matches) {
        const e = clamp((t - .25) / 2.75, 0, 1), s = e * e * e * (e * (e * 6 - 15) + 10), a = at(page.from), b = at(page.rest);
        goal = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + Math.sin(s * Math.PI) * -6 * U];
      } else if (!calm.matches && idle > 6 && t > 9) {
        const to = at(page.path[walk % page.path.length]), dx = to[0] - goal[0], dy = to[1] - goal[1], l = Math.hypot(dx, dy);
        still += dt; const v = 30 * U * clamp(still / 3, 0, 1) * clamp(l / (60 * U), .12, 1);
        if (l < 5 * U) { walk++; still = -1.6; } else if (still > 0) { goal[0] += dx / l * v * dt; goal[1] += dy / l * v * dt; }
      }
    }
    /* 弹簧牵着水走,纸面拖着它 */
    const k = 74, c = 11.6, px = main.vx, py = main.vy;
    main.vx += ((goal[0] - main.x) * k - main.vx * c) * dt; main.vy += ((goal[1] - main.y) * k - main.vy * c) * dt;
    const sp = Math.hypot(main.vx, main.vy), top = 15 * R0; if (sp > top) { main.vx *= top / sp; main.vy *= top / sp; }
    main.x += main.vx * dt; main.y += main.vy * dt;
    /* 表面张力:拉长、收回、再晃两下 */
    const len = Math.hypot(main.vx, main.vy) || 1, want = .50 * (1 - Math.exp(-len / (6.2 * R0)));
    const tx = main.vx / len * want, ty = main.vy / len * want;
    main.evx += ((tx - main.ex) * 210 - main.evx * 9.2) * dt; main.evy += ((ty - main.ey) * 210 - main.evy * 9.2) * dt;
    main.ex += main.evx * dt; main.ey += main.evy * dt;
    const ax = (main.vx - px) / dt / R0, ay = (main.vy - py) / dt / R0;
    main.lx += (clamp(-ax * .0032, -.20, .20) - main.lx) * Math.min(1, dt * 14); main.ly += (clamp(-ay * .0032, -.20, .20) - main.ly) * Math.min(1, dt * 14);
    main.pv += ((1 - .20 * want - main.plump) * 160 - main.pv * 8) * dt; main.plump += main.pv * dt;
    main.extra *= Math.exp(-dt / 9);           // 吞进来的水慢慢散掉

    /* 甩下小水珠 */
    const R = radius();
    if (len > 6.4 * R0 && now - lastShed > (shed ? .20 : .5) && beads.length < MAX_BEADS - 2) {
      const ux = main.vx / len, uy = main.vy / len, side = (Math.random() - .5) * .8, r = R0 * (.055 + .085 * Math.random() ** 1.6);
      const b = bead(main.x - ux * R * 1.02 - uy * side * R * .6, main.y - uy * R * 1.02 + ux * side * R * .6, r, { vx: main.vx * .30, vy: main.vy * .30, free: .5 });
      if (b) { main.extra = Math.max(-.06, main.extra - (r / R0) ** 3 / 3); lastShed = now; shed = (shed + 1) % 2; }
    }
    for (let i = beads.length - 1; i >= 0; i--) {
      const b = beads[i]; b.age += dt; b.free = Math.max(0, b.free - dt);
      const drag = Math.exp(-dt * 9); b.vx *= drag; b.vy *= drag;
      const dx = main.x - b.x, dy = main.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (b.grow) { b.r = b.r0 * (1 - Math.exp(-b.age / b.grow * 3)); if (b.age > b.grow) { b.grow = 0; b.age = 0; } }
      else b.r = b.r0 * Math.sqrt(Math.max(0, 1 - Math.max(0, b.age / b.life - .35) / .65));      // 摊在纸上,面积匀速变小
      if (!b.free && d < R + b.r * .55 || b.eaten) {   // 碰上了,就回到大水滴里去
        if (!b.eaten) { b.eaten = 1; main.evx += dx / d * -1.1 * b.r / R0 * 9; main.evy += dy / d * -1.1 * b.r / R0 * 9; main.extra = Math.min(.09, main.extra + (b.r / R0) ** 3 * 1.4); }
        b.vx += dx * 90 * dt; b.vy += dy * 90 * dt; b.r0 *= Math.exp(-dt * 5);
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.r < .7 * dpr && !b.grow) beads.splice(i, 1);
    }
    if (!pin && beads.length < 4 && Math.random() < dt * .12) {        // 雾气又结出一颗
      const x = W * (.08 + .84 * Math.random()), y = H * (.08 + .84 * Math.random());
      if (Math.hypot(x - main.x, y - main.y) > 2 * R0) bead(x, y, R0 * (.035 + .06 * Math.random()), { grow: 9, life: 60 + 40 * Math.random() });
    }
  }
  const radius = () => R0 * Math.cbrt(1 + main.extra * 3) * (calm.matches ? 1 : 1 + .011 * Math.sin(clock * 1.06));

  /* ── 画 ── */
  const flat = new Float32Array(MAX_BEADS * 3);
  function setField(u) {
    gl.uniform2f(u.uRes, W, H); gl.uniform4f(u.uDrop, main.x, main.y, radius(), main.plump * (calm.matches ? 1 : 1 - .016 * Math.sin(clock * 1.06)));
    gl.uniform4f(u.uStretch, main.ex, main.ey, main.lx, main.ly); const a = .9 + .16 * Math.sin(clock * .23), b = 2.2 + .2 * Math.sin(clock * .17);   // 纸面不平,水滴的轮廓从来不是正圆
    gl.uniform4f(u.uShape, .031 * Math.cos(a), .031 * Math.sin(a), .017 * Math.cos(b), .017 * Math.sin(b));
    beads.forEach((b, i) => { flat[i * 3] = b.x; flat[i * 3 + 1] = b.y; flat[i * 3 + 2] = Math.max(b.r, .01); });
    gl.uniform3fv(u.uBeads, flat); gl.uniform1i(u.uCount, beads.length);
  }
  function draw() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, caust.fb); gl.viewport(0, 0, caust.w, caust.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.caust.p); setField(P.caust.u); gl.uniform2f(P.caust.u.uTexel, W / caust.w, H / caust.h);
    gl.bindVertexArray(vaoGrid); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(P.main.p); const u = P.main.u; setField(u);
    bind(0, sharp.tex, u.uSharp); bind(1, soft.tex, u.uSoft); bind(2, caust.tex, u.uCaust);
    gl.uniform1f(u.uTime, calm.matches ? 0 : clock); gl.uniform1f(u.uU, U); gl.uniform2f(u.uOrg, org[0], org[1]); gl.uniform1f(u.uInvScale, 1 / OUT);
    gl.bindVertexArray(vaoQuad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ── 手 ── */
  const rel = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const touch = (e) => { goal = rel(e); lastTouch = clock; still = 0; wake(); };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || held) touch(e); }, { passive: true });
  addEventListener('pointerdown', (e) => { held = e.pointerType !== 'mouse'; touch(e); if (!calm.matches) main.pv -= 1.6; }, { passive: true });
  const release = () => { held = false; lastTouch = clock; };
  addEventListener('pointerup', release, { passive: true }); addEventListener('pointercancel', release, { passive: true });

  /* ── 时钟:看不见就停 ── */
  let raf = 0, last = 0, seen = true;
  function frame(ms) {
    raf = 0; if (!seen || document.hidden || gl.isContextLost()) return;
    let dt = clamp((ms - last) / 1000, .001, .05); last = ms;
    for (const n = Math.ceil(dt / .009), h = dt / n; dt > 1e-6; dt -= h) { clock += h; step(h, clock); }
    draw();
    pace(ms);
    if (!calm.matches || moving()) wake();
  }
  /* 跟不上就降一档精度,最多降两次 */
  let slow = 0, prev = 0;
  function pace(ms) {
    const d = ms - prev; prev = ms; if (d > 120 || clock < 1.2) return;
    slow = clamp(slow + (d > 25 ? 1 : -1.5), 0, 40);
    if (slow >= 40 && quality > .55) { slow = 0; quality *= .74; resize(); draw(); }   // 当场补画,换画布不闪
  }
  const moving = () => Math.hypot(main.vx, main.vy) > .5 || Math.hypot(goal[0] - main.x, goal[1] - main.y) > .5 || Math.hypot(main.evx, main.evy) > .002 || clock < 1;
  const wake = () => { if (!raf && seen && !document.hidden) { raf = requestAnimationFrame(frame); } };
  const resume = () => { last = performance.now(); wake(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) resume(); }).observe(cv);
  document.addEventListener('visibilitychange', resume); calm.addEventListener?.('change', resume);
  let tick = 0; new ResizeObserver(() => { clearTimeout(tick); tick = setTimeout(() => { resize(); draw(); resume(); }, 120); }).observe(cv);
  cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());

  resize();
  const at0 = pin ? [pin[0] * W, pin[1] * H] : at(calm.matches ? page.rest : page.from);
  main.x = at0[0]; main.y = at0[1]; goal = at0.slice(); scatter(); born = clock; last = performance.now();
  frame(performance.now()); cv.classList.add('on');
}
