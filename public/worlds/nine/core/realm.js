/**
 * 愿核之源 · 互动版
 * 晶核中心的光落在画面的黄金分割点。碎片从人的手心飘出去,绕着晶核一圈圈往上走,一直是同一个很慢的速度。
 * 按住,光从人手里出发,沿着那条细线走到晶核底下,再从下往上把一圈圈碎片和晶核点亮。松开,亮着的地方原地慢慢暗下去。
 *
 * ?state=pulse | gather | given   光在半路 / 照到一半 / 全亮(截图用)
 */
import { realm, clamp, smooth, HEAD, LIB } from '../lib/realm.js';
import { CURVE, LEN } from './curve.js';

const K = 1.481481, HZ = .764, UV = (u, v, y) => [(u - .5) * y * 1.2, y, 1 + (HZ - v) * y / K]; // 画面位置 + 深度 → 世界坐标
const HEART = UV(.382, .382, 92), HAND = [], N = 13000, NEAR = .97; // NEAR:螺线上离中心最近的一点
const BOX = [.333333, .148148, .1, .6], GRID = [9, 4], FRAMES = 36; // 晶体转一圈的图:底图里的位置、排成几行几列
const HULL = [[.4175, .3006], [.4085, .4848], [.3999, .5529], [.3797, .6958], [.3756, .7217], [.3721, .7046], [.3575, .5629], [.3556, .4895], [.3532, .3019], [.3533, .299], [.3827, .185], [.3856, .1736], [.3931, .193], [.4175, .2975]];
const TJ = .13, GO = .34; // TJ:细线在这里接上环;GO:光走完细线时的进度
let vg = 0, g = 0, lum = 0, spin = 0, vel = .05, flow = 0, keyHold = false, done = false, shard, mask, curve;

const on = (e) => CURVE.slice(Math.round(clamp(e) * (LEN - 1)) * 4, Math.round(clamp(e) * (LEN - 1)) * 4 + 3); // 螺线上一点

const SHARD_VS = HEAD + LIB + `
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aC; layout(location=3) in vec4 aD; // (排位,绕行幅度,大小,种子) (偏移xyz,是不是薄片) (朝向的抖动xyz,快慢) (绕行相位,中线的左右晃xy,小碎片在晶核前面留不留)
uniform mat4 uPV; uniform sampler2D uCurve; uniform float uG,uLum,uFlow,uFlip; flat out vec3 vN; flat out float vSeed,vT,vFade,vGlow,vPane,vRim; out vec3 vP; out float vD;
const float PI=3.14159265,KK=${K},HZ=${HZ}; const vec3 HEART=vec3(${HEART.map((v) => v.toFixed(4)).join(',')});
vec4 cv(float x){ float f=clamp(x,0.,1.)*1023.; int i=int(min(f,1022.)); return mix(texelFetch(uCurve,ivec2(i,0),0),texelFetch(uCurve,ivec2(i+1,0),0),f-float(i)); }
vec4 pf(float x){ float f=clamp(x,0.,1.)*1023.; int i=int(min(f,1022.)); return mix(texelFetch(uCurve,ivec2(i,1),0),texelFetch(uCurve,ivec2(i+1,1),0),f-float(i)); }
float hs(float x){ return fract(sin(x*127.1+aA.w*311.7)*43758.5453); }
vec3 ring(int j,float s){ float a=(float(j)+.5)*PI*.5+sin(float(j)*12.9+s*40.)*.35; return vec3(.18+.16*sin(float(j)*5.1+s*23.),cos(a)*(.15+.05*fract(s*31.)),sin(a)*(.15+.05*fract(s*31.))); }
vec2 corner(int j){ float tri=step(hs(9.),.36); if(tri>.5&&j==3) j=2; float a=(float(j)+.68*(hs(float(j)+1.)-.5))*PI*(tri>.5?.6667:.5)+hs(8.)*.6; return vec2(cos(a)*(.70+.35*hs(float(j)+20.)),sin(a)*(.36+.44*hs(7.))*(.60+.55*hs(float(j)+30.))); } // 碎镜子的角:三角或四边,都不规则
void main(){
  float q=fract(aA.x-uFlow), t0=cv(q).w, t=t0;
  vec4 c=cv(t); vec3 T=normalize(cv(t+.004).xyz-cv(t-.004).xyz), vd=normalize(c.xyz-uEye), Nn=normalize(cross(vd,T)), B=cross(T,Nn);
  vec4 pr=pf(t); float un=c.y/KK, wd=pr.x*un, a=t*2.*PI*9.+aD.x;
  vec3 of=(Nn*sin(a)+B*cos(a))*aA.y*wd+(Nn*aB.x+B*aB.y+T*aB.z)*wd; float far=length(of.xz)/un;
  vec3 p=c.xyz+of+(Nn*aD.y+B*aD.z)*wd*.80*.8*min(1.,t/.06);
  // 光到了没有:细线上按路程算,环上按高低算,所以是一层层亮上去,不是绕着跑
  float od=mix(t/${TJ}*${GO},mix(${GO},1.,clamp((p.z-3.)/38.,0.,1.)),smoothstep(${TJ}-.012,${TJ}+.03,t))+(aC.w-.5)*.05, fr=uG*1.16, e=smoothstep(od,od+.15,fr)*uLum;
  vGlow=smoothstep(od-.02,od+.03,fr)*(1.-smoothstep(od+.03,od+.17,fr))*uLum;
  float in0=smoothstep(${TJ},${TJ}+.12,t)*e*.055; p.xy=mix(p.xy,HEART.xy,in0); // 亮了的环轻轻往里收一点
  float sz=pr.y*un*min(aA.z,pr.z)*smoothstep(0.,.0012,q)*smoothstep(1.,.985,q)*(1.+.18*vGlow)*smoothstep(.16,.12,far);
  vec2 s=vec2(.5+p.x/p.y/1.2,HZ-(p.z-1.)/p.y*KK);
  sz*=1.-smoothstep(.742,.747,s.x)*smoothstep(.79,.785,s.x)*smoothstep(.742,.752,s.y); // 让开那个人
  if(p.y<92.){ float hx=abs(s.x-.382), in1=smoothstep(.040,.030,hx)*smoothstep(.21,.23,s.y)*smoothstep(.67,.65,s.y), in2=smoothstep(.028,.020,hx)*smoothstep(.086,.068,abs(s.y-.382)); sz*=1.-max(in2,in1*aD.w); } // 不挡中心的光,晶核前面少挡
  sz*=1.-smoothstep(.046,.036,abs(s.x-.385))*smoothstep(.072,.058,abs(s.y-.184)); // 晶核尖留空
  sz*=step(.12,p.z);
  int tri=gl_VertexID/3, v=gl_VertexID-tri*3; vec3 l,n; vRim=0.; vPane=aB.w;
  if(aB.w>.5){ // 薄片:两面加一圈亮边
    float th=.016+.020*hs(5.); if(tri<4){ float sd=tri<2?1.:-1.; int j=tri%2, id=v==0?0:v==1?1+j:2+j; l=vec3(corner(id),sd*th); n=vec3(0.,0.,sd); }
    else { int i=(tri-4)/2, h=(tri-4)%2; int b=h==0?(v==0?0:v==1?1:2):(v==0?1:v==1?3:2); vec2 g=corner((i+(b&1))%4); l=vec3(g,(b&2)==0?-th:th); vec2 d=corner((i+1)%4)-corner(i); n=vec3(normalize(vec2(d.y,-d.x)+1e-5),0.); vRim=1.; }
  } else if(tri<8){ int j=tri%4; bool up=tri<4; vec3 tip=vec3(up?1.:-1.,0.,0.), r1=ring(j,aA.w), r2=ring((j+1)%4,aA.w); n=normalize(cross(r1-tip,r2-tip)); if(dot(n,r1+r2-vec3(r1.x+r2.x,0.,0.))<0.) n=-n; l=v==0?tip:v==1?r1:r2; }
  else { l=vec3(0.); n=vec3(0.,0.,1.); }
  float lv=1.-uCalm, tm=uTime*lv; vec3 X=normalize(T-vd*dot(T,vd)*.86); X=normalize(X+aC.xyz*.62+.22*sin(tm*(.3+.5*aC.w)+aA.w*40.)*Nn+.16*cos(tm*(.25+.4*aC.w)+aA.w*70.)*B); float ro=aA.w*40.+tm*(.16+.5*fract(aA.w*17.)); vec3 U=normalize(cross(X,vec3(sin(ro),.3,cos(ro)))), Z=cross(X,U); mat3 M=mat3(X,U,Z);
  vec3 P=p+M*l*sz; vN=M*n; vT=pr.w; if(uFlip>.5){ P.z=-P.z; vN.z=-vN.z; }
  vP=P; vSeed=aA.w; vFade=e; vD=length(P-uEye); gl_Position=uPV*vec4(P,1.); if(uFlip>.5) gl_Position.x+=sin(gl_Position.y/gl_Position.w*150.+uTime*1.1*(1.-uCalm))*.0016*gl_Position.w; gl_Position.z=gl_Position.w*(vD/220.-1.);
}`;
const SHARD_FS = HEAD + LIB + `
flat in vec3 vN; flat in float vSeed,vT,vFade,vGlow,vPane,vRim; in vec3 vP; in float vD; uniform float uFlip,uG; out vec4 o; const vec3 HEART=vec3(${HEART.map((v) => v.toFixed(4)).join(',')});
vec3 ramp(float x){ const vec3 a=vec3(.478,.439,.800),b=vec3(.655,.620,.902),c=vec3(.827,.800,.973),d=vec3(.957,.945,1.); return x<.32?mix(a,b,clamp((x-.1)/.22,0.,1.)):x<.5?mix(b,c,(x-.32)/.18):x<.66?mix(c,d,(x-.5)/.16):mix(d,vec3(1.),clamp((x-.66)/.14,0.,1.)); } // 只有月白到淡紫,黄色留给手边
vec3 sky(float z){ z=clamp(abs(z),0.,1.); vec3 c=mix(vec3(.941,.902,.851),vec3(.847,.820,.863),smoothstep(0.,.05,z)); c=mix(c,vec3(.647,.635,.804),smoothstep(.04,.16,z)); c=mix(c,vec3(.412,.427,.671),smoothstep(.14,.36,z)); return mix(c,vec3(.259,.290,.541),smoothstep(.3,1.,z)); }
void main(){
  vec3 wp=vP, n=normalize(vN); if(uFlip>.5){ wp.z=-wp.z; n.z=-n.z; } // 倒影按原物的光来算
  vec3 V=normalize(uEye-vP); if(vPane>.5&&dot(n,uFlip>.5?vec3(V.xy,-V.z):V)<0.) n=-n; float li=.5+.5*dot(normalize(HEART-wp),n); vec3 r=reflect(-V,normalize(vN)); float gl=pow(max(dot(r,normalize(vec3(-.45,-.45,.77))),0.),18.);
  float st=vn(vec2(dot(wp,vec3(.63,.15,.55)),dot(wp,vec3(-.35,.10,1.30)))+n.xz*4.7+vSeed*9.); // 镜面上斜着的一道反光
  vec3 back=sky((wp.z-uEye.z)/vD), c=mix(ramp(li*.66+fract(vSeed*7.77)*.30+(st-.5)*.62*vPane+.05),sky(r.z)*1.1,.24)+vec3(.98,.98,1.)*gl*mix(.35,.55,vPane);
  c=mix(c,back,vPane*clamp(.02+.40*(1.-st),0.,1.)); // 薄的地方透出后面的天
  c=mix(c,vec3(.985,.980,1.),vRim);
  c=mix(c,vec3(1.,.953,.812),step(fract(vSeed*131.7),pow(vT,.7))); // 越靠近手越暖
  c=mix(c,vec3(1.,.985,.93),clamp(vFade*mix(.62,.34,vPane*(1.-vRim))+vGlow*mix(.75,.42,vPane*(1.-vRim)),0.,1.));
  c=mix(c,back,(1.-exp(-pow(vD/210.,2.6)))*.8); if(uFlip>.5) c=mix(c,sky(abs(vP.z)/vD)*.88,.42);
  o=vec4(min(c,1.),1.);
}`;
const MASK_VS = HEAD + `layout(location=0) in vec3 aP; uniform mat4 uPV; uniform vec3 uEye; uniform float uFlip; void main(){ vec3 p=aP; if(uFlip>.5) p.z=-p.z; gl_Position=uPV*vec4(p,1.); gl_Position.z=gl_Position.w*(length(p-uEye)/220.-1.); }`;

realm({
  base: import.meta.url, seed: 9, focus: [.487, .5],
  images: { plate: 'plate.webp', depth: 'depth.png', atlas: 'spin.webp' },
  aria: { en: 'A long crystal above still water. Shards drift from a person’s hand and circle up around it. Press and hold, or hold Enter, to send light from the hand to the crystal.', zh: '静水上方一枚长晶，碎片从一个人的手心飘出去，绕着它慢慢往上转。按住画面，或按住回车，让光从手里走到晶核。' },
  scene: `
uniform sampler2D uAtlas; uniform float uTurn,uG,uLum,uGiven; uniform vec3 uHeart,uHand,uGo; // uHeart/uHand/uGo: 底图上的位置和强度
vec3 cell(float k,vec2 q){ k=mod(k,${FRAMES}.); vec2 g=vec2(mod(k,${GRID[0]}.),floor(k/${GRID[0]}.)); vec2 s=1./vec2(${GRID[0]}.,${GRID[1]}.); q=clamp(q,vec2(.006,.003),vec2(.994,.997)); return textureLod(uAtlas,(g+q)*s,0.).rgb; }
float gem(vec2 d,float fl){ d.y*=fl; float x=abs(d.x)/.0019, y=d.y<0.?-d.y/.0100:d.y/.0110; return smoothstep(1.18,.86,max(x*.62+y,x)); } // 手里那一枚,和晶核同一个形
vec3 scene(vec2 uv){
  vec3 rd=ray(uv); vec2 k=vec2(0.); bool wet=rd.z<0.&&world(uv).z<.03&&water(uv);
  if(wet){ vec3 w=uEye+rd*(-uEye.z/rd.z); float far=1./(1.+w.y*.02); k=ripples(w.xy,1.5,1.2,5.)*.026*far+vec2(sin(w.y*.8+uTime*.5),sin(w.x*.3+w.y*.5-uTime*.45))*.0006*far; }
  vec2 q=clear(uv,uv+vec2(k.x,-k.y*uAsp)*1.7); vec3 c=pic(uPlate,q); if(wet) c+=vec3(.42,.40,.50)*clamp(k.y*8.,-.08,.2);
  vec2 b=(uv-vec2(${BOX[0]},${BOX[1]}))/vec2(${BOX[2]},${BOX[3]});
  if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){ float e=smoothstep(0.,.04,b.x)*smoothstep(1.,.96,b.x)*smoothstep(0.,.012,b.y)*smoothstep(1.,.985,b.y), f=uTurn/6.2831853*${FRAMES}.; float i=floor(f); vec3 a=mix(cell(i,b),cell(i+1.,b),smoothstep(.15,.85,f-i)); 
    float lv=mix(-.06,1.06,clamp((uG*1.16-${GO})/(1.-${GO}),0.,1.)), h=(.735-uv.y)/.57, up=smoothstep(lv+.02,lv-.16,h), ln=exp(-pow((h-lv+.05)/.055,2.))*step(${GO},uG*1.16); // 光在晶核里往上走
    float xl=uv.y<.30?mix(.3855,.3533,(uv.y-.1736)/.1264):uv.y<.563?mix(.3533,.3575,(uv.y-.30)/.263):mix(.3575,.3756,(uv.y-.563)/.159), xr=uv.y<.30?mix(.3855,.4175,(uv.y-.1736)/.1264):uv.y<.553?mix(.4175,.3999,(uv.y-.30)/.253):mix(.3999,.3756,(uv.y-.553)/.169);
    float in0=smoothstep(-.001,.003,uv.x-xl)*smoothstep(-.001,.003,xr-uv.x)*smoothstep(.012,.05,length(a-pic(uPlate,uv))); up*=in0; ln*=in0; // 只照在晶体上
    a=mix(a,1.-(1.-a)*(1.-vec3(1.,.975,.90)*.30),up*uLum); a+=vec3(1.,.965,.86)*ln*uLum*.16*smoothstep(1.05,.9,lv)*dot(a,vec3(.33)); c=mix(c,min(a,1.),e); }
  vec2 a=vec2(uAsp,1.); vec3 warm=vec3(1.,.94,.74); float pulse=1.+.12*sin(uTime*1.1)*(1.-uCalm);
  vec2 d=(uv-uHeart.xy)*a; float L=smoothstep(.62,1.,uG)*uLum*(.70*exp(-dot(d*vec2(1.,.42),d*vec2(1.,.42))/.0010)+.50*exp(-length(d)/.05)+.16*exp(-length(d)/.22))+.08*pulse*exp(-dot(d,d)/.0014);
  d=(uv-uHand.xy)*a; float lit=smoothstep(0.,.3,uGiven); c=mix(c,vec3(1.,.965,.80),gem(d,1.)*lit); L+=uGiven*(.30*exp(-length(d)/.010)+.20*exp(-length(d)/.045))*pulse;
  d=(uv-uGo.xy)*a; L+=uGo.z*(1.3*exp(-dot(d,d)/.000011)+.60*exp(-length(d)/.009)+.22*exp(-length(d)/.040));
  if(wet){ d=(uv-vec2(uHand.x,uHand.y+.168)+vec2(k.x*2.,0.))*a; c=mix(c,vec3(.98,.92,.76),gem(d+vec2(sin(uv.y*700.+uTime)*.0006,0.),-.75)*lit*.8); L+=uGiven*.16*exp(-length(d*vec2(1.,.6))/.012); }
  return 1.-(1.-c)*(1.-clamp(warm*L,0.,.98));
}`,
  build(R) {
    const { gl, rnd } = R, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd()), [A, B, C, D] = [0, 1, 2, 3].map(() => new Float32Array(N * 4));
    // 和概念图同一套:中线左右晃、宽窄不一、成团又断开。都按整数个周期写,流动一圈接得上
    const W = (k, t, p) => Math.sin(6.2831853 * k * t + p), wide = (t) => Math.max(.45, 1 + .60 * W(5, t, 1.3) * W(2, t, .4) + .35 * W(13, t, 2)), lump = (t) => clamp(.50 + .55 * W(7, t, .9) * W(3, t, 2.2) + .38 * W(16, t, 1.1) + .22 * W(37, t, 3), .07, 1);
    for (let i = 0; i < N; i++) { // 主流 + 两股细流 + 散在边上的 + 几片大的
      const k = rnd(), [amp, ph, sp, sz] = k < .46 ? [0, 0, 1.05, 1] : k < .59 ? [1.6, 0, .40, .62] : k < .69 ? [2.2, 2.4, .40, .55] : k < .98 ? [.6, 1, 2.3, .72] : [.3, .5, 1.5, 2.7]; let x, t; for (let j = 0; j < 40; j++) { x = rnd(); t = CURVE[Math.round(x * (LEN - 1)) * 4 + 3]; if (rnd() < lump(t) && (sz < 2.5 || (t > .16 && t < .92))) break; }
      const wd = wide(t), tail = 1 + (rnd() < .3 ? .8 * Math.min(2.2, -Math.log(rnd() + 1e-9)) : 0), o = wd * sp * tail, pane = rnd() < .68 ? 1 : 0;
      A.set([x, amp * wd, sz * Math.min(3.4, Math.exp(gauss() * (sz > 2 ? .34 : .78))), rnd()], i * 4); B.set([gauss() * o, gauss() * o, gauss() * o * 1.6, pane], i * 4); C.set([gauss(), gauss(), gauss(), rnd()], i * 4);
      D.set([ph, .95 * W(4, t, .7) + .70 * W(9, t, 2.1) + .45 * W(17, t, 4), .95 * W(3, t, 3.9) + .70 * W(8, t, .3) + .45 * W(19, t, 1.2), rnd() < .55 ? 1 : 0], i * 4);
    }
    shard = R.prog(SHARD_VS, SHARD_FS); shard.vao = gl.createVertexArray(); gl.bindVertexArray(shard.vao);
    [A, B, C, D].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(i, 1); });
    mask = R.prog(MASK_VS, HEAD + 'out vec4 o; void main(){ o=vec4(0.); }'); mask.vao = gl.createVertexArray(); gl.bindVertexArray(mask.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(HULL.flatMap(([u, v]) => UV(u, v, 92))), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    curve = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, curve); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, LEN, 2, 0, gl.RGBA, gl.FLOAT, CURVE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  },
  start(R) { HAND.splice(0, 9, ...R.cam.hand); const s = { pulse: .16, gather: .60, given: 1 }[R.state]; if (s) { g = s; lum = 1; } },
  uniforms(R, u) {
    const { gl } = R, h = R.project(HEART), w = Math.min(1, g * 1.16 / GO), p = R.project(on(w * TJ)), near = smooth(0, .12, w);
    gl.uniform1f(u.uTurn, ((spin % 6.2832) + 6.2832) % 6.2832); gl.uniform1f(u.uG, g); gl.uniform1f(u.uLum, lum); gl.uniform1f(u.uGiven, 1); gl.uniform3f(u.uHeart, h[0], h[1], 1); gl.uniform3f(u.uHand, HAND[0], HAND[1], 1);
    gl.uniform3f(u.uGo, HAND[0] + (p[0] - HAND[0]) * near, HAND[1] + (p[1] - HAND[1]) * near, lum * smooth(0, .06, w) * (1 - smooth(.72, 1, w)) * .8); // 细线上走着的那点光
  },
  over(R) {
    const { gl } = R; gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    for (const flip of [1, 0]) {
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); gl.bindVertexArray(mask.vao); let u = R.bind(mask); gl.uniform1f(u.uFlip, flip); gl.drawArrays(gl.TRIANGLE_FAN, 0, HULL.length); gl.colorMask(true, true, true, true); // 晶核挡住绕到背后的碎片
      gl.bindVertexArray(shard.vao); u = R.bind(shard); R.tex(u.uCurve, curve); gl.uniform1f(u.uG, g); gl.uniform1f(u.uFlow, ((flow % 1) + 1) % 1); gl.uniform1f(u.uFlip, flip); gl.uniform1f(u.uLum, lum);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, flip ? N / 1.6 | 0 : N);
    }
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null);
  },
  step(R, dt) {
    const f = Math.max(R.force, 0), hold = R.down || keyHold;
    // 按住,光往前走;松开,原地慢慢暗。亮度没了才从头开始
    { const want = f * .21 * (1 - .55 * smooth(.86, 1, g)); vg += (want - vg) * (1 - Math.exp(-dt * 4)); g = Math.min(1, g + vg * dt); }
    lum += ((hold ? 1 : f * .6) - lum) * (1 - Math.exp(-dt * (hold ? 3.2 : done ? .32 : .75))); if (!hold && lum < .015) { lum = 0; g = 0; vg = 0; done = false; }
    if (g >= 1 && !done) { done = true; R.say(R.zh ? '晶核亮了，光是从你手里来的。' : 'The crystal is lit. The light came from your hand.'); }
    vel += ((R.calm ? 0 : .05) - vel) * (1 - Math.exp(-dt * .9)); spin += vel * dt; if (!R.calm) flow -= dt * .0045; // 一直慢慢转,按不按都一样
  },
  cue() { return { kind: done ? 'none' : 'hold', k: g * smooth(0, .3, lum), at: [.382, .40] }; },
  move(R, a, b, du) { const h = R.ground(a.u, a.v); if (h && h[1] < 160 && a.speed > .08 && !R.calm && R.rnd() < .10) R.drop(h[0], h[1], .7); },
  key(R, k) { if (k === 'Enter' || k === ' ') { keyHold = true; return true; } if (k === 'ArrowLeft' || k === 'ArrowRight') { vel = clamp(vel + (k === 'ArrowLeft' ? -.08 : .08), -.2, .2); return true; } return false; },
  keyup(R, k) { if (k === 'Enter' || k === ' ') keyHold = false; },
});
