/**
 * 九域互动原型的公用引擎。
 * 底图、深度和镜头来自 Blender 里的同一个场景(和概念图一致),会动的部分在网页里实时画。
 * 每一域只写自己的:scene 着色器、step(推进)、over(叠在上面的几何)、指针和键盘。
 *
 * 规矩和丝线之室相同:画面里没有文字;竖向滚动留给页面;离屏即停;掉帧就降分辨率;
 * 尊重"减少动态效果";没有 WebGL2 时露出 fallback.jpg。
 */
import { cues } from './cue.js';

export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
const FULL_VS = HEAD + `out vec2 vS; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vS=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0.,1.); }`;

// 所有着色器都能用的:取景、视线、深度、涟漪、噪声
export const LIB = `
uniform vec4 uView;            // 画布 → 底图:起点 xy,尺寸 zw
uniform vec3 uEye,uR0,uRx,uRy; // 视线 = uR0 + uRx*u + uRy*v
uniform float uTime,uAsp,uCalm;
uniform sampler2D uPlate,uDepth;
uniform vec4 uDrop[12];        // 涟漪:世界 xy、开始了多久、强度
vec3 ray(vec2 uv){ return normalize(uR0+uRx*uv.x+uRy*uv.y); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3+1.9)*.08; }
float dist(vec2 uv){ vec4 d=texture(uDepth,uv); float k=(d.r*255.*256.+d.g*255.)/65535.; return k>.9995?1e6:exp2(k*16.-2.); }
// 真是水面吗:上下左右都要是水,不然人和桥的边会被波纹带歪
bool water(vec2 uv){ vec2 e=1.6/vec2(textureSize(uDepth,0)); vec3 r=uEye+ray(uv)*dist(uv); if(r.z>.03||dist(uv)>9e5) return false; for(int i=0;i<8;i++){ vec2 o=vec2(i<3?-1.:i<5?0.:1.,i==0||i==3||i==5?-1.:i==1||i==6?0.:1.)*e; vec2 q=uv+o; float d=dist(q); if(uEye.z+ray(q).z*d>.05) return false; } return true; }
// 波纹取样落到了前面的实物上,就退回来
vec2 clear(vec2 uv,vec2 q){ for(int i=0;i<4;i++){ float d=dist(q); if(uEye.z+ray(q).z*d<.05||d>dist(uv)*1.6) return q; q=mix(uv,q,.45); } return uv; }
vec3 world(vec2 uv){ return uEye+ray(uv)*dist(uv); }
uniform float uLod; // 固定的缩小级别,在分支里取样也不会出细线
vec3 pic(sampler2D t,vec2 uv){ return textureLod(t,clamp(uv,vec2(.0006),vec2(.9994)),uLod).rgb; }
// 一圈圈涟漪在 p 处的坡度。sp 波速,wl 波长,life 能传多久
vec2 ripples(vec2 p,float sp,float wl,float life){
  vec2 s=vec2(0.);
  for(int i=0;i<12;i++){ vec4 d=uDrop[i]; if(d.w<=0.||d.z<0.) continue; vec2 q=p-d.xy; float r=length(q),f=r-sp*d.z,w=wl*(1.+.25*d.z);
    s+=q/max(r,.02)*cos(f*6.2832/w)*exp(-f*f/(w*w*1.6))*d.w*exp(-d.z/life)/(1.+r*.25/wl*.2); }
  return s;
}
float grain(vec2 s){ return (h21(floor(s*vec2(1717.,1003.))+floor(uTime*14.*(1.-uCalm))*7.13)-.5)*.017; }`;

const inv4 = (m) => { // 4x4 求逆(行优先)
  const a = Array.from({ length: 4 }, (_, i) => [...m.slice(i * 4, i * 4 + 4), ...[0, 1, 2, 3].map((j) => +(i === j))]);
  for (let c = 0; c < 4; c++) { let p = c; for (let r = c; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; a[c] = a[c].map((v) => v / d); for (let r = 0; r < 4; r++) if (r !== c) { const k = a[r][c]; a[r] = a[r].map((v, j) => v - k * a[c][j]); } }
  return a.flatMap((r) => r.slice(4));
};
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const random = (seed) => () => ((seed = (seed * 48271) % 2147483647) / 2147483647);

export async function realm(def) {
  const cv = document.getElementById('c'), params = new URLSearchParams(location.search), zh = params.get('lang') === 'zh';
  document.documentElement.lang = zh ? 'zh' : 'en'; cv.setAttribute('aria-label', def.aria[zh ? 'zh' : 'en']);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  const R = { cv, gl, zh, params, calm: calm.matches, time: 0, rnd: random(def.seed || 7), T: {}, view: [0, 0, 1, 1], ptr: null, down: false, idle: 0, moved: false, drops: new Float32Array(48).fill(-1), state: params.get('state') || '', keys: false, force: 0, demo: { on: false, press: false } };
  calm.addEventListener?.('change', () => { R.calm = calm.matches; });
  if (!gl) { cv.style.display = 'none'; return R; }

  // ── 资源 ──
  const url = (n) => new URL(n, def.base).href;
  const img = (n) => { const im = new Image(); im.src = url(n); return im.decode().then(() => im); };
  let cam = def.camera || await fetch(url('camera.json')).then((r) => r.json()); R.cam = cam;
  const names = Object.entries(def.images || {}), pics = await Promise.all(names.map(([, n]) => img(n)));

  R.img = Object.fromEntries(names.map(([k], i) => [k, pics[i]]));
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < c; i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const texture = (src, { nearest = false, repeat = false, flat = false } = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (!nearest && !flat) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : flat ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t;
  };
  Object.assign(R, { prog, texture, HEAD, LIB });

  // ── 镜头:世界坐标 ↔ 底图 uv ──
  let r0, rx, ry; const aim = () => { const inv = inv4(cam.pv), un = (x, y) => { const q = [0, 1, 2, 3].map((i) => inv[i * 4] * x + inv[i * 4 + 1] * y + inv[i * 4 + 2] * .5 + inv[i * 4 + 3]); return [0, 1, 2].map((i) => q[i] / q[3] - cam.eye[i]); };
  const c0 = un(-1, 1), cx = un(1, 1), cy = un(-1, -1), L0 = Math.hypot(...c0); r0 = c0.map((v) => v / L0); rx = cx.map((v, i) => (v - c0[i]) / L0); ry = cy.map((v, i) => (v - c0[i]) / L0); }; aim();
  // 切镜头:换机位和配套的底图,马上生效。lens 是推拉:z 放大,x y 是推向哪里(底图 uv)
  R.cut = (c, tex = {}) => { cam = R.cam = c; aim(); Object.assign(R.T, tex); sizeKey = ''; }; R.lens = { z: 1, x: .5, y: .5 };
  R.ray = (u, v) => { const d = [0, 1, 2].map((i) => r0[i] + rx[i] * u + ry[i] * v), l = Math.hypot(...d); return d.map((x) => x / l); };
  R.ground = (u, v, z = 0) => { const d = R.ray(u, v), t = (z - cam.eye[2]) / d[2]; return t > 0 ? [cam.eye[0] + d[0] * t, cam.eye[1] + d[1] * t, z] : null; };
  R.project = (p) => { const q = [0, 1, 2, 3].map((i) => cam.pv[i * 4] * p[0] + cam.pv[i * 4 + 1] * p[1] + cam.pv[i * 4 + 2] * p[2] + cam.pv[i * 4 + 3]); return [q[0] / q[3] * .5 + .5, .5 - q[1] / q[3] * .5, q[3]]; };
  R.aspect = cam.w / cam.h;

  // ── 取景:铺满画布,太窄时围着焦点裁 ──
  let dprCap = 2, sizeKey = '';
  function resize() {
    const d = Math.min(devicePixelRatio || 1, dprCap), w = Math.max(2, Math.round(cv.clientWidth * d)), h = Math.max(2, Math.round(cv.clientHeight * d)), key = w + 'x' + h + '|' + R.lens.z.toFixed(5) + R.lens.x + R.lens.y + (R.focus ? R.focus[0].toFixed(4) : ''); if (key === sizeKey) return; sizeKey = key; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const a = w / h, [ox, oy] = R.focus || def.focus || [.5, .5], q = 1 - 1 / R.lens.z, fx = mix(ox, R.lens.x, q), fy = mix(oy, R.lens.y, q); let sx = 1, sy = 1; if (a < R.aspect) sx = a / R.aspect; else sy = R.aspect / a; sx /= R.lens.z; sy /= R.lens.z;
    R.view = [clamp(fx - sx / 2, 0, 1 - sx), clamp(fy - sy / 2, 0, 1 - sy), sx, sy]; R.canvasAspect = a; if (R.ptr) { R.ptr.u = R.view[0] + R.ptr.x * R.view[2]; R.ptr.v = R.view[1] + R.ptr.y * R.view[3]; }
    const [vx, vy, vw, vh] = R.view, m = cam.pv, X = [], Y = []; // 把裁切合进投影矩阵
    for (let j = 0; j < 4; j++) { X[j] = (m[j] + m[12 + j]) / vw - (2 * vx / vw + 1) * m[12 + j]; Y[j] = 1 * m[12 + j] - ((m[12 + j] - m[4 + j]) - 2 * vy * m[12 + j]) / vh; }
    R.pv = new Float32Array(16); for (let j = 0; j < 4; j++) { R.pv[j * 4] = X[j]; R.pv[j * 4 + 1] = Y[j]; R.pv[j * 4 + 2] = 0; R.pv[j * 4 + 3] = m[12 + j]; }
    def.resize?.(R);
  }

  // ── 涟漪 ──
  let dropAt = 0; const born = new Float32Array(12).fill(-99);
  R.drop = (x, y, amp = 1) => { const i = dropAt++ % 12; born[i] = R.time; R.drops.set([x, y, 0, amp], i * 4); };

  // ── 画 ──
  R.bind = (P) => {
    const u = P.u; gl.useProgram(P.p); gl.uniform4fv(u.uView, R.view); gl.uniform3fv(u.uEye, cam.eye); gl.uniform3fv(u.uR0, r0); gl.uniform3fv(u.uRx, rx); gl.uniform3fv(u.uRy, ry); gl.uniform1f(u.uTime, R.time); gl.uniform1f(u.uAsp, R.aspect); gl.uniform1f(u.uCalm, R.calm ? 1 : 0);
    if (u.uLod) gl.uniform1f(u.uLod, Math.max(0, Math.log2((R.img.plate?.width || cv.width) * R.view[2] / cv.width) - .35)); if (u.uDrop) gl.uniform4fv(u.uDrop, R.drops); if (u.uPV) gl.uniformMatrix4fv(u.uPV, false, R.pv);
    let n = 0; for (const [k] of names) { const loc = u['u' + k[0].toUpperCase() + k.slice(1)]; if (loc) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, R.T[k]); gl.uniform1i(loc, n); } n++; }
    R.unit = n; return u;
  };
  R.tex = (loc, t, unit = R.unit++) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
  function build() {
    names.forEach(([k], i) => { R.T[k] = texture(pics[i], { nearest: /^(n?depth|ids)$/.test(k), flat: k === 'atlas' }); });
    R.main = prog(FULL_VS, HEAD + LIB + `in vec2 vS; out vec4 o;` + def.scene + `void main(){ vec2 uv=uView.xy+vS*uView.zw; vec3 c=scene(uv); o=vec4(c+grain(vS),1.); }`);
    R.empty = gl.createVertexArray(); def.build?.(R); sizeKey = '';
  }
  function draw() {
    resize(); for (let i = 0; i < 12; i++) R.drops[i * 4 + 2] = R.time - born[i];
    def.before?.(R); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.bindVertexArray(R.empty);
    const u = R.bind(R.main); def.uniforms?.(R, u); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (def.over) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); def.over(R); gl.disable(gl.BLEND); }
  }

  // ── 输入:不拦滚轮,竖向拖动留给页面 ──
  const at = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return { u: R.view[0] + x * R.view[2], v: R.view[1] + y * R.view[3], x, y, t: e.timeStamp, type: e.pointerType }; };
  const move = (e) => { const p = at(e), q = R.ptr; R.idle = 0; const du = q ? p.u - q.u : 0, dv = q ? p.v - q.v : 0; p.speed = q ? Math.hypot(du * R.aspect, dv) / Math.max(4, p.t - q.t) * 1000 : 0; R.ptr = p; R.moved = true; def.move?.(R, p, q, du, dv); };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', (e) => { move(e); R.down = true; R.touched = true; try { cv.setPointerCapture(e.pointerId); } catch { /* 有的浏览器不给 */ } def.press?.(R, R.ptr); });
  const up = (e) => { if (!R.down) return; R.down = false; def.release?.(R, R.ptr); if (e.pointerType === 'touch') R.ptr = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!R.down) R.ptr = null; def.leave?.(R); });
  cv.addEventListener('contextmenu', (e) => { if (R.down) e.preventDefault(); });
  const mine = (e) => e.target === cv || e.target === document.body; // 刚打开、还没点过画面时也能用键盘
  addEventListener('keydown', (e) => { if (mine(e) && !e.metaKey && !e.ctrlKey && !e.altKey && ['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(e.key) && def.key?.(R, e.key, e.repeat)) { e.preventDefault(); R.idle = 0; R.touched = true; if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') R.keys = true; } });
  addEventListener('keyup', (e) => { R.keys = false; def.keyup?.(R, e.key); }); addEventListener('blur', () => { R.keys = false; def.keyup?.(R, 'Enter'); });
  R.say = (s) => cv.setAttribute('aria-label', def.aria[zh ? 'zh' : 'en'] + (s ? ' ' + s : ''));
  R.cursor = (c) => R.hot?.(c === 'pointer'); // 光标由 cue.js 画
  const cue = cues(R, def); let fv = 0; // fv: 按下的力的速度

  // ── 循环 ──
  let ready = false, raf = 0, last = 0, seen = true, frames = 0, sum = 0, drops = 0;
  const step = (dt) => { R.time += dt; R.idle += dt; const w = R.down || R.keys || R.demo.press ? 1 : 0, q = w ? 7.5 : 4.5; fv += ((w - R.force) * q * q - 2 * q * fv) * dt; R.force = clamp(R.force + fv * dt); def.step(R, dt); cue(dt); }; // R.force:按住的力,慢慢起、慢慢收
  function loop(now) {
    raf = requestAnimationFrame(loop); const ms = now - last; last = now; step(clamp(ms / 1000, 0, .05)); draw();
    if (drops < 3 && ms < 250 && ++frames > 15) { sum += ms; if (frames === 65) { if (sum / 50 > 21) dprCap = [1.5, 1.15, .85][drops++]; else drops = 9; frames = 0; sum = 0; } }
  }
  const run = () => { const on = ready && seen && !document.hidden && !R.frozen; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; run(); }).observe(cv); document.addEventListener('visibilitychange', run);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; }); cv.addEventListener('webglcontextrestored', () => { build(); run(); });
  // 截图、检查用:停住,按给定秒数推进再画一帧
  R.advance = (sec, fps = 30) => { for (let i = 0; i < sec * fps; i++) step(1 / fps); draw(); return R.time; };
  R.freeze = (on = true) => { R.frozen = on; run(); };
  window.__realm = R;
  build(); resize(); def.start?.(R); R.cursor('default'); step(.001); draw(); ready = true; cv.classList.add('on'); run(); return R;
}
