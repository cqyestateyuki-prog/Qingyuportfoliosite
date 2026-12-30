/**
 * 幻魇渊 · B 版「低语」
 * 沿着台阶一直往下走,墙上那圈巨大的影子,是人们在 X 上为 AI 吵架的原话。每个影子就是一条推文:灯照上去,身体散成字,整条站到旁边来。
 * 一开始只有一个人;往下,正反两边面对面顶嘴,一站比一站大声;到第六站,十个人一起喊,满墙都是字。
 * 然后只剩两个影子:常发言的人和很少出声的人,差多少(81.6 比 23.3)。火种灭掉,黑里只有一个人说「我不要」。捧起火种,另一个人说「我想要」。
 * 按一下走一站,按住就一直走,每站停到读得完;上箭头往回。灯在来的人手里:指到哪个影子,马上看得清它说了什么。
 * 字都在 words.js(从 posts.json 生成),站位在 stage.js,路和镜头在 walk.js。
 */
import { realm, clamp, smooth, mix } from '../lib/realm.js';
import { pose, FIG, PARTS } from '../lib/figure.js';
import { track, N, A0, TR, DR, TW, ZB, RAD, ASP, SCALE, LAST, TOP, half, dot, turn, STEPS, STAIR, SUB, STONE, FOOT, stepsAt, shot, frame, seen, cast, lift, onStairs } from './walk.js';
import { walker, count, LASTM } from './gait.js';
import { POSTS, LOUD, SOURCE } from './words.js';
import { STAGE } from './stage.js';
import { sound } from './sound.js';

const MOTES = 14, SH = 16, NC = 6, DATA = 7, CROWD = 6, ST = ['open', 'art', 'artist', 'who', 'jobs', 'doom', 'crowd'], NP = POSTS.length, NF = NP - 2, ID = { dark: NF, ember: NF + 1, big: NP, small: NP + 1, src: NP + 2, srcP: NP + 3 }; // NF 个影子,最后两条是黑场和结尾
const CS = new Float32Array(N * 2).map((_, i) => (i % 2 ? Math.sin : Math.cos)(TW * (i >> 1))), motes = new Float32Array(MOTES * 4), rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, ease = (dt, k) => 1 - Math.exp(-dt * k);
// 走到第几站:to 要去的,p 现在的(连续),pv 速度
let to = 0, p = 0, pv = 0, end = 0, taken = false, wait = 0, rest = 0, back = false, fade = 1, set = '', V = null, kind = 0, sway = [0, 0], peek = 0, ember = 1, beat = 0, hum = null, emberUV = [.5, .6], noise = null, SIZE = null, cardT = null, bodyT = null, fig = new Float32Array(PARTS * 8), started = false; const man = walker(); let body = 1, gone0 = false, was = 0, pace = 0, cap = .35; // man 走路的人;body 他看得见多少(整段倒回井口时先隐去);pace 镜头每秒走过几个落脚点
let dk = -1, dkDone = false, relit = 0, slow = 0; // 黑场走到第几秒,连着几帧跟不上
const folk = POSTS.slice(0, NF).map((q, i) => ({ i, st: ST.indexOf(q.st), a: 0, rev: 0, az: 0, h: 1, t0: 0, ln: 0, w: 1, g: null })), own = { az: 0, h: 9, t0: 0 }, talk = Array.from({ length: NP + 4 }, () => ({ a: 0, pool: 0, f: 0, t: 0, on: false })), act = { k: -1, t: 0, at: [], n: 0 };
const ST3 = new Float32Array(33 * 3); STAIR.forEach((q, k) => { if (q) ST3.set([q.x1, q.x2, q.cut], (k - 1) * 3); });
const at = (k) => folk.filter((q) => q.st === k).map((q) => q.i), GROUP = ST.map((_, k) => at(k)), SHOUT = [12, 13, 14, 15, 20, 16, 17, 18, 19]; // 满墙那一站,谁先喊
const need = (i) => clamp(1.2 + POSTS[i].text.length * .0135, 3.0, 4.7); // 一条至少让人读这么久
const lamp = { u: .5, v: .5, a: 0, x: .5, y: .5 }; let over = 0, hov = -1, hovT = 0, pick = -1, gone = 0, still = 9, lastPtr = null, anchor = null, kbd = false, sel = -1, dragT = 9, pend = null, dragging = false, lift0 = 0, touchLamp = false;
const shA = new Float32Array(SH * 4), shB = new Float32Array(SH * 4), shC = new Float32Array(SH * 4), shT = new Float32Array(SH * 4), kA = new Float32Array(NC * 4), kB = new Float32Array(NC * 4), kC = new Float32Array(NC * 4), kP = new Float32Array(NC * 2);

function load(R) {
  const { gl } = R, url = (n) => new URL(`words/${n}`, import.meta.url).href, img = (n) => { const im = new Image(); im.src = url(n); return im.decode().then(() => im); };
  const tex = (im) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + 9); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return t; };
  cardT = bodyT = null; Promise.all([fetch(url('size.json')).then((r) => r.json()), img('cards.webp'), img('bodies.webp')]).then(([j, a, b]) => { SIZE = j; cardT = tex(a); bodyT = tex(b); }).catch(() => {});
}

realm({
  base: import.meta.url, seed: 3, focus: [.5, .46], images: { sdf: 'shade.png' }, camera: { w: 2880, h: 1620, eye: [0, 0, 5], pv: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] },
  aria: { en: 'A square pit of steps turning down into the dark, one small ember at the bottom. The giant shadows on its walls are real posts from X, people arguing about AI. Press to walk down to the next ones, or hold to keep walking; Arrow Up goes back. Point at a shadow, or use the left and right arrow keys, to read it.', zh: '方形的阶梯一层层旋进黑暗里，最底下有一颗很小的火种。墙上那些巨大的影子，是人们在 X 上为 AI 吵架的原话，都是英文。按一下走到下一站，按住就一直往下走，上箭头往回。指着影子，或按左右方向键，就能读到它说的话。' },
  scene: FIG + `
uniform vec2 uCS[${N}]; uniform vec4 uMote[${MOTES}]; uniform float uJ0; // 每级台阶转角的余弦正弦、光尘、镜头在第几级:每帧在 JS 里算一次
uniform vec3 uCE,uCR,uCU,uCF,uLt; uniform float uTan,uClimb,uOrb,uDay,uSS,uPx,uEm,uMoon,uReach,uWarm,uFade,uPw,uNight; // uEm 火种多亮,uMoon 月光还剩多少,uLt 光的位置
uniform sampler2D uSdf,uCards,uBody; uniform int uShN,uKn; uniform vec4 uShA[${SH}],uShB[${SH}],uShC[${SH}],uShT[${SH}],uLamp; // 影子:(方位,多高,起点,探头) (深浅,宽窄,真实高度,方向) (身上的字多亮,第几条,身子弯多少,宽窄) (字块脚下和朝上的方向,画面坐标)
uniform vec4 uKa[${NC}],uKb[${NC}],uKc[${NC}]; uniform vec2 uKp[${NC}]; float gLamp,gPool,gDk,gLi,gFr; vec2 gUV; // 站出来的那条:(中心,大小) (图集里的位置) (深浅,对焦,冷暖,缩小级别) (灯池,谁)
uniform vec3 uSt[33]; uniform float uFigA; float gT; // 踏石:(上面那块的 x,下面那块的 x,一小步多深) ;人看得见多少;最近的石头有多远
vec3 gCol; vec4 gId; // 同一个像素的第二个采样点落在同一块石面上,就用第一次算好的颜色
const float A0=${A0}.,TR=${TR},DR=${DR},TW=${TW.toFixed(6)},ZB=${ZB.toFixed(3)};
vec2 rot(vec2 p,float k){ vec2 a=uCS[int(k+.5)]; return vec2(a.x*p.x+a.y*p.y,-a.y*p.x+a.x*p.y); }
vec2 unrot(vec2 p,float k){ vec2 a=uCS[int(k+.5)]; return vec2(a.x*p.x-a.y*p.y,a.y*p.x+a.x*p.y); }
float sq(vec2 p,float k){ vec2 q=abs(rot(p,k)); return max(q.x,q.y); }
uniform sampler2D uNz; float nz(vec2 p,float w){ return textureLod(uNz,p/16.,log2(max(w*32.,1.))).r; } // 石纹:预先算好的噪声,16 格一循环
// 每一级的石块:缝、色差。u 沿边的位置
vec2 block(float u,float k,float side,float cw,float px){ float x=u/cw+17.3*side+k*3.7,i=floor(x),b=h21(vec2(i,k*7.+side)),j=.5+.36*(b-.5)*2.; float d=(x-i-j)*cw; float id=i+step(0.,d); return vec2(1.-smoothstep(.010,.014+px,abs(d))*1.,h21(vec2(id*1.7+3.,k+side*11.))); }
float words(int i){ vec4 T=uShT[i]; vec2 d=vec2(gUV.x,gUV.y/uAsp)-T.xy,U=T.zw; float l=dot(U,U); if(l<1e-6) return 0.; float y=dot(d,U)/l,x=(dot(d,vec2(-U.y,U.x))/l-4.*uShC[i].z*y*(1.-y))/uShC[i].w/.46+.5; if(y<0.||y>1.||x<0.||x>1.) return 0.; float c=uShC[i].y; return textureLod(uBody,(vec2(mod(c,10.),floor(c/10.))+vec2(x,1.-y))*vec2(${(400 / 4096).toFixed(7)},${(1 / 3).toFixed(7)}),max(log2(768./(sqrt(l)*uPw))-.35,0.)).r; }
void shades(vec3 p,float T){ gDk=0.; gLi=0.; // 一圈人影:方位角里站着,沿台阶往上拉长;后面的盖住前面的
  float az=atan(p.y,p.x),lr=smoothstep(.10,.55,gLamp);
  for(int i=0;i<${SH};i++){ if(i>=uShN) break; vec4 a=uShA[i],b=uShB[i]; float H=b.z; bool tall=H>.01; float d=mod(az-a.x+3.*3.14159265,6.2831853)-3.14159265; if(!tall&&abs(d)>b.y*(.345+1.75*abs(a.w))) continue; float y=tall?(p.z-ZB-1.6)/H:(T-a.z)/a.y; if(y<(tall?.004:-.03)||y>1.12) continue; float x=tall?(cos(b.w)*(p.y-uCE.y)-sin(b.w)*(p.x-uCE.x))/H:d*.72/b.y-a.w*y*y; if(abs(x)>.245) continue; // tall:作数据用的两个影子按真实标高投,高矮才量得准
    float s=(textureLod(uSdf,vec2((x+.25)*2.,(1.04-y)/1.08),0.).r-.5)*.32, pen=.006+.020*max(y,0.), v=clamp(s/pen*.5+.5,0.,1.)*smoothstep(-.03,-.01,y)*b.x; if(v<.004) continue;
    vec4 c=uShC[i]; float r=c.y<0.?0.:max(c.x,lr),k=r>.01?words(i):0.; gDk=mix(gDk,1.-k*r,v); gLi=mix(gLi,k*c.x,v); }
}
vec3 climbCol(float x){ const vec3 a=vec3(1.000,0.776,0.445),b=vec3(0.831,0.584,0.371),c=vec3(0.323,0.292,0.578),d=vec3(0.107,0.202,0.578),e=vec3(0.047,0.150,0.515); return x<.07?mix(a,b,x/.07):x<.20?mix(b,c,(x-.07)/.13):x<.45?mix(c,d,(x-.20)/.25):mix(d,e,min(1.,(x-.45)/.55)); } // 只有火种身边一两级是暖的,再往上就冷下来
float deep(float z){ float x=clamp(-z/33.,0.,1.); return x<.22?mix(1.,.62,x/.22):x<.5?mix(.62,.30,(x-.22)/.28):x<.8?mix(.30,.16,(x-.5)/.3):.16; } // 越往下石头越吃光
vec3 warmth(vec3 p,vec3 n,float sh){
  float T=((length(p.xy)-3.)+(p.z-ZB-1.6))*.5/.95; float hold=mix(1.,.36,uOrb);
  return climbCol(max(T,0.)/22.)*.37*uWarm*exp(-max(T,0.)/uReach)*(1.-.42*max(n.z,0.))*(1.-sh*.93)*uEm*hold;
}
vec3 stone(vec3 p,vec3 n,float k,float u,float side,float edge,float px){
  float a=A0-TR*k; vec2 b=block(u,k,side,a>9.?7.4:4.4,px); if(side>5.5) b.x=0.; // 踏石是整块的,没有缝
  vec2 q=n.z>.5?p.xy:vec2(u,p.z*1.0+k*9.); float n1=nz(q*.55+k,px*.55),n2=nz(q*vec2(3.1,n.z>.5?3.1:9.),px*(n.z>.5?3.1:5.3));
  vec3 al=mix(vec3(.775,.80,.825),vec3(.50,.56,.625),n1*.55+b.y*.30); al*=1.+(n2-.5)*.16; al*=1.-b.x*.62; if(edge>0.) al=mix(al,vec3(.93,.94,.95),edge);
  vec3 L=(vec3(.013,.262,.791)*.127*max(dot(n,vec3(-.55,-.30,.78)*1.004),0.)+vec3(.02,.33,.871)*.0382*max(dot(n,vec3(.75,-.15,.45)*1.13),0.)+vec3(.004,.130,.552)*.0518)*deep(p.z)*uMoon;
  L+=vec3(.16,.26,.46)*(.10+.30*max(n.z,0.))*uDay*smoothstep(-34.,-2.,p.z); float wave=smoothstep(uClimb+3.,uClimb-1.,-k);
  float T=((length(p.xy)-3.)+(p.z-ZB-1.6))*.5/.95; shades(p,T); float face=.72+.28*max(dot(n,normalize(uCE-p)),0.);
  { float g=max(gPool,gLi*.8); al=mix(al,vec3(.70,.745,.80),.84*g); face=mix(face,.92,.7*g); } vec3 beam=vec3(.47,.70,1.08)*face; // 有字的地方石头要平,字才好读
  L*=1.-.72*gDk; L+=beam*gLamp*.72*(1.-gDk*.965)*(1.-gPool*.85); L+=beam*gLi*.62*(1.-gPool*.6); L=L*(1.-.72*gPool*(1.-uOrb))+beam*gPool*.52;
  return al*(L+warmth(p,n,gDk)*(1.-.5*gPool)*(1.-.5*gLi))+vec3(1.,.82,.56)*wave*(.30*edge*(1.-.80*uOrb*gFr)+.018*(1.-max(n.z,0.)))*mix(1.,.45,k<16.?1.-k/16.:0.);
}
vec3 skyCol(vec3 d){ vec3 nightC=mix(vec3(.010,.045,.13),vec3(.004,.020,.07),clamp(d.z,0.,1.)); vec3 dayC=mix(vec3(.30,.31,.46),vec3(.045,.11,.30),smoothstep(.40,.95,d.z)); return mix(nightC,dayC,uDay)*(1.-.86*uNight); }
// 踏石:一只贴着上一级立面的盒子。q,d 是那一级自己的坐标;打中了返回远近,ax 打在哪一面
float slab(vec3 q,vec3 d,vec3 lo,vec3 hi,out int ax){ vec3 a=(lo-q)/d,b=(hi-q)/d,n=min(a,b),f=max(a,b); float t=max(n.x,max(n.y,n.z)); ax=t==n.z?2:t==n.y?1:0; return t<min(f.x,min(f.y,f.z))&&t>0.?t:1e9; }
vec3 trace(vec3 ro,vec3 rd,float px0){
  float j=uJ0; vec3 col=vec3(0.); float T=1e4; bool hit=false; vec3 hp=vec3(0.),hn=vec3(0.); vec4 hk=vec4(0.); vec2 he=vec2(0.); float hm=0.; // 循环里只记下照到哪一面,石头和字出了循环再算一次
  if(rd.z<-.04){ // 先算光线大约落在第几级,直接从那附近开始找,不用从最上面一级级走下来;拿不准就老老实实走
    float K=14.; const float G=TR/DR; float h=A0+G*ro.z; for(int i=0;i<4;i++){ float c=cos(TW*K),e=sin(TW*K); vec2 o=vec2(c*ro.x+e*ro.y,-e*ro.x+c*ro.y),d=vec2(c*rd.x+e*rd.y,-e*rd.x+c*rd.y); vec4 den=vec4(d,-d)-G*rd.z, t=(h-vec4(o,-o))/max(den,vec4(1e-3)); t=mix(t,vec4(1e4),lessThan(den,vec4(1e-3))); K=clamp(-(ro.z+rd.z*min(min(t.x,t.y),min(t.z,t.w)))/DR,0.,33.); }
    float s=min(floor(K)-2.,31.); if(s>j&&s>.5&&-DR*s<ro.z){ vec2 p=ro.xy+rd.xy*((-DR*s-ro.z)/rd.z); if(sq(p,s)<(A0-TR*s)*.965) j=s; }
  }
  for(int i=0;i<46;i++){
    if(j<-.5){ if(rd.z>=0.) break; float s=-ro.z/rd.z; vec2 p=ro.xy+rd.xy*s; if(sq(p,0.)<A0){ j=0.; continue; } T=s; vec2 q=rot(p,0.); bool x=abs(q.x)>abs(q.y); float m=max(abs(q.x),abs(q.y)); hp=vec3(p,0.); hn=vec3(0,0,1); hk=vec4(0.,x?q.y:q.x,x?1.:2.,0.); he=vec2(s,px0*s); hm=1.; hit=true; break; }
    float a=A0-TR*j; vec2 q=rot(ro.xy,j),d=rot(rd.xy,j); vec2 s=(sign(d)*a-q)/d; float tw=min(s.x,s.y); bool x=s.x<s.y; float zf=j>${N - 1.5}?ZB:-DR*(j+1.);
    { float ts=1e9,k=j+1.; int ax=0,m; vec3 lo,hi,L,H,o3,d3; if(j<${N - 1.5}){ o3=vec3(rot(ro.xy,k),ro.z); d3=vec3(rot(rd.xy,k),rd.z); float b=A0-TR*k; vec3 g=uSt[int(j+.5)]; for(int i=1;i<3;i++){ float x=i==1?g.y:g.x; L=vec3(x-${STONE.toFixed(3)},-b-1.35,-DR*k-.2); H=vec3(x+${STONE.toFixed(3)},-b-g.z*float(i),-DR*(k-float(i)/3.)); float t=slab(o3,d3,L,H,m); if(t<ts){ ts=t; ax=m; lo=L; hi=H; } } }
      else { o3=vec3(q,ro.z); d3=vec3(d,rd.z); for(int i=1;i<${FOOT.n + 1};i++){ L=vec3(${(FOOT.x - FOOT.w).toFixed(3)},-a-.2,ZB-.2); H=vec3(${(FOOT.x + FOOT.w).toFixed(3)},-a+${FOOT.run.toFixed(3)}*float(i),-DR*33.-${FOOT.rise.toFixed(3)}*float(i)); float t=slab(o3,d3,L,H,m); if(t<ts){ ts=t; ax=m; lo=L; hi=H; } } k=33.; }
      vec2 w2=(sign(d)*a-q)/d; float te=min(min(w2.x,w2.y),(rd.z<0.?zf-ro.z:-DR*j-ro.z)/rd.z); if(ts<te){ T=ts; vec3 p=o3+d3*ts; float px=px0*ts,e,ao=1.; hp=ro+rd*ts; if(ax==2){ px/=max(-rd.z,.15); float m0=min(hi.y-p.y,min(p.x-lo.x,hi.x-p.x)); e=1.-smoothstep(.05,.05+px,m0); hn=vec3(0,0,1); if(j<${N - 1.5}) ao=mix(.72,1.,smoothstep(0.,.24,p.y-hi.y+uSt[int(j+.5)].z))*(1.-.35*(1.-smoothstep(0.,.05+px,abs(m0-.053)))); hk=vec4(k,p.x,6.,e); }
        else { e=1.-smoothstep(.035,.035+px*1.5,hi.z-p.z); hn=vec3(unrot(ax==1?vec2(0.,1.):vec2(-sign(d3.x),0.),k),0.); ao=mix(.66,1.,smoothstep(0.,.42,p.z-(j<${N - 1.5}?-DR*k:ZB))); hk=vec4(k,ax==1?p.x:p.y,ax==1?7.:8.,e); } hm=ao; he=vec2(ts,px); hit=true; break; } }
    float tz=rd.z<0.?(zf-ro.z)/rd.z:(-DR*j-ro.z)/rd.z;
    if(tw<tz){ T=tw; vec3 p=ro+rd*tw; vec2 l=q+d*tw; vec2 nn=x?vec2(-sign(d.x),0.):vec2(0.,-sign(d.y)); vec3 n=vec3(unrot(nn,j),0.); float h=-DR*j-p.z,px=px0*tw; float e=1.-smoothstep(.05,.05+px*1.5,h-.0); hp=p; hn=n; hk=vec4(j,x?l.y:l.x,(x?1.:2.)+(x?step(0.,d.x):step(0.,d.y))*2.,e); he=vec2(tw,px); float ao=mix(.62,1.,smoothstep(0.,.5,p.z-zf)); ao=mix(ao,1.,smoothstep(24.,33.,j)); hm=ao; hit=true; break; }
    if(rd.z<0.){
      vec2 p=ro.xy+rd.xy*tz; if(j>${N - 1.5}){ T=tz; float r=length(p-uLt.xy)/5.; const vec3 f0=vec3(1.,.812,.515),f1=vec3(.584,.418,.246),f2=vec3(.156,.127,.162),f3=vec3(.025,.030,.067),f4=vec3(.0070,.0103,.0331); col=(r<.1?mix(f0,f1,r/.1):r<.26?mix(f1,f2,(r-.1)/.16):r<.5?mix(f2,f3,(r-.26)/.24):mix(f3,f4,min(1.,(r-.5)*2.)))*.62*mix(1.,.40,uOrb)*uEm+f4*.25*uMoon; col+=vec3(.05,.075,.13)*(gLamp+gPool)*.8; { vec2 g=abs(fract(rot(p,33.)*.5)-.5)*2.; float w=px0*tz/max(-rd.z,.15); vec2 l=mix(vec2(.45),vec2(1.),smoothstep(vec2(.008),vec2(.022+w),g)); col*=l.x*l.y*(.80+.40*nz(p*1.7,w*1.7)); } col=mix(col,vec3(.17,.27,.43),gPool*.86); hit=true; break; }
      float k=j+1.,b=A0-TR*k; if(sq(p,k)<b){ j=k; continue; } T=tz; vec2 l=rot(p,k); bool xx=abs(l.x)>abs(l.y); float m=max(abs(l.x),abs(l.y))-b,px=px0*tz/max(-rd.z,.15); float e=1.-smoothstep(.11,.11+px,m); hp=vec3(p,zf); hn=vec3(0,0,1); hk=vec4(k,xx?l.y:l.x,(xx?1.:2.)+(xx?step(0.,l.x):step(0.,l.y))*2.,e); he=vec2(tz,px); float wall=TR-m; hm=mix(.66,1.,smoothstep(0.,.55,wall))*(1.-.35*(1.-smoothstep(0.,.05+px,abs(m-.115)))); hit=true; break; }
    j-=1.;
  }
  gT=min(gT,T); if(!hit){ return skyCol(rd)+vec3(.47,.70,1.08)*(gPool*.42+gLamp*.10); }
  if(hm>0.) { vec4 id=vec4(hk.x,hk.z,hn.z,hk.w>.01?1.:0.); if(id!=gId||hk.w>.01){ gCol=stone(hp,hn,hk.x,hk.y,hk.z,hk.w,he.y); gId=id; } col=gCol*hm; }
  float f=1.-exp(-pow(T/150.,1.8)); col=mix(col,vec3(.0012,.0055,.0241)*uMoon,f*(1.-uDay));
  return col;
}
vec3 grade(vec3 c){ // 和概念图同一套收尾
  c*=1.072; float m=max(c.r,max(c.g,c.b)); c=c/(1.+max(m-.85,0.)*.55); c=pow(clamp(c,0.,1.),vec3(1./2.2));
  { float mn=min(c.r,min(c.g,c.b)), dl=c.b-mn; if(dl>.001&&c.b>=c.r&&c.b>=c.g){ float H=240.+60.*(c.r-c.g)/dl, H2=207.+(H-207.)*.30; vec3 q=vec3(mn,mn+dl*(240.-H2)/60.,c.b); c=mix(c,q,smoothstep(206.,208.,H)*smoothstep(284.,266.,H)); } } // 偏紫的蓝收回天蓝,和概念图的后期一样
  { float y=dot(c,vec3(.25,.6,.15)); vec3 q=max(y+(c-y)*1.643,vec3(1e-4)); q=vec3(1.208,.94,.77)*pow(q,vec3(1.515,1.177,1.038)); vec3 h=vec3(1.05,1.,.99)*pow(max(y+(c-y)*.92,vec3(1e-4)),vec3(1.36,1.34,1.30)); q=mix(q,h,smoothstep(-.03,.07,c.r-c.b)); c=mix(q,c,smoothstep(.48,.86,y)); } // 暗部对比:照着概念图拟合出来的
  float d=clamp(c.b-c.r,0.,1.); return clamp(c+vec3(.27,.035,.05)*d,0.,1.);
}
vec3 scene(vec2 uv){
  { vec2 d=(uv-uLamp.xy)*vec2(1.,1./uAsp); float r=length(d)/uLamp.z; gLamp=uLamp.w*(smoothstep(1.,.62,r)*(.86+.14*smoothstep(.45,.9,r))+.13*exp(-r*r*.55)); } // 灯:一圈边缘柔和的月光
  gPool=0.; gFr=0.; for(int i=0;i<uKn;i++){ vec2 h=uKa[i].zw*.5; if(uKp[i].x>.004){ vec2 q=abs(uv-uKa[i].xy)/(h*1.17+vec2(.022,.036)); float r=pow(pow(q.x,2.5)+pow(q.y,2.5),.4)/mix(.62,1.,uKp[i].x); gPool=max(gPool,uKp[i].x*smoothstep(1.12,.80,r)*(.90+.10*smoothstep(.3,.85,r))); } if(uKc[i].z>.5){ vec2 q=abs(uv-uKa[i].xy)/(h*1.1+vec2(.02,.03)); gFr=max(gFr,uKc[i].x*smoothstep(1.35,.9,max(q.x,q.y))); } }
  gT=1e5; gId=vec4(-9.); vec3 sum=vec3(0.); int n=int(uSS); vec2 pix=uPx*vec2(1./uAsp,1.); float px=2.*uTan/uAsp*uPx; vec3 rdc=vec3(0.);
  for(int i=0;i<n;i++){ vec2 o=n==1?vec2(0.):n==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):(i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(.375,-.125):vec2(-.125,-.375)); gUV=uv+o*pix; vec2 q=(gUV-.5)*vec2(2.,-2./uAsp)*uTan; vec3 rd=normalize(uCF+uCR*q.x+uCU*q.y); rdc+=rd; sum+=min(trace(uCE,rd,px),vec3(1.6)); }
  vec3 c=sum/float(n), rd=normalize(rdc);
  float e; float tf=figHit(uCE,rd,px*1.4,e); e*=step(0.,tf)*uFigA*(1.-smoothstep(.10,.22,tf-gT));
  if(tf>0.){ vec3 p=uCE+rd*tf; vec3 nn=figNor(p,.01*uFigB.w); vec3 d=uLt-p; float r2=dot(d,d); float rim=pow(1.-max(dot(nn,-rd),0.),2.5); vec3 ink=vec3(.0016,.0026,.0070)+uEm*vec3(1.,.80,.54)*max(dot(nn,normalize(d)),0.)*mix(.42,.20,uOrb)/(1.+r2*.10)*(.10+rim*rim)+vec3(.03,.09,.24)*rim*mix(.05,.16,uMoon)*(1.-.7*uOrb); ink=mix(ink,ink+vec3(.012,.018,.034)*rim,uDay); c=mix(c,ink,e); }
  // 光团:空气里的晕,和到底以后被捧起来的那一颗
  vec3 v=uLt-uCE; float z=dot(v,rd),b=length(cross(v,rd)); vec3 w=vec3(1.,.84,.58);
  c+=(1.-.86*e)*uEm*w*(z>0.?1.:0.)*(.0035/(1.+b*b*.10)+.026*(1.-uOrb*.6)*exp(-b*b/.55)+(1.-uOrb)*(2.6*exp(-b*b/.011)+.16*exp(-b*b/.10)));
  if(uOrb>0.&&z>0.){ float a=b/(z*.012+.02); c+=vec3(1.,.93,.74)*uOrb*uEm*(2.2*exp(-b*b/.010)+.24*exp(-b/.14)+.050*exp(-b/.6)); }
  vec2 sp=(uv-.5)*vec2(2.,-2./uAsp)*uTan; for(int i=0;i<${MOTES};i++){ vec2 dd=sp-uMote[i].xy; float r2=dot(dd,dd)*uMote[i].z; if(r2<8.) c+=w*uEm*exp(-r2)*uMote[i].w*.5; }
  for(int i=0;i<uKn;i++){ vec4 k=uKc[i]; if(k.x<.004) continue; vec2 q=(uv-uKa[i].xy)/uKa[i].zw+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) continue; // 推文本身:灯池里是黑字,黑场和结尾是会亮的字
    float s=k.z>.5?smoothstep(0.,.022,k.y-q.y):smoothstep(0.,.30,k.y*1.30-(q.y*.86+q.x*.14)), g=textureLod(uCards,uKb[i].xy+q*uKb[i].zw,k.w+(k.z>.5?2.6:4.)*(1.-s)).r*k.x*(k.z>.5?s:mix(.62,1.,s));
    if(k.z<.5) c=mix(c,vec3(.004,.009,.024),min(1.,g*1.08)*(1.-e)); else c=mix(c*(1.-.4*g),k.z<1.5?vec3(.56,.70,.92):vec3(1.16,.90,.50),g*.95); }
  return grade(c*uFade);
}`,
  build(R) { // 石纹噪声只算一次,存成带缩小级别的贴图
    const { gl } = R, S = 512, d = new Uint8Array(S * S); for (const [cells, amp, seed] of [[16, .5, 1], [32, .27, 2], [64, .15, 3], [128, .08, 4]]) { const g = Float32Array.from({ length: cells * cells }, (_, i) => rnd(i % cells + seed * 17, (i / cells | 0) + seed * 31)), m = cells / S; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * m, Y = y * m, i = X | 0, j = Y | 0, i1 = (i + 1) % cells, j1 = (j + 1) % cells; let u = X - i, v = Y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); d[y * S + x] += 255 * amp * mix(mix(g[j * cells + i], g[j * cells + i1], u), mix(g[j1 * cells + i], g[j1 * cells + i1], u), v); } }
    noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, noise); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, S, S, 0, gl.RED, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    load(R);
  },
  start(R) {
    hum = sound(R); touch(R);
    Object.assign(R, { at: () => p, fresh: () => { reset(R); }, goto: (x) => { to = p = clamp(x, 0, LAST); pv = 0; started = true; R.touched = R.learned = true; if (x > DATA + .5) { dk = -1; dkDone = true; relit = 9; } }, where: (i, y = .55) => { const q = folk[i]; return seen(V, spot(q, y)); }, peek: () => ({ p: +p.toFixed(3), to, rest: +rest.toFixed(1), over: over, pick, up: talk.map((q, i) => [i, +q.a.toFixed(2)]).filter((q) => q[1] > .02), ends: +end.toFixed(1), dk: +dk.toFixed(1) }), take: () => take(R), figure: () => ({ fig: Array.from(fig), hem: fig.hem, center: fig.center, seen: seen(V, fig.center), d: stepsAt(p), p, to, s: man.s, feet: man.feet.map((q) => ({ side: q.side, m: q.m, u: q.u, air: !!q.q, p: q.p, yaw: q.yaw, lift: q.lift })) }), tall: () => data.map((q) => [+q.H.toFixed(2), +rise(shot(set, DATA), q.az, q.H).toFixed(4)]) });
    const n = R.params.get('at'); if (n) R.goto(+n); if (R.state === 'bottom') { R.goto(LAST); taken = true; end = 60; } stage(R); view(R); place(R, 0);
  },
  uniforms(R, u) {
    const { gl } = R, { e, r, u: up, f } = V; gl.uniform3fv(u.uCE, e); gl.uniform3fv(u.uCR, r); gl.uniform3fv(u.uCU, up); gl.uniform3fv(u.uCF, f); gl.uniform1f(u.uTan, V.tan); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uNight, (dk >= 0 ? smooth(0, .5, dk) * (1 - relit) : 0)); gl.uniform1f(u.uEm, ember);
    const m = p / LAST, out = dk >= 0 ? 1 - relit : 0; gl.uniform1f(u.uReach, mix(12, 7.5, smooth(.1, .85, m))); gl.uniform1f(u.uWarm, mix(1.15, .70, smooth(.1, .85, m))); gl.uniform1f(u.uMoon, mix(1, .16, smooth(.05, .85, m)) * (1 + .5 * smooth(2.4, 3.4, p) * smooth(5, 4.4, p)) * (1 - .5 * smooth(.5, 2, end)) * (1 - .62 * out)); gl.uniform4fv(u.uFig, fig); gl.uniform4f(u.uFigB, ...fig.center, 1.62); gl.uniform4f(u.uFigH, ...fig.hem); gl.uniform1f(u.uFigA, body); gl.uniform3fv(u.uSt, ST3);
    const orb = smooth(.4, 2.6, end), w = fig.at; gl.uniform3f(u.uLt, mix(0, w[0], orb), mix(0, w[1], orb), mix(ZB + 1.05, w[2], orb) + (R.calm ? 0 : .05 * (1 - orb) * Math.sin(R.time * 1.1))); const climb = R.state === 'bottom' ? 1 : smooth(2.2, 9.5, end); gl.uniform1f(u.uOrb, orb); gl.uniform1f(u.uClimb, mix(-40, 2, climb)); gl.uniform1f(u.uDay, smooth(.35, 1, climb) * .38); emberUV = seen(V, [0, 0, ZB + 1.05]);
    // 影子:自己的一个,这几站的人,作数据用的两个
    let n = 0; const put = (a, b, c, t) => { if (n >= SH) return; shA.set(a, n * 4); shB.set(b, n * 4); shC.set(c, n * 4); shT.set(t || [0, 0, 0, 0], n * 4); n++; }; const oa = (1 - smooth(DATA + .5, LAST, p)) * smooth(.45, .9, Math.abs(p - 4)); if (oa > .01) put([own.az, own.h, own.t0, 0], [oa * .85, 1, 0, 0], [0, -1, 0, 1]);
    const shown = folk.filter((q) => q.a > .01 && q.g).sort((a, b) => (a.top || 0) - (b.top || 0) || a.i - b.i); for (const q of shown) { const A = seen(V, spot(q, .17)), B = seen(V, spot(q, .78)), Cc = spot(q, .48), l = seen(V, Cc), l2 = seen(V, spot(q, .48, .13)), H = Math.hypot(B[0] - A[0], (B[1] - A[1]) / ASP) || 1e-3, W2 = Math.hypot(l2[0] - l[0], (l2[1] - l[1]) / ASP); const M = seen(V, spot(q, .475)), bx = M[0] - (A[0] + B[0]) / 2, by = (M[1] - (A[1] + B[1]) / 2) / ASP, bend = (-bx * (B[1] - A[1]) / ASP + by * (B[0] - A[0])) / (H * H); put([q.az, q.h, q.t0, q.ln], [q.a, q.w, 0, 0], [q.rev, q.i, bend, W2 / (H * .13 / .61)], A[2] > .3 && B[2] > .3 ? [A[0], A[1] / ASP, B[0] - A[0], (B[1] - A[1]) / ASP] : null); }
    for (const q of data) if (amp > .01) put([q.az, 1, 0, 0], [amp, 1, q.h, sight(V, q.az)], [0, -1, 0, 1]);
    gl.uniform1i(u.uShN, n); gl.uniform4fv(u.uShA, shA); gl.uniform4fv(u.uShB, shB); gl.uniform4fv(u.uShC, shC); gl.uniform4fv(u.uShT, shT); gl.uniform4f(u.uLamp, lamp.u, lamp.v, .078 * (1 + (R.calm ? 0 : .012 * Math.sin(R.time * 1.9))), lamp.a); gl.uniform1f(u.uPw, R.cv.width / R.view[2]);
    let k = 0; if (SIZE && cardT) talk.map((q, i) => [q, i]).filter(([q]) => q.a > .004 || q.pool > .004).sort((a, b) => a[0].t - b[0].t).slice(-NC).forEach(([q, i]) => { const s = extent(R, i), c = where(R, i, s), z = SIZE.card[i], tone = i === ID.dark ? 1 : i === ID.ember || i >= ID.src ? 2 : 0; q.box = [...c, ...s]; kA.set([...c, ...s], k * 4); kB.set([z[0] / 4096, z[1] / SIZE.h, z[2] / 4096, z[3] / SIZE.h], k * 4); kC.set([q.a, q.f, tone, Math.max(0, Math.log2(z[2] / (s[0] / R.view[2] * R.cv.width)) - .3)], k * 4); kP.set([tone ? 0 : q.pool, 0], k * 2); k++; });
    gl.uniform1i(u.uKn, k); gl.uniform4fv(u.uKa, kA); gl.uniform4fv(u.uKb, kB); gl.uniform4fv(u.uKc, kC); gl.uniform2fv(u.uKp, kP); R.tex(u.uCards, cardT || noise); R.tex(u.uBody, bodyT || noise); R.tex(u.uNz, noise);
    const dpr = R.cv.width / Math.max(1, R.cv.clientWidth); gl.uniform1f(u.uSS, (dpr > 1.6 ? 2 : 4) / (slow > 60 ? 2 : 1)); gl.uniform1f(u.uPx, R.view[3] / R.cv.height); gl.uniform2fv(u.uCS, CS); let j0 = -1; if (e[2] < 0) for (let i = 0; i < N; i++) if (e[2] < -DR * i) j0 = i; gl.uniform1f(u.uJ0, j0);
    const px = 2 * V.tan / ASP * R.view[3] / R.cv.height; // 光尘:投影到画面上再画
    for (let i = 0; i < MOTES; i++) { const g = rnd(i, 9), l = (rnd(i, 3) + R.time * (.012 + .018 * g) * (R.calm ? 0 : 1)) % 1, d = [(rnd(i, 5) - .5) * (4 + 26 * l) + .5 * Math.sin(R.time * .3 + i) - e[0], (rnd(i, 7) - .5) * (4 + 26 * l) + .5 * Math.cos(R.time * .23 + i * 2) - e[1], ZB + 1 + l * 25 - e[2]], z = dot(d, f), rad = .020 / z + px * .55; motes.set(z < 1 ? [9, 9, 1e4, 0] : [dot(d, r) / z, dot(d, up) / z, 1 / (rad * rad), .55 * Math.sin(Math.PI * l) * (.35 + .65 * g) * Math.min(1, .048 / (rad * z))], i * 4); }
    gl.uniform4fv(u.uMote, motes);
  },
  step(R, dt) {
    if (slow <= 60 && !R.frozen) slow = Math.max(0, slow + (dt > .021 ? 5 : -.5)); // 连着跟不上六十帧,就少采一半的样,只少一点边缘的细
    stage(R); const there = Math.abs(to - p) < .06, tch = R.ptr?.type === 'touch', on = (R.down || R.keys) && !dragging && !pend; if (on && R.idle >= 0) wait += dt; else wait = 0; if (wait > .7) R.learned = true;
    dragT += dt; if (pend) { pend.t += dt; if (dragging) pend = null; else if (!R.down || pend.t > .2) { pend = null; go(R); } } if (!R.down) dragging = false;
    rest = there ? rest + dt : 0; if (on && there && !back && to < LAST && rest > .1 && heard(R)) go(R); // 按住:读得完了,就自己接着往下走
    if (back && to > 0) to = 0;
    if (R.calm) { if (Math.abs(p - to) > .01) { fade -= dt / .35; if (fade <= 0) { fade = 0; p = to; } } else fade = Math.min(1, fade + dt / .5); pv = 0; } // 减少动态:不推镜头,暗一下,换到那一站
    else { const w = to === LAST ? 1.35 : 1.9; pv += ((to - p) * w * w - 2 * w * pv) * dt; const lv = STEPS[Math.min(LAST, Math.floor(p + (to < p ? -1e-6 : 0)) + 1)] - STEPS[Math.min(LAST - 1, Math.floor(p + (to < p ? -1e-6 : 0)))]; cap += (3.2 / (SUB * lv) - cap) * ease(dt, 5); const m = back ? 1.3 : cap; // 一秒最多三步出头,站与站之间级数不同,步子一样快
      pv = clamp(pv, -m, m); p = clamp(p + pv * dt, 0, LAST); if (Math.abs(to - p) < .0006 && Math.abs(pv) < .002) { p = to; pv = 0; } fade = 1; }
    if (back) { end = Math.max(0, end - dt * Math.max(4, end)); taken = false; if (p < .02) reset(R); }
    if (taken) end += dt; if (taken && end > 45 && R.idle > 16 && !R.state) back = true; if (!taken && p > .5 && R.idle > 75 && !on && !R.state && !R.params.get('at')) back = true;
    peek += ((R.demo.press && p < .2 ? 1 : 0) - peek) * ease(dt, 2.2); night(R, dt); view(R); crowd(R, dt); speak(R, dt); shine(R, dt); measure(R, dt); glow(R, dt);
    const s = R.ptr, q = ease(dt, 1.8); if (!R.calm) { sway[0] += ((s ? (s.x - .5) * .022 : 0) - sway[0]) * q; sway[1] += ((s ? (.5 - s.y) * .014 : 0) - sway[1]) * q; } place(R, dt);
    const loud = smooth(.3, 6, p) * (1 - smooth(6.4, 7, p)); hum?.({ c: Math.min(p / 7.2, 1), dread: loud, left: p > 6.6 ? .15 : 1, focus: pick >= 0 || act.now >= 0 ? { pan: clamp((lamp.u - .5) * 2.2, -1, 1), near: lamp.a * .9 } : null, ember, dark: false, end, hz: mix(.75, 1.3, smooth(0, 6, p)), pans: [-.7, .7, -.35, .4, 0], hush: dk >= 0 && !dkDone });
  },
  press(R) { if (taken) { if (end > 13) back = true; return; } if (R.ptr?.type === 'touch') { pend = { t: 0 }; return; } go(R); },
  cue(R) {
    if (back || (dk >= 0 && relit < .9)) return { kind: 'none' }; const slim = set === 'p'; if (taken) return { kind: end > 13 ? 'again' : 'none', at: slim ? [.62, .07] : [.5, .3], hot: true }; if (to === LAST) return p > LAST - .06 ? { kind: 'tap', hot: true, at: emberUV } : { kind: 'none' };
    if (!R.touched && R.time < 3) return { kind: R.ptr ? 'hold' : 'none', k: 0 }; return { kind: slim && p > 6.6 && show ? 'none' : 'hold', k: p / LAST, keep: true, hot: over >= 0 && !R.down, at: slim && p < .5 ? [.64, .60] : [.5, .90] };
  },
  key(R, key, rep) {
    if (key === 'ArrowUp') { if (!rep && !taken && !back) { to = clamp(Math.ceil(p - .3) - 1, 0, LAST); } return true; }
    if (key === 'ArrowLeft' || key === 'ArrowRight') { if (rep) return true; const l = folk.filter((q) => q.a > .35).map((q) => [q.i, R.where(q.i)]).filter(([, q]) => q[0] > R.view[0] && q[0] < R.view[0] + R.view[2] && q[2] > .5).sort((a, b) => a[1][0] - b[1][0]).map((q) => q[0]); if (!l.length) return true; const n = l.indexOf(kbd ? sel : act.now), d = key === 'ArrowRight' ? 1 : -1; sel = l[n < 0 ? (d > 0 ? 0 : l.length - 1) : (n + d + l.length) % l.length]; kbd = true; R.learned = true; return true; }
    if (key !== 'Enter' && key !== ' ' && key !== 'ArrowDown') return false; if (!rep) { if (taken) { if (end > 13) back = true; } else go(R); } return true;
  },
});

// ── 走 ──
function go(R) { started = true; if (back || (dk >= 0 && relit < .9)) return; if (to < LAST) { if (to - p < .35) { to++; rest = 0; if (to > 1) R.learned = true; } } else if (p > LAST - .06) take(R); }
function take(R) { if (taken) return; taken = true; end = 0; }
function reset(R) { p = to = pv = 0; back = false; taken = false; end = 0; dk = -1; dkDone = false; relit = 0; rest = 0; started = false; kbd = false; pick = -1; act.k = -1; R.touched = false; R.say(''); for (const q of talk) Object.assign(q, { a: 0, pool: 0, f: 0, on: false }); }
function touch(R) { // 手指:快速竖滑留给页面;横着拖,或者停一下再拖,是移灯;点一下、按住不动是往下走
  let t0 = 0, x = 0, y = 0, mine = false; const el = R.cv;
  el.addEventListener('touchstart', (e) => { const q = e.touches[0]; t0 = performance.now(); x = q.clientX; y = q.clientY; mine = false; }, { passive: true });
  el.addEventListener('touchmove', (e) => { const q = e.touches[0], d = Math.hypot(q.clientX - x, q.clientY - y); if (!mine && d > 6) { mine = (self === top && document.scrollingElement.scrollHeight <= innerHeight + 1) || performance.now() - t0 > 160 || Math.abs(q.clientX - x) > Math.abs(q.clientY - y); if (!mine) pend = null; } if (mine) { dragging = true; if (e.cancelable) e.preventDefault(); } }, { passive: false });
}
function view(R) { // 这一帧的镜头
  V = shot(set, p); const lk = R.calm ? +(end > 1) : smooth(1.0, 5.4, end); if (lk > 0) { const a = [-2.42, -1.95, ZB + .85], t = [4.0, 5.9, ZB + 6.5], T0 = V.e.map((x, i) => x + V.f[i] * 6); V = { ...frame(V.e.map((x, i) => mix(x, a[i], lk)), T0.map((x, i) => mix(x, t[i], lk)), mix(V.tan, 18 / 14.5, lk)), lean: 0 }; }
  if (!R.calm) { const [a, b] = sway, L = Math.hypot(1, a, b); V.f = V.f.map((x, i) => (x + V.r[i] * a + V.u[i] * b) / L); const d = dot(V.r, V.f); V.r = V.r.map((x, i) => x - V.f[i] * d); const n = Math.hypot(...V.r); V.r = V.r.map((x) => x / n); V.u = [V.r[1] * V.f[2] - V.r[2] * V.f[1], V.r[2] * V.f[0] - V.r[0] * V.f[2], V.r[0] * V.f[1] - V.r[1] * V.f[0]]; V.e = V.e.map((x, i) => x + V.f[i] * peek * .8); }
}
function place(R, dt) {
  // 倒回井口的时候他不跟着飞:先隐去,镜头快到顶了,已经站在井口
  if (back && !R.calm) { if (!gone0) { body = Math.max(0, body - dt / .7); if (body === 0) { gone0 = true; man.put(count(STEPS[0])); } } else body = clamp((1.6 - p) / .9); } else { gone0 = false; body = Math.min(1, body + dt / .5); }
  const want = count(stepsAt(p)), hold = back && !gone0 ? man.s : back ? count(STEPS[0]) : want, goal = back ? Math.round(hold) : count(STEPS[to]); if (dt) pace += (Math.min(9, Math.abs(want - was) / dt) - pace) * ease(dt, 12); was = want;
  if (R.calm || !dt) { if (Math.abs(p - to) < .01 || !dt) man.put(Math.round(want)); } else if (!back) for (let left = dt; left > 1e-5; left -= 1 / 60) man.step(hold, goal, pace, Math.min(left, 1 / 60));
  const flat = Math.hypot(V.f[0], V.f[1]) || 1, ld = [V.f[0] / flat, V.f[1] / flat], tip = V.lean * mix(1, .12, man.go), /* 站着时上身朝画面上方斜一点,走起来就收正 */ pos = man.pelvis(R.calm ? 0 : dt, tip, ld), yaw = man.yaw, walk = man.go * .8;
  pose({ pos, yaw: yaw - Math.PI / 2 - man.arm * .10 * man.go, tilt: 0, scale: SCALE, phase: Math.asin(clamp(man.arm, -1, 1)) / (2 * Math.PI), walk, hold: smooth(.6, 2.4, end), bow: mix(.14 + .04 * man.go, .5, smooth(.6, 2.4, end) * (1 - smooth(4, 7, end))) }, fig); man.dress(fig, tip, ld, R.calm ? 0 : dt);
  fig.center = [0, 1, 2].map((i) => (fig[i] + fig[4 + i]) / 2 * .55 + (fig[7 * 8 + i] + fig[11 * 8 + i]) / 2 * .45); const w = [0, 1, 2].map((i) => (fig[10 * 8 + 4 + i] + fig[14 * 8 + 4 + i]) / 2); fig.at = [w[0] - .10, w[1] + .08, w[2] + .15]; const t = track(stepsAt(p)); own.az = Math.atan2(t[1], t[0]); own.t0 = lift(t) + .1; // 自己的影子跟着这条顺滑的路,不跟着步子晃
}
// ── 墙上的人 ──
function stage(R) { // 按画面上的脚和头,反算每个影子在台阶上的方位、高度、宽窄
  const s = R.canvasAspect < .95 ? 'p' : 'l'; if (s === set) return; set = s; pair(R);
  for (const q of folk) { const c = STAGE[s][q.i], v = shot(s, q.st), a = cast(v, ...c.foot), b = cast(v, ...c.head); if (!a || !b) { console.warn('shadow', q.i, 'misses the stone'); q.g = null; continue; } const T0 = lift(a), T1 = lift(b), az = Math.atan2(a[1], a[0]); let da = Math.atan2(b[1], b[0]) - az; da = Math.atan2(Math.sin(da), Math.cos(da)); const am = az + da * .25, m = seen(v, onStairs(am, mix(T0, T1, .5))), m2 = seen(v, onStairs(am + .04, mix(T0, T1, .5))), k = Math.hypot(m2[0] - m[0], (m2[1] - m[1]) / ASP) / .04, H = Math.hypot(c.head[0] - c.foot[0], (c.head[1] - c.foot[1]) / ASP), w = .758 * H * c.fat / k; q.g = { az, t0: T0, h: (T1 - T0) / .95, ln: da * .72 / w / .9025, w }; }
}
const spot = (q, y, x = 0) => onStairs(q.az + (x + q.ln * y * y) * q.w / .72, q.t0 + q.h * y); // 影子身上的一点在哪级台阶
function crowd(R, dt) { // 走近了,影子站起来;走过去,缩回墙根
  for (const q of folk) {
    if (!q.g) continue; const g = q.g, late = q.st === CROWD ? .055 * SHOUT.indexOf(q.i) : 0, near = q.st ? smooth(q.st - .85 + late, q.st - .30 + late * .8, p) : 1, past = smooth(q.st + .30, q.st + .85, p), far = 1 - (q.st === CROWD ? smooth(6.35, 6.7, p) : smooth(q.st + .95, q.st + 1.35, p)), t = R.time + q.i * 1.7, now = talk[q.i].a, k = R.calm ? 0 : 1;
    q.a = near * far * mix(1, .7, past) * (R.calm ? 1 : started || q.st ? 1 : smooth(.6, 2.6, R.time)); q.az = g.az + k * .003 * Math.sin(t * .35); q.t0 = g.t0; q.w = g.w * mix(1, .7, past); q.h = g.h * mix(.72, 1, near) * mix(1, .5, past); q.ln = g.ln + k * .004 * Math.sin(t * .4); /* 影子站稳:只留一点很慢的晃,说话、心跳都不改它的高矮 */ q.top = q.i === pick ? 2 : now > .3 ? 1 : 0;
  }
}
// ── 谁在说话 ──
function speak(R, dt) {
  const k = Math.round(p), inside = p > k - .62 && p < k + .30 && !back && !taken && SIZE && dk < 0, slim = set === 'p', want = new Map(); if (!inside || k >= DATA) { act.k = -1; act.now = -1; } else {
    if (act.k !== k) Object.assign(act, { k, t: 0, at: [], now: -1 }); act.t += dt; if (k === 0 && !started && act.t < 1.2) act.at = []; else if (k === CROWD) {
      const n = Math.floor((act.t - .7) / 2), i = SHOUT[((n % SHOUT.length) + SHOUT.length) % SHOUT.length]; if (act.t > .7) { act.now = i; want.set(i, 1); }
    } else { const g = GROUP[k]; g.forEach((i, j) => { if (act.at[j] === undefined && (!j || (act.at[j - 1] !== undefined && act.t > act.at[j - 1] + (slim ? Math.max(3.1, need(g[j - 1]) * .8) : j === 1 ? 1.7 : 1.5) && p > k - .22))) { act.at[j] = act.t; act.now = i; } if (act.at[j] !== undefined && (!slim || i === act.now)) want.set(i, 1); }); }
  }
  if (pick >= 0 && !want.has(pick)) { want.clear(); want.set(pick, 1); } else if (pick >= 0 && (slim || k === CROWD)) for (const i of want.keys()) if (i !== pick) want.delete(i);
  if (show && amp > .4) { if (grow > .15) want.set(ID.big, 1); if (grow > .7) want.set(ID.small, 1); }
  if (dk > 1.2 && dk < DARK.out) want.set(ID.dark, 1); if (end > 3.0 && !back) want.set(ID.ember, 1); if (end > 9.5 && !back) want.set(slim ? ID.srcP : ID.src, .85);
  if (SIZE) talk.forEach((q, i) => {
    const w = want.get(i) || 0; if (w && !q.on) { q.on = true; q.t = 0; q.f = 0; if (i < NP) { const s = POSTS[i]; R.say(`${s.pre}${s.text}${s.post} ${s.by}, ${s.year}.`); } else if (i === ID.big) R.say(LOUD.map((s) => `${s.num} ${s.d.replace(/\n/g, ' ')}`).join('; ') + '. ' + LOUD[0].src + '.'); } if (!w) q.on = false; q.t += dt; const quick = i === pick;
    if (i === ID.dark) q.f = line(i, DARK.at, dk); else if (i === ID.ember) q.f = line(i, WARM, end - 3.0); else if (i >= ID.src) q.f = 2; else q.f = w && (q.t > .14 || !slim) ? (R.calm ? 1 : Math.min(1, q.f + dt / (quick ? .22 : k === CROWD ? .28 : .95))) : q.f;
    q.a += (w - q.a) * ease(dt, w ? (quick ? 14 : 6) : pick >= 0 || slim ? 20 : 7); q.pool += ((w && i !== ID.dark && i !== ID.ember ? 1 : 0) - q.pool) * ease(dt, w ? (quick ? 12 : 4) : 5);
  });
  for (const q of folk) { const t = talk[q.i], base = [0, .12, .20, .28, .38, .48, 1.0][q.st] * smooth(q.st - .5, q.st, p) * (1 - smooth(q.st + .3, q.st + .7, p)) * (1 + (R.calm ? 0 : .12 * Math.sin(R.time * 1.5 + q.i * 2.3) * (q.st === CROWD ? 1 : .3))), hit = q.i === over || q.i === pick; const aim = hit ? 1.5 : t.on ? 1 : pick >= 0 && q.st === CROWD ? .22 : base; q.rev += (aim - q.rev) * ease(dt, hit ? 18 : 5); }
}
const row = (i) => SIZE.rows[i], line = (i, T, t) => { let f = 0; const r = row(i); for (let j = 0; j < r.length; j++) { const a = T[j] ?? T[T.length - 1] + (j - T.length + 1) * .5; if (t < a) break; const lo = j ? r[j - 1] : 0; f = mix(lo, r[j] + .03, smooth(0, .45, t - a)); } return t > (T[r.length - 1] ?? 99) + .8 ? 2 : f; }; // 一行一行地出来
const DARK = { at: [1.2, 2.4, 2.85, 3.3, 3.75, 4.2, 4.65, 5.1, 5.55, 6.0, 6.45, 7.5, 9.1], out: 11.6 }, WARM = [0, 1.6, 2.4, 3.6, 4.4];
function heard(R) { // 这一站是不是读得完了
  const k = to; if (k === 0) return true; if (k === DATA) return grow >= 1 && rest > 3.6; if (k === CROWD) return act.t > 6.6; if (k > DATA) return false; const g = GROUP[k], l = g.length - 1; return act.k === k && act.at[l] !== undefined && g.every((i, j) => act.t - act.at[j] > need(i));
}
const extent = (R, i) => { const z = SIZE.card[i], full = R.cv.clientWidth / R.view[2], c = i < NF ? STAGE[set][i].size : 1, s = clamp(1320 / full, 1, set === 'p' ? 1.04 : 1.3) * c / SIZE.k; return [z[2] * s / 1920, z[3] * s / 1080]; };
function where(R, i, [w, h]) { // 摆在哪里,不出画
  const [vx, vy, vw, vh] = R.view, slim = set === 'p', fit = (x, y) => [clamp(x, vx + .018 + w / 2, Math.max(vx + .018 + w / 2, vx + vw - .018 - w / 2)), clamp(y, vy + .02 + h / 2, Math.max(vy + .02 + h / 2, vy + vh - .02 - h / 2))]; if (i < NF) return fit(...STAGE[set][i].card);
  if (i === ID.dark) return fit(slim ? .5 : .29, slim ? .42 : .47); if (i === ID.ember) return slim ? fit(vx + .02 + w / 2, .33) : fit(.0625 + w / 2, .60); if (i === ID.src) return fit(.0625 + w / 2, .945); if (i === ID.srcP) return fit(vx + .02 + w / 2, .95);
  const v = shot(set, DATA), q = data[i - ID.big], a = slim ? null : wallAt(v, q.az, FEET + q.H * (i === ID.big ? .60 : 1)); if (slim) return i === ID.big ? fit(vx, .18) : fit(.65, .90); return i === ID.big ? fit(a[0] - w / 2 - .2 * q.H / a[2] / v.tan * .5 - .03, a[1]) : fit(a[0] + w / 2 + .035, a[1] - h * .1);
}
// ── 灯 ──
function under(q) { // 指着哪个影子
  if (!q || q[2] < ZB + .1) return -1; const T = lift(q), a = Math.atan2(q[1], q[0]); let best = -1, m = 9; for (const f of folk) { if (f.a < .3 || f.st < p - .6) continue; /* 走过去的不再应声,免得和眼前的叠在一起 */ const y = (T - f.t0) / f.h; if (y < -.02 || y > 1.02) continue; let d = a - f.az; d = Math.atan2(Math.sin(d), Math.cos(d)); const x = Math.abs(d * .72 / f.w - f.ln * y * y), lim = y > .82 ? .09 : .19; if (x < lim && x / lim - (f.i === pick ? .25 : 0) < m) { m = x / lim - (f.i === pick ? .25 : 0); best = f.i; } } return best;
}
function shine(R, dt) {
  const s = R.ptr, tch = s?.type === 'touch'; still += dt; if (s && s !== lastPtr) { lastPtr = s; if (!anchor || Math.hypot(s.u - anchor[0], (s.v - anchor[1]) / ASP) > .008) { anchor = [s.u, s.v]; still = 0; kbd = false; } touchLamp = tch; if (tch && dragging) lift0 = .075; if (!tch || dragging) { lamp.x = s.u; lamp.y = s.v - (tch ? lift0 : 0); } } if (!R.down) lift0 = 0; // 手指拖灯时,灯在指尖上方一点,不被手挡住
  const quiet = dk >= 0 || taken || back || p > DATA - .35, mine = !quiet && (kbd ? R.idle < 14 : tch || touchLamp ? dragging || (still < 6 && R.idle < 6) : !!s && still < (R.down ? 1.2 : 5)), auto = !mine && !quiet && act.now >= 0; // 指针不动了,灯自己飘到正在说话的那个影子上
  let tx = lamp.x, ty = lamp.y; if (kbd && mine) { if (sel < 0 || folk[sel].a < .3) kbd = false; else [tx, ty] = R.where(sel, .60); } else if (auto) [tx, ty] = R.where(act.now, .62); if (lamp.a < .02) { lamp.u = tx; lamp.v = ty; }
  const k = ease(dt, R.calm ? 30 : auto ? 3 : kbd ? 8 : 18); lamp.u += (tx - lamp.u) * k; lamp.v += (ty - lamp.v) * k; lamp.a += ((mine || auto ? 1 : 0) - lamp.a) * ease(dt, mine ? 12 : 3);
  over = mine ? (kbd ? sel : under(cast(V, tx, ty))) : -1; if (over === hov) hovT += dt; else { hov = over; hovT = 0; } const box = pick >= 0 && talk[pick].box, on = mine && box && !kbd && Math.abs(tx - box[0]) < box[2] / 2 + .01 && Math.abs(ty - box[1]) < box[3] / 2 + .01;
  if (over >= 0 && hovT > (pick < 0 || pick === over ? .08 : on ? .28 : .14)) { pick = over; gone = 0; } else if (over < 0 && !on) { gone += dt; if (gone > .5) pick = -1; } if (!mine) pick = -1; if (pick >= 0 && folk[pick].a < .25) pick = -1;
}
// ── 两个影子的高矮就是数据:81.6 比 23.3 ──
const FEET = -DR * (N - 1), data = [{ az: 0, H: 5, h: 1 }, { az: 0, H: 1.4, h: 1 }]; let amp = 0, grow = 0, show = false;
const sight = (v, az) => { const f = az - TW * (N - 1), r = half(N - 1) / Math.max(Math.abs(Math.cos(f)), Math.abs(Math.sin(f))); return Math.atan2(Math.sin(az) * r - v.e[1], Math.cos(az) * r - v.e[0]); }; // 从眼睛看过去,脚在哪个方向:影子顺着视线笔直站着
const wallAt = (v, az, z) => { const j = clamp(Math.floor(-z / DR + 1e-6), 0, N - 1), a = sight(v, az), o = turn(v.e[0], v.e[1], j), d = turn(Math.cos(a), Math.sin(a), j), l = half(j), g = (x) => (x < 0 ? -1 : 1), t = Math.min((g(d[0]) * l - o[0]) / (d[0] || 1e-9), (g(d[1]) * l - o[1]) / (d[1] || 1e-9)); return seen(v, [v.e[0] + Math.cos(a) * t, v.e[1] + Math.sin(a) * t, z]); };
const rise = (v, az, h) => wallAt(v, az, FEET + .02)[1] - wallAt(v, az, FEET + h)[1]; // 从脚到头在画面上有多高
function pair() { // 站在第七站的镜头里,大的先定个高度,再找小的多高时,画面上量出来正好是 81.6 比 23.3
  const v = shot(set, DATA), U = set === 'p' ? [.605, .685] : [.56, .73]; data.forEach((q, i) => { let b = 9; for (let a = 0; a < 6.283; a += .01) { const s = wallAt(v, a, FEET + .02), e = Math.abs(s[0] - U[i]) + (s[2] < 1 ? 9 : 0); if (e < b) { b = e; q.az = a; } } });
  let best = null; for (let H = 4.6; H < 6.6; H += .1) { const big = rise(v, data[0].az, H); let lo = .3, hi = 3.2; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (rise(v, data[1].az, m) < big * 23.3 / 81.6) lo = m; else hi = m; } const e = Math.abs(big / rise(v, data[1].az, lo) - 81.6 / 23.3) + .03 * Math.abs(H - 5.8); if (!best || e < best[2]) best = [H, lo, e]; } data[0].H = best[0]; data[1].H = best[1];
}
function measure(R, dt) {
  show = Math.abs(p - DATA) < .30 && !back && !taken && dk < 0; amp += ((show ? 1 : 0) - amp) * ease(dt, show ? 2.4 : 5); if (!show && amp < .02) grow = 0; if (show && amp > .4) grow = R.calm ? 1 : Math.min(1, grow + dt / 2.2); data[1].h = data[1].H; data[0].h = mix(data[1].H, data[0].H, smooth(0, 1, grow)); // 一开始一样高,然后常发言的那个被放大
}
// ── 火种 ──
function night(R, dt) { // 往井底去的路上,火种灭掉。安静一会儿,黑里只有一个人说话
  if (!dkDone && dk < 0 && p > DATA + .12 && !back && SIZE) dk = 0; if (dk >= 0) { dk += dt; relit = smooth(DARK.out + .2, DARK.out + 1.9, dk); if (dk > DARK.out + 2.0) { dk = -1; dkDone = true; } } if (dkDone && p < DATA - .3) dkDone = false;
}
function glow(R, dt) {
  const t = R.time, hz = mix(.75, 1.3, smooth(0, 6, p)), ph = (t * hz) % 1, ph0 = Math.min(ph, 1 - ph), loud = smooth(2, 6, p) * (1 - smooth(6.3, 6.8, p)); beat = R.calm || end ? 0 : (Math.exp(-ph0 * ph0 / .012) + .6 * Math.exp(-(ph - .28) * (ph - .28) / .012)) * smooth(.4, 4, p) * (1 - smooth(6.3, 6.8, p)); // 心跳:只让火光轻轻亮一下,不动镜头也不动影子
  const out = dk >= 0 ? Math.max(1 - dk / .5, relit) : 1; ember = (R.calm ? .92 : .92 + .05 * Math.sin(t * 2.3) * Math.sin(t * 1.37) + beat * .07 + .22 * loud) * clamp(out); if (end) ember = mix(ember, 1, smooth(0, 1.5, end));
}
