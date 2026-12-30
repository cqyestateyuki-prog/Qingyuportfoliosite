/**
 * 陨愿庭 · 互动版(蓝调,一镜到底)
 * 镜头从不断开:拂开花 → 一路走到那个人面前 → 光走了 → 再一路退回来。走近时,拂开的花又落回井沿上,因为拂开还不算告别;退远时,花才真的被风带走。
 * 一 远景:树已经不在了,落花还留着树冠的形状。拂开它们,以为告别就算完成了。
 * 二 近景:其实手心里还攥着一粒光。按住,是跟着一起攥紧:花瓣聚回来,重新拼成那棵树,可它只在攥着的时候存在。
 *    松开手,树散了,光走到树桩上,年轮一圈圈亮起来,真的东西才开始长。
 * 三 远景:小苗还很小,院子里的影子已经是一棵大树。
 *
 * ?state=near | grip | land | sprout | in | out   直接给出某个样子(截图用)
 */
import { realm, clamp, smooth, mix, HEAD, LIB } from '../lib/realm.js';
import { Flock, Memory, sheet } from '../lib/flock.js';

const load = (n) => fetch(new URL(n, import.meta.url)).then((r) => r.json()), [NEAR, inn, out] = await Promise.all(['near.json', 'move_in.json', 'move_out.json'].map(load)), MOVE = { in: inn, out };

const C = [1.3, .4], STUMP = [.96, .5, .45], SEED = [2.459, .868, .72], GATE = [-4.67, 10.34, 1.9], OUT = [-.515, .857]; // 井心、树桩、手里的种子、空着的那一跨
const BOX = [.551, .2587, .738, .934], LET = 5.2, FOCUS = [2.62, .92, .75]; // 近景里人的那一块;松手那段动作有多长;镜头对焦在哪
const G = 72, HALF = 5.4, cover = new Float32Array(G * G), ACROSS = 1.05;
let pan = .60, actFrom = 0, wideCam = null, wasDown = false, peak = 0, burst = 0, hold0 = false; const wind = { x: 0, z: 0, u: 0, v: 0, k: 0 };
const strokes = [], sweepAll = [], clips = {}; let trail = 1, mv = null, vid = 0, veil = 0, nz = 0, nt = 0, FAR = null; // mv:正在走的那段镜头;vid:它盖住了多少;veil:放不了视频时用的一层雾
let ghostAt = null, petals, mask, sprout, live = [], air = [], last = null, phase = 'hold', t = 0, grow = 0, fall = 0, shot = 0, T0 = null, lit = 0, tree = 0, ring = 0, grip2 = 0, gv = 0, act = 0, lamp = 0, full = false, cloud = [], near, gust = null, breeze = 4, opened = 0, travel = 0, grip = 0, puff = null; // grip 手刚碰到花时先轻后重;puff 点一下,花从指尖往外散开

const refill = (rnd) => { for (let i = 0; i < G * G; i++) { const x = ((i % G) + .5) / G * 2 * HALF - HALF, y = ((i / G | 0) + .5) / G * 2 * HALF - HALF, r = Math.hypot(x, y); cover[i] = r < 4.1 ? 1 : r < 5 && rnd() < .35 ? .4 : 0; } };
const left = () => { let a = 0, b = 0; for (let i = 0; i < G * G; i++) { const x = ((i % G) + .5) / G * 2 * HALF - HALF, y = ((i / G | 0) + .5) / G * 2 * HALF - HALF; if (Math.hypot(x, y) < 1.5) { a += cover[i]; b++; } } return a / b; };

function sweep(R, x, y, r, dx, dy, power = 1) { // 拂过一小块:记下蒙版,把花瓣扬起来
  const cx = (x - C[0] + HALF) / (2 * HALF) * G, cy = (y - C[1] + HALF) / (2 * HALF) * G, cr = r / (2 * HALF) * G;
  for (let j = Math.max(0, cy - cr | 0); j < Math.min(G, cy + cr + 1); j++) for (let i = Math.max(0, cx - cr | 0); i < Math.min(G, cx + cr + 1); i++) {
    const d = Math.hypot(i + .5 - cx, j + .5 - cy) / cr, k = j * G + i; if (d > .95 || !cover[k]) continue;
    const c = cover[k]; cover[k] = 0; if (R.calm) continue; for (let n = 0; n < 3; n++) if (live.length < 1500 && R.rnd() < c * .8) {
      const a = R.rnd() * 6.283, s = .4 + R.rnd() * .9; live.push({ x: (i + R.rnd()) / G * 2 * HALF - HALF + C[0], y: (j + R.rnd()) / G * 2 * HALF - HALF + C[1], z: .04 + R.rnd() * .1, vx: dx * power * s + Math.cos(a) * .35, vy: dy * power * s + Math.sin(a) * .35, vz: .5 + R.rnd() * 1.3 * power, wait: R.rnd() * .25, s: .030 + .026 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: R.rnd() - .5, w: 2 + R.rnd() * 5, a: a * 3, age: 0, life: 7 + R.rnd() * 4, seed: R.rnd(), high: .9 + R.rnd() * 1.7 });
    }
  }
}

// ── 光长成的幼苗:每帧按长势重算的一小块网格 ──
const FLOATS = 9, leafDef = [[.24, .4, .30], [.29, 3.5, .30], [.46, 1.9, .27], [.50, 5.0, .27], [.67, .9, .23], [.71, 4.0, .22], [.86, 2.5, .17], [.90, 5.6, .16], [.99, 1.2, .11]];
function buildSprout(g, time, calm) {
  const v = [], H = .24 * smooth(0, .30, g) + .72 * smooth(.32, .84, g), sway = calm ? 0 : Math.sin(time * .9) * .018, axis = (k) => { const h = H * k; return [STUMP[0] + .05 * Math.sin(k * 3.4) * k * H + sway * k * k, STUMP[1] + .03 * Math.sin(k * 2.3 + 1) * k * H, STUMP[2] + h]; };
  const tri = (a, b, c) => { v.push(...a, ...b, ...c); }, vert = (p, n, u, w, kind) => [...p, ...n, u, w, kind];
  if (H < .004) return new Float32Array(0);
  const N = 26, S = 8, ring = (k) => { const c = axis(k), r = (.0135 * (1 - .72 * k) + .002) * smooth(0, .2, g); return Array.from({ length: S }, (_, i) => { const a = i / S * 6.2832, n = [Math.cos(a), Math.sin(a), 0]; return vert([c[0] + n[0] * r, c[1] + n[1] * r, c[2]], n, i / S, k, 0); }); };
  let q = ring(0); for (let i = 1; i <= N; i++) { const w = ring(i / N); for (let j = 0; j < S; j++) { const m = (j + 1) % S; tri(q[j], q[m], w[m]); tri(q[j], w[m], w[j]); } q = w; }
  leafDef.forEach(([k, az, len], li) => {
    const early = li < 2, e = early ? .62 * smooth(.10, .34, g) + .38 * smooth(.4, .8, g) : smooth(.26 + k * .42, .60 + k * .42, g); if (e < .01) return; const o = axis(Math.min(k * .96 / Math.max(H, .01), .97)), L = len * e * 1.18, open = mix(.16, 1.02 - .12 * k, e), ca = Math.cos(az), sa = Math.sin(az), U = 9, W = 4, pts = [];
    for (let i = 0; i <= U; i++) { const u = i / U, bend = open + u * u * .62, wd = .30 * L * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .85), out = L * (u * Math.sin(open) + .18 * u * u), up = L * (u * Math.cos(open) - .30 * u * u * e); for (let j = 0; j <= W; j++) { const s = j / W * 2 - 1, fold = Math.abs(s) * wd * .34, x = out - fold * Math.cos(bend) * .5, y = s * wd, z = up + fold * Math.sin(bend); pts.push([o[0] + ca * x - sa * y, o[1] + sa * x + ca * y, o[2] + z + Math.sin(time * 1.3 + li) * .004 * u * (calm ? 0 : 1)]); } }
    const nor = (i, j) => { const P = (a, b) => pts[clamp(a, 0, U) * (W + 1) + clamp(b, 0, W)], a = P(i + 1, j), b = P(i - 1, j), c = P(i, j + 1), d = P(i, j - 1), p = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], r = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]], l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
    const at = (i, j) => vert(pts[i * (W + 1) + j], nor(i, j), i / U, j / W, 1); for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { tri(at(i, j), at(i + 1, j), at(i + 1, j + 1)); tri(at(i, j), at(i + 1, j + 1), at(i, j + 1)); }
  });
  return new Float32Array(v);
}

const PALM = [SEED[0] - .204, SEED[1] - .082, SEED[2] + .03], bez = (a, b, k, h) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k) + Math.sin(k * Math.PI) * h];
const seedAt = () => (lamp <= 0 ? bez(SEED, PALM, smooth(0, .70, act), 0) : bez(PALM, [STUMP[0], STUMP[1], STUMP[2] + .045], lamp, .5));

// ── 记忆里的树:花瓣要去的位置,从树桩往上 ──
const HOMES = (() => {
  let q = 77; const rnd = () => ((q = (q * 48271) % 2147483647) / 2147483647), P = [], n3 = () => rnd() + rnd() + rnd() - 1.5, tips = [];
  const arm = (a, d, l, r, k) => { let p = a; const N = 5; for (let i = 1; i <= N; i++) { d = d.map((v, j) => v + n3() * .16 + (j === 2 ? .05 : 0)); const m = Math.hypot(...d); d = d.map((v) => v / m); const o = p; p = p.map((v, j) => v + d[j] * l / N); const R = r * (1 - .10 * i), c = Math.round(l / N * (150 + 900 * R)); for (let c0 = 0; c0 < c; c0++) { const f = rnd(); P.push([mix(o[0], p[0], f) + n3() * R * .75, mix(o[1], p[1], f) + n3() * R * .75, mix(o[2], p[2], f) + n3() * R * .3, .55]); } }
    if (!k) { tips.push(p); return; } if (k < 3) tips.push(p); const m = k > 3 ? 3 : 2 + (rnd() < .5); for (let j = 0; j < m; j++) { let a2 = [n3(), n3(), n3() * .7]; const e = a2[0] * d[0] + a2[1] * d[1] + a2[2] * d[2]; a2 = a2.map((v, i) => v - e * d[i]); const L = Math.hypot(...a2) || 1; arm(p, d.map((v, i) => v * .74 + a2[i] / L * .72 + (i === 2 ? .12 : 0)), l * .78, r * .62, k - 1); } };
  const base = .30; for (let i = 0; i < 430; i++) { const f = Math.pow(rnd(), .9), a = rnd() * 6.283, r = (.24 * Math.exp(-f * 5.5) + .068) * (.86 + .2 * rnd()); P.push([STUMP[0] + .03 * f + r * Math.cos(a), STUMP[1] + r * Math.sin(a), STUMP[2] + .015 + base * f, .6]); } // 树干从树桩的边上收起来
  const n0 = P.length; arm([STUMP[0] + .03, STUMP[1], STUMP[2] + base - .02], [.06, 0, 1], .24, .060, 4);
  for (let i = 0; i < 1150; i++) { const c = tips[rnd() * tips.length | 0], q = .105 + .05 * rnd(); P.push([c[0] + n3() * q, c[1] + n3() * q, c[2] + n3() * q * .7, 1]); }
  let hi = 0, wx = 0; for (let i = n0; i < P.length; i++) { hi = Math.max(hi, P[i][2]); wx = Math.max(wx, Math.abs(P[i][0] - STUMP[0])); } const z0 = STUMP[2] + base, kz = (1.60 - z0) / (hi - z0), kx = .56 / wx; // 正好收在画面里
  for (let i = n0; i < P.length; i++) { const p = P[i], f = clamp((p[2] - z0) / .25); p[2] = z0 + (p[2] - z0) * kz; p[0] = STUMP[0] + (p[0] - STUMP[0]) * mix(1, kx, f); p[1] = STUMP[1] + (p[1] - STUMP[1]) * mix(1, kx, f); }
  for (const p of P) { const d = [p[0] - STUMP[0] - .02, p[1] - STUMP[1], (p[2] - 1.26) * 1.2], l = Math.hypot(...d) || 1; p[4] = clamp(.42 - (d[0] * -.52 + d[1] * .30 + d[2] * .80) / l * .46 * clamp(l / .22) + (rnd() - .5) * .34) * (p[3] < 1 ? 1.05 : 1); } return P;
})();

realm({
  base: import.meta.url, seed: 21, focus: [.60, .55],
  images: { plate: 'petals.webp', bare: 'bare.webp', bareS: 'bare_stump.webp', bareT: 'bare_tree.webp', depth: 'depth.png', nh: 'near_hand.webp', nm: 'near_mid.webp', ns: 'near_stump.webp', ndepth: 'near_depth.png', atlas: 'near_figure.webp', flow: 'near_flow.png' },
  aria: { en: 'A stone court at dusk, covered in fallen blossom. Brush the petals aside, or press Enter. The view moves in: someone still holds a small light. Hold down and the petals gather into the lost tree. Let go and the light moves to the stump, where something new grows.', zh: '傍晚的石庭，地上落满花瓣。用指针拂开，或按回车。镜头会走到那个人面前：手心里还攥着一点光。按住，花瓣会聚成那棵已经不在的树；松开，光落到树桩上，长出新的。' },
  scene: `
uniform sampler2D uBare,uBareS,uBareT,uMask,uNh,uNm,uNs,uAtlas; uniform float uShot,uGrow,uLit,uTree,uRing,uLamp,uPose,uGrip; uniform vec3 uSeed; uniform vec4 uSp; uniform sampler2D uFlow,uVidT; uniform float uVid,uM,uVeil,uBreath; // uSeed: 底图位置+亮度;uSp: 幼苗中心、半径、亮度
const vec3 STUMP=vec3(${STUMP.join(',')}); const vec4 BOX=vec4(${BOX.join(',')});
vec4 frame(float i,vec2 q){ vec2 h=.6/vec2(textureSize(uAtlas,0))*vec2(8.,4.); return textureLod(uAtlas,(vec2(mod(i,8.),floor(i/8.))+clamp(q,h,1.-h))/vec2(8.,4.),0.); }
// 相邻两格之间,这一点挪了多远。照着它把两格都推到中间的位置再合,边缘就不会有重影
vec2 flow(float i,float back,vec2 q){ vec2 h=.8/vec2(textureSize(uFlow,0))*8.; vec2 v=(textureLod(uFlow,(vec2(mod(i,8.),floor(i/8.)+back*4.)+clamp(q,h,1.-h))/8.,0.).rg*255.-128.)/127.; return v*abs(v)*64./(vec2(textureSize(uAtlas,0))/vec2(8.,4.)); }
vec4 figure(vec2 q){ q.y+=uBreath*.0016*smoothstep(.66,.22,q.y); float k=clamp((uPose+1.)/3.*31.,0.,30.999),i=floor(k),f=k-i; vec2 a=q-f*flow(i,0.,q-f*flow(i,0.,q)), b=q-(1.-f)*flow(i,1.,q-(1.-f)*flow(i,1.,q)); return mix(frame(i,a),frame(i+1.,b),f); }
vec3 near(vec2 uv){
  float L=uLamp*2.; vec3 c=L<1.?mix(pic(uNh,uv),pic(uNm,uv),L):mix(pic(uNm,uv),pic(uNs,uv),L-1.);
  c*=mix(vec3(1.),vec3(.80,.85,.97),uGrip*.55*(1.-uLamp));
  vec3 g=world(uv),w=g-uEye; vec2 e=uEye.xy+w.xy*((.447-uEye.z)/min(w.z,-1e-4))-STUMP.xy; float r=length(e); // 年轮:从里往外一圈圈亮
  float top=smoothstep(.06,.03,abs(g.z-.44))*smoothstep(.46,.40,r)*step(w.z,-1e-3); if(top>.0&&uRing>.001){ float a=atan(e.y,e.x),rr=r*(1.+.05*sin(a*3.+.7)+.03*sin(a*5.+2.)), fr=uRing*.50, w2=pow(.5+.5*cos(rr*132.),2.5), hit=exp(-pow((r-fr)/.045,2.))*(1.-smoothstep(.85,1.,uRing)); c=1.-(1.-min(c,vec3(1.)))*(1.-vec3(1.,.88,.58)*top*clamp(w2*(hit*.95+smoothstep(fr+.02,fr-.08,r)*.42)+hit*.18,0.,.95)); }
  vec2 q=(uv-BOX.xy)/(BOX.zw-BOX.xy); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 f=figure(q); c=c*(1.-f.a)+f.rgb; }
  return c;
}
vec3 wide(vec2 uv){
  vec3 g=world(uv); float m=texture(uMask,uv).r, n=fbm(g.xy*3.1)*.62+h21(floor(g.xy*42.))*.38; float k=smoothstep(n*.72-.02,n*.72+.16,m*1.02-.02);
  vec3 P=pic(uPlate,uv),B=pic(uBare,uv),c=mix(P,B,k); if(uLit<.001) return c;
  // 光在树桩上的院子;那棵树的影子从树桩底下往外铺
  float d=length((g.xy-STUMP.xy)*vec2(1.,.9)),f=uTree*11.5-1.2; vec3 S=mix(pic(uBareT,uv),pic(uBareS,uv),max(smoothstep(f-.9,f+.5,d+fbm(g.xy*1.7)*1.2-.6),smoothstep(.45,.75,g.z))); float pt=smoothstep(.03,.10,length(P-B))*smoothstep(.9,.5,g.z); vec3 S2=mix(S,min(P*clamp(S/max(B,vec3(.06)),vec3(.35),vec3(1.6)),vec3(1.)),(1.-k)*pt); return mix(c,S2,uLit);
}
vec3 clip(vec2 uv){ // 走近和退远:同一个场景按同一条路渲出来的,镜头不断
  vec3 c=textureLod(uVidT,uv,0.).rgb; if(uRing>.5&&uM>.02){ vec3 w=ray(uv); vec2 e=uEye.xy+w.xy*((.447-uEye.z)/min(w.z,-1e-4))-STUMP.xy; float r=length(e),a=atan(e.y,e.x); c=1.-(1.-c)*(1.-vec3(1.,.88,.58)*smoothstep(.45,.39,r)*step(w.z,-1e-3)*pow(.5+.5*cos(r*(1.+.05*sin(a*3.+.7)+.03*sin(a*5.+2.))*132.),2.5)*.42*smoothstep(.15,.85,uM)); }
  return c;
}
vec3 scene(vec2 uv){
  vec3 c=uVid>.998?clip(uv):uShot>.5?near(uv):wide(uv); if(uVid>.001&&uVid<=.998) c=mix(c,clip(uv),uVid); vec2 a=vec2(uAsp,1.); vec3 warm=vec3(1.,.93,.74);
  vec2 d=(uv-uSeed.xy)*a; float r=length(d), L=uSeed.z*mix(1.05*exp(-r*r/.000022)+.42*exp(-r/.0085)+.15*exp(-r/.038), 1.15*smoothstep(.0190,.0095,r)*(1.-.62*uGrip*(1.-uLamp))+(.36+.34*uGrip*(1.-uLamp))*exp(-r/.016)+.13*exp(-r/.10), uM*uM);
  d=(uv-uSp.xy)*a; r=length(d); L+=uSp.w*(.30*exp(-r/((.055*uSp.z+.012)*mix(1.,2.4,uM)))+.10*exp(-r/.20));
  c=1.-(1.-min(c,vec3(1.)))*(1.-clamp(warm*L,0.,.97)); return mix(c,vec3(.60,.655,.90),uVeil);
}`,
  build(R) {
    const { gl } = R; mask = new Memory(R, 640, 360, `
      float m=old.r-uBack; if(uB.z>0.){ vec3 g=world(uv); vec2 p=g.xy,a=uA.xy,b=uB.xy,ab=b-a; float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-5),0.,1.),d=length(p-a-ab*t)/uB.z+(fbm(p*2.3)-.5)*.75+(h21(floor(p*26.))-.5)*.22; if(g.z<1.2&&length(p-vec2(${C.join(',')}))<15.) m=max(m,1.-smoothstep(.62,1.02,d)); } o=vec4(clamp(m,0.,1.),0.,0.,1.);`, 'uniform vec4 uA,uB; uniform float uBack;');
    petals = new Flock(R, 1700, sheet(3, 4, (u, v) => { const s = (u - .5) * 2, w = Math.sin(Math.PI * Math.pow(v, .8)) * .62 + .05; return [s * w, v * 2 - 1, .34 * s * s * w + .22 * (v - .5) * (v - .5) * 4]; }),
      `vec4 paint(vec3 n,vec3 V,vec2 uv){ float l=max(dot(n,normalize(vec3(-.42,.74,.44))),0.), b=max(dot(-n,normalize(vec3(-.42,.74,.44))),0.); vec3 c=mix(vec3(.43,.48,.76),vec3(.86,.88,.985),.25+.50*l+.35*b); c=mix(c,vec3(1.,.93,.80),vK.y*.6); float f=1.-exp(-pow(vD/52.,1.5)); c=mix(c,vec3(.48,.53,.82),f); return vec4(c,1.); }`);
    // 近景的花:离焦的会变大、变软;靠近那粒光的带一点暖
    near = new Flock(R, 2900, sheet(2, 3, (u, v) => { const s = (u - .5) * 2, w = Math.sin(Math.PI * Math.pow(v, .8)) * .66 + .06; return [s * w, v * 2 - 1, .30 * s * s * w]; }),
      `vec4 paint(vec3 n,vec3 V,vec2 uv){ float l=max(dot(n,normalize(vec3(-.42,.74,.44))),0.); vec3 c=mix(vec3(.66,.70,.93),vec3(.95,.955,1.),.35+.6*l); c=mix(c,vec3(1.,.92,.74),max(vK.y,0.)); c=mix(c,vec3(.40,.44,.76),max(-vK.y,0.)); vec2 e=abs(uv*2.-1.); float s=mix(1.,smoothstep(1.05,.25,max(e.x,e.y*.9)),clamp(vK.z*1.4,0.,1.)); return vec4(c,s); }`, { bias: .004 });
    T0 = { plate: R.T.plate, depth: R.T.depth }; const px = document.createElement('canvas'); px.width = px.height = 1; const g2 = px.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, 1, 1); FAR = R.texture(px, { nearest: true });
    for (const n of ['in', 'out']) { const c = clips[n] || (clips[n] = film(n)); c.tex = R.texture(px, { flat: true }); } if (shot) R.cut(NEAR, { depth: R.T.ndepth });
    sprout = R.prog(HEAD + LIB + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aU; uniform mat4 uPV; out vec3 vN,vP,vU; void main(){ vN=aN; vP=aP; vU=aU; float d=length(aP-uEye); gl_Position=uPV*vec4(aP,1.); gl_Position.z=gl_Position.w*(d/30.-1.); }`,
      HEAD + LIB + `in vec3 vN,vP,vU; uniform float uA; out vec4 o; void main(){ vec3 V=normalize(uEye-vP),n=normalize(vN); if(dot(n,V)<0.) n=-n; float l=dot(n,normalize(vec3(-.42,.74,.44))), e=pow(1.-max(dot(n,V),0.),2.); float mid=vU.z>.5?exp(-abs(vU.y-.5)*26.):0., vein=vU.z>.5?exp(-abs(fract((vU.x-abs(vU.y-.5)*.55)*7.)-.5)*9.)*.30:0.;
        vec3 c=mix(vec3(.985,.885,.62),vec3(1.,.985,.91),clamp(.42+.62*l,0.,1.)); c=mix(c,vec3(1.,1.,.97),mid*.8); c-=vec3(.03,.05,.13)*vein; c=mix(c,vec3(.98,.95,1.),e*.35); o=vec4(min(c,1.),1.)*uA; }`);
    sprout.vao = gl.createVertexArray(); sprout.vbo = gl.createBuffer(); gl.bindVertexArray(sprout.vao); gl.bindBuffer(gl.ARRAY_BUFFER, sprout.vbo); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, FLOATS * 4, i * 12); } gl.bindVertexArray(null);
  },
  start(R) {
    refill(R.rnd); for (let i = 0; i < 90; i++) air.push({ x: R.rnd() * 20 - 9, y: 1.5 + R.rnd() * 15, z: R.rnd() * 6, s: .022 + .018 * R.rnd(), w: .6 + R.rnd() * 1.6, p: R.rnd() * 6.28, v: .16 + .16 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: R.rnd() - .5 });
    for (let i = 0; i < HOMES.length + 260; i++) cloud.push(spawn({ i, h: HOMES[i] || null, s: .0115 + .0085 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: R.rnd() - .5, w: .7 + R.rnd() * 2.4, a: R.rnd() * 6.28, seed: R.rnd(), th: HOMES[i] ? clamp((HOMES[i][2] - STUMP[2]) / 1.25) * .62 + R.rnd() * .10 : 9, on: i >= HOMES.length ? 1 : 0 }, R, true));
    if (R.state) { R.touched = true; clearAll(); cover.fill(0); wideCam = R.cam; const s = R.state;
      if (s === 'near' || s === 'grip' || s === 'land') { toNear(R); if (s === 'grip') { hold0 = true; for (let i = 0; i < 260; i++) nearStep(R, 1 / 30); } if (s === 'land') { phase = 'land'; act = 2; lamp = 1; ring = .6; t = 1.2; } } if (s === 'in') begin(R, 'in'); if (s === 'out') { toNear(R); act = 2; lamp = ring = 1; grow = .36; begin(R, 'out'); } if (s === 'sprout') { phase = 'bloom'; grow = lit = tree = 1; act = 2; lamp = 1; } } wideCam = wideCam || R.cam;
  },
  before(R) {
    const u = (A, B, back) => mask.step((u) => { R.gl.uniform4f(u.uA, ...A); R.gl.uniform4f(u.uB, ...B); R.gl.uniform1f(u.uBack, back); });
    while (sweepAll.length) { const p = sweepAll.pop(); u([...p, 0, 0], [...p, 1.4, 0], 0); }
    const list = strokes.splice(0); if (!list.length) list.push(null); list.forEach((s, i) => u(s ? [s[0], s[1], 0, 0] : [0, 0, 0, 0], s ? [s[2], s[3], s[4], 0] : [0, 0, 0, 0], i ? 0 : fall));
  },
  uniforms(R, u) {
    const { gl } = R; R.tex(u.uMask, mask.tex); const s = seedAt(), q = R.project(s), top = R.project([STUMP[0], STUMP[1], STUMP[2] + .42 * grow]), pulse = R.calm ? 1 : 1 + .08 * Math.sin(R.time * 1.4), back = phase === 'back' ? smooth(.5, 3.5, t) : 0;
    gl.uniform1f(u.uShot, shot); gl.uniform1f(u.uGrow, grow); gl.uniform1f(u.uLit, lit); gl.uniform1f(u.uTree, tree); gl.uniform1f(u.uRing, ring); gl.uniform1f(u.uLamp, lamp); gl.uniform1f(u.uPose, act); gl.uniform1f(u.uGrip, grip2); gl.uniform1f(u.uVid, vid); gl.uniform1f(u.uM, depthM()); gl.uniform1f(u.uVeil, veil); gl.uniform1f(u.uBreath, R.calm ? 0 : Math.sin(R.time * 1.45) * (1 - .5 * grip2)); R.tex(u.uVidT, (mv ? clips[mv.n] : clips.in).tex);
    const on = lit > 0 && !shot ? (phase === 'back' ? back : 0) : 1 - smooth(.02, .22, grow), p = phase === 'back' ? R.project(SEED) : q; gl.uniform3f(u.uSeed, p[0], p[1], on * pulse * mix(.9, 1 - .12 * grip2 * (1 - lamp), depthM())); gl.uniform4f(u.uSp, top[0], top[1], grow, smooth(0, .5, grow) * (1 - back) * (.92 + .08 * pulse));
  },
  over(R) {
    const { gl } = R, a = phase === 'back' ? 1 - smooth(0, 2.6, t) : 1; if (shot || phase === 'in') drawNear(R);
    if (grow > .01 && a > .01) { const d = buildSprout(grow, R.time, R.calm); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(sprout.vao); gl.bindBuffer(gl.ARRAY_BUFFER, sprout.vbo); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); const u = R.bind(sprout); gl.uniform1f(u.uA, a); gl.drawArrays(gl.TRIANGLES, 0, d.length / FLOATS); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); }
    const away = 1 - smooth(.05, .6, depthM()); if (shot || away <= 0) return; petals.begin(); for (const p of air) petals.put(p.x, p.y, p.z, p.s, p.ax, p.ay, p.az, p.a || 0, away, 0);
    for (const p of live) petals.put(p.x, p.y, p.z, p.s * (.25 + .75 * smooth(.35, 1.0, Math.hypot(p.x - 2.75, p.y - .6, (p.z - .9) * .7))), p.ax, p.ay, p.az, p.a, away * smooth(0, .12, p.age) * (1 - smooth(p.life - 1.4, p.life, p.age)), p.near || 0); petals.draw();
  },
  step(R, dt) {
    t += dt; fall = 0; if (R.idle > 6 || !R.ptr) R.cursor('default');
    if (R.demo.on && R.demo.kind === 'brush' && !R.calm && phase === 'hold' && R.demo.n < 3 && R.demo.t > .4) { const g = R.ground(R.demo.u, R.demo.v, .05); if (g && ghostAt && Math.hypot(g[0] - ghostAt[0], g[1] - ghostAt[1]) > .05) { const [x, y] = ghostAt; strokes.push([x, y, g[0], g[1], .30]); sweep(R, g[0], g[1], .28, (g[0] - x) * 5, (g[1] - y) * 5, .5); ghostAt = g; } else if (!ghostAt) ghostAt = g; } else ghostAt = null; // 示范:轻轻拂开一小道
    if (gust) { gust.t += dt; const k = gust.t / (gust.d || 3.2), a = k * 18.8 + gust.a, r = k < .3 ? .85 : mix(.85, 3.9, Math.pow(clamp((k - .3) / .7), .75)); // 先绕井一圈,再一圈圈往外
      const x = C[0] + r * Math.cos(a), y = C[1] + r * Math.sin(a); stroke(R, gust.x ?? x, gust.y ?? y, x, y, 1.25 * mix(.78, 1, smooth(0, .16, k))); gust.x = x; gust.y = y; if (k >= 1) gust = null; }
    else if (!R.touched && !R.calm && !R.demo.on && phase === 'hold' && (breeze -= dt) < 0) { breeze = 6 + R.rnd() * 3; const a = R.rnd() * 6.28, r = 2.4 + R.rnd() * 1.4, x = C[0] + r * Math.cos(a), y = C[1] + r * Math.sin(a); sweep(R, x, y, .34, -.4, .7, .7); strokes.push([x, y, x + .15, y + .1, .34]); } // 没人碰时,偶尔有一点风
    grip = last ? grip + dt / .4 : 0; if (puff) { puff.t += dt / .36; stroke(R, puff.x, puff.y, puff.x + .02, puff.y + .02, ACROSS * smooth(0, 1, puff.t) + .04); if (puff.t >= 1) puff = null; }
    opened = phase === 'hold' ? left() : opened;
    if (phase === 'hold' && opened < .14) { phase = 'clear'; t = 0; trail = 0; if (!gust && left2() > .03) gust = { t: 0, a: R.rnd() * 6.28, d: 2.1 }; } // 剩下的由风带走
    if (phase === 'clear' && trail < 1) { const a = TRAIL(trail); trail = Math.min(1, trail + dt / 1.1); const b = TRAIL(trail); strokes.push([a[0], a[1], b[0], b[1], 1.35]); // 门口那一条也顺着风出去
      if (!R.calm) for (let i = 0; i < 5; i++) { const q = R.rnd() * 6.283; live.push({ x: b[0] + (R.rnd() - .5) * 1.2, y: b[1] + (R.rnd() - .5) * 1.2, z: .05, vx: Math.cos(q) * .3 - .5, vy: Math.sin(q) * .3 + .9, vz: .5 + R.rnd() * .8, wait: R.rnd() * .1, s: .030 + .026 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: R.rnd() - .5, w: 2 + R.rnd() * 5, a: q * 3, age: 0, life: 6 + R.rnd() * 3, seed: R.rnd(), high: .8 + R.rnd() * 1.2 }); } }
    if (phase === 'clear' && t > .7 && !gust && trail >= 1) begin(R, 'in'); // 院子空了,远远看见一点光,走过去
    go(R, dt);
    if (phase === 'in' || phase === 'out') cloudStep(R, dt); else if (shot) nearStep(R, dt);
    // 竖屏装不下整个画面时,镜头左右跟着故事走;横屏没有影响
    const px = phase === 'in' ? mix(.60, .52, depthM()) : phase === 'out' ? mix(.60, .29, depthM()) : shot ? (phase === 'near' ? mix(.52, .435, smooth(0, .5, grip2)) : phase === 'let' ? mix(.42, .30, smooth(0, .8, lamp)) : .29) : phase === 'grow' || phase === 'bloom' ? .70 : .60; pan = R.calm || (mv && !mv.done && vid >= 1) ? px : pan + (px - pan) * (1 - Math.exp(-dt * 1.8)); R.focus = [pan, .55];
    if (phase === 'out') grow = Math.max(grow, mix(.36, .52, smooth(0, 4, t)));
    if (phase === 'grow') { // 镜头停下,影子从树桩底下铺出去
      grow = mix(.52, 1, smooth(0, 6.4, t)); tree = smooth(.1, 5.6, t); if (t > 6.4) { phase = 'bloom'; t = 0; R.say(R.zh ? '树桩上长出了一株新的，影子已经是一棵大树。' : 'Something new grows from the stump. Its shadow is already a full tree.'); }
      if (!gust && t > .8 && left2() > .01) gust = { t: 0, a: 1.2 };
    }
    if (phase === 'bloom' && t > 26 && R.idle > 14 && !R.state) { phase = 'back'; t = 0; }
    if (phase === 'back') { // 花又落下来,一切重新开始
      fall = dt / 6; lit = 1 - smooth(.3, 4.2, t); tree = 1 - smooth(0, 2.6, t); if (!R.calm && t < 6 && live.length < 900) for (let i = 0; i < 4; i++) { const a = R.rnd() * 6.283, r = Math.sqrt(R.rnd()) * 4.1; live.push({ x: C[0] + r * Math.cos(a), y: C[1] + r * Math.sin(a), z: 3.6 + R.rnd() * 1.4, vx: 0, vy: 0, vz: -.6, down: true, wait: 0, s: .030 + .02 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: R.rnd() - .5, w: 1 + R.rnd() * 2, a: a * 3, age: 0, life: 9, seed: R.rnd() }); }
      if (t > 6.2) { phase = 'hold'; grow = lit = tree = ring = lamp = act = grip2 = gv = 0; t = 0; refill(R.rnd); breeze = 6; R.touched = false; R.say(''); }
    }
    for (const p of air) { p.z -= p.v * dt; p.x += (-.10 + .10 * Math.sin(R.time * .7 + p.p)) * dt; p.y += .06 * dt; p.a = (p.a || p.p) + p.w * dt * (R.calm ? 0 : 1); if (R.calm) p.z += p.v * dt; if (p.z < 0) { p.z = 6; p.x = R.rnd() * 20 - 9; p.y = 1.5 + R.rnd() * 15; } }
    const drag = Math.exp(-dt * 1.5);
    for (const p of live) {
      if ((p.wait -= dt) > 0) continue; p.age += dt; p.a += p.w * dt;
      if (p.down) { p.vx = .22 * Math.sin(R.time * 1.1 + p.seed * 20); p.vy = .16 * Math.cos(R.time * .9 + p.seed * 31); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < .02) p.age = Math.max(p.age, p.life - .6), p.z = .02, p.vz = 0, p.w = 0; continue; }
      const gone = Math.hypot(p.x - C[0], p.y - C[1]) > 11.3, tx = gone ? OUT[0] : GATE[0] - p.x, ty = gone ? OUT[1] : GATE[1] + (p.seed - .5) * .5 - p.y, l = Math.hypot(tx, ty) || 1, near = smooth(6, 1.2, l), wind = smooth(.15, 1.6, p.age) * 3.6, sw = 1 - near * .8;
      const th = Math.sin(p.x * .9 + R.time * .8 + p.seed * 3) * sw, z = gone ? 2.6 : mix(p.high, 1.5 + p.seed * 1.1, near);
      p.vx = p.vx * drag + (tx / l * wind - ty / l * th * 1.7) * dt * 1.25; p.vy = p.vy * drag + (ty / l * wind + tx / l * th * 1.7) * dt * 1.25; p.vz = p.vz * drag + ((z - p.z) * 1.6 + Math.sin(R.time * 2.1 + p.seed * 40) * .8 * sw) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(.02, p.z + p.vz * dt);
    }
    live = live.filter((p) => p.age < p.life);
  },
  move(R, a, b) {
    if (shot) { const g = b && R.ray(a.u, a.v); if (g && a.speed > .12 && !R.calm) Object.assign(wind, { x: clamp((a.u - b.u) * 60, -2, 2), z: clamp(-(a.v - b.v) * 40, -2, 2), u: a.u, v: a.v, k: 1 }); return; } if (phase === 'back' || phase === 'clear' || phase === 'in') return; const g = R.ground(a.u, a.v, .05); if (!g || Math.hypot(g[0] - C[0], g[1] - C[1]) > 6.5) { last = null; return; } R.touched = true;
    if (last && a.speed > .02) { travel += Math.hypot(g[0] - last[0], g[1] - last[1]); if (travel > 4) R.learned = true; } if (last && a.speed > .02) stroke(R, last[0], last[1], g[0], g[1], (a.type === 'touch' ? .85 : .72) * mix(.22, 1, smooth(0, 1, grip))); last = g;
  },
  press(R, a) { if (shot || phase === 'clear' || phase === 'in') return; const g = R.ground(a.u, a.v, .05); if (g && phase !== 'back') { puff = { x: g[0], y: g[1], t: 0 }; last = g; } if (phase === 'bloom' && t > 3) { phase = 'back'; t = 0; } },
  leave() { last = null; },
  cue(R) {
    if (phase === 'in' || phase === 'out' || phase === 'clear') return { kind: 'none', at: [.5, .5] }; if (shot) { const q = R.project(SEED); return phase === 'near' ? { kind: 'hold', k: grip2, hot: true, at: [q[0], q[1]] } : { kind: 'none', at: [q[0], q[1]] }; }
    const q = R.project([C[0], C[1], .1]); return phase === 'hold' ? { kind: 'brush', hot: !!last, k: R.learned ? clamp((1 - opened) / .86) : 0, keep: true, dir: 0, at: [q[0] - .02, q[1] + .10], sweep: [.075, .014] } : { kind: phase === 'bloom' && t > 3 ? 'again' : 'none', at: [q[0], q[1] - .10] };
  },
  key(R, k, rep) { if (k !== 'Enter' && k !== ' ') return false; if (rep || shot || phase === 'clear' || phase === 'in') return true; if (phase === 'bloom') { phase = 'back'; t = 0; } else if (phase === 'hold' && !gust) gust = { t: 0, a: R.rnd() * 6.28 }; return true; },
});

function stroke(R, x0, y0, x1, y1, r) {
  strokes.push([x0, y0, x1, y1, r]); const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(l / (r * .5))), dx = l ? (x1 - x0) / l * Math.min(2.2, l * 8) : 0, dy = l ? (y1 - y0) / l * Math.min(2.2, l * 8) : 0;
  for (let i = 1; i <= n; i++) sweep(R, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r * .92, dx, dy);
}

// ── 走近、退远:一段按同一条路渲好的画面,每一帧都知道镜头在哪,实时的花、光、小苗跟着它走 ──
function film(n) { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: new URL(`move_${n}.mp4`, import.meta.url).href }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); return { v, tex: null, bad: false }; }
function grab(R, c, time) { const { gl } = R; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c.v); mv.f = Math.min(MOVE[mv.n].m.length - 1, Math.max(0, Math.round(time * 60))); }
const depthM = () => (mv && !mv.done && vid >= 1 ? MOVE[mv.n].m[mv.f] : shot); // 离人多近:0 远景,1 近景
function begin(R, n) {
  phase = n; t = 0; R.lens = { z: 1, x: .5, y: .5 }; nz = 0; const c = clips[n]; mv = { n, t: 0, f: -1, done: false, veil: R.calm || c.bad }; if (mv.veil) return; const me = mv, v = c.v; v.currentTime = 0; v.play().catch(() => { me.veil = true; me.t = 0; });
  if (v.requestVideoFrameCallback) { const on = (_, q) => { if (mv !== me || me.done) return; grab(R, c, q.mediaTime); v.requestVideoFrameCallback(on); }; v.requestVideoFrameCallback(on); } else me.poll = true;
}
function go(R, dt) {
  if (!mv) return; mv.t += dt; const c = clips[mv.n], J = MOVE[mv.n], arrive = () => { mv.done = true; if (mv.n === 'in') toNear(R); else toWide(R); };
  if (mv.veil) { const k = mv.t / .55; if (k >= 1 && !mv.done) { arrive(); vid = 0; } veil = k < 1 ? smooth(0, 1, k) : 1 - smooth(1, 2.2, k); if (k > 2.2) { mv = null; veil = 0; } return; }
  if (!mv.done) {
    if (mv.poll && c.v.readyState > 1) grab(R, c, c.v.currentTime); if (mv.f < 0) { if (mv.t > 2 || c.v.error) { mv.veil = true; mv.t = 0; } return; }
    vid = Math.min(1, vid + dt / .13); if (vid >= 1) R.cut({ w: NEAR.w, h: NEAR.h, pv: J.pv[mv.f], eye: J.eye[mv.f] }, { depth: FAR }); if (mv.f >= J.m.length - 2 || c.v.ended) arrive();
  } else if ((vid = Math.max(0, vid - dt / .4)) <= 0) { c.v.pause(); mv = null; }
}

// ── 近景 ──
function left2() { let a = 0; for (let i = 0; i < cover.length; i++) a += cover[i]; return a / cover.length; }
function toNear(R) { shot = 1; phase = 'near'; t = 0; act = lamp = ring = grip2 = gv = 0; full = false; live = []; last = null; R.learned = false; nt = nz = 0; pan = .52; R.focus = [pan, .55]; R.lens = { z: 1, x: .60, y: .55 }; R.cut(NEAR, { depth: R.T.ndepth }); R.say(R.zh ? '手心里还攥着一点光。按住，然后松开。' : 'A small light is still held in the hand. Hold, then let go.'); }
const TRAIL = (k) => { const l = Math.hypot(GATE[0] - C[0], GATE[1] - C[1]), d = 4 + 10 * k; return [C[0] + (GATE[0] - C[0]) / l * d, C[1] + (GATE[1] - C[1]) / l * d]; }; // 从井边到空着的那一跨,花被吹出去的路
function clearAll() { for (let k = 0; k <= 1; k += .08) sweepAll.push(TRAIL(k)); for (let r = 0; r < 7; r += .8) for (let k = 0, n = Math.max(1, Math.ceil(r * 6.283 / .8)); k < n; k++) sweepAll.push([C[0] + r * Math.cos(k / n * 6.283), C[1] + r * Math.sin(k / n * 6.283)]); }
function toWide(R) { shot = 0; clearAll(); cover.fill(0); phase = 'grow'; t = 0; lit = 1; tree = 0; lamp = 1; act = 2; grow = Math.max(grow, .52); pan = .60; R.focus = [pan, .55]; R.lens = { z: 1, x: .5, y: .5 }; R.cut(wideCam, T0); }
function spawn(p, R, first) { // 从画面上方落下来
  p.x = -1.3 + R.rnd() * 5.6; p.y = -2.4 + R.rnd() * 6.2; p.z = first ? R.rnd() * 2.6 : 2.5 + R.rnd() * .5; p.vx = p.vy = 0; p.vz = -.2; p.v = .13 + .15 * R.rnd(); p.f = 0; return p;
}
function nearStep(R, dt) {
  const down = hold0 || R.down || R.keys, demo = R.demo.press; // 示范只聚到一半就散,不替人松手
  nt += dt; const nw = R.calm || (phase === 'land' && t > 2.6) ? 0 : .055 * smooth(0, 14, nt); nz += (nw - nz) * (1 - Math.exp(-dt * 2.4)); R.lens = { z: 1 + nz, x: .52, y: .55 }; // 慢慢再近一点;要退回去之前先收住
  if (phase === 'near') {
    const want = down ? 1 : demo ? .42 : 0; gv += ((want - grip2) * (down ? .95 : 2.2) - gv) * dt * 4; grip2 = clamp(grip2 + gv * dt * (down ? .62 : 1.4)); if (down && grip2 > .985) full = true;
    if (!down && wasDown) { if (peak > .42) { phase = 'let'; t = 0; burst = 1; actFrom = act; R.say(R.zh ? '手松开了。' : 'The hand opens.'); } peak = 0; } if (down) peak = Math.max(peak, grip2); wasDown = down; act = -clamp(grip2 / .85);
  } else if (phase === 'let') { // 松手:手递出去,光自己走
    grip2 = Math.max(0, grip2 - dt * 1.6); gv = 0; act = actFrom * (1 - smooth(0, .7, t)) + 2 * t / LET; lamp = smooth(.73, 1.73, 2 * t / LET); if (t > LET * .87) { phase = 'land'; t = 0; } // 指头先松,手臂跟出去,头最后抬起来:一条连着的动作
  } else if (phase === 'land') { act = Math.min(2, act + 2 * dt / LET); lamp = 1; ring = clamp(t / 2.6); grow = .36 * smooth(1.5, 5.0, t); if (t > 5.4 && R.state !== 'land') { wasDown = false; begin(R, 'out'); return; } }
  cloudStep(R, dt);
}
function cloudStep(R, dt) {
  const drag = Math.exp(-dt * 2.2), g = phase === 'near' ? grip2 : 0, tm = R.time; wind.k *= Math.exp(-dt * 3);
  for (const p of cloud) {
    const a = p.h ? smooth(p.th, p.th + .26, g) : 0; p.k = Math.max(a, (p.k || 0) * Math.exp(-dt * 1.2)); p.a += p.w * dt * (R.calm ? 0 : 1 - .82 * a);
    if (p.h) p.on = clamp(p.on + (a > .02 || (phase === 'let' && p.on > .3) ? 1.6 : -.45) * dt); // 聚拢时才从空中显出来,散了再慢慢落没
    if (a > .001) { // 聚回来:绕着树桩转着上去
      if (p.on < .03 && p.f === 0) { const q = p.seed * 6.283 + tm; p.x = STUMP[0] + (.7 + p.seed * 1.0) * Math.cos(q); p.y = STUMP[1] + (.7 + p.seed) * Math.sin(q); p.z = .1 + p.seed * 1.2; p.f = 1; }
      const k = 16 * a, dx = p.h[0] - p.x, dy = p.h[1] - p.y, dz = p.h[2] - p.z, l = Math.hypot(dx, dy), sw = Math.min(1, l) * 5.5 * a, slip = g > .93 ? Math.max(0, Math.sin(tm * 2.3 + p.seed * 60) - .93) * 60 : 0; // 攥得再紧,也总有几片往下掉
      p.vx += (dx * k - dy * sw) * dt; p.vy += (dy * k + dx * sw) * dt; p.vz += (dz * k - slip) * dt; const e = Math.exp(-dt * (3.2 + 3 * a)); p.vx *= e; p.vy *= e; p.vz *= e;
    } else {
      p.f = 0; if (burst && p.h && p.on > .1) { const dx = p.x - STUMP[0], dy = p.y - STUMP[1], l = Math.hypot(dx, dy) + .15; p.vx += dx / l * (.5 + p.seed * .9) + (p.seed - .5) * .5; p.vy += dy / l * (.4 + p.seed * .6); p.vz += .25 + .7 * p.seed; }
      p.vx = p.vx * drag + (.05 * Math.sin(tm * .8 + p.seed * 40) - .03) * dt * 2.2; p.vy = p.vy * drag + .02 * Math.cos(tm * .7 + p.seed * 31) * dt * 2.2; p.vz = p.vz * drag + (-p.v * (R.calm ? 0 : 1)) * dt * 2.2;
    }
    if (wind.k > .02) { const q = R.project([p.x, p.y, p.z]), m = Math.exp(-((q[0] - wind.u) ** 2 * 3.2 + (q[1] - wind.v) ** 2) / .012) * wind.k; if (m > .01) { p.vx += wind.x * m * dt * 5; p.vz += wind.z * m * dt * 5; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < .02 && !(a > .001)) { if (p.h) { p.z = .02; p.vx = p.vy = p.vz = 0; } else spawn(p, R); }
  }
  burst = 0;
}
function drawNear(R) {
  const s = seedAt(), e = R.cam.eye, warm = 1 - .5 * grip2, m = depthM(), show = shot && vid <= 0 ? 1 : smooth(.18, .7, m), fd = Math.hypot(e[0] - FOCUS[0], e[1] - FOCUS[1], e[2] - FOCUS[2]) * .97, open = m ** 1.5, film = mv && !mv.done && vid >= 1, a = R.project([2.86, 1.03, .06]), b2 = R.project([2.78, 1.0, 1.42]), wide = (a[1] - b2[1]) * .20; if (show <= 0) return; near.begin();
  for (const p of cloud) { if (p.on < .02) continue; const d = Math.hypot(p.x - e[0], p.y - e[1], p.z - e[2]); if (d < 1.2) continue; if (film && d > fd) { const q = R.project([p.x, p.y, p.z]); if (q[1] > b2[1] && q[1] < a[1] && Math.abs(q[0] - (a[0] + b2[0]) / 2) < wide) continue; } const b = .044 * open * Math.abs(d - fd) / fd / p.s, r2 = (p.x - s[0]) ** 2 + (p.y - s[1]) ** 2 + (p.z - s[2]) ** 2; near.put(p.x, p.y, p.z, p.s * (1 + .75 * b), p.ax, p.ay, p.az, p.a, show * p.on * smooth(1.2, 2.4, d) / (1 + .55 * b) * (p.h ? .96 : 1), clamp(.16 / (r2 * 3 + .12)) * .75 * warm * (1 - .8 * grip2) - (p.h ? .92 * p.h[4] * p.k : 0), b); } near.draw();
}
