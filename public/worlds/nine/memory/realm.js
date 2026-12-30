/**
 * 梦循塔 · 互动版
 * 当年划掉的梦想还在往下落。指针碰到哪一页,那一页就飘近、翻过来给人看:画着船、火箭、小店……都被划掉了。那是别人的。
 * 只有一页还在发烫。点它,它飘到眼前;划掉的那几道,要自己动手擦。擦干净,画里的小人就活过来,拍着翅膀飞出纸面,
 * 绕着塔一圈圈往上,飞过哪一层,哪一层的书架就亮起来。那张纸回到举着的手里。
 *
 * 镜头不切。书塔、桥和人分两层,再加上远近图,指针往哪边,镜头就往哪边挪一点。
 * ?state=found 直接给出最后的样子;?state=near 停在擦之前(截图用)
 */
import { realm, clamp, smooth, mix } from '../lib/realm.js';
import { Flock, sheet } from '../lib/flock.js';
import { sound } from './sound.js';
import { PAGES } from './pages.js';
import { COLS, ROWS, loadHands, Pencil, TALL, SPAN, STRIKE, HOP, still, flyer, strike, others } from './draw.js';

const BASE = 1.1; // 一开始书塔虚多少:0 清楚,1 微虚,2 很虚
const N = 124, HW = .48, HH = .67, REACH = .5, CS = 768, FS = 640, HAND = [.3835, .5535, 11.9]; // REACH:视差里不动的那一层(离镜头 24)
let S = null, heard = 0, rubbing = 0, landed = false; // 声音:离热的那页多近、擦得多快
let flock, hero, spark, dust, tex = {}, ctx = {}, pages = [], bits = [], warm, seek = null, skip = 0;
let phase = 'fall', t = 0, found = 0, near = 0, lull = 1, front = 60, rise = 0, blur = BASE, cam = [0, 0], pv0 = null, from = null, left = 1, hop = 0, glow = 0, gone = 0, tour = -1, flap = 0, dirty = true, strokeDirty = true, last = null, tilt = [0, 0], kidP = null, walk = 0;

// ── 转动 ──
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qa = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(a / 2) / l; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const slerp = (a, b, k) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map((v) => -v); d = -d; } if (d > .9995) return a.map((v, i) => mix(v, b[i], k)); const o = Math.acos(d), s = Math.sin(o); return a.map((v, i) => (v * Math.sin((1 - k) * o) + b[i] * Math.sin(k * o)) / s); };
const axis = (q) => { const l = Math.hypot(...q), w = clamp(q[3] / l, -1, 1), s = Math.sqrt(1 - w * w); return s < 1e-4 ? [0, 0, 1, 0] : [q[0] / l / s, q[1] / l / s, q[2] / l / s, 2 * Math.acos(w)]; };
const spin = (q, v) => { const [x, y, z, w] = q, c = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; return [v[0] + 2 * (y * c[2] - z * c[1]), v[1] + 2 * (z * c[0] - x * c[2]), v[2] + 2 * (x * c[1] - y * c[0])]; };
const face = (eye, p) => { const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, z = n(eye.map((v, i) => v - p[i])), x = n([-z[1], z[0], 0]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], tr = x[0] + y[1] + z[2]; if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; };
const held = (eye, p) => qm(face(eye, p), qm(qa(0, 0, 1, .22), qm(qa(0, 1, 0, -.35), qa(1, 0, 0, .30)))); // 手里那一页的角度,和概念图一样

// ── 远近:近的多挪,远的少挪 ──
const shift = (w) => 12 / w - REACH;
const P = (R, p) => { const q = R.project(p), k = shift(Math.max(.6, q[2])); return [q[0] + cam[0] * k, q[1] + cam[1] * k, q[2]]; };
const place = (R, u, v, d, k = shift(d)) => { const r = R.ray(u - cam[0] * k, v - cam[1] * k); return [0, 1, 2].map((i) => R.cam.eye[i] + r[i] * d); }; // 画面上 (u,v)、离镜头 d 的那一点
const tiltPV = (R) => { if (!pv0) return; const m = R.pv, a = 2 * cam[0] / R.view[2], b = -2 * cam[1] / R.view[3]; for (let j = 0; j < 4; j++) { const w = pv0[j * 4 + 3], q = (j === 3 ? 12 : 0) - REACH * w; m[j * 4] = pv0[j * 4] + a * q; m[j * 4 + 1] = pv0[j * 4 + 1] + b * q; } };

const born = (R, p, z) => { const a = R.rnd() * 6.283, r = 5.1 * Math.sqrt(R.rnd()); return Object.assign(p, { x: r * Math.cos(a), y: r * Math.sin(a), z: z ?? 33, vx: 0, vy: 0, vz: 0, s: .37 + .15 * R.rnd(), ax: R.rnd() - .5, ay: R.rnd() - .5, az: (R.rnd() - .5) * .6, a: R.rnd() * 6.28, w: .35 + R.rnd() * .8, f: .55 + R.rnd() * .45, p: R.rnd() * 6.28, kind: Math.floor(R.rnd() * PAGES.length), sk: 0, no: 0 }); };
const pageAt = (R) => { const wide = R.canvasAspect > 1.15, c = [R.view[0] + R.view[2] * (wide ? .605 : .5), R.view[1] + R.view[3] * .50]; return { u: c[0], v: c[1], d: 2.3, s: 2.3 * .575 * Math.min(1, R.canvasAspect / .80) }; };

const LIGHT = `
uniform vec4 uWarm; uniform float uFront,uRise,uFound; uniform vec4 uKid; // uWarm 手里那一页;uKid 飞着的小人;uRise 已经亮到多高
float warmth(vec3 g,vec3 n){ vec3 d=uWarm.xyz-g; float r=length(d),nl=.30+.70*max(dot(n,d/r),0.); float k=uWarm.w*nl*smoothstep(uFront,uFront-5.,r)*(1.35*exp(-r/8.5)+1.7/(1.+r*r*.35)); k+=uWarm.w*.30*exp(-pow((r-uFront+2.)/1.6,2.))*exp(-r/22.);
  vec3 e=uKid.xyz-g; float q=length(e); k+=uKid.w*(.35+.65*max(dot(n,e/q),0.))*(1.5*exp(-q/3.6)+.35*exp(-q/8.)); k+=uFound*smoothstep(uRise+1.5,uRise-3.5,g.z)*(.20+.09*sin(g.z*.9+1.))*(.5+.5*max(dot(n,normalize(vec3(uWarm.xy,uWarm.z+6.)-g)),0.)); return k; }`;
const NEAR = `
uniform vec2 uCam; uniform sampler2D uNear;
const vec4 BOX=vec4(0.,.5993827,.3809028,.8388889);
vec4 nearAt(vec2 uv){ float q=mix(.80,1.,clamp(uv.x/.36,0.,1.)); vec2 p=uv-uCam*(q-.5); p.x=max(p.x,.0008); vec2 k=(p-BOX.xy)/(BOX.zw-BOX.xy); if(k.y<0.||k.y>1.||k.x>1.) return vec4(0.); return textureLod(uNear,k,max(0.,uLodN)); }
float nearDist(vec2 uv){ return mix(15.6,12.,clamp(uv.x/.36,0.,1.)); }`;
const PAPER = `
float fold(vec2 uv){ float a=exp(-pow((uv.y-.505)/.006,2.)),b=exp(-pow((uv.x-.497)/.008,2.)); return a+b; } // 折过两次,在口袋里放了很久`;

await loadHands(import.meta.url);
realm({
  base: import.meta.url, seed: 17, focus: [.42, .5],
  images: { plate: 'plate.webp', depth: 'depth.png', far: 'far.png', near: 'near.webp', soft1: 'soft1.webp', soft2: 'soft2.webp' },
  aria: { en: 'A round library tower with pages drifting down, each one a drawing that was crossed out. One page is still warm. Find it and click, or press Enter, then rub out the lines, or hold Enter. The figure in the drawing flies up through the tower and the shelves light behind it.', zh: '一座圆形的书塔，纸页不停往下落，每一页都是一张被划掉的画。其中一页还是热的。找到它点一下，或按回车；再把划掉的线擦掉，或按住回车。画里的小人会飞出来，绕着塔往上，经过的书架一层层亮起来。' },
  scene: LIGHT + `uniform float uLodN;` + NEAR + `
uniform sampler2D uFar,uSoft1,uSoft2; uniform float uBlur,uBase; uniform vec3 uGlow,uGlow2;
const vec2 OV=vec2(1.05,1.049383);
vec2 ov(vec2 p){ return (p-.5)/OV+.5; }
vec3 lit(vec3 c,float k){ vec3 warm=vec3(1.,.90,.66); float lum=dot(c,vec3(.30,.50,.20)); k*=smoothstep(.10,.34,lum); vec3 l=(lum*1.42+.11)*vec3(1.,.945,.80); float m=clamp(k*1.05,0.,.92); c=mix(c,l,m*m*(3.-2.*m)); c+=vec3(.10,.085,.075)*m*(1.-m)*2.4*lum; return 1.-(1.-c)*(1.-clamp(warm*k*lum*.30,0.,.6)); } // 先把蓝收成暖白再加光,不会发绿
vec3 tower(vec2 p,float b){ vec2 q=ov(p); if(b<.004) return pic(uPlate,q); vec3 a=texture(uSoft1,q).rgb; return b<1.?mix(pic(uPlate,q),a,b):mix(a,texture(uSoft2,q).rgb,min(b-1.,1.)); } // b:0 清楚,1 微虚,2 很虚
vec3 scene(vec2 uv){
  vec2 p=uv; for(int i=0;i<3;i++) p=uv-uCam*(texture(uFar,ov(p)).r-.5);
  vec3 g=world(p); float bl=max(uBlur,uBase*(1.-uFound*smoothstep(uRise+2.,uRise-3.,g.z)*(1.-.62*smoothstep(13.,25.,g.z)))); vec3 c=tower(p,bl); float sky=fbm(g.xy*.085+vec2(uTime*.045,g.z*.055-uTime*.02))-.5; c*=1.+.30*sky*(1.-uCalm)*(1.-.5*uFound); // 天窗外有云走过,书架上的光一直在慢慢变
  c=lit(c,warmth(g,normalize(vec3(-g.xy,.001))));
  vec4 n=nearAt(uv); if(n.a>.002){ vec2 pn=uv-uCam*(mix(.80,1.,clamp(uv.x/.36,0.,1.))-.5); vec3 q=uEye+ray(pn)*nearDist(pn),o=n.rgb/n.a; vec3 l=mix(lit(o,warmth(q,normalize(uWarm.xyz-q))*.9),o,smoothstep(.22,.10,dot(o,vec3(.3,.5,.2)))); c=mix(c,l,n.a); }
  c*=1.-.055*uBlur;
  vec2 e=(uv-uGlow.xy)*vec2(uAsp,1.); float L=uGlow.z*(.42*exp(-length(e)/.055)+.14*exp(-length(e)/.20)); e=(uv-uGlow2.xy)*vec2(uAsp,1.); L+=uGlow2.z*(.50*exp(-length(e)/.022)+.26*exp(-length(e)/.09)); return 1.-(1.-c)*(1.-clamp(vec3(1.,.93,.74)*L,0.,.9));
}`,
  build(R) {
    const { gl } = R, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(h); return c; }, black = (g) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
    gl.bindTexture(gl.TEXTURE_2D, R.T.near); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, R.img.near); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); // 边缘不发黑
    const fine = (t) => { const x = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
    for (const [k, w, h] of [['still', CS, CS * TALL], ['strike', CS, CS * TALL], ['fly', FS, FS]]) { const c = mk(w, h); ctx[k] = c.getContext('2d', { willReadFrequently: k !== 'still' }); black(ctx[k]); ctx[k].wipe = () => black(ctx[k]); }
    still(new Pencil(ctx.still, CS)); for (const k of ['still', 'strike', 'fly']) tex[k] = fine(R.texture(ctx[k].canvas)); tex.others = fine(R.texture(others(mk, PAGES))); dirty = strokeDirty = true;
    const U = LIGHT + `uniform sampler2D uOthers,uStill,uStrike,uFly; uniform vec4 uHop; uniform vec3 uInk; uniform float uLodN;` + NEAR + PAPER, HIDE = `vec2 suv=vC/vK.w; float hide=vD>nearDist(suv)?nearAt(suv).a:0.;`;
    const cool = `float up=n.z*.5+.5,f=max(dot(n,V),0.); vec3 c=mix(vec3(.60,.735,.86),vec3(.965,.985,1.),smoothstep(.10,.80,up*.66+f*.34));`;
    // 别人的那些页:各画各的,都被划掉了
    flock = new Flock(R, N, sheet(6, 8, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1; return [HW * x, HH * y, .13 * x * x + .05 * Math.sin(y * 2.2 + x) - .05]; }), `
vec4 paint(vec3 n,vec3 V,vec2 uv){ ${HIDE} ${cool} float i=floor(vK.z+.5),fr=gl_FrontFacing?1.:0.; vec2 q=vec2(uv.x,1.-uv.y); q=(clamp(q,.004,.996)+vec2(mod(i,float(${COLS})),floor(i/float(${COLS})))); vec3 d=texture(uOthers,q/vec2(${COLS}.,${ROWS}.)).rgb; float show=mix(.16,1.,fr); d.g*=1.-.90*uFound*smoothstep(uRise+1.,uRise-3.,vP.z); c=mix(c,vec3(.955,.975,.995)*(.86+.14*smoothstep(.55,1.,f)),vK.y*.92); c*=1.-.05*fold(uv); c=mix(c,mix(vec3(.235,.335,.51),vec3(.13,.21,.38),vK.y),clamp(d.r*1.1,0.,1.)*mix(.72,.88,vK.y)*show); c=mix(c,vec3(.10,.19,.38),clamp(d.g*1.1,0.,1.)*.84*show);
  float k=warmth(vP,n); c=1.-(1.-c)*(1.-clamp(vec3(1.,.88,.62)*k*.34,0.,.6)); vec2 b=abs(uv-.5)*2.; c*=1.-.07*smoothstep(.90,1.,max(b.x,b.y)); return vec4(c,1.-hide); }`,
      { bias: .006, uniforms: U, warp: `float ph=float(gl_InstanceID)*1.7,am=.10*(1.-.6*uCalm); float e=aP.y*2.6+uTime*1.5+ph; P0.z+=am*sin(e); N0=normalize(aN-vec3(0.,am*2.6*cos(e),0.)*aN.z);` });
    // 自己的那一页
    hero = new Flock(R, 1, sheet(20, 28, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1; return [HW * x, HH * y, .16 * x * x + .10 * Math.sin(y * 2.2 + x) - .05]; }), `
vec4 paint(vec3 n,vec3 V,vec2 uv){ ${HIDE} ${cool} float fr=gl_FrontFacing?1.:0.,H=vK.y,big=vK.z; vec2 q=vec2(uv.x,1.-uv.y),g=q*vec2(1.,${TALL.toFixed(2)});
  vec3 w=f>.55?mix(vec3(1.,.941,.77),vec3(1.,.975,.89),(f-.55)/.45):mix(vec3(.975,.865,.60),vec3(1.,.941,.77),f/.55); w=mix(w,vec3(1.,.985,.93),.35*exp(-dot(uv-.5,uv-.5)*5.)); vec3 pl=mix(vec3(.955,.935,.880),vec3(1.,.988,.945),smoothstep(.30,.95,up*.30+f*.70)); w=mix(w,pl,big*.85); c=mix(c,w,H);
  float fib=vn(g*vec2(150.,420.))*.5+vn(g*vec2(520.,210.)+9.)*.5,mott=fbm(g*7.)-.5; c*=1.+big*((fib-.5)*.040+mott*.050); float cr=fold(uv+vec2(.004*sin(uv.y*31.),.003*sin(uv.x*27.))*big); c*=1.-.055*cr; vec2 b=abs(uv-.5)*2.; c*=1.-.06*smoothstep(.80,1.02,max(b.x,b.y));
  float show=mix(.14,1.,fr),tooth=mix(1.,smoothstep(.10,.62,fib+.28),big*.55); vec2 d=g-uHop.xy; float cs=cos(uHop.w),sn=sin(uHop.w); d=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y)/uHop.z/${SPAN.toFixed(3)}+.5; vec4 k=(all(greaterThan(d,vec2(.004)))&&all(lessThan(d,vec2(.996))))?textureGrad(uFly,d,dFdx(g)/uHop.z/${SPAN.toFixed(3)},dFdy(g)/uHop.z/${SPAN.toFixed(3)}):vec4(0.);
  float pen=clamp(texture(uStill,q).r*1.25,0.,1.); pen=max(pen,clamp(k.r*1.3,0.,1.)*uInk.x); vec3 lead=mix(vec3(.22,.32,.50),vec3(.30,.31,.40),H); c=mix(c,lead,pen*tooth*.82*show); float st=texture(uStrike,q).g; c=mix(c,vec3(.13,.19,.36),clamp(st*1.1,0.,1.)*mix(1.,tooth,.45)*.93*show);
  float gl=k.b*uInk.y; c=mix(c,vec3(.91,.70,.27),clamp(gl*1.5,0.,1.)); float halo=exp(-dot(d-.5,d-.5)*16.)*uInk.y; c=1.-(1.-c)*(1.-vec3(.40,.31,.12)*halo*.55);
  return vec4(c,1.-hide); }`, { bias: .006, uniforms: U, warp: `float am=iK.z*.018*(1.-uCalm)+(1.-iK.z)*.05,e=aP.y*2.4+uTime*1.3; P0.z=mix(P0.z,P0.z*.42,iK.z)+am*sin(e); N0=normalize(vec3(aN.xy*mix(1.,.42,iK.z),aN.z)-vec3(0.,am*2.4*cos(e),0.));` });
    // 飞出纸面的小人:只剩发光的线
    spark = new Flock(R, 1, sheet(1, 1, (u, v) => [u - .5, v - .5, 0]), `
vec4 paint(vec3 n,vec3 V,vec2 uv){ ${HIDE} vec2 q=vec2(uv.x,1.-uv.y); float w=fwidth(q.x)*${FS}.; float l=texture(uFly,q,-.8).b*clamp(.9+w*.22,1.,2.4); float far=smoothstep(3.,10.,w); float h=exp(-dot(q-.5,q-.5)*24.)*.42*smoothstep(.5,.28,length(q-.5)); float a=clamp(l,0.,1.); vec3 c=mix(vec3(.93,.72,.27),vec3(.98,.83,.45),far); float o=a+(1.-a)*h; return vec4(mix(vec3(1.,.93,.70),c,a/max(o,.001)),o*(1.-hide)); }`, { bias: .0, uniforms: U });
    // 擦下来的铅笔屑
    dust = new Flock(R, 180, sheet(1, 1, (u, v) => [u - .5, (v - .5) * .5, 0]), `vec4 paint(vec3 n,vec3 V,vec2 uv){ return vec4(mix(vec3(.36,.42,.56),vec3(1.,.90,.62),vK.y),smoothstep(.5,.32,max(abs(uv.x-.5),abs(uv.y-.5)))); }`, { bias: .0 });
  },
  start(R) {
    S = sound(R);
    R.peek = () => ({ phase, t, left, near, found, rise, tour, seek: seek ? (seek === warm ? 'warm' : PAGES[seek.kind].t.join(' ')) : '', at: P(R, where(R).p).slice(0, 2) }); // 检查用
    for (let i = 0; i < N; i++) pages.push(born(R, {}, 1 + R.rnd() * 32)); pages.forEach((p, i) => { p.kind = i % PAGES.length; }); warm = born(R, {}, 12.5); Object.assign(warm, { s: .52, x: 1.2, y: 1.5, w: .8 });
    if (R.state === 'found') { R.touched = true; blur = 0; phase = 'hold'; t = 9; found = 1; near = 1; front = 60; rise = 40; hop = 1; glow = 1; gone = 1; left = 0; for (const s of STRIKE) s[2] = 0; }
    if (R.state === 'near') { take(R); phase = 'rub'; near = 1; blur = 1.8; }
  },
  resize(R) { pv0 = new Float32Array(R.pv); tiltPV(R); },
  before(R) {
    const { gl } = R, send = (k) => { gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, ctx[k].canvas); gl.generateMipmap(gl.TEXTURE_2D); };
    if (strokeDirty) { ctx.strike.wipe(); strike(new Pencil(ctx.strike, CS)); send('strike'); strokeDirty = false; }
    if (dirty) { ctx.fly.wipe(); ctx.fly.save(); const pen = new Pencil(ctx.fly, FS / SPAN); pen.fat = tour > 0 ? mix(1, 2.5, smooth(.2, 1.6, tour)) : 1; if (tour > .5) { pen.skip = 4; pen.once = true; } else if (glow > 0) pen.skip = 2; const T0 = performance.now(); flyer(pen, flap, glow, R.calm ? 0 : Math.floor(R.time * 5) % 3); ctx.fly.restore(); send('fly'); dirty = false; R.cost = performance.now() - T0; }
    tiltPV(R);
  },
  uniforms(R, u) {
    const { gl } = R, h = where(R), q = P(R, h.p), breath = R.calm ? 1 : 1 + .05 * Math.sin(R.time * 1.2), big = h.big; share(R, u, h); gl.uniform1f(u.uBlur, blur); gl.uniform1f(u.uBase, BASE); gl.uniform1f(u.uLodN, 0);
    gl.uniform3f(u.uGlow, q[0], q[1], (found * .75 + (1 - found) * (near * .55 + .06)) * breath * (1 - .72 * big)); const k = kidP ? P(R, kidP.p) : [0, 0, 1]; gl.uniform3f(u.uGlow2, k[0], k[1], kidP ? kidP.a * smooth(3, 7, k[2]) : 0);
  },
  over(R) {
    const { gl } = R, h = where(R), a = axis(h.q), fade = (z) => smooth(0, 1.2, z) * smooth(33.5, 31, z), set = (u) => { share(R, u, h); R.tex(u.uOthers, tex.others); R.tex(u.uStill, tex.still); R.tex(u.uStrike, tex.strike); R.tex(u.uFly, tex.fly); const H = HOP(hop); if (u.uHop) gl.uniform4f(u.uHop, H[0], H[1], H[2], H[3]); if (u.uInk) gl.uniform3f(u.uInk, mix(1, .20, gone), 1 - gone, 0); if (u.uLodN) gl.uniform1f(u.uLodN, 0); };
    flock.begin(); for (const p of pages.slice().sort((x, y) => y.w1 - x.w1)) { if (p.sk > .002) { const s = seekPose(R, p), b = axis(s.q); flock.put(...s.p, p.s, ...b, Math.max(fade(p.z), smooth(0, .4, p.sk)), smooth(.1, .9, p.sk), p.kind); } else flock.put(p.x, p.y, p.z, p.s, p.ax, p.ay, p.az, p.a, fade(p.z), 0, p.kind); } flock.draw(set);
    hero.begin(); hero.put(...h.p, h.s, ...a, phase === 'fall' ? fade(warm.z) : 1, h.heat, h.big); hero.draw(set);
    if (bits.length) { dust.begin(); for (const b of bits) dust.put(b.p[0], b.p[1], b.p[2], b.s, b.ax, b.ay, 1, b.a, smooth(0, .35, b.life), b.g); dust.draw(set); }
    if (kidP) { spark.begin(); spark.put(...kidP.p, kidP.s, ...axis(kidP.q), kidP.a); spark.draw(set); }
  },
  step(R, dt) {
    { const h = where(R), s = P(R, h.p), m = R.ptr, d = phase !== 'fall' ? 0 : seek === warm ? 0 : m ? Math.hypot((s[0] - m.u) * R.aspect, s[1] - m.v) : 9; heard += (smooth(.55, .03, d) - heard) * (1 - Math.exp(-dt * 5)); rubbing *= Math.exp(-dt * 7); if (phase === 'back' && t > 2.55 && !landed) { landed = true; S?.hit('land'); } else if (phase === 'come') landed = false; S?.set({ phase, near: heard, rub: phase === 'rub' ? clamp(Math.max(rubbing, R.keys ? .45 : 0)) : 0, left: phase === 'fall' ? 1 : left, tour, rise: clamp((rise - 5) / 32), found, pan: clamp((s[0] - R.view[0]) / R.view[2] * 2 - 1, -1, 1) }); }
    t += dt; const m = R.ptr, calm = R.calm, ease = (k) => 1 - Math.exp(-dt * k); if (skip > 0) skip -= dt;
    { const to = calm ? [0, 0] : m ? [(.5 - m.x) * .036, (.5 - m.y) * .030] : [.010 * Math.sin(R.time * .21), .007 * Math.sin(R.time * .16)]; for (const i of [0, 1]) { cam[i] += (to[i] - cam[i]) * ease(m ? 2.2 : .7); const g = m && !calm ? (i ? m.y - .5 : m.x - .5) : 0; tilt[i] += (g - tilt[i]) * ease(3); } if (calm) cam = [0, 0]; }
    if (phase === 'fall' || phase === 'hold') look(R, dt); else if (seek) { seek = null; }
    for (const p of pages) { drift(R, p, dt, false); p.sk += ((p === seek ? 1 : 0) - p.sk) * ease(p === seek ? 4.2 : 2.6); if (p.no > 0) p.no = Math.max(0, p.no - dt * 1.6); p.w1 = R.project([p.x, p.y, p.z])[2] * (1 - .8 * p.sk); } if (m && m.speed) m.speed *= Math.exp(-dt * 6);
    front = phase === 'back' || phase === 'hold' ? Math.min(60, front + dt * 7.5 * smooth(1.9, 3.2, phase === 'hold' ? 9 : t)) : front + ((phase === 'fall' ? 60 : 4) - front) * ease(phase === 'fall' ? 2.2 : 3.2);
    blur += ((phase === 'come' || phase === 'rub' || (phase === 'alive' && t < 3.0) ? 1.8 : seek ? 1.4 : phase === 'hold' || phase === 'back' ? 0 : BASE) - blur) * ease(2.4); if (blur < .004) blur = 0;
    if (phase === 'fall') {
      warm.s += (.52 - warm.s) * ease(1.6); drift(R, warm, dt, true); warm.sk += ((seek === warm ? 1 : 0) - warm.sk) * ease(seek === warm ? 4.2 : 2.6); found = Math.max(0, found - dt * .8); if (found === 0) rise = 0; if (warm.z < 6.2 && !calm) { warm.z += .3 * dt; warm.vz += .4 * dt; } // 它不会真的落到底
      const s = P(R, [warm.x, warm.y, warm.z]), best = seek === warm ? 0 : m ? Math.hypot((s[0] - m.u) * R.aspect, s[1] - m.v) : 9, auto = R.touched || calm ? .22 : .30 + .28 * Math.sin(R.time * .9); near += (Math.max(smooth(.17, .035, best), auto * .7) - near) * ease(4); lull += ((best < .07 ? .22 : 1) - lull) * ease(3);
      if (left < 1 && t > .8) { left = Math.min(1, left + dt / 2.2); STRIKE.forEach((q, i) => { q[2] = Math.max(q[2], smooth(0, .06, left * 1.06 - i / STRIKE.length)); }); strokeDirty = true; hop = 0; } // 放开手,日子一长,又被划掉了
      if (glow > 0 || gone > 0) { glow = Math.max(0, glow - dt); gone = Math.max(0, gone - dt); if (left > .5) flap = 0; dirty = true; }
    } else near += (1 - near) * ease(4);
    if (phase === 'come' && t > 1.75) { phase = 'rub'; t = 0; last = null; }
    if (phase === 'rub') { if (R.keys) { const n = STRIKE.length, i1 = (walk += dt * n / 3.4), i0 = i1 - 26; let ch = false; for (let i = Math.max(0, Math.floor(i0)); i < Math.min(n, i1); i++) if (STRIKE[i][2] > .1) { STRIKE[i][2] = Math.max(0, STRIKE[i][2] - dt * 7); ch = true; if (R.rnd() < dt * 9) crumb(R, STRIKE[i][0], STRIKE[i][1]); } if (ch) strokeDirty = true; if (i0 > n) walk = 0; } left = STRIKE.reduce((s, q) => s + q[2], 0) / STRIKE.length; if (left < .16) { phase = 'alive'; t = 0; R.learned = true; R.say(R.zh ? '线擦掉了，画里的小人动了起来。' : 'The lines are gone, and the figure in the drawing starts to move.'); } }
    if (phase === 'alive') { if (left > 0 || STRIKE.some((q) => q[2] > 0)) { for (const q of STRIKE) q[2] = Math.max(0, q[2] - dt * 1.5); left = Math.max(0, left - dt); strokeDirty = true; } glow = smooth(.25, 1.5, t); hop = smooth(0, 1, clamp((t - .9) / 2.5)); if (!calm) flap += dt * mix(2, 8.5, smooth(.3, 1.2, t)); if (R.odd = !R.odd) dirty = true; if (t > 3.35) { from = { ...where(R) }; phase = 'back'; t = 0; tour = 0; rise = 5; kidStart = kidOnPage(R); } }
    if (phase === 'back') { found = smooth(1.6, 3.2, t); if (calm) { gone = smooth(0, 1, t); rise = mix(5, 40, smooth(1, 5, t)); } if (t > 9.6) { phase = 'hold'; t = 0; R.say(R.zh ? '这一页回到了手里，书架一层层亮了起来。' : 'The page is back in hand, and the shelves are lit.'); } }
    if (phase === 'hold') { found = 1; rise = Math.min(40, rise + dt * 6); if (t > 20 && R.idle > 12 && !R.state) letGo(R); }
    if (tour >= 0 && !calm) { tour += dt; flap += dt * mix(9.5, 7, smooth(0, 2, tour)); dirty = true; gone = smooth(0, .12, tour); kidP = kidFly(R); rise = Math.max(rise, Math.min(40, kidP.p[2] - 1.5)); if (tour > 9.4) { tour = -1; kidP = null; } }
    bits = bits.filter((b) => (b.life -= dt) > 0); for (const b of bits) { b.v[2] -= dt * .55; for (let i = 0; i < 3; i++) { b.v[i] *= Math.exp(-dt * 1.4); b.p[i] += b.v[i] * dt; } b.a += dt * b.w; b.g = Math.min(1, b.g + dt * .5); }
  },
  cue(R) {
    const s = P(R, where(R).p), p = R.ptr; if (phase === 'fall') return { kind: 'tap', hot: seek === warm || (p && Math.hypot((s[0] - p.u) * R.aspect, s[1] - p.v) < .055), at: [s[0], s[1]] };
    if (phase === 'rub') return { kind: 'brush', hot: !!local(R, p, .06), k: 0, at: [s[0], s[1] + .015], sweep: [.075 * Math.min(1, R.canvasAspect), .05] }; return { kind: phase === 'hold' && t > 2 ? 'again' : 'none', hot: true, at: [.5, .5] };
  },
  move(R, p) { R.touched = true; if (phase === 'rub') rub(R, p); },
  press(R, m) {
    if (phase === 'hold') { if (seek) { seek.rest = 3; seek = null; skip = .35; } else if (t > 2) letGo(R); return; } if (phase !== 'fall') return; const s = P(R, where(R).p); if (seek === warm || Math.hypot((s[0] - m.u) * R.aspect, s[1] - m.v) < .06) { take(R); return; }
    if (!seek) look(R, 0, true); else if (seek.sk > .35) { S?.hit('no'); seek.no = 1; seek.vz += .6; seek.rest = 3; seek = null; skip = .35; } // 不是这一页:它摇一下,回去接着落
  },
  release(R, p) { last = null; if (p?.type === 'touch' && seek && seek !== warm) seek.hold = 1.6; },
  key(R, k, rep) { if (k !== 'Enter' && k !== ' ') return false; if (rep) return true; if (phase === 'fall') take(R); else if (phase === 'rub') walk = 0; else if (phase === 'hold' && t > 2) letGo(R); return true; },
});

let kidStart = null;
function share(R, u, h) { const { gl } = R, breath = R.calm ? 1 : 1 + .05 * Math.sin(R.time * 1.2); gl.uniform4f(u.uWarm, h.p[0], h.p[1], h.p[2], (found + (1 - found) * near * .16 * (1 - h.big)) * breath); gl.uniform1f(u.uFront, front); gl.uniform1f(u.uRise, rise); gl.uniform1f(u.uFound, found * breath); const k = kidP; gl.uniform4f(u.uKid, ...(k ? k.p : [0, 0, 0]), k ? k.a * smooth(.2, 1.4, tour) : 0); gl.uniform2f(u.uCam, cam[0], cam[1]); }
/** 指针底下最近的一页,飘近、翻过来 */
function look(R, dt, tap = false) {
  const m = R.ptr; if (seek && (!m && !(seek.hold > 0) || (m && Math.hypot((seek.au - m.u) * R.aspect, seek.av - m.v) > .10))) { seek = null; skip = .08; } if (seek?.hold > 0) seek.hold -= dt; if (!m || seek || (skip > 0 && !tap) || (R.idle > .6 && !tap)) return;
  let best = tap ? .07 : .046, b = null; for (const p of phase === 'hold' ? pages : [warm, ...pages]) { if ((p.rest > 0 && !tap) || p.z < 1 || p.z > 31) continue; const s = P(R, [p.x, p.y, p.z]); if (s[2] < 3) continue; const d = Math.hypot((s[0] - m.u) * R.aspect, s[1] - m.v) * (p === warm ? .55 : 1); if (d < best) { best = d; b = p; } } if (b) { seek = b; b.au = m.u; b.av = m.v; b.hold = 0; if (b !== warm) S?.hit('turn', .7); R.say(b === warm ? (R.zh ? '这一页是热的。' : 'This page is warm.') : PAGES[b.kind].t.join(' ')); }
}
function seekPose(R, p) { const k = smooth(0, 1, p.sk), d = (p === warm ? 2.1 : 1.85) * p.s / .44 / Math.min(1, .55 + .45 * R.canvasAspect), side = p.au > R.view[0] + R.view[2] * .72 ? -1 : 1, to = place(R, p.au + .062 * side, clamp(p.av - .02, R.view[1] + .15, R.view[1] + R.view[3] - .16), d, .9), no = Math.sin(p.no * 12) * p.no * .5; return { p: [p.x, p.y, p.z].map((v, i) => mix(v, to[i], k)), q: slerp(qa(p.ax, p.ay, p.az, p.a), qm(face(R.cam.eye, to), qm(qa(0, 0, 1, .06 * Math.sin(p.p) + no), qa(0, 1, 0, .12 * Math.sin(R.time * .9 + p.p)))), k) }; }
function drift(R, p, dt, own) {
  if (p.rest > 0) p.rest -= dt; const m = R.ptr, calm = R.calm; if (m && !calm && (phase === 'fall' || phase === 'hold') && p !== seek) { const s = P(R, [p.x, p.y, p.z]); if (s[2] > .5) { const du = (s[0] - m.u) * R.aspect, dv = s[1] - m.v, d = Math.hypot(du, dv); if (d < .10) { const k = (1 - d / .10) * clamp(m.speed || 0, 0, 1.5) * dt * (own ? 1 : 5) * Math.min(1, s[2] / 9), r = R.ray(clamp(m.u + .02), m.v), l = R.ray(m.u, m.v), rx = r.map((v, i) => v - l[i]), rl = Math.hypot(...rx) || 1; p.vx += rx[0] / rl * Math.sign(du) * k; p.vy += rx[1] / rl * Math.sign(du) * k; p.vz += k * .7; p.a += k * .8; } } }
  const fr = Math.exp(-dt * .9); p.vx *= fr; p.vy *= fr; p.vz *= fr; if (calm) return; const q = (own ? lull : 1) * (1 - .92 * p.sk), sw = Math.sin(R.time * p.w * 1.6 + p.p); p.x += (p.vx + sw * .34 * q) * dt; p.y += (p.vy + Math.cos(R.time * p.w * 1.3 + p.p * 2) * .28 * q) * dt; p.z += (p.vz - p.f * (.62 + .30 * Math.abs(sw)) * q) * dt; p.a += p.w * dt * (.55 + .5 * sw) * q;
  const r = Math.hypot(p.x, p.y); if (r > 5.6) { p.x *= 5.6 / r; p.y *= 5.6 / r; } if (p.z < .4) { const k = p.kind; born(R, p); p.kind = k; if (own) p.s = .52; }
}
/** 指针落在纸上的哪儿(纸面坐标,宽 0–1 高 0–1.4);离纸太远给 null */
function local(R, m, pad = .12) {
  if (!m) return null; const h = where(R), w = R.project(h.p)[2], k = shift(w), r = R.ray(m.u - cam[0] * k, m.v - cam[1] * k), n = spin(h.q, [0, 0, 1]), e = R.cam.eye, a = [0, 1, 2].reduce((s, i) => s + (h.p[i] - e[i]) * n[i], 0) / [0, 1, 2].reduce((s, i) => s + r[i] * n[i], 0), d = [0, 1, 2].map((i) => e[i] + r[i] * a - h.p[i]), x = spin(h.q, [1, 0, 0]), y = spin(h.q, [0, 1, 0]), dot = (b) => (d[0] * b[0] + d[1] * b[1] + d[2] * b[2]) / h.s;
  const X = (dot(x) / HW + 1) / 2, Y = (1 - dot(y) / HH) / 2 * TALL; return X < -pad || X > 1 + pad || Y < -pad || Y > TALL + pad ? null : [X, Y];
}
function onPage(h, X, Y, up = 0) { const v = spin(h.q, [(X * 2 - 1) * HW * h.s, (1 - Y / TALL * 2) * HH * h.s, up * h.s]); return h.p.map((c, i) => c + v[i]); }
function crumb(R, X, Y) { if (R.calm || bits.length > 170) return; const h = where(R), n = spin(h.q, [R.rnd() - .5, R.rnd() * .4 - .1, .3]); bits.push({ p: onPage(h, X + (R.rnd() - .5) * .02, Y + (R.rnd() - .5) * .02, .05), v: n.map((c) => c * (.25 + R.rnd() * .35)), s: .005 + R.rnd() * .007, ax: R.rnd() - .5, ay: R.rnd() - .5, a: R.rnd() * 6, w: (R.rnd() - .5) * 9, g: 0, life: .9 + R.rnd() * 1.1 }); }
/** 擦:从上一个点到这一个点,一路上的线都变淡。来回蹭几下就没了 */
function rub(R, m) {
  const c = local(R, m, .3); if (!c) { last = null; return; } const a = last || c, L = Math.hypot(c[0] - a[0], c[1] - a[1]); last = c; if (L < .0005) return; const rad = m.type === 'touch' ? .125 : .095, dx = c[0] - a[0], dy = c[1] - a[1]; let ch = false;
  for (const q of STRIKE) { if (q[2] <= 0) continue; const k = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (L * L)), d = Math.hypot(q[0] - a[0] - dx * k, q[1] - a[1] - dy * k); if (d > rad) continue; const cut = smooth(rad, rad * .35, d) * Math.min(.6, L * 7.5); q[2] = q[2] - cut < .07 ? 0 : q[2] - cut; ch = true; if (R.rnd() < cut * .75) crumb(R, q[0], q[1]); } rubbing = clamp(rubbing + L * 1.6); if (ch) strokeDirty = true;
}
function take(R) { S?.hit('take'); from = where(R); from = { ...from }; seek = null; phase = 'come'; t = 0; R.touched = true; R.learned = false; walk = 0; hop = 0; glow = 0; gone = 0; flap = 0; if (left < 1) { for (const s of STRIKE) s[2] = 1; strokeDirty = dirty = true; } left = 1; R.say(R.zh ? '这一页飘到眼前，画被划掉了。来回擦，或按住回车。' : 'The page comes close. The drawing is crossed out. Rub back and forth, or hold Enter.'); }
function letGo(R) { const h = where(R), a = axis(h.q); phase = 'fall'; t = 0; Object.assign(warm, { x: h.p[0], y: h.p[1], z: h.p[2], vx: .7, vy: .5, vz: 2.6, ax: a[0], ay: a[1], az: a[2], a: a[3], s: h.s, sk: 0, rest: 1.5 }); near = 1; left = 0; R.idle = 0; tour = -1; kidP = null; R.say(''); }
/** 自己那一页此刻在哪儿 */
function where(R) {
  const fall = () => { const heat = clamp(.10 + near * .95); if (warm.sk > .002) { const s = seekPose(R, warm); return { p: s.p, q: s.q, s: warm.s, heat, big: 0 }; } return { p: [warm.x, warm.y, warm.z], q: qa(warm.ax, warm.ay, warm.az, warm.a), s: warm.s, heat, big: 0 }; }; if (phase === 'fall') return fall();
  const calm = R.calm, bob = calm ? 0 : Math.sin(R.time * .9), g = pageAt(R), pn = place(R, g.u, g.v + .004 * bob, g.d, 1.1), qn = qm(face(R.cam.eye, pn), qm(qa(0, 0, 1, -.045 + .008 * bob), qm(qa(0, 1, 0, .24 * tilt[0]), qa(1, 0, 0, .20 * tilt[1]))));
  if (phase === 'come') { const k = smooth(0, 1.7, t); return { p: pn.map((v, i) => mix(from.p[i], v, k) + (i === 2 ? Math.sin(k * Math.PI) * .5 : 0)), q: slerp(from.q, qn, smooth(0, 1.35, t)), s: mix(from.s, g.s, k), heat: mix(from.heat, 1, smooth(0, .8, t)), big: smooth(.2, 1, k) }; }
  if (phase === 'rub' || phase === 'alive') return { p: pn, q: qn, s: g.s, heat: 1, big: 1 };
  const sway = calm ? 0 : Math.sin(R.time * .8) * .03, ph = place(R, HAND[0], HAND[1], HAND[2]); ph[2] += sway * .4; const qh = qm(held(R.cam.eye, ph), qa(0, 1, 0, sway * 1.4)), k = phase === 'back' ? smooth(.35, 2.6, t) : 1; if (!from) from = { p: ph, q: qh, s: 1 };
  return { p: ph.map((v, i) => mix(from.p[i], v, k) + (i === 2 ? Math.sin(k * Math.PI) * .7 : 0)), q: slerp(from.q, qh, k), s: mix(from.s, .98, k), heat: 1, big: 1 - smooth(.35, 1, k) };
}
function kidOnPage(R) { const h = where(R), H = HOP(1); const s = P(R, onPage(h, H[0], H[1])), v = R.view, half = Math.min(1, v[2] * .33 / .17), mid = half < 1 ? v[0] + v[2] * .5 : .54, path = PATH.map((p) => { const [a, b] = R.project(p), r = R.ray(mid + (a - .54) * half, b), d = Math.hypot(...p.map((c, i) => c - R.cam.eye[i])); return half < 1 ? r.map((c, i) => R.cam.eye[i] + c * d) : p; }); return { path, p: onPage(h, H[0], H[1], .04), out: place(R, mix(s[0], v[0] + v[2] * .5, .75), v[1] + v[3] * .24, 6.2), q: qm(h.q, qa(0, 0, 1, -H[3])), s: SPAN * 2 * HW * h.s * H[2] }; }
/** 飞的路线:先从纸面前往上飞出来,再绕着塔一圈圈往上,从天窗出去 */
const PATH = [[4.6, 3.4, 10.5], [1.5, 7.8, 13.5], [-5.4, 5.4, 16.2], [-5.0, 1.8, 18.6], [-.4, 2.6, 21.2], [3.4, 6.6, 24.4], [-1.2, 8.0, 28.4], [-1.6, 4.0, 32.5], [0, 1.2, 38]];
function kidFly(R) {
  const L = [kidStart.p, kidStart.out, ...kidStart.path], x = clamp(tour / 9.4) * (L.length - 1), at = (x) => { const i = Math.min(L.length - 2, Math.floor(x)), k = x - i, g = (j) => j < 0 ? L[0].map((v, n) => 2 * v - L[1][n]) : j >= L.length ? L[L.length - 1].map((v, n) => 2 * v - L[L.length - 2][n]) : L[j], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return b.map((_, n) => .5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k * k * k)); };
  const e = x < 1 ? x * x * (2 - x) : x, p = at(e), a = P(R, p), b = P(R, at(Math.min(L.length - 1.001, e + .06))), lean = clamp((b[0] - a[0]) * R.aspect / .06 * 1.6, -.75, .75); p[2] += .10 * Math.sin(flap - .6) * smooth(0, 1, tour);
  return { p, q: slerp(kidStart.q, qm(face(R.cam.eye, p), qa(0, 0, 1, -lean)), smooth(0, .9, tour)), s: mix(kidStart.s, .108 * 1.894 * Math.min(23, R.project(p)[2]) * Math.min(1, Math.max(.75, R.view[2] * 1.2)), smooth(.2, 2.0, tour)), a: smooth(9.4, 8.6, tour) };
}
