/**
 * 命轨廊 · 互动版(和静态图同一个场景)
 * 上万根绷紧的丝从天窗垂到石台,每一根是一种可能的人生。人握着的那一根一直亮着。
 * 静止时的丝直接用概念图里的那一层(silk.webp),拨动、点亮、扭转的部分实时画;扭完换成同样精度的另一张(silk_after.webp)。
 * 指针划过会拨动它们;点一根,它才变成那个愿望的颜色。停多久都不会自动选:只有本人能选。
 * 只能选三根。选完之后,结构自己拧成另一个形状。再点一下重来。
 * 四个愿望取自世界观总档 8.1:真爱、创造、自由、真实自我。
 *
 * ?state=one | chosen   直接给出点亮一根 / 三根并扭转完成的样子(截图用)
 */
import { realm, clamp, smooth, HEAD, LIB } from '../lib/realm.js';

const PI = Math.PI, H0 = .2, H1 = 27.9, GAP = 11 * PI / 180, N = 560, MAX = N * 2, VEIL = 6200; // 能拨的丝、只成纱的细丝
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const HUES = ['#F2686B', '#F6B23C', '#2F6FE4', '#22B3A0'].map(hex), WISH = { zh: ['真爱', '创造', '自由', '真实自我'], en: ['love', 'creation', 'freedom', 'true self'] };
// 每一层:[底半径, 顶半径, 扭转];before = 静态图里的样子,after = 三次选择之后
const BEFORE = [[5.61, 6.09, 1.955], [5.05, 5.70, 2.502]], AFTER = [[5.61, 6.09, 2.640], [5.05, 5.70, 2.060]];
const FIG = [1353 / 2880, 1248 / 1620, 144 / 2880, 146 / 1620];

const THREAD_VS = HEAD + LIB + `
layout(location=0) in vec4 aTh; layout(location=1) in vec4 aPl; layout(location=2) in vec4 aSt; // (角度,壳层,左右旋,随机) (拨动时刻,幅度,位置,愿望) (明暗,悬停,点亮进度,点亮强度)
uniform mat4 uPV; uniform vec2 uRes; uniform float uSeg,uRad,uGain,uLitPass,uRefl,uVeil,uQuiet,uF; uniform vec3 uShell[2],uHue[4]; uniform vec4 uPick[3]; uniform vec2 uPickP[3]; uniform float uShow;
out float vX,vHalf; out vec4 vCol; out vec2 vL; out vec3 vP; const float PI=3.14159265;
void main(){
  float s=float(gl_VertexID>>1)/uSeg, side=float(gl_VertexID&1)*2.-1.; vec3 S=uShell[int(aTh.y+.5)]; float at=aTh.x+aTh.z*S.z, ab=aTh.x;
  vec3 A=vec3(cos(at)*S.y,sin(at)*S.y,${H1}), B=vec3(cos(ab)*S.x,sin(ab)*S.x,${H0}), p=mix(A,B,s), T=normalize(B-A);
  float age=uTime-aPl.x, stir=0.;                         // 琴弦:三角形初始位移的前几阶模态,各阶自己的频率和衰减
  if(uVeil<.5&&age>=0.&&age<5.){ float om=11.+aTh.w*7., d=0.; for(int i=1;i<=4;i++){ float n=float(i); d+=sin(n*PI*s)*sin(n*PI*aPl.z)/(n*n)*cos(n*om*age)*exp(-(.45+.45*n)*age); }
    d*=aPl.y*.2026/max(aPl.z*(1.-aPl.z),.09)*smoothstep(0.,.05,age); stir=min(abs(aPl.y)*3.2,1.)*exp(-1.25*age)*smoothstep(0.,.06,age)*(.35+.65*sin(PI*s)); p+=normalize(cross(T,uEye-p))*d; }
  float lit=aSt.w*smoothstep(aSt.z,aSt.z-.05,s), head=aSt.w*exp(-(s-aSt.z)*(s-aSt.z)/.0007)*step(aSt.z,.999); vec3 hue=uHue[int(aPl.w+.5)];
  vec3 wp=p; if(uRefl>.5){ p.z=-p.z; T.z=-T.z; }
  vec4 c0=uPV*vec4(p,1.), c1=uPV*vec4(p+T*.2,1.); vec2 q=c0.xy/c0.w*.5*uRes, dir=normalize(c1.xy/c1.w*.5*uRes-q), nor=vec2(-dir.y,dir.x);
  float px=uRes.y/810., ppm=uF/c0.w, on=max(lit,aSt.y), w=2.*uRad*ppm+(lit*1.75+aSt.y*(1.-lit)*1.0)*px*step(uVeil,.5); w*=1.+uLitPass*8.; if(uRefl>.5) w=(7.+wp.z*1.8)*px;
  float We=max(w,mix(1.15,1.5,on)), a=min(1.,w/We); vHalf=.5*We; vX=side*(vHalf+1.); q+=nor*vX; gl_Position=vec4(q/(.5*uRes),0.,1.); vP=p; vL=vec2(s,lit);
  // 丝的颜色:照静态图量的,上端亮白,越往下越融进墙的蓝里
  float z=clamp(wp.z/27.,0.,1.), an=atan(wp.y,wp.x), sheen=.62+.38*sin(an*2.+1.1), back=smoothstep(-3.,4.,wp.y);
  vec3 v0=mix(vec3(.458,.655,.876),vec3(.465,.655,.892),smoothstep(.05,.44,z)); v0=mix(v0,vec3(.640,.795,.975),smoothstep(.46,.66,z)); v0=mix(v0,vec3(.790,.890,1.),smoothstep(.64,.80,z));
  vec3 c=uVeil>.5?v0*mix(.965,1.035,sheen):mix(vec3(.640,.775,.965),vec3(.860,.915,1.),smoothstep(.08,.62,z)); a*=uGain*(uVeil>.5?(.55+.9*aTh.w)*mix(.40,1.,smoothstep(.05,.75,z))*mix(1.,.8,back):(.026+1.30*pow(aTh.w,6.))*mix(.42,1.75,smoothstep(.45,.88,.5+.5*sin(aTh.x*5.+aTh.z*1.7)*sin(aTh.x*2.+.6)))*(.46+.54*z)*mix(.6,1.2,sheen)*mix(1.,.6,back));
  a*=mix(.30,1.,aSt.x)*uQuiet; float tint=0.;
  for(int i=0;i<3;i++) if(uVeil>.5&&uPick[i].w>.001){ float d=abs(mod(aTh.x-uPick[i].x+3.*PI,2.*PI)-PI), k=exp(-d*d/.05)*step(0.,aTh.z*uPick[i].y)*uPick[i].w*smoothstep(uPickP[i].x,uPickP[i].x-.10,s); vec3 h=uHue[int(uPick[i].z+.5)]; c=mix(c,h,k*.80); a*=1.+k*.9; tint=max(tint,k); } // 选中的那一束,周围的纱也跟着染色
  a*=max(uShow,uVeil>.5?tint*.85:max(min(1.,stir*1.3),max(lit,aSt.y))); // 静止的丝由底图负责,这里只画动了的
  c=mix(c,hue,min(1.,aSt.y*1.1))+vec3(.05)*stir; a*=1.+stir*1.6;
  c=mix(c,mix(hue,vec3(1.),.10+.22*z*z),smoothstep(0.,.55,lit))+mix(vec3(1.),hue,.5)*head*.8*lit; a=mix(a,min(1.,aSt.w*1.25),lit); a=max(a,aSt.y*.85);
  a*=smoothstep(0.,.004,s)*smoothstep(1.,.998,s); if(uLitPass>.5){ c=mix(hue,vec3(1.),.15); a=.24*lit; } if(uRefl>.5){ c=mix(hue,vec3(1.),.35); a=.42*lit*exp(-wp.z*.13); }
  vCol=vec4(c,min(a,.94)); // 不能超过 1,否则边缘像素被顶满,细线会断成虚线
}`;
const THREAD_FS = HEAD + LIB + `
in float vX,vHalf; in vec4 vCol; in vec2 vL; in vec3 vP; uniform float uLitPass,uRefl,uVeil; out vec4 o;
void main(){
  float c=clamp(vHalf+.5-abs(vX),0.,1.)*vCol.a, g=vX/vHalf; if(uLitPass>.5||uRefl>.5) c*=exp(-g*g*4.5);
  if(vP.z>27.){ vec2 q=(uEye+(vP-uEye)*((27.-uEye.z)/(vP.z-uEye.z))).xy; c*=1.-smoothstep(6.17,6.21,length(q)); }              // 天窗近侧的边挡住线头
  if(uRefl>.5){ vec2 q=(uEye+(vP-uEye)*(uEye.z/(uEye.z-vP.z))).xy; c*=smoothstep(6.40,6.75,length(q)); }                            // 倒影只落在石台外面的地上
  vec3 k=vCol.rgb;
  if(uVeil>.5&&vP.z>18.){ vec3 r=(vP-uEye)/(vP.z-uEye.z); float in0=1.-smoothstep(6.14,6.22,length((uEye+r*(27.-uEye.z)).xy)), in1=1.-smoothstep(6.10,6.22,length((uEye+r*(28.6-uEye.z)).xy)); // in1: 视线穿过天窗看到天; in0-in1: 天窗远侧的白边
    float dye=smoothstep(.02,.20,abs(k.r-k.b*.79)); k=mix(k,vec3(.565,.760,1.),in1*.92*(1.-dye)); c*=mix(mix(1.,.20,in0),3.6,in1); c=min(c,1.); }
  if(vL.y>.01&&uRefl<.5){ float f=fract(vL.x*1.5-uTime*.11), pu=exp(-(f-.5)*(f-.5)/.0035); if(uLitPass<.5) k=mix(k,k*.35+.65,vL.y*exp(-g*g*7.)*(.20+.55*pu)); else c*=.75+1.1*pu; } // 光一段一段往下走
  o=vec4(min(k,vec3(1.))*c,c);
}`;
// 人握着的那根金线
const GOLD_VS = HEAD + LIB + `uniform mat4 uPV; uniform vec2 uRes; out vec2 vQ; out float vW; void main(){ float s=float(gl_VertexID>>1), side=float(gl_VertexID&1)*2.-1.; vec4 c=uPV*vec4(0.,0.,mix(28.9,.34,s),1.); float px=uRes.y/810.; vW=9.*px; c.x+=side*vW/(.5*uRes.x)*c.w; vQ=vec2(side*vW,s); gl_Position=vec4(c.xy/c.w,0.,1.); vQ.y=(gl_Position.y); }`;
const GOLD_FS = HEAD + LIB + `in vec2 vQ; in float vW; uniform vec2 uRes; uniform vec2 uEnds; out vec4 o; void main(){ float t=clamp((uEnds.x-vQ.y)/(uEnds.x-uEnds.y),0.,1.), px=uRes.y/810., d=abs(vQ.x); vec3 c=t<.5?mix(vec3(.98,.98,.95),vec3(1.,.973,.870),t*2.):mix(vec3(1.,.973,.870),vec3(1.,.953,.80),t*2.-1.);
  float f=fract(t*1.2-uTime*.07*(1.-uCalm)), pu=exp(-(f-.5)*(f-.5)/.004), a=clamp(.72*px+.5-d,0.,1.)*smoothstep(.0,.16,t)*(.86+.14*pu)*(vQ.y<uEnds.y?.55:1.), g=exp(-d/(2.4*px))*smoothstep(.2,1.,t)*(.16+.20*pu); a=max(a,0.); float k=a+(1.-a)*g; o=vec4(c*a+vec3(1.,.90,.66)*g*(1.-a),k); }`;
const FIG_VS = HEAD + `uniform vec4 uView; out vec2 vT; void main(){ vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); vT=c; vec2 uv=vec2(${FIG[0]},${FIG[1]})+c*vec2(${FIG[2]},${FIG[3]}), s=(uv-uView.xy)/uView.zw; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); }`;
const FIG_FS = HEAD + `in vec2 vT; uniform sampler2D uFigure; out vec4 o; void main(){ vec4 c=texture(uFigure,vT); o=vec4(mix(c.rgb,vec3(.60,.74,.94),.36)*c.a,c.a); }`;

let V, G, th, pl, st, target, own, amt, lag, lit = [], twist = 0, twistGoal = 0, phase = 'open', quiet = 1, hover = -1, dwell = 0, nextIdle = 2.5, keyX = .5, keyIdx = -1, dirty = true, from = null, cam = [0, 0], wind = 0; const warmed = new Set(), shell = new Float32Array(6);

const rest = () => [1 - smooth(.0, .12, twist), smooth(.88, 1, twist)]; // 底图里那两层丝各占多少
function shells(R) { const e = twist * twist * (3 - 2 * twist), br = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) shell[i * 3 + j] = BEFORE[i][j] + (AFTER[i][j] - BEFORE[i][j]) * e + (j === 2 ? br : 0); }
const ends = (i) => { const a = th[i * 4], t = a + th[i * 4 + 2] * shell[2]; return [[Math.cos(t) * shell[1], Math.sin(t) * shell[1], H1], [Math.cos(a) * shell[0], Math.sin(a) * shell[0], H0]]; };
const proj = (R, p) => { const q = R.project(p); return [(q[0] - R.view[0]) / R.view[2] * R.cv.clientWidth, (q[1] - R.view[1]) / R.view[3] * R.cv.clientHeight]; };
function nearest(R, x, y, reach, fam) {
  let best = -1, bs = 1e9, at = .5;
  for (let i = 0; i < MAX; i++) {
    if (fam && th[i * 4 + 2] !== fam) continue; const [A, B] = ends(i), a = proj(R, A), b = proj(R, B), dx = b[0] - a[0], dy = b[1] - a[1], s = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)), d = Math.hypot(a[0] + dx * s - x, a[1] + dy * s - y); if (d > reach) continue;
    const z = A[1] + (B[1] - A[1]) * s, score = d + z * 1.1 - th[i * 4 + 3] * 3 + (own[i] >= 0 || lit.some((l) => l.i === i) ? 50 : 0); if (score < bs) { bs = score; best = i; at = s; } // 同样近时优先靠前、亮一点的那根
  }
  return { i: best, s: at };
}
function strum(R, x0, y0, x1, y1, dt) { // 指针走过的线段与哪些线相交,就拨动哪些
  const v = Math.hypot(x1 - x0, y1 - y0); if (v < .5) return; const u = Math.min(1, v / Math.max(dt, 1) / 1.6), dirx = x1 - x0;
  for (let i = 0; i < MAX; i++) {
    const [A, B] = ends(i), a = proj(R, A), b = proj(R, B), dx = b[0] - a[0], dy = b[1] - a[1], den = dx * (y1 - y0) - dy * dirx; if (Math.abs(den) < 1e-6) continue;
    const s = ((x0 - a[0]) * (y1 - y0) - (y0 - a[1]) * dirx) / den, r = ((x0 - a[0]) * dy - (y0 - a[1]) * dx) / den; if (s <= .02 || s >= .98 || r < 0 || r > 1) continue;
    const y = A[1] + (B[1] - A[1]) * s, w = th[i * 4 + 3]; if (y > -.2 && w < .8) continue; pluck(R, i, (.55 + .55 * u) * (.45 + .8 * w) * (dirx < 0 ? -1 : 1), s, 0);
  }
}
function pluck(R, i, amp, s, delay) { const o = i * 4, age = R.time - pl[o]; if (age >= 0 && age < .25 && Math.abs(pl[o + 1]) > Math.abs(amp)) return; pl[o] = R.time + delay; pl[o + 1] = R.calm ? amp * .15 : amp; pl[o + 2] = s; dirty = true; }
function wish(i) { let w = pl[i * 4 + 3]; while (lit.some((l) => l.w === w)) w = (w + 1) % 4; if (w !== pl[i * 4 + 3]) { pl[i * 4 + 3] = w; dirty = true; } return w; } // 已经选过的愿望换下一个
function choose(R, i, instant) {
  if (i < 0 || lit.some((l) => l.i === i) || lit.length >= 3) return; if (!instant) R.learned = true; const w = wish(i), n = lit.length; lit.push({ i, w, p: instant ? 1 : 0, a: instant ? 1 : 0 }); own[i] = -1; hover = -1; dwell = -Infinity;
  for (let k = 0; k < MAX; k++) { // 周围同向的一束跟着染色
    if (k === i || th[k * 4 + 2] !== th[i * 4 + 2] || lit.some((l) => l.i === k)) continue; const d = Math.abs(((th[k * 4] - th[i * 4]) % 6.2832 + 9.4248) % 6.2832 - PI), a = Math.exp(-d * d / .045) * (.30 + .46 * th[k * 4 + 3]); if (a < .05 || (own[k] >= 0 && amt[k] > a)) continue; own[k] = n; amt[k] = a; pl[k * 4 + 3] = w; dirty = true;
  }
  const [A, B] = ends(i); for (let k = 0; k < MAX; k++) { const [C, D] = ends(k), d = Math.hypot(C[0] - A[0], C[1] - A[1]) + Math.hypot(D[0] - B[0], D[1] - B[1]); target[k] = Math.max(.25, target[k] * (.86 - .45 * Math.exp(-d * d / 5))); if (!instant && d < 2.5) pluck(R, k, .05 * (k % 2 ? 1 : -1), .12, d * .09); if (own[k] >= 0) target[k] = Math.max(target[k], .5 + .5 * amt[k]); }
  for (const l of lit) target[l.i] = 1; if (lit.length === 3) phase = 'lighting'; say(R);
}
function reset() { phase = 'closing'; twistGoal = 0; target.fill(1); }
const say = (R) => R.say(lit.length ? (R.zh ? '已选：' : 'Picked: ') + lit.map((l) => WISH[R.zh ? 'zh' : 'en'][l.w]).join(R.zh ? '、' : ', ') : '');

realm({
  base: import.meta.url, seed: 7, focus: [.5, .5], images: { plate: 'plate.webp', skybase: 'skybase.webp', clouds: 'clouds.webp', cloudmask: 'cloudmask.png', cirrus: 'cirrus.png', near: 'depth.png', mask: 'mask.png', figure: 'figure.png', silk: 'silk.webp', silkAfter: 'silk_after.webp' },
  aria: { en: 'A white colonnade above the clouds. Thousands of threads hang from a round skylight to a stone plinth, and a person holds one of them. Arrow keys move between threads, Enter picks one, three at most.', zh: '云上的白色柱廊。成千上万根丝从圆形天窗垂到石台，有人握着其中一根。左右方向键移动，回车选中一根，至多三根。' },
  scene: `
uniform sampler2D uSkybase,uClouds,uCloudmask,uCirrus,uNear,uMask,uSilk,uSilkAfter; uniform vec3 uRest; uniform vec3 uHue[4],uSpot[3],uSpotW; uniform float uLight,uWind; uniform vec2 uCam; // uCam: 镜头挪了多少米,uWind: 云飘了多远; uSpot: 点亮的线落在石台上的位置和强度
// 镜头绕着那束丝微微挪动:近的柱子动得多,丝和人不动,天往反方向走。q = 1/距离,丝在 44 米
vec2 par(float q){ return (q-.02273)*vec2(-.6667*uCam.x,1.185*uCam.y); }
float ring(float x,float len,float pad){ return pad+fract(x/len)*(1.-2.*pad); }
vec3 sk(vec2 q){ // 三层各走各的:天色不动,薄云慢,云海快;云的边缘自己也在慢慢翻
  vec3 c=texture(uSkybase,q).rgb; float ci=textureLod(uCirrus,vec2(ring(q.x+0.46000-uWind*.35,1.46000,0.0078125),q.y/0.50000),0.).r*.5*step(q.y,0.49800); c+=(1.-c)*ci;
  vec2 n=vec2(q.x-uWind,q.y)*8., w=vec2(vn(n+uTime*.07)-vn(n),vn(n+31.-uTime*.06)-vn(n+31.)); q+=w*vec2(.008,.007);
  vec2 k=vec2(ring(q.x+0.50000-uWind,1.60000,0.0039062),(q.y-0.32963)/0.67037); return k.y<0.?c:mix(c,textureLod(uClouds,k,uLod).rgb,textureLod(uCloudmask,k,uLod).r); }
vec3 scene(vec2 uv){
  vec2 p=uv-par(texture(uNear,uv).r*.1); p=uv-par(texture(uNear,p).r*.1); vec3 c=pic(uPlate,p); float m=texture(uMask,p).r;
  if(m>.004) c=mix(c,sk(clamp(uv-par(0.),vec2(.001),vec2(.999))),m); // 柱子之间
  vec2 q=(uv-vec2(.39,0.))/vec2(.22,.875);
  vec2 rs=mix(uRest.xy,vec2(1.-uRest.z,uRest.z),smoothstep(1.03,.96,length((uv-vec2(.5,.079))/vec2(.0935,.0785)))); // 天窗里一直是满的,扭转时也不露空
  if(rs.x+rs.y>.002&&q.x>0.&&q.x<1.&&q.y<1.){ // 丝
    float s=clamp((uv.y-.10)/.70,0.,1.), side=smoothstep(.004,.030,abs(uv.x-.5)), sw=sin(3.14159*s)*side*(1.-uCalm); vec2 w=q+vec2((.0016*sin(uv.y*17.-uTime*.8+uv.x*9.)+.0010*sin(uv.y*41.+uTime*1.3))*sw,0.);
    float ed=smoothstep(0.,.030,q.x)*smoothstep(1.,.970,q.x)*smoothstep(1.,.986,q.y); vec3 a=vec3(0.); float fl=0.; for(int n=0;n<2;n++){ float f=fract(uv.y*.62-uTime*.045+float(n)*.5+.13*sin(uv.x*70.+float(n)*2.)); fl+=exp(-(f-.5)*(f-.5)/.006); }
    fl*=sw*smoothstep(.12,.25,uv.y);
    if(rs.x>.002){ vec3 t=textureLod(uSilk,w,uLod).rgb; t+=max(t-textureLod(uSilk,w,uLod+3.5).rgb,0.)*fl*1.15; a+=t*rs.x; }
    if(rs.y>.002){ vec3 t=textureLod(uSilkAfter,w,uLod).rgb; t+=max(t-textureLod(uSilkAfter,w,uLod+3.5).rgb,0.)*fl*1.15; a+=t*rs.y; }
    c=c*(1.-(rs.x+rs.y)*ed)+a*ed; } // 光顺着每一根丝往下流
  c*=mix(.965,1.,uLight); vec2 as=vec2(uAsp,1.);
  for(int i=0;i<3;i++) if(uSpot[i].z>.001){ vec2 d=(uv-uSpot[i].xy)*as*vec2(1.,7.); vec3 h=uHue[int(uSpotW[i]+.5)]; float k=uSpot[i].z*(.75*exp(-dot(d,d)/.0016)+.30*exp(-length(d)/.07))*smoothstep(.815,.835,uv.y); c=mix(c,mix(h,vec3(1.),.35),clamp(k,0.,.85)); }
  return c;
}`,
  build(R) {
    const { gl, rnd } = R; G = { thread: R.prog(THREAD_VS, THREAD_FS), gold: R.prog(GOLD_VS, GOLD_FS), fig: R.prog(FIG_VS, FIG_FS) };
    if (!th) {
      th = new Float32Array(MAX * 4); pl = new Float32Array(MAX * 4); st = new Float32Array(MAX * 4); target = new Float32Array(MAX).fill(1); own = new Int8Array(MAX).fill(-1); amt = new Float32Array(MAX); lag = Float32Array.from({ length: MAX }, () => .86 + rnd() * .14); V = new Float32Array(VEIL * 4);
      const gap = (u, g) => -PI / 2 + g + u * (2 * PI - 2 * g); for (let i = 0; i < MAX; i++) { th.set([gap(((i >> 1) + .5 + (rnd() - .5) * .8) / N, GAP), 0, i % 2 ? 1 : -1, rnd()], i * 4); pl.set([-99, 0, .5, Math.floor(rnd() * 4) % 4], i * 4); st.set([1, 0, 0, 0], i * 4); }
      for (let i = 0; i < VEIL; i++) { const inn = i % 5 > 2 ? 1 : 0; V.set([gap(rnd(), GAP * (inn ? 1.1 : 1)), inn, rnd() < .5 ? 1 : -1, rnd()], i * 4); }
    }
    const vao = (list) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = list.map((d, i) => { const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, d, i ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(i, 1); return q; }); gl.bindVertexArray(null); return { v, b }; };
    G.s = vao([th, pl, st]); G.v = vao([V]); dirty = true;
  },
  start(R) { shells(R); if (R.state === 'one' || R.state === 'chosen') { R.advance?.(0); const c = R.cv; for (const [x, y, f] of R.state === 'one' ? [[.545, .42, 1]] : [[.535, .40, 1], [.452, .44, -1], [.555, .66, -1]]) choose(R, nearest(R, c.clientWidth * x, c.clientHeight * y, 60, f).i, true); if (R.state === 'chosen') { twist = twistGoal = 1; phase = 'settled'; quiet = .8; } for (let i = 0; i < MAX; i++) st[i * 4] = target[i]; } },
  uniforms(R, u) {
    const { gl } = R; gl.uniform3fv(u.uHue, HUES.flat()); gl.uniform1f(u.uLight, quiet); gl.uniform2f(u.uCam, ...cam); gl.uniform1f(u.uWind, wind); gl.uniform3f(u.uRest, ...rest(), smooth(.05, .95, twist)); const S = new Float32Array(9), w = [0, 0, 0];
    lit.forEach((l, k) => { const q = R.project(ends(l.i)[1]); S.set([q[0], q[1], l.a * smooth(.93, 1, l.p)], k * 3); w[k] = l.w; }); gl.uniform3fv(u.uSpot, S); gl.uniform3fv(u.uSpotW, w);
  },
  over(R) {
    const { gl, cv } = R, Q = G.thread; shells(R); let u = R.bind(Q); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform1f(u.uF, 1.3333333 / R.view[2] * .5 * cv.width); gl.uniform3fv(u.uShell, shell); gl.uniform3fv(u.uHue, HUES.flat()); gl.uniform1f(u.uQuiet, .55 + .45 * quiet); const show = 1 - rest()[0] - rest()[1]; gl.uniform1f(u.uShow, show);
    const P = new Float32Array(12), PP = new Float32Array(6); lit.forEach((l, k) => { P.set([th[l.i * 4], th[l.i * 4 + 2], l.w, l.a], k * 4); PP[k * 2] = l.p * 1.1; }); gl.uniform4fv(u.uPick, P); gl.uniform2fv(u.uPickP, PP);
    const strips = (seg, n) => { gl.uniform1f(u.uSeg, seg); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (seg + 1), n); }, mode = (veil, rad, gain, glow = 0, refl = 0) => { gl.uniform1f(u.uVeil, veil); gl.uniform1f(u.uRad, rad); gl.uniform1f(u.uGain, gain); gl.uniform1f(u.uLitPass, glow); gl.uniform1f(u.uRefl, refl); };
    gl.bindVertexArray(G.v.v); gl.vertexAttrib4f(1, -99, 0, .5, 0); gl.vertexAttrib4f(2, 1, 0, 0, 0); if (show > .003 || lit.length) { mode(1, .0008 * Math.sqrt(13600 / VEIL), 3.5 * Math.sqrt(13600 / VEIL)); strips(2, VEIL); }
    gl.bindVertexArray(G.s.v); if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, G.s.b[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pl); dirty = false; } gl.bindBuffer(gl.ARRAY_BUFFER, G.s.b[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, st);
    const attr = (k) => { for (let i = 0; i < 3; i++) { gl.bindBuffer(gl.ARRAY_BUFFER, G.s.b[i]); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, k * 16); } };
    mode(0, .0030, 4.2); strips(28, MAX);
    for (const i of warmed) { if (i !== hover && st[i * 4 + 1] < .02) warmed.delete(i); else if (!lit.some((l) => l.i === i)) { attr(i); strips(28, 1); } } // 正被指着的线单独再画一遍,免得埋在别的线后面
    for (const [g, r] of [[0, 1], [1, 0], [0, 0]]) { mode(0, .0030, 4.2, g, r); for (const l of lit) { attr(l.i); strips(28, 1); } } attr(0);
    gl.bindVertexArray(R.empty); u = R.bind(G.fig); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    u = R.bind(G.gold); gl.uniform2f(u.uRes, cv.width, cv.height); const y = (z) => 1 - 2 * (R.project([0, 0, z])[1] - R.view[1]) / R.view[3]; gl.uniform2f(u.uEnds, y(28.9), y(1.86)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  },
  step(R, dt) {
    const ease = (k) => 1 - Math.exp(-dt * k), p = R.ptr; shells(R); if (!R.calm) { wind += dt * .005; const to = p ? [(p.x - .5) * 1.3, (.5 - p.y) * .5] : [.22 * Math.sin(R.time * .21), .06 * Math.sin(R.time * .16)]; for (const k of [0, 1]) cam[k] += (to[k] - cam[k]) * ease(p ? 2.2 : .7); } else cam = [0, 0]; // 鼠标往哪边,镜头就往哪边挪一点;没人动时自己很慢地晃
    if (hover >= 0) { wish(hover); warmed.add(hover); }
    if (phase !== 'open') hover = -1; else if (p && p.type !== 'touch') { const n = nearest(R, p.x * R.cv.clientWidth, p.y * R.cv.clientHeight, 12); if (n.i !== hover) { hover = n.i; dwell = Math.min(dwell, 0); } if (hover >= 0 && p.y < .84) dwell += dt; } else if (keyIdx < 0) hover = -1;
    R.cursor(hover >= 0 || phase === 'settled' ? 'pointer' : 'default'); let warm = 0;
    for (const l of lit) { if (phase === 'closing') l.a = Math.max(0, l.a - dt / 1.8); else { l.a = Math.min(1, l.a + dt / .5); l.p = Math.min(1, l.p + dt / 3.8 * (.7 + .7 * l.p)); } warm = Math.max(warm, l.a); }
    if (phase === 'lighting' && lit.every((l) => l.p >= 1)) { phase = 'turning'; twistGoal = 1; }
    if (phase === 'turning' || phase === 'closing') { const d = R.calm ? 9 : dt / (phase === 'turning' ? 11 : 5); twist += Math.sign(twistGoal - twist) * Math.min(Math.abs(twistGoal - twist), d); if (phase === 'turning' && twist >= 1) phase = 'settled'; if (phase === 'closing' && twist <= 0 && warm <= 0) { lit.length = 0; own.fill(-1); phase = 'open'; say(R); } }
    quiet += ((phase === 'turning' || phase === 'settled' || phase === 'lighting' ? .8 : 1 - .05 * (phase === 'closing' ? 0 : lit.length)) - quiet) * ease(.5);
    for (let i = 0; i < MAX; i++) {
      const o = i * 4, l = lit.length && lit.find((q) => q.i === i), hv = i === hover ? .55 + .45 * clamp(dwell / 2.2) : 0, m = own[i] >= 0 ? lit[own[i]] : null; st[o] += (target[i] - st[o]) * ease(.9); st[o + 1] += (hv - st[o + 1]) * ease(hv ? 9 : 4);
      st[o + 2] = l ? l.p : m ? Math.min(1, m.p * lag[i] + Math.max(0, m.p - .8) * 5 * (1 - lag[i])) : 0; st[o + 3] = l ? l.a : m ? m.a * amt[i] : 0; // 主线先走,旁边的丝慢半步
    }
    if (!R.calm && R.time > nextIdle) { nextIdle = R.time + 5 + R.rnd() * 4; const a0 = R.rnd() * 6.283, s = .3 + R.rnd() * .4; for (let i = 0; i < MAX; i++) { const d = Math.abs(((th[i * 4] - a0) % 6.283 + 9.425) % 6.283 - PI); if (d < .55) pluck(R, i, .16 * (1 - d / .55), s, d * 1.6); } } // 没人碰的时候,偶尔有一阵很轻的风
  },
  move(R, a, b) { const w = R.cv.clientWidth, h = R.cv.clientHeight; keyIdx = -1; if (b && Math.hypot((a.x - b.x) * w, (a.y - b.y) * h) > .5) { if (dwell > 0) dwell = 0; if (dwell === -Infinity) dwell = 0; strum(R, b.x * w, b.y * h, a.x * w, a.y * h, a.t - b.t); } nextIdle = R.time + 6; },
  press(R, p) { from = p; },
  release(R, p) {
    const w = R.cv.clientWidth, h = R.cv.clientHeight, s = from; from = null; if (!p || !s || Math.hypot((p.x - s.x) * w, (p.y - s.y) * h) > 8) return;
    if (phase === 'settled') return reset(); if (phase !== 'open') return; const n = nearest(R, p.x * w, p.y * h, p.type === 'touch' ? 34 : 18); if (n.i >= 0) { pluck(R, n.i, .22, n.s, 0); choose(R, n.i); }
  },
  leave() { hover = -1; dwell = 0; },
  demo(R, d) { if (d.kind !== 'tap' || phase !== 'open') return; const n = nearest(R, (d.u - R.view[0]) / R.view[2] * R.cv.clientWidth, (d.v - R.view[1]) / R.view[3] * R.cv.clientHeight, 60); for (let k = -6; k <= 6; k++) if (n.i >= 0) pluck(R, (n.i + k * 2 + MAX) % MAX, .20 * (1 - Math.abs(k) / 8), n.s, Math.abs(k) * .05); }, // 示范只拨一下,不替人选
  cue(R) { return { kind: phase === 'open' ? 'tap' : phase === 'settled' ? 'again' : 'none', hot: hover >= 0 || phase === 'settled', k: lit.length / 3 * (phase === 'open' ? 1 : 0), keep: true, at: phase === 'open' ? [.547, .44] : [.5, .60] }; },
  key(R, k, rep) {
    const w = R.cv.clientWidth, h = R.cv.clientHeight;
    if ((k === 'Enter' || k === ' ') && !rep) { if (phase === 'settled') reset(); else if (phase === 'open') choose(R, keyIdx < 0 ? nearest(R, w * .55, h * .5, 80).i : keyIdx); keyIdx = -1; return true; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') { keyX = clamp(keyX + (k === 'ArrowLeft' ? -.01 : .01), .40, .60); keyIdx = nearest(R, w * keyX, h * .42, 60).i; hover = keyIdx; dwell = 0; if (hover >= 0) pluck(R, hover, .12, .45, 0); return true; } return false;
  },
});
