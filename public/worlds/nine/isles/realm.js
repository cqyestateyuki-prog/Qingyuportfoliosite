/**
 * 未竟群岛 · 划船版
 * 先是一段镜头:人在雾里贴着我们划出去,越划越远,雾散开,字从雾里出来又散掉。按住会划得更快,按 Esc 直接到岸。
 * 镜头停下的地方就是概念图。船还在往断口划,这时点一座岛,石拱带着光一口气冲过去,那座岛停了很久的塔就亮了。
 * 搭桥时镜头留在水面附近;三座岛都通了,主塔才往上长,镜头跟着升到塔顶,只升这一次。
 *
 * ?film=0 不放开头;?state=film12.5 停在第几秒;?state=bridge0|1|2 搭通了几座;?state=done 全部完工(截图用)
 */
import { realm, clamp, smooth, mix, HEAD, LIB } from '../lib/realm.js';
import { W, pos, idx } from './bay.js';

const TIP = [-39.25, 193.4], HEADING = [-.517, .856], MAX = 120, TOWER = [38.85, 210]; // 旧长廊的断口和朝向;主塔的轴
// 三座有塔的岛:中心、半径、塔(dx,dy,顶)
const ISLES = [{ c: [-70, 268], r: 28, h: 17, tw: [[0, 0, 36.4], [6, 2, 26], [-5.5, 1, 24.4]] }, { c: [-72, 158], r: 9.4, h: 6, tw: [[-1, 0, 17]] }, { c: [-22, 352], r: 25, h: 20, tw: [[0, 0, 60], [5, -1, 40]] }];
// 能走的路:t 是断口。绕开别的岛的弯都写在控制点里
const ROADS = { t0: [[...TIP], [-52, 214.5], [-62, 226], [-66.5, 241.5]], t1: [[...TIP], [-50.6, 212], [-70, 197], [-71.5, 166.5]], 10: [[-72.5, 166.5], [-78, 190], [-76, 214], [-72, 241.5]], '01': [[-72, 241.5], [-76, 214], [-78, 190], [-72.5, 166.5]], '02': [[-52, 288], [-42, 302], [-38, 312], [-33, 330]] };
const FILM = 26, BE = [-10, 74], U = [-.2221, .9750], V0 = 3.5, ST = 3.1; // 和 Blender 里划船的数字一致
const SPR = { x0: -.0305556, y0: -.0365099, w: .0604167, h: .0761139, cols: 12, rows: 11, n: 64, q: 74.6 };
const SAY = { at: [[1.5, 7.0], [9.4, 15.0], [18.2, 23.8]], y: [-22, 150, 165], wide: [[.46, .29, .42], [.425, .37, .36], [.262, .19, .46]], tall: [[.52, .27, .84], [.575, .22, .76], [.46, .19, .84]] }; // 每句几秒到几秒;在画面哪里、多宽

const sample = (P) => { const L = [], n = 160; let s = 0, last = null; for (let i = 0; i <= n; i++) { const t = i / n, e = 1 - t, w = [e * e * e, 3 * e * e * t, 3 * e * t * t, t * t * t], p = [0, 1].map((k) => w.reduce((a, v, j) => a + v * P[j][k], 0)); if (last) s += Math.hypot(p[0] - last[0], p[1] - last[1]); L.push([...p, s]); last = p; } return L; };
const roads = Object.fromEntries(Object.entries(ROADS).map(([k, P]) => { const pts = sample(P), L = pts[pts.length - 1][2]; return [k, { pts, L: Math.floor(L / W) * W, tip: k[0] === 't', to: +k[1], sc: L / (Math.floor(L / W) * W) }]; }));
const on = (r, s) => { const P = r.pts, x = clamp(s, 0, r.L) * r.sc; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] > x) b = m; else a = m; } const k = (x - P[a][2]) / (P[b][2] - P[a][2] || 1), z = r.tip ? .62 + 5 * smooth(2, r.L * .85, s) : 5.6 + 1.2 * Math.sin(Math.PI * clamp(s / r.L)); return [mix(P[a][0], P[b][0], k), mix(P[a][1], P[b][1], k), z]; };
const spring = (g) => 1 - Math.exp(-6 * g) * Math.cos(8.5 * g);

let bay, line, boatP, dust, runs, queue, lit, grown, grow, aim, sketch, fade, push, away, doneAt, B, film = null, words, sparks = [], fx = [.40, .58], calmWord = 0;
const reset = () => { runs = []; queue = []; lit = [-1, -1, -1]; grown = 0; grow = 0; aim = -1; sketch = 0; fade = 1; push = { z: 1, x: .4, y: .58, vz: 0, vx: 0, vy: 0, gz: 1, gx: .4, gy: .58, hold: 0, jolt: 0, tail: 0 }; away = 0; doneAt = -1; };
const joined = (k) => runs.some((r) => r.road.to === k) || queue.some((q) => roads[q].to === k);
function route(k) { // 从已经搭通的地方,怎么走到第 k 座岛
  if (joined(k)) return []; const has = (i) => joined(i);
  if (k === 0) return has(1) ? ['10'] : ['t0']; if (k === 1) return has(0) ? ['01'] : ['t1']; return has(0) ? ['02'] : has(1) ? ['10', '02'] : ['t0', '02'];
}
function launch(R, name) {
  const road = roads[name]; runs.push({ road, s: 0, t: 0, T: clamp(road.L / 46, 1.05, 1.6), bays: Array(Math.round(road.L / W)).fill(-1), hit: false });
  const p = on(road, 0); burst(R, [p[0], p[1], 1], 26, 7, 1); if (!R.calm) R.drop(p[0], p[1], 1.6);
}
function send(R, k) { const w = route(k); if (!w.length || doneAt >= 0 || film) return false; R.touched = true; R.learned = true; queue.push(...w); return true; }
function burst(R, p, n, v, gold, up = 1) { if (R.calm) return; for (let i = 0; i < n && sparks.length < 1400; i++) { const a = R.rnd() * 6.283, r = v * (.25 + .75 * R.rnd()); sparks.push({ x: p[0], y: p[1], z: p[2], vx: Math.cos(a) * r * .55, vy: Math.sin(a) * r * .55, vz: r * (.5 + R.rnd()) * up, t: 0, T: .5 + .8 * R.rnd(), g: gold, s: .10 + .16 * R.rnd() }); } }
const near = (R, a) => { let best = -1, d0 = 1e9; ISLES.forEach((I, k) => { if (joined(k)) return; const q = R.project([...I.c, I.tw[0][2] * .4]), d = Math.hypot((a.u - q[0]) * R.aspect, (a.v - q[1]) * .8); if (d < d0) { d0 = d; best = k; } }); return best; };

const BAY_VS = HEAD + LIB + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; layout(location=3) in vec4 iN; // A(xyz,升起多久) B(xyz,金光) 两端法线
uniform mat4 uPV; uniform float uFlip,uSink; out vec3 vP; out float vD,vG,vH,vL2; out vec2 vL; out vec4 vR; out vec4 vF;
void main(){ float u=aP.x/${W.toFixed(2)}+.5; vec3 c=mix(iA.xyz,iB.xyz,u); vec2 n=normalize(mix(iN.xy,iN.zw,u)); float z=aP.z<-8.?-1.5:c.z+aP.z; float g=max(iA.w,0.), rise=(1.-exp(-6.*g)*cos(8.5*g))*uSink; z-=(1.-rise)*(c.z+2.6);
  vec3 w=vec3(c.xy+n*aP.y,z); vH=z; vL=vec2(aP.x,aP.z); vP=w; vG=g; vL2=iB.w; vR=uPV*vec4(w,1.); vR.z=length(w-uEye); if(uFlip>.5) w.z=-w.z; vD=length(w-uEye); gl_Position=uPV*vec4(w,1.); vF=gl_Position; gl_Position.z=gl_Position.w*(vD/420.-1.); }`;
const BAY_FS = HEAD + LIB + `
in vec3 vP; in float vD,vG,vH,vL2; in vec2 vL; in vec4 vR; in vec4 vF; uniform float uFlip,uFade; out vec4 o;
bool rock(){ vec2 q=uView.xy+(vec2(vF.x,-vF.y)/vF.w*.5+.5)*uView.zw; return world(q).z>.25; } // 倒影只落在水上

void main(){
  if(vH<0.) discard; vec2 pu=uView.xy+(vec2(vR.x,-vR.y)/vR.w*.5+.5)*uView.zw; if(dist(pu)<vR.z-3.&&world(pu).z>.2) discard; if(uFlip>.5&&rock()) discard; vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); vec3 V=normalize(uEye-vec3(vP.xy,uFlip>.5?-vP.z:vP.z)); if(dot(n,uFlip>.5?normalize(uEye*vec3(1.,1.,-1.)-vP):V)<0.) n=-n;
  float l=max(dot(n,normalize(vec3(-.95,-.16,.46))),0.), up=n.z*.5+.5, deep=smoothstep(-6.,-.4,vL.y); vec3 c=vec3(.972,.965,.985)*(vec3(.735,.728,.815)*(.82+.24*up)+vec3(1.,.97,.93)*l*.40); c*=mix(1.,.90,step(vL.y,-.3)*deep*.6);
  float f=1.-exp(-pow(vD/400.,1.35)); f=1.-(1.-f)*(1.-.42*exp(-max(vH,0.)/3.)*smoothstep(110.,240.,vD)); f=max(f,smoothstep(215.,320.,vP.y)*(.45+.55*exp(-max(vH,0.)/2.6))*.92); c=mix(c,vec3(.80,.80,.905),f);
  float hot=exp(-vG*2.6)*.95+vL2*(.30+.55*smoothstep(-1.6,-.2,vL.y)); c=1.-(1.-c)*(1.-vec3(1.,.92,.64)*clamp(hot,0.,1.)); // 刚升起来的石头还带着光
  float a=uFade*smoothstep(0.,.06,vG); if(uFlip>.5){ c=mix(c,vec3(.55,.54,.74),.26); a*=.66*exp(-vH*.02); } o=vec4(c*a,a);
}`;
const LINE_VS = HEAD + LIB + `layout(location=0) in vec4 aP; layout(location=1) in vec2 aQ; uniform mat4 uPV; uniform vec2 uPx; uniform float uFlip; out vec2 vQ; out float vK,vW; out vec4 vR,vF;
layout(location=2) in vec3 aT; void main(){ vec3 a=aP.xyz,b=aT; vR=uPV*vec4(a,1.); vR.z=length(a-uEye); if(uFlip>.5){ a.z=-a.z; b.z=-b.z; } vec4 p=uPV*vec4(a,1.),q=uPV*vec4(b,1.); vec2 d=normalize((q.xy/q.w-p.xy/p.w)/uPx+vec2(1e-6,0.)); vec2 n=vec2(-d.y,d.x); vW=aQ.y; p.xy+=n*aP.w*aQ.y*uPx*p.w; p.z=0.; gl_Position=p; vF=p; vQ=vec2(aP.w,0.); vK=aQ.x; }`;
const LINE_FS = HEAD + LIB + `in vec2 vQ; in float vK,vW; in vec4 vR,vF; uniform float uFlip; out vec4 o; void main(){ if(uFlip>.5&&world(uView.xy+(vec2(vF.x,-vF.y)/vF.w*.5+.5)*uView.zw).z>.25) discard; if(dist(uView.xy+(vec2(vR.x,-vR.y)/vR.w*.5+.5)*uView.zw)<vR.z-9.) discard; float d=abs(vQ.x)*vW, a=vK*(exp(-d*d/1.1)+.30*exp(-d/3.4)); a*=smoothstep(1.,.7,abs(vQ.x)); if(uFlip>.5) a*=.42; o=vec4(vec3(1.,.93,.66)*a,a*.55); }`;
const DUST_VS = HEAD + LIB + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; uniform mat4 uPV; uniform float uH; out float vA,vG; void main(){ gl_Position=uPV*vec4(aP.xyz,1.); float w=gl_Position.w; gl_Position.z=0.; gl_PointSize=clamp(aP.w*uH*1.48/w*2.6,1.5,64.); vA=aQ.x; vG=aQ.y; }`;
const DUST_FS = HEAD + `in float vA,vG; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q), a=vA*(exp(-d*7.)+.22*exp(-d*2.2))*smoothstep(1.,.6,d); o=vec4(mix(vec3(.96,.95,1.),vec3(1.,.90,.58),vG)*a,a*mix(.75,.35,vG)); }`;
const BOAT_VS = HEAD + LIB + `uniform vec4 uBox; out vec2 vT,vUv; void main(){ vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); vT=p; vUv=uBox.xy+p*uBox.zw; vec2 s=(vUv-uView.xy)/uView.zw; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); }`;
const BOAT_FS = HEAD + LIB + `in vec2 vT,vUv; uniform sampler2D uBoat; uniform vec4 uFr; uniform vec3 uK; out vec4 o; // uFr: 帧a 帧b 混合 正/倒;uK: 透明度 远近雾 水面线
vec4 cell(float f,vec2 t){ vec2 c=vec2(mod(f,12.),floor(f/12.)); t=clamp(t,vec2(.012),vec2(.988)); return texture(uBoat,(c+t)/vec2(12.,11.)); }
void main(){ vec2 t=vT; if(uFr.w>.5){ float dn=max(0.,t.y-uK.z); t.x+=(sin(t.y*46.-uTime*2.3)+.6*sin(t.y*83.+uTime*3.1))*.020*smoothstep(0.,.35,dn); }
  vec4 c=mix(cell(uFr.x,t),cell(uFr.y,t),uFr.z); c.rgb*=vec3(.96,.94,1.02); c.rgb=mix(c.rgb,vec3(.66,.655,.83)*c.a,uK.y); if(uFr.w>.5){ c.rgb=mix(c.rgb,vec3(.42,.41,.62)*c.a,.38); c*=.62; } o=c*uK.x; }`;

const strip = [], seg = (a, b, ka, kb, w) => { const v = (p, q, side, k, sg) => [p[0], p[1], p[2], side, k, w, ...(sg > 0 ? q : [2 * p[0] - q[0], 2 * p[1] - q[1], 2 * p[2] - q[2]])], A0 = v(a, b, -1, ka, 1), A1 = v(a, b, 1, ka, 1), B0 = v(b, a, -1, kb, -1), B1 = v(b, a, 1, kb, -1); strip.push(...A0, ...A1, ...B1, ...A0, ...B1, ...B0); };
const hero = {}, url = (n) => new URL(n, import.meta.url).href, Q_ = new URLSearchParams(location.search), wantFilm = Q_.get('film') !== '0' && !matchMedia('(prefers-reduced-motion: reduce)').matches && (!Q_.get('state') || /^film/.test(Q_.get('state')));
const pic = (n) => { const im = new Image(); im.src = url(n); return im.decode().then(() => im); };
const [boatImg, wordImg, track] = await Promise.all([pic('boat.webp'), pic(Q_.get('lang') === 'zh' ? 'words_zh.webp' : 'words_en.webp'), fetch(url('track.json')).then((r) => r.json())]);
let video = null; if (wantFilm) { video = document.createElement('video'); Object.assign(video, { muted: true, playsInline: true, preload: 'auto' }); const clip = Math.max(innerWidth, innerHeight * 16 / 9) * devicePixelRatio > 1900 && !matchMedia('(pointer: coarse)').matches ? 'row.mp4' : 'row_s.mp4'; /* 大屏 2560 宽,手机和小窗 1600 宽 */ video.src = Q_.get('state') ? URL.createObjectURL(await fetch(url(clip)).then((r) => r.blob())) : url(clip); }

realm({
  base: import.meta.url, seed: 31, focus: [.40, .58],
  images: { plate: 'plate.webp', depth: 'depth.png' },
  aria: { en: 'Someone rows out through the fog toward white islands with unfinished towers. Some ideas stayed sketches because one person could not finish them alone. AI has the tools. You give them meaning. Go build what has never existed before. Click an island, or press Enter, to throw a bridge to it. Escape skips the opening.', zh: '有人划着小船穿过雾，去往几座塔都没盖完的白色岛屿。过去，一个人做不到的事停在了草图里。AI 拥有世界的工具，而你，拥有世界的意义。去构建不曾存在过的奇迹吧。点一座岛，或按回车，桥就搭过去。按 Esc 跳过开头。' },
  scene: `
uniform vec4 uLamp[8],uLampR[4]; uniform vec4 uBoatL; uniform vec3 uGlow; // uLamp: 底图位置、亮度、远近;uBoatL: 船灯位置、亮度、大小;uGlow: 主塔的光、光柱、全场
uniform sampler2D uFilmT,uWords; uniform float uFilm; uniform vec3 uFE,uF0,uFX,uFY; uniform vec4 uWd,uWs; uniform float uVeil; // uFilm: 1=整个是开头的镜头;uWd: 中心 x z 宽 高;uWs: 哪一句、出来多少、散了多少、离多远
const float FH=2./3.; // 视频上面三分之二是画面,左下角是远近
float deep(vec2 uv){ return 8.*exp2(6.*textureLod(uFilmT,vec2(clamp(uv.x,.002,.998)*.5,FH+clamp(uv.y,.004,.996)/3.),0.).r); }
vec3 word(vec2 uv,vec3 c){
  if(uWs.y<=0.) return c; vec3 d=uF0+uFX*uv.x+uFY*uv.y; float t=(uWs.w-uFE.y)/d.y; vec3 p=uFE+d*t; bool ref=p.z<0.; if(ref){ float w=p.z; p.x+=(sin(w*.55+uTime*.9)+.5*sin(w*1.3-uTime*1.4))*(.10+.012*-w); p.z=-p.z; }
  vec2 q=(p.xz-uWd.xy)/uWd.zw; if(abs(q.x)>.62||abs(q.y)>.75) return c;
  vec2 fp=p.xz*.085; float n=fbm(fp+vec2(-uTime*.10,uTime*.02)), n2=fbm(fp*2.3+vec2(uTime*.07,-uTime*.05)+9.); float in_=smoothstep(n*.75,n*.75+.30,uWs.y*1.12+.10*(.5-q.x)*uWs.y), out_=1.-smoothstep(n*.75,n*.75+.30,uWs.z*1.12); float k=in_*out_; if(uFilm>.5&&uVeil<.8){ float dz=uWs.w-uFE.y; k*=smoothstep(dz*.80,dz*.97,deep(uv)); } if(k<=.002) return c;
  vec2 e=(vec2(n,n2)-.5)*vec2(.10,.26)*(1.-in_)+vec2(.10+.10*n,.10*(n2-.3))*uWs.z*uWs.z; q-=e; vec2 s=vec2(q.x+.5,.5-q.y); if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return c; s.y=(s.y+uWs.x)/3.;
  vec3 m=texture(uWords,s).rgb; float soft=(1.-in_)+uWs.z, sharp=ref?m.g*.8+m.b*.25:mix(m.r,m.g,clamp(soft*1.4,0.,1.)); float a=k*(ref?.34*exp(-p.z*.022):1.); float lum=dot(c,vec3(.33)); if(ref) a*=smoothstep(.24,.40,lum);
  if(!ref) c=mix(c,vec3(.56,.545,.77),min(1.,m.b*1.15)*a*uVeil); c*=1.-.20*m.b*a*vec3(1.,1.,.72); return 1.-(1.-c)*(1.-clamp(vec3(1.,.985,.96)*(sharp*(.93-.14*n2)+m.g*.20+m.b*.12)*a,0.,1.)); }
vec3 live(vec2 uv){
  vec3 g=world(uv), rd=ray(uv); bool wet=rd.z<0.&&g.z<.06&&water(uv); vec2 k=vec2(0.);
  if(wet){ vec3 w=uEye+rd*(-uEye.z/rd.z); float far=1./(1.+w.y*.010); k=ripples(w.xy,3.2,1.7,3.6)*.024*far+vec2(sin(w.y*.42+uTime*.6)+.5*sin(w.x*.5-w.y*.21+uTime*.4),sin(w.x*.16+w.y*.31-uTime*.5)+.6*sin(w.y*.8-uTime*.7))*.0011*far; }
  vec2 q=clear(uv,uv+vec2(k.x,-k.y*uAsp)*1.5); vec3 c=pic(uPlate,q); if(wet) c+=vec3(.43,.42,.55)*clamp(k.y*9.,-.08,.18);
  { float gy=g.z<9e4&&dist(uv)<9e5?g.y:900., y0=wet?uEye.y+rd.y*(-uEye.z/rd.z):gy, h=wet?0.:max(g.z,0.), m=smoothstep(118.,250.,y0)*exp(-h/7.)*(gy>890.?0.:1.);
    if(m>.004){ vec2 w=vec2(wet?uEye.x+rd.x*(-uEye.z/rd.z):g.x,y0*.55+h*2.6)*.021; float n=fbm(w-vec2(uTime*.022,uTime*.006)+.6*vn(w*1.7+uTime*.012)); c=mix(c,vec3(.80,.80,.915),m*.62*smoothstep(.40,.78,n)); } }
  vec2 a=vec2(uAsp,1.); float L=0.; vec2 d=(uv-uBoatL.xy)*a; float sz=uBoatL.w; L+=uBoatL.z*(.62*exp(-dot(d,d)/(.0000245*sz*sz))+.25*exp(-dot(d,d)/(.00051*sz))+.07*exp(-length(d)/(.05*sz)));
  for(int i=0;i<8;i++){ vec4 p=uLamp[i]; if(p.z<=0.) continue; d=(uv-p.xy)*a; L+=p.z*(1.15*exp(-dot(d,d)/(.0000260*p.w))+.50*exp(-length(d)/(.0105*p.w))+.20*exp(-length(d)/(.052*p.w))+.34*exp(-abs(d.x)/(.0065*p.w))*exp(-max(d.y,0.)/(.036*p.w))*smoothstep(-.006,.004,d.y)); }
  if(wet) for(int i=0;i<4;i++){ vec4 p=uLampR[i]; if(p.z<=0.) continue; d=(uv+vec2(k.x,k.y)*2.6-p.xy)*a; L+=p.z*(.46*exp(-abs(d.x)/(.0050*p.w))*exp(-abs(d.y)/(.034*p.w))+.13*exp(-length(d)/(.040*p.w))); }
  c=1.-(1.-c)*(1.-clamp(vec3(1.,.93,.68)*L,0.,.97));
  if(uGlow.x>0.){ d=(uv-vec2(.6541,.036))*a; float r=length(d), s=uGlow.x*(.55*exp(-r/.010)+.34*exp(-r/.055)+.22*exp(-r/.22)); float b=uGlow.y*exp(-abs(d.x)/(.0028+.010*max(0.,-d.y)))*smoothstep(.004,-.004,d.y)*.85; c=1.-(1.-c)*(1.-clamp(vec3(1.,.965,.88)*s+vec3(1.,.95,.78)*b,0.,.97)); c+=uGlow.z*vec3(.09,.075,.05)*exp(-r/.55); }
  return c;
}
vec3 scene(vec2 uv){ vec3 c; if(uFilm<=0.) c=live(uv); else { c=textureLod(uFilmT,vec2(uv.x,min(uv.y,.9985)*FH),0.).rgb; if(uFilm<1.) c=mix(live(uv),c,uFilm); } return word(uv,c); }`,
  build(R) {
    const { gl } = R; bay = R.prog(BAY_VS, BAY_FS); bay.vao = gl.createVertexArray(); gl.bindVertexArray(bay.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    bay.vbo = gl.createBuffer(); bay.data = new Float32Array(MAX * 12); gl.bindBuffer(gl.ARRAY_BUFFER, bay.vbo); gl.bufferData(gl.ARRAY_BUFFER, bay.data.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(1 + k); gl.vertexAttribPointer(1 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(1 + k, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    line = R.prog(LINE_VS, LINE_FS); line.vao = gl.createVertexArray(); line.vbo = gl.createBuffer(); gl.bindVertexArray(line.vao); gl.bindBuffer(gl.ARRAY_BUFFER, line.vbo); [[4, 0], [2, 16], [3, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); });
    dust = R.prog(DUST_VS, DUST_FS); dust.vao = gl.createVertexArray(); dust.vbo = gl.createBuffer(); dust.data = new Float32Array(1400 * 8); gl.bindVertexArray(dust.vao); gl.bindBuffer(gl.ARRAY_BUFFER, dust.vbo); gl.bufferData(gl.ARRAY_BUFFER, dust.data.byteLength, gl.DYNAMIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    boatP = R.prog(BOAT_VS, BOAT_FS); gl.bindVertexArray(null);
    const flat = (im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (im) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([143, 143, 190, 255])); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    boatP.tex = flat(boatImg); words = flat(wordImg); hero.film = flat(null);
  },
  start(R) {
    reset(); B = { t: FILM, d: 0, ph: frameAt(FILM)[15] % 1, v: 1 }; const st = R.state;
    if (/^film/.test(st)) { film = { t: +st.slice(4) || 0, stop: true }; seek(R); }
    else if (!st && !R.calm && R.params.get('film') !== '0' && video) { film = { t: 0, k: 1, rate: 1, wait: 0 }; video.play().catch(() => { film = null; }); }
    if (/^bridge|^done/.test(st)) { R.touched = true; const n = st === 'done' ? 3 : (+st.slice(6) || 0) + 1; for (const nm of ['t0', '02', '01'].slice(0, n)) { launch(R, nm); const r = runs[runs.length - 1]; r.s = r.road.L; r.hit = true; r.bays = r.bays.map(() => 9); lit[r.road.to] = 9; } sparks = []; grown = grow = n === 3 ? 3 : 0; if (n === 3) doneAt = 9; B.d = 40; }
    if (R.calm) calmWord = 1;
  },
  uniforms(R, u) {
    const { gl } = R, L = new Float32Array(32), M = new Float32Array(16); let n = 0, m = 0;
    ISLES.forEach((I, k) => { const t = lit[k]; if (t < 0) return; const flare = 1 + 1.5 * Math.exp(-t * 3); for (const [i, [dx, dy, top]] of I.tw.entries()) { if (n > 7) break; const q = R.project([I.c[0] + dx, I.c[1] + dy, top]), a = smooth(.05 + i * .16, .35 + i * .16, t) * fade * (i ? .55 : 1) * flare * (.92 + .08 * Math.sin(R.time * 1.3 + i + k)); L.set([q[0], q[1], a, clamp(150 / q[2], .4, 1.2)], n++ * 4); } const [dx, dy, top] = I.tw[0], q = R.project([I.c[0] + dx, I.c[1] + dy, -top]); M.set([q[0], q[1], smooth(.1, .6, t) * fade * flare, clamp(150 / q[2], .4, 1.2)], m++ * 4); });
    gl.uniform4fv(u.uLamp, L); gl.uniform4fv(u.uLampR, M);
    const P = boatAt(), lp = R.project([P[0] + U[0] * 2.5, P[1] + U[1] * 2.5, 1.5]), sc = SPR.q / lp[2]; gl.uniform4f(u.uBoatL, lp[0], lp[1], R.calm ? 1 : 1 + .10 * Math.sin(R.time * 1.7), Math.max(.42, sc));
    const e = doneAt < 0 ? 0 : 1 + 1.4 * Math.exp(-doneAt * 1.6); gl.uniform3f(u.uGlow, (grow * .05 + (doneAt < 0 ? 0 : .30 * smooth(0, .3, doneAt) * e)) * fade, doneAt < 0 ? 0 : smooth(0, .22, doneAt) * (.30 + .70 * Math.exp(-doneAt * .7)) * fade, doneAt < 0 ? 0 : smooth(0, .6, doneAt) * e * fade);
    // 开头的镜头
    gl.uniform1f(u.uFilm, film ? film.k ?? 1 : 0); R.tex(u.uFilmT, hero.film); R.tex(u.uWords, words);
    const c = cam(film ? film.t : FILM); gl.uniform3fv(u.uFE, c.eye); gl.uniform3fv(u.uF0, c.r0); gl.uniform3fv(u.uFX, c.rx); gl.uniform3fv(u.uFY, c.ry);
    let on_ = -1; const t = film ? film.t : FILM; if (film) SAY.at.forEach(([a, b], i) => { if (t > a && t < b + 1.6) on_ = i; }); if (!film && calmWord > .01) on_ = 2;
    if (on_ < 0) { gl.uniform4f(u.uWs, 0, 0, 0, 150); return; }
    const [a, b] = SAY.at[on_], Q = place(R, on_); gl.uniform4f(u.uWd, ...Q.box); gl.uniform1f(u.uVeil, R.view[2] * R.lens.z < .8 ? .82 : film ? [.62, .25, 0][on_] : 0); gl.uniform4f(u.uWs, on_, film ? smooth(a, a + 1.9, t) : calmWord, film ? smooth(b, b + 1.6, t) : 0, Q.y);
  },
  over(R) {
    const { gl } = R, live = film ? 1 - (film.k ?? 1) : 1; if (live <= 0) return; let n = 0; const gold = doneAt < 0 ? 0 : Math.exp(-doneAt * .5) * .8 + .10;
    for (const r of runs) for (let i = 0; i < r.bays.length && n < MAX; i++) { if (r.bays[i] < 0) continue; const s0 = i * W, A = on(r.road, s0), C = on(r.road, s0 + W), nor = (s) => { const p = on(r.road, Math.max(0, s - .5)), q = on(r.road, Math.min(r.road.L, s + .5)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }; bay.data.set([...A, r.bays[i], ...C, gold, ...nor(s0), ...nor(s0 + W)], n++ * 12); }
    const pk = Math.max(1, R.cv.height / 810), px = [2 / R.cv.width * pk, 2 / R.cv.height * pk]; strip.length = 0;
    // 指着哪座岛,光先把路描出来;搭的时候光跑在石头前面
    if (aim >= 0 && sketch > .01 && !queue.length) for (const nm of route(aim)) { const d = roads[nm], N = Math.ceil(d.L / 1.6), h = clamp(sketch) * N; for (let i = 0; i < N && i < h; i++) { const f = (x) => clamp((h - x) / 3) * (.42 + .40 * Math.pow(.5 + .5 * Math.sin(x * .42 - R.time * 7), 3)) * fade, z = (p) => [p[0], p[1], p[2] + .1]; seg(z(on(d, i * 1.6)), z(on(d, Math.min(d.L, (i + 1) * 1.6))), f(i), f(i + 1), 8); } }
    for (const r of runs) { const N = Math.ceil(r.road.L / 1.6), k = (s) => s > r.s ? 0 : ((r.hit ? Math.exp(-r.after * 1.6) : 1) * Math.exp(-(r.s - s) / 26) + .10 + gold * .5) * fade; for (let i = 0; i < N; i++) { const s0 = i * 1.6, s1 = Math.min(r.road.L, s0 + 1.6), a = on(r.road, s0), b = on(r.road, s1); a[2] += .12; b[2] += .12; if (s0 < r.s) seg(a, b, k(s0), k(Math.min(s1, r.s)), 9); } }
    tower(R);
    const drawLine = (flip) => { gl.bindVertexArray(line.vao); gl.bindBuffer(gl.ARRAY_BUFFER, line.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.DYNAMIC_DRAW); const u = R.bind(line); gl.uniform2f(u.uPx, ...px); gl.uniform1f(u.uFlip, flip); gl.drawArrays(gl.TRIANGLES, 0, strip.length / 9); };
    if (strip.length) drawLine(1);
    if (n) { gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(bay.vao); gl.bindBuffer(gl.ARRAY_BUFFER, bay.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bay.data.subarray(0, n * 12)); for (const flip of [1, 0]) { gl.clear(gl.DEPTH_BUFFER_BIT); const u = R.bind(bay); gl.uniform1f(u.uFlip, flip); gl.uniform1f(u.uFade, clamp(fade * 3)); gl.uniform1f(u.uSink, smooth(0, 1, fade)); gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, n); } gl.disable(gl.DEPTH_TEST); }
    if (strip.length) drawLine(0);
    if (sparks.length) { const D = dust.data; sparks.forEach((p, i) => D.set([p.x, p.y, Math.max(p.z, 0), p.s, (1 - p.t / p.T) * (p.g ? 1 : .55) * smooth(0, .06, p.t), p.g, 0, 0], i * 8)); gl.bindVertexArray(dust.vao); gl.bindBuffer(gl.ARRAY_BUFFER, dust.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, sparks.length * 8)); const u = R.bind(dust); gl.uniform1f(u.uH, R.cv.height / R.view[3]); gl.drawArrays(gl.POINTS, 0, sparks.length); }
    // 船:先倒影,再船
    { const p = boatAt(), q = R.project([p[0], p[1], .5]), s = SPR.q / q[2], f = B.ph * SPR.n, a = Math.floor(f) % SPR.n, b = (a + 1) % SPR.n, wl = R.project([p[0], p[1], 0])[1]; gl.bindVertexArray(R.empty); const u = R.bind(boatP), y = q[1] + SPR.y0 * s; gl.uniform4f(u.uBox, q[0] + SPR.x0 * s, y, SPR.w * s, SPR.h * s); R.tex(u.uBoat, boatP.tex); for (const flip of [1, 0]) { gl.uniform4f(u.uFr, a + flip * 64, b + flip * 64, f - Math.floor(f), flip); gl.uniform3f(u.uK, live, .55 * smooth(95, 185, p[1]), (wl - y) / (SPR.h * s)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    gl.bindVertexArray(null);
  },
  step(R, dt) {
    if (film) { stepFilm(R, dt); if (film && (film.k ?? 1) >= 1) return; }
    if (R.calm && calmWord > 0 && R.touched) calmWord = Math.max(0, calmWord - dt * 1.5);
    // 船一直在划:离断口越近越慢;桥动起来的时候划得更使劲
    if (!film && !R.state) { const go = clamp(1 - B.d / 108), hard = runs.some((r) => !r.hit) ? 1.5 : 1; B.v += (hard - B.v) * (1 - Math.exp(-dt * 2)); const w = dt / ST * mix(.55, 1, go) * B.v, p0 = B.ph; B.ph += w; B.d += w * V0 * ST * go * (1 + .22 * Math.cos(2 * Math.PI * (B.ph - .36))); if (R.calm) { B.ph = .2; B.d = 0; } if (p0 < .05 && B.ph >= .05 && !R.calm) { const c = boatAt(); for (const s of [-1, 1]) R.drop(c[0] + U[1] * s * 2.2 + U[0] * .9, c[1] - U[0] * s * 2.2 + U[1] * .9, .34); } B.ph %= 1; }
    const busy = runs.some((r) => !r.hit); if (queue.length && !busy) launch(R, queue.shift());
    for (const r of runs) {
      if (r.hit) r.after = (r.after || 0) + dt; else { r.t += dt * (R.calm ? 3 : 1); r.s = r.road.L * Math.pow(clamp(r.t / r.T), 1.45); const h = on(r.road, r.s); if (r.s > 1) burst(R, [h[0], h[1], h[2]], 3, 3.2, 1, .8); }
      const N = Math.floor(r.s / W + .001); for (let i = 0; i < r.bays.length; i++) { if (r.bays[i] >= 0) r.bays[i] += dt * (R.calm ? 6 : 1); else if (i < N) { r.bays[i] = 0; const p = on(r.road, (i + .5) * W); burst(R, [p[0], p[1], 0], 20, 9.5, 0, 1.2); if (i % 3 === 0 && !R.calm) R.drop(p[0], p[1], 1.1); } }
      if (!r.hit && r.t >= r.T) { r.hit = true; r.after = 0; land(R, r.road); }
    }
    lit = lit.map((t) => (t < 0 ? t : t + dt)); if (doneAt >= 0) doneAt += dt; if (lit.every((t) => t > .35)) grown = 3; /* 三座桥都通了,主塔才开始长 */ const g0 = grow; if (push.hold < -.5 || R.calm) grow += clamp(grown - grow, 0, dt * .85 * smooth(-.5, -1.1, push.hold) + (R.calm ? dt : 0)); if (g0 < 3 && grow >= 3 && doneAt < 0) finale(R);
    if (grow > g0) { const a = -R.time * 9, z = 50 + 40 * ((grow % 1) || 1), r = 6 * (1 - smooth(80, 90, z)); burst(R, [TOWER[0] + Math.cos(a) * r, TOWER[1] + Math.sin(a) * r - 1, z], 3, 2.4, 1, .6); }
    for (const p of sparks) { p.t += dt; p.vz -= (p.g ? 5 : 15) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } sparks = sparks.filter((p) => p.t < p.T && p.z > -.3);
    sketch += ((aim >= 0 && !queue.length && !busy ? 1.05 : 0) - sketch) * (1 - Math.exp(-dt * (aim >= 0 ? 9 : 14)));
    if (R.demo.on && aim < 0 && !R.touched) aim = -1;
    { // 镜头:搭桥时追着光跑,撞上岛顿一下,再抬头看主塔长高,最后退回全景。一根弹簧走到底,没有切
      const run = runs.find((r) => !r.hit), P = push, look = (p, z) => { const q = R.project(p); P.gx = q[0]; P.gy = q[1]; P.gz = z; }; P.hold -= dt;
      if (run) { const h = on(run.road, Math.min(run.road.L, run.s + 9)); look([h[0], h[1], 9], 1.95); } else if (P.hold <= 0 && !queue.length && (grow < grown - .001 || P.tail > 0)) { P.tail = grow < grown - .001 ? .55 : P.tail - dt; const k = smooth(0, 2.1, grow); look([TOWER[0], TOWER[1], 78], 1.62 + .10 * k); P.gy = mix(.66, -.36, k); } // 跟着塔往上长,一口气升到顶
      else if (P.hold <= 0 && !queue.length && !(doneAt >= 0 && doneAt < 1.4)) { const low = runs.length && doneAt < 0 && R.view[2] * P.z > .8; if (low) { P.gz = 1.30; P.gx = .10; P.gy = .72; } else P.gz = 1 + .055 * clamp(B.d / 100); // 桥没搭完,镜头就留在下面
        if (!low && P.z < 1.07) { P.gx = .56; P.gy = .55; } } // 人还在划,镜头也还在慢慢往前
      const up = grow > 0 && grow < 3, wz = up ? 2.6 : P.gz > P.z ? 5.2 : doneAt >= 0 ? 1.5 : 3.0, wp = up ? 2.8 : 5.4; for (const [k, w] of [['z', wz], ['x', wp], ['y', wp]]) { const v = 'v' + k, g = P['g' + k]; P[v] += ((g - P[k]) * w * w - 2 * w * P[v]) * dt; P[k] += P[v] * dt; }
      P.jolt *= Math.exp(-dt * 7); const j = P.jolt * .0034; if (!R.calm && !R.state) { R.focus = R.view[2] * P.z < .8 ? [mix(.37 + .03 * clamp(R.time - (hero.t0 ??= R.time)), P.x, clamp((P.z - 1) / .6)), .58] : null; R.lens.z = Math.max(1, P.z); R.lens.x = P.x + j * Math.sin(R.time * 61); R.lens.y = P.y + j * Math.sin(R.time * 53 + 1); } }
    away = R.down ? 0 : away + dt; if (runs.length && !R.state && !busy && (away > 45 || hero.again)) { fade -= dt / 1.5; if (fade <= 0) { const keep = fx; reset(); fx = keep; hero.again = false; R.touched = false; R.learned = false; R.say(''); } }
  },
  move(R, a) { away = 0; if (film) return; aim = doneAt < 0 ? near(R, a) : -1; },
  leave() { aim = -1; },
  press(R, a) { if (film) return; if (doneAt > 2.5) { hero.again = true; return; } if (doneAt >= 0) return; const k = near(R, a); if (k >= 0) { send(R, k); aim = -1; } },
  key(R, k) { if (k === 'Escape') { if (film) { skip(R); return true; } return false; } if (k !== 'Enter' && k !== ' ') return false; if (film) return true; if (doneAt > 2.5) hero.again = true; else { const i = [0, 2, 1].find((j) => !joined(j)); if (i !== undefined && !queue.length) send(R, i); } return true; },
  cue(R) {
    if (film) { const c = cam(film.t); return (film.t > 3.2 && film.t < 10) || R.ptr ? { kind: film.t < FILM - 1.2 ? 'hold' : 'none', hot: true, k: 0, at: [Math.min(R.view[0] + R.view[2] * .9, c.b[0] + .13), c.b[1] - .02] } : { kind: 'none' }; }
    if (doneAt >= 0) return doneAt > 3 ? { kind: 'again', at: [.5, .62] } : { kind: 'none' }; const k = aim >= 0 ? aim : [0, 2, 1].find((j) => !joined(j)); if (k === undefined) return { kind: 'none' }; const I = ISLES[k], q = R.project([...I.c, I.h * .7]); return { kind: 'tap', hot: aim >= 0, at: [q[0], q[1]] };
  },
});

function boatAt() { return [BE[0] + U[0] * B.d, BE[1] + U[1] * B.d]; }
function land(R, road) {
  const I = ISLES[road.to], p = on(road, road.L); lit[road.to] = 0; push.jolt = 1; push.hold = .42; burst(R, p, 90, 13, 1); burst(R, [p[0], p[1], 0], 70, 14, 0); for (const [dx, dy, top] of I.tw) for (let i = 0; i < 14; i++) burst(R, [I.c[0] + dx, I.c[1] + dy - 2, I.h + (top - I.h) * i / 13], 3, 3 + i * .3, 1, 1.2);
  if (!R.calm) { R.drop(p[0], p[1], 3); R.drop(I.c[0], I.c[1] - I.r, 2); } R.say(R.zh ? '桥搭到了另一座岛。' : 'The bridge reaches another island.');
}
function finale(R) { doneAt = 0; push.jolt = 1; push.hold = 1.5; burst(R, [TOWER[0], TOWER[1] - 1, 89.5], 240, 17, 1, 1); if (!R.calm) for (const [x, y] of [[-34, 184], [-20, 150], [20, 128], [-60, 140]]) R.drop(x, y, 2.4); R.say(R.zh ? '三座岛都通了，主塔盖完了。' : 'All three islands are joined and the great tower is finished.'); }
function tower(R) { // 主塔接着往上长:一,第二道旋梯;二,尖顶的骨架补满;三,一层层箍到顶
  if (grow <= 0) return; const [cx, cy] = TOWER, at_ = (a, r, z) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], shade = (a) => (Math.sin(a) > .15 ? .22 : 1) * fade, cone = (z) => 3.4 * Math.pow(clamp((90.2 - z) / 10.2), 1.7) + .05, hotEnd = (k, q) => .72 + 1.1 * Math.exp(-Math.abs(k - q) * 14);
  const g1 = clamp(grow), N = 70; for (let i = 0; i < N * g1; i++) { const f = (q) => { const a = 2.55 + q * 7.4, z = 50 + 30 * q, r = mix(8.6, 4.1, smooth(0, 1, q)); return [at_(a, r, z), shade(a) * hotEnd(q, g1)]; }, A = f(i / N), C = f(Math.min(g1, (i + 1) / N)); seg(A[0], C[0], A[1], C[1], 8); }
  const g2 = clamp(grow - 1); if (g2 > 0) for (let j = 0; j < 9; j++) { const a = -Math.PI + (j + .5) / 9 * Math.PI, n = 12; for (let i = 0; i < n * g2; i++) { const f = (q) => at_(a, cone(80 + 10.2 * q), 80 + 10.2 * q), q0 = i / n, q1 = Math.min(g2, (i + 1) / n); seg(f(q0), f(q1), .30 * fade * hotEnd(q0, g2), .30 * fade * hotEnd(q1, g2), 5); } }
  const g3 = clamp(grow - 2); if (g3 > 0) for (let j = 0; j < 9; j++) { const z = 80.4 + j * 1.05, k = smooth(j / 10, j / 10 + .1, g3) * fade; if (k <= 0) continue; for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 14 * Math.PI, b = a + Math.PI / 14; seg(at_(a, cone(z), z), at_(b, cone(z), z), .26 * k, .26 * k, 5); } }
}

// ── 开头的镜头 ──
function frameAt(t) { const T = track, f = clamp(t, 0, FILM) * T.fps / T.every, i = Math.min(T.f.length - 2, Math.floor(f)), k = f - i; return T.f[i].map((v, j) => v + (T.f[i + 1][j] - v) * k); }
function cam(t) { const f = frameAt(t); return { eye: f.slice(0, 3), r0: f.slice(3, 6), rx: f.slice(6, 9), ry: f.slice(9, 12), b: f.slice(12, 14) }; }
function place(R, i) { // 字立在雾里的一块竖面上:中段时刻正好落在画面上想要的位置,镜头动,字跟着有远近
  const thin = R.view[2] < .8, key = i + (thin ? 't' : 'w') + R.view[2].toFixed(3); if (hero.key === key && !(thin && film)) return hero.box; const [a, b] = SAY.at[i], at = thin && film ? film.t : (a + b) / 2, c = cam(at), y = SAY.y[i], S = (thin ? SAY.tall : SAY.wide)[i]; let [u, v, w] = S; if (thin) { u = clamp(foc(c, at) - R.view[2] / 2, 0, 1 - R.view[2]) + u * R.view[2]; w *= R.view[2]; } else if (!R.zh && !i) w *= 1.14;
  const hit = (u, v) => { const d = [0, 1, 2].map((k) => c.r0[k] + c.rx[k] * u + c.ry[k] * v), t = (y - c.eye[1]) / d[1]; return [c.eye[0] + d[0] * t, c.eye[2] + d[2] * t]; }, m = hit(u, v), l = hit(u - w / 2, v), r = hit(u + w / 2, v), W_ = r[0] - l[0]; hero.key = key; return (hero.box = { box: [m[0], m[1], W_, W_ / 4], y });
}
function foc(c, t) { return mix(clamp(c.b[0] + .10, .3, .66), .37, smooth(5, 10, t)); }
function grab(R) { const { gl } = R; if (video.readyState < 2) return; gl.bindTexture(gl.TEXTURE_2D, hero.film); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video); film.shown = true; }
let ticked = 0;
function stepFilm(R, dt) {
  if (film.stop) { R.focus = [foc(cam(film.t), film.t), .5]; return; }
  ticked = performance.now(); if (video.paused && !video.ended) video.play().catch(() => {});
  film.rate += ((R.down || R.keys ? 1.6 : 1) - film.rate) * (1 - Math.exp(-dt * 5)); const r = Math.round(film.rate * 20) / 20; if (video.playbackRate !== r) video.playbackRate = r; // 按住:划得更使劲
  if (!film.shown) { film.wait += dt; if (film.wait > 5) { film = null; return; } }
  grab(R); const vt = video.currentTime; film.t += dt * film.rate; if (Math.abs(vt - film.t) > .12 || !film.shown) film.t = vt; else film.t += (vt - film.t) * .1; // 字和镜头用平滑过的时间,不跟着视频一格一格跳
  const c = cam(film.t); R.focus = [foc(c, film.t), .5]; { const f = frameAt(film.t); B.d = f[14]; B.ph = ((f[15] % 1) + 1) % 1; }
  if (film.skip) { film.k -= dt / .9; B.d = 0; } else film.k = 1 - smooth(FILM - 1.1, FILM - .1, film.t); if (film.k <= 0 || video.ended) { video.pause(); film = null; R.learned = false; B.d = Math.max(0, B.d); }
}
function skip() { if (film && !film.skip && !film.stop) { film.skip = true; film.k = 1; } }
function seek(R) { video.currentTime = Math.min(FILM - .02, film.t); video.addEventListener('seeked', () => { grab(R); R.freeze(false); }, { once: true }); }
setInterval(() => { if (film && !film.stop && !video.paused && performance.now() - ticked > 400) video.pause(); }, 300); // 离屏就停
