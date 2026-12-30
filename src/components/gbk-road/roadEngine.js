/**
 * roadEngine — GBK Parts 首页动画(原生 WebGL)
 *
 * 一个平放的世界:封面铺在起点,绿色虚线是一条路,沿路四站立着真实界面。
 * 镜头一镜到底:封面 → 网站 → 设计系统 → 看板 → AI 流程 → 升高看全景 → 落回封面。
 * 单位 = 封面在 1920 宽时的像素。x 向右,y 向前(画面上方),z 朝天。
 * 换界面:改贴图(public/media/projects/gbkparts/road/)和 atlas.json;调镜头:改 SHOTS;摆位置:改 BOARDS。
 */
import { uploadTexture } from '../../utils/uploadTexture';
import RECT from './atlas.json';

const D = Math.PI / 180;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (x) => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(x * 7.2); }; // 立起来时轻轻过一点再回来

// 镜头:看向哪里 x y、看到多宽、俯角(0 = 正上方)、朝向、在这里停多久、去下一站走多久
const SHOTS = [
  { at: [0, 0], w: 1920, tilt: 0, turn: 0, hold: 1.3, go: 1.5 },
  { at: [2560, 1130], w: 2480, tilt: 45, turn: -8, hold: 1.0, go: 1.3 },
  { at: [560, 2470], w: 2380, tilt: 45, turn: 9, hold: 0.9, go: 1.3 },
  { at: [2560, 3800], w: 2700, tilt: 45, turn: -7, hold: 1.1, go: 1.35 },
  { at: [1420, 5190], w: 3050, tilt: 45, turn: 4, hold: 1.5, go: 1.5 },
  { at: [1330, 1890], w: 7150, tilt: 50, turn: 0, hold: 1.5, go: 1.6 },
];

// 路:一条平滑曲线经过这些点
const ROAD = [[-2600, 330], [-1300, 130], [0, -90], [1250, -190], [2250, 60], [2620, 700], [2350, 1400], [1300, 1720], [520, 1960], [230, 2560], [900, 3010], [2050, 3080], [2660, 3420], [2500, 4020], [1100, 4270], [-250, 4330], [-620, 4680], [-250, 4960], [600, 4960], [1700, 4960], [2900, 4960], [4300, 4900]];

/**
 * 界面:[贴图名, x, y, 宽, 朝向, 立起角度(0 = 平躺), 离地, 第几站, 晚多久出现, 圆角, 侧边颜色, 斜切]
 * 第 0 站是封面,一直平躺。立着的以底边为轴。
 */
const PALE = [0.56, 0.59, 0.54], BLACK = [0.2, 0.23, 0.18], LEAF = [0.33, 0.49, 0.09];
const COVER = [-13, 0.9]; // 封面上的网页是斜切的:竖边往右倒 13 度,高度压到九成
const BOARDS = [
  ['truck', 654, 590, 718, -4.8, 0, 26, 0, 0, 16, PALE, COVER],
  ['quick', 1140, 60, 718, -4.8, 0, 26, 0, 0, 16, PALE, COVER],
  ['shop', 890, -372, 718, -4.8, 0, 26, 0, 0, 16, PALE, COVER],
  ['home', 372, 156, 726, -4.8, 0, 40, 0, 0, 16, PALE, COVER],
  ['product', 52, -318, 742, -4.4, 0, 40, 0, 0, 16, PALE, COVER],
  ['search', -358, -18, 976, 0, 0, 78, 0, 0, 16, PALE],
  ['hit', -358, -176, 976, 0, 0, 70, 0, 0, 16, PALE],
  ['c0', -754, -332, 186, 0, 0, 74, 0, 0, 27, BLACK],
  ['c1', -494, -332, 304, 0, 0, 74, 0, 0, 27, BLACK],
  ['c2', -216, -332, 222, 0, 0, 74, 0, 0, 27, BLACK],
  ['whole', 1960, 1150, 1060, 4, 62, 0, 1, 0, 16, PALE],
  ['quick', 3190, 1060, 1000, -19, 62, 0, 1, 0.14, 16, PALE],
  ['color', -170, 2500, 640, 20, 60, 0, 2, 0, 18, PALE],
  ['type', 540, 2800, 620, 9, 60, 0, 2, 0.1, 18, PALE],
  ['btn', 1250, 2560, 560, -1, 60, 0, 2, 0.2, 18, PALE],
  ['row', 590, 2270, 700, 9, 52, 0, 2, 0.42, 18, PALE],
  ['dash', 2760, 3700, 1500, -9, 62, 0, 3, 0.1, 18, PALE],
  ['alerts', 3260, 3360, 760, -13, 50, 0, 3, 0.45, 14, PALE],
  ['s0', 1500, 4060, 330, 12, 0, 22, 3, 0, 18, PALE],
  ['s1', 1440, 3800, 330, 8, 0, 22, 3, 0.06, 18, PALE],
  ['s2', 1470, 3540, 330, 4, 0, 22, 3, 0.12, 18, PALE],
  ['s3', 1590, 3290, 330, 0, 0, 22, 3, 0.18, 18, PALE],
  ['n0', 330, 5130, 620, 9, 58, 0, 4, 0, 20, PALE],
  ['n1', 1060, 5130, 620, 6, 58, 0, 4, 0.12, 20, BLACK],
  ['n2', 1790, 5130, 620, 3, 58, 0, 4, 0.24, 20, PALE],
  ['n3', 2520, 5130, 620, 0, 58, 0, 4, 0.36, 20, LEAF],
];
// 印在地上的字:[贴图名, x, y, 宽, 朝向, 第几站]
const WORDS = [
  ['title', -412, 292, 868, 0, 0],
  ['url', -674, -448, 344, 0, 0],
  ['w0', 2480, 650, 980, -8, 1],
  ['w1', 560, 1900, 1080, 9, 2],
  ['w2', 2520, 3130, 1080, -7, 3],
  ['w3', 1330, 4660, 1180, 4, 4],
];
// 四个渠道汇进看板的岔路
const FEEDS = [[1500, 4060], [1440, 3800], [1470, 3540], [1590, 3290]].map(([x, y]) => [[x + 150, y], [x + 420, y], [2080, 3640 + (y - 3640) * 0.35], [2360, 3660]]);

const VS = `attribute vec4 a;uniform mat4 V;uniform mat4 M;uniform vec2 S;uniform float kind;varying vec2 q;varying vec2 w;varying vec4 e;
void main(){vec4 p;if(kind<.5||kind>2.5){p=M*vec4(a.xy*S,0.,1.);q=a.xy*S;}else{p=vec4(a.xy,0.,1.);q=a.zw;}w=p.xy;e=a;gl_Position=V*p;}`;
// kind 0 界面 / 1 路 / 2 地面 / 3 影子 / 4 地上的字 / 5 任务
const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform float kind,rad,op,T,lit,fogA,fogB;uniform vec2 S,eye;uniform vec4 R;uniform vec3 side;uniform sampler2D A;varying vec2 q,w;varying vec4 e;
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float h(vec2 p){vec3 s=fract(vec3(p.xyx)*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
void main(){vec3 bg=vec3(.149,.173,.133);float fog=smoothstep(fogA,fogB,length(w-eye));vec4 o;
 if(kind<.5){float d=box(q,S,rad),k=max(fwidth(d),1e-3),m=clamp(.5-d/k,0.,1.)*op;vec2 t=q/S*.5+.5;
  vec3 c=side.x<0.?texture2D(A,vec2(R.x+t.x*R.z,R.y+(1.-t.y)*R.w),-.6).rgb:side;if(side.x<0.)c+=vec3(.10)*smoothstep(.55,0.,t.x+(1.-t.y)*.5)*step(.5,lit)*0.;
  c=mix(c,vec3(.66,.88,.39),lit*smoothstep(9.,0.,abs(d+5.)));o=vec4(mix(c,bg,fog*.8)*m,m);}
 else if(kind<1.5){float x=abs(q.y),k=fwidth(q.y),kk=fwidth(q.x);float dash=abs(fract(q.x/250.)-.5)*250.;
  if(S.x<.5){float line=smoothstep(6.+k,6.-k,x)*smoothstep(75.+kk,75.-kk,dash),edge=smoothstep(3.+k,3.-k,abs(x-92.)),bed=smoothstep(96.,88.,x);
   float m=max(max(line*.92,edge*.30),0.)*(1.-fog*.9);vec3 c=vec3(.66,.88,.39)*m;float b=bed*.24*(1.-fog);o=vec4(c+bg*0.*b,max(m,b));}
  else{float f=abs(fract((q.x-T*150.)/44.)-.5)*44.;float m=smoothstep(3.6+k,3.6-k,x)*smoothstep(12.+kk,12.-kk,f)*op*(1.-fog);o=vec4(vec3(.66,.88,.39)*m,m);}}
 else if(kind<2.5){float v=1.-.22*smoothstep(600.,3600.,length(w-eye));o=vec4(bg*v+(h(gl_FragCoord.xy)-.5)*.022,1.);}
 else if(kind<3.5){float d=box(q,S-70.,rad+20.);float m=smoothstep(70.,-50.,d)*.5*op*(1.-fog);o=vec4(vec3(.02,.03,.015)*m,m);}
 else if(kind<4.5){vec2 t=q/S*.5+.5;vec3 c=texture2D(A,vec2(R.x+t.x*R.z,R.y+(1.-t.y)*R.w),-.6).rgb*op*(1.-fog*.9);o=vec4(c,max(c.r,max(c.g,c.b)));}
 else{float d=box(q,vec2(46.,30.),12.),k=fwidth(d),m=clamp(.5-d/k,0.,1.);float g=exp(-max(d,0.)*.05)*.55;float tick=min(length(q-vec2(clamp(q.x,-14.,-3.),0.)),1e3);
  vec2 a=vec2(-14.,1.),b=vec2(-4.,-9.),c2=vec2(15.,11.);float t1=clamp(dot(q-a,b-a)/dot(b-a,b-a),0.,1.),t2=clamp(dot(q-b,c2-b)/dot(c2-b,c2-b),0.,1.);float ck=min(length(q-a-(b-a)*t1),length(q-b-(c2-b)*t2));
  vec3 c=mix(vec3(.66,.88,.39),vec3(.06,.09,.03),smoothstep(3.6+k,3.6-k,ck));float al=max(m,g*(1.-m));o=vec4(mix(vec3(.66,.88,.39)*g,c,m)*op,al*op*mix(.35,1.,m));}
 gl_FragColor=o;}`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };

// Catmull-Rom,按弧长取点
function curve(pts, step = 26) {
  const out = [];
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const n = Math.max(2, Math.round(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / step));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n;
      const v = [0, 1].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t));
      if (out.length) len += Math.hypot(v[0] - out[out.length - 1][0], v[1] - out[out.length - 1][1]);
      out.push([v[0], v[1], len]);
    }
  }
  return out;
}
function ribbon(line, half) {
  const v = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    v.push(p[0] + nx * half, p[1] + ny * half, p[2], half, p[0] - nx * half, p[1] - ny * half, p[2], -half);
  });
  return v;
}

// 每一站的起止时刻
const TIMES = [];
let END = 0;
for (const s of SHOTS) { TIMES.push([END, END + s.hold]); END += s.hold + s.go; }
export const LENGTH = END;

// 镜头参数:停的时候也慢慢往前挪一点,不会突然停死
function pose(t) {
  t = ((t % END) + END) % END;
  let i = SHOTS.length - 1;
  while (i > 0 && t < TIMES[i][0]) i--;
  const s = SHOTS[i], n = SHOTS[(i + 1) % SHOTS.length], into = t - TIMES[i][0];
  const creep = i === 0 ? 0 : 0.018, next = (i + 1) % SHOTS.length === 0 ? 0 : 0.018;
  let k;
  if (into <= s.hold) k = creep * (into / s.hold - 0.5) * 2;
  else k = creep + (1 - creep - next) * smooth((into - s.hold) / s.go);
  const at = (f) => { // 前后两段都看,拐弯是圆的
    const a = f(SHOTS[Math.max(0, i - 1)]), b = f(s), c = f(n), e = f(SHOTS[Math.min(SHOTS.length - 1, i + 2)]);
    if (k <= 0) return b + (b - a) * k;
    if (i >= SHOTS.length - 2) return b + (c - b) * k;
    const m0 = i === 0 ? 0 : (c - a) * 0.18, m1 = (e - b) * 0.18, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * c + (k3 - k2) * m1;
  };
  return { x: at((q) => q.at[0]), y: at((q) => q.at[1]), w: Math.exp(at((q) => Math.log(q.w))), tilt: at((q) => q.tilt) * D, turn: at((q) => q.turn) * D, i, t };
}

/** 返回 null = 没有 WebGL,由组件留着封面图 */
export function createRoad({ host, src, still, onReady }) {
  const cv = document.createElement('canvas');
  const opts = { antialias: false, alpha: false, powerPreference: 'high-performance' };
  const gl = cv.getContext('webgl', opts);
  if (!gl) return null;
  gl.getExtension('OES_standard_derivatives');
  host.append(cv);
  const P = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, text); gl.compileShader(sh); gl.attachShader(P, sh);
  }
  gl.bindAttribLocation(P, 0, 'a');
  gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn('[road]', gl.getProgramInfoLog(P)); cv.remove(); return null; }
  gl.useProgram(P);
  const loc = {}, u = (n) => (loc[n] ??= gl.getUniformLocation(P, n));
  const buf = (v) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { b, n: v.length / 4 }; };
  const line = curve(ROAD);
  const quad = buf([-1, -1, 0, 0, 1, -1, 0, 0, -1, 1, 0, 0, 1, 1, 0, 0]);
  const road = buf(ribbon(line, 100));
  const feeds = FEEDS.map((f) => buf(ribbon(curve(f, 14), 8)));
  const G = 16000, ground = buf([-G, -G, 0, 0, G, -G, 0, 0, -G, G, 0, 0, G, G, 0, 0]);
  gl.enableVertexAttribArray(0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const paint = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, b.n); };
  const tex = gl.createTexture();

  // 流程那一段路上,任务从左跑到右
  const lane = line.filter((p) => p[1] > 4900 && p[0] > -200 && p[0] < 3500);

  let W = 0, H = 0, raf = 0, last = 0, clock = 0, visible = false, ready = false, resting = false, dead = false;
  const board = (x, y, z, yaw, rise, sx, sy, skew) => { // 躺着时以中心摆放,立着时以底边为轴
    const c = Math.cos(yaw), s = Math.sin(yaw), cr = Math.cos(rise), sr = Math.sin(rise);
    const up = skew ? [-Math.sin(skew[0] * D) * skew[1], Math.cos(skew[0] * D) * skew[1], 0] : [-s * cr, c * cr, sr], n = [s * sr, -c * sr, cr], base = rise > 0.001 ? sy : 0;
    return { m: new Float32Array([c, s, 0, 0, ...up, 0, ...n, 0, x + up[0] * base, y + up[1] * base, z + up[2] * base, 1]), n };
  };

  function draw() {
    const p = pose(clock), t = p.t, fov = 28 * D, as = W / H;
    const dist = p.w / 2 / (Math.tan(fov / 2) * as);
    const sn = Math.sin(p.turn), cs = Math.cos(p.turn), fwd = [-sn, cs], st = Math.sin(p.tilt), ct = Math.cos(p.tilt);
    const eye = [p.x - fwd[0] * st * dist, p.y - fwd[1] * st * dist, ct * dist];
    const z = [-fwd[0] * st, -fwd[1] * st, ct], x = [cs, sn, 0], y = [fwd[0] * ct, fwd[1] * ct, st];
    const dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    const view = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, dot(x), dot(y), dot(z), 1]);
    const f = 1 / Math.tan(fov / 2), near = dist * 0.1, far = dist * 8 + 9000;
    const V = mul(new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]), view);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniformMatrix4fv(u('V'), false, V);
    gl.uniform1f(u('T'), clock); gl.uniform1i(u('A'), 0); gl.uniform1f(u('op'), 1); gl.uniform1f(u('lit'), 0);
    gl.uniform2f(u('eye'), p.x, p.y); gl.uniform1f(u('fogA'), p.w * 0.95); gl.uniform1f(u('fogB'), p.w * 2.3);
    gl.uniform1f(u('kind'), 2); paint(ground);
    gl.uniform1f(u('kind'), 1); gl.uniform2f(u('S'), 0, 0); paint(road);

    // 每站的东西在镜头快到时立起来,回到封面前再放平
    const back = TIMES[5][1] + 0.2;
    const rise = (st_, late) => { if (!st_) return 1; const a = TIMES[st_][0] - 0.75 + late; return still ? 1 : t < a ? 0 : t > back ? 1 - smooth((t - back) / 0.9) : pop((t - a) / 1.15); };
    const words = (list) => { for (const [name, wx, wy, ww, yaw, s] of list) {
      const r = RECT[name], sx = ww / 2, sy = (sx * r[3]) / r[2];
      gl.uniform1f(u('kind'), 4); gl.uniform2f(u('S'), sx, sy); gl.uniform4f(u('R'), ...r); gl.uniform1f(u('op'), s ? clamp(rise(s, -0.15) * 1.2) : 1);
      gl.uniformMatrix4fv(u('M'), false, board(wx, wy, 1, yaw * D, 0, sx, sy).m); paint(quad);
    } gl.uniform1f(u('op'), 1); };
    words(WORDS);
    const feed = clamp(rise(3, 0.25));
    if (feed > 0.01) { gl.uniform1f(u('kind'), 1); gl.uniform2f(u('S'), 1, 0); gl.uniform1f(u('op'), feed); feeds.forEach(paint); }

    // 任务:代码检查处停一下,等人点头,再放行
    const job = ((t - TIMES[4][0] + 0.55) / (SHOTS[4].hold + 0.9)), stops = [0.02, 0.3, 0.52, 0.76, 1];
    let run = 0, ok = 0;
    if (job > 0) { const j = clamp(job) * 3.999, n = Math.floor(j), g = smooth((j - n) / 0.72); run = stops[n] + (stops[n + 1] - stops[n]) * g; ok = n > 2 || (n === 2 && j - n < 0.3) ? 1 : 0; ok *= Math.max(0, 1 - Math.abs(j - 2.75) / 1.1); }

    // 远的先画
    const list = BOARDS.map((b, i) => ({ b, i, d: (b[1] - p.x) * fwd[0] + (b[2] - p.y) * fwd[1] })).sort((a, b) => (a.b[7] || b.b[7] ? b.d - a.d || a.i - b.i : a.i - b.i));
    for (const { b } of list) {
      const [name, bx, by, bw, yaw, lift, bz, s, late, rd, side, skew] = b, k = rise(s, late);
      if (k < 0.004) continue;
      const r = RECT[name], sx = bw / 2, sy = (sx * r[3]) / r[2], stand = lift > 0;
      const go = board(bx, by, bz * (s ? k : 1), yaw * D, stand ? Math.max(0.02, lift * D * k) : 0, sx, sy, skew);
      const seen = clamp(k * 2.2);
      // 影子:立得越高,影子越短
      const flat = stand ? Math.cos(lift * D * k) : 1, sh = board(bx + (stand ? -Math.sin(yaw * D) * sy * flat : 14) + 20, by + (stand ? Math.cos(yaw * D) * sy * flat : -34) - (stand ? 10 : 0), 0.5, yaw * D, 0, sx, sy, skew);
      gl.uniform1f(u('kind'), 3); gl.uniform1f(u('op'), seen); gl.uniform1f(u('rad'), 30); gl.uniform2f(u('S'), sx + 80, Math.max(60, sy * flat) + 80); gl.uniformMatrix4fv(u('M'), false, sh.m); paint(quad);
      // 板子的厚度:同一块形状往后叠几层
      gl.uniform1f(u('kind'), 0); gl.uniform1f(u('rad'), rd); gl.uniform2f(u('S'), sx, sy); gl.uniform4f(u('R'), ...r); gl.uniform1f(u('lit'), 0);
      const m = go.m.slice();
      for (let q = 3; q >= 0; q--) {
        const off = -q * 4.2;
        go.m[12] = m[12] + go.n[0] * off; go.m[13] = m[13] + go.n[1] * off - (stand ? 0 : q * 3); go.m[14] = m[14] + go.n[2] * off;
        if (q) gl.uniform3f(u('side'), ...side); else { gl.uniform3f(u('side'), -1, 0, 0); gl.uniform1f(u('lit'), name === 'n2' ? ok : 0); }
        gl.uniformMatrix4fv(u('M'), false, go.m); paint(quad);
      }
      gl.uniform1f(u('op'), 1);
    }
    if (job > 0 && t < back) {
      const at = lane[Math.min(lane.length - 1, Math.round(run * (lane.length - 1)))];
      const fade = clamp(job * 8) * clamp((back - t) * 3) ;
      gl.uniform1f(u('kind'), 5); gl.uniform2f(u('S'), 130, 110); gl.uniform1f(u('op'), fade);
      gl.uniformMatrix4fv(u('M'), false, board(at[0], at[1], 14, 5 * D, 0, 130, 110).m); paint(quad);
      gl.uniform1f(u('op'), 1);
    }
  }

  const size = () => {
    if (!host.clientWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = host.clientWidth; H = host.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    resting = false;
    if (ready) draw();
  };
  const tick = (now) => {
    raf = 0;
    if (!visible || dead || document.hidden) return;
    clock += last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    // 停在封面上时画面不动,画一次就够
    const rest = clock % END < SHOTS[0].hold;
    if (!rest || !resting) draw();
    resting = rest;
    raf = requestAnimationFrame(tick);
  };
  const play = () => { if (ready && visible && !still && !raf && !dead) { last = 0; raf = requestAnimationFrame(tick); } };
  const load = async () => {
    if (!await uploadTexture(gl, tex, src, () => dead)) return;
    const x = gl.getExtension('EXT_texture_filter_anisotropic');
    if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    ready = true;
    size();
    onReady();
    play();
  };
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load().catch((err) => console.warn('[road] image', err)); } }, { rootMargin: '100% 0px' });
  const watch = new IntersectionObserver(([e]) => { visible = e.intersectionRatio >= (clock ? 0.12 : 0.55); play(); }, { threshold: [0, 0.12, 0.55] });
  const resize = new ResizeObserver(size);
  near.observe(host); watch.observe(host); resize.observe(host);
  document.addEventListener('visibilitychange', play);
  if (import.meta.env.DEV) cv.seek = (t) => { visible = false; clock = t; draw(); }; // 调镜头用
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    near.disconnect(); watch.disconnect(); resize.disconnect();
    document.removeEventListener('visibilitychange', play);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cv.remove();
  };
}
