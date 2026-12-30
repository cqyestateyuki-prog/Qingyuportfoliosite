/**
 * 晨曦之环 · 互动版
 * 破晓前,环脚下只有一点光。按住,光沿着环的两边往上爬,在顶上合拢,天才亮。
 * 松手它会慢慢退回去,但那一点从来不灭:最初的渴望一直还活着,只是需要有人守着它。
 * 天亮以后再点一下,回到破晓前。指针划过水面会带起涟漪。
 *
 * ?state=night | ring | day   直接给出某个样子(截图用)
 */
import { realm, clamp, smooth, mix } from '../lib/realm.js';

const EMBER = .07;
let vp = 0, ct = 0, p = EMBER, full = false, closing = false, keyHold = false, toe = 0, wave = 0;

realm({
  base: import.meta.url, seed: 5, focus: [.5, .5],
  images: { plate: 'day.webp', night: 'night.webp', depth: 'depth.png' },
  aria: { en: 'A ring over still water before dawn. Press and hold, or hold Enter, to let the light climb the ring until morning comes.', zh: '破晓前静水上的一座环。按住画面，或按住回车，光会沿着环爬上去，直到天亮。' },
  scene: `
uniform sampler2D uNight; uniform float uF; uniform float uP;
const float RY=624.8, RS=92.77;
// 环上的光:从水线往两边爬,走到哪儿亮到哪儿
float ringLight(vec3 ro,vec3 rd,float lit){
  if(rd.y<=0.) return 0.; vec3 q=ro+rd*((RY-ro.y)/rd.y); if(q.z<0.) return 0.;
  float d=abs(length(q.xz)-RS), a=atan(q.z,abs(q.x)), e=lit*1.66-a, on=smoothstep(-.02,.10,e), tip=exp(-e*e/.004)*step(lit,.985);
  return (exp(-d*d/.13)*1.0+exp(-d/1.5)*.30+exp(-d/7.)*.12)*on+(exp(-d*d/.6)*.9+exp(-d/4.)*.35)*tip;
}
vec3 scene(vec2 uv){
  vec3 rd=ray(uv); vec3 g=world(uv); bool wet=rd.z<0.&&g.z<.03&&water(uv); vec2 k=vec2(0.); vec3 ro=uEye,rr=rd;
  if(wet){
    vec3 w=uEye+rd*(-uEye.z/rd.z); float far=1./(1.+w.y*.012);
    k=ripples(w.xy,1.7,1.5,4.5)*.032*far;
    k+=vec2(sin(w.y*.55+uTime*.50)+.6*sin(w.y*.23-w.x*.31-uTime*.33),sin(w.x*.18+w.y*.37-uTime*.42)+.6*sin(w.y*.9-uTime*.61))*.0010*far;
    ro=w; rr=normalize(vec3(rd.x+k.x*2.,rd.y,-rd.z+k.y*2.));
  }
  vec2 q=clear(uv,uv+vec2(k.x,-k.y*uAsp)*1.9); if(wet&&q.y<.545) q.y=.545+(.545-q.y)*.3;
  float dawn=clamp((uP-.5)*2.,0.,1.), lit=clamp(uP*2.,0.,1.);
  // 天从环心的地平线开始亮,往外、往上铺开
  float d=length((uv-vec2(.5,.545))*vec2(uAsp*.62,1.9)), w=smoothstep(0.,1.,clamp((dawn*2.5-d)/1.05,0.,1.));
  vec3 c=mix(pic(uNight,q),pic(uPlate,q),w);
  // 光还没合拢时,环脚下的水面先映出一点暖
  float foot=exp(-pow((abs(uv.x-.5)-.147)/.030,2.)-pow((uv.y-.548)/.030,2.))*(1.-dawn);
  vec3 warm=vec3(1.,.935,.74); float L=ringLight(ro,rr,lit)*(1.-.45*w)*(wet?.62:1.)+foot*(.20+.10*sin(uTime*1.3)*(1.-uCalm)+.34*uF)*smoothstep(0.,.10,uP+.05);
  L+=exp(-d*d/.05)*.10*dawn;
  c=1.-(1.-c)*(1.-clamp(warm*L,0.,.97));
  if(wet){ float s=k.y*uAsp*6.; c+=mix(vec3(.30,.36,.48),vec3(.55,.52,.46),w)*clamp(s,-.10,.22)*.55; }
  return c;
}`,
  uniforms(R, u) { R.gl.uniform1f(u.uP, p); R.gl.uniform1f(u.uF, full ? 0 : R.force); },
  cue(R) { return { kind: full && !closing ? 'again' : 'hold', k: full || closing ? 0 : (p - EMBER) / (1 - EMBER), at: [.5, .42] }; },
  start(R) { const s = { night: EMBER, ring: .46, day: 1 }[R.state]; if (s) { p = s; full = s === 1; R.touched = true; } },
  step(R, dt) {
    const hold = (R.down || keyHold) && !closing;
    const rest = EMBER + (R.ptr ? .03 : 0) + (R.calm ? 0 : .012 * Math.sin(R.time * .9)), f = R.force; let want = 0; // 速度跟着手上的力走:慢慢起,慢慢收
    if (closing) { ct += dt; want = -.24 * smooth(0, 1.2, ct) * (.12 + .88 * smooth(0, .3, p - EMBER)); }
    else if (!full) want = f * mix(.13, .20, smooth(.15, .75, p)) * (.35 + .65 * smooth(1.01, .93, p)) + (1 - f) * clamp((rest - p) * .55, -.15, .1);
    vp += (want - vp) * (1 - Math.exp(-dt * 6)); p = clamp(p + vp * dt, EMBER * .6, 1);
    if (closing && p <= EMBER + .004) { closing = full = false; ct = 0; R.say(''); }
    if (!full && !closing && hold && p >= .998) { p = 1; vp = 0; full = true; R.say(R.zh ? '天亮了。' : 'It is morning.'); }
    if (R.calm) return;
    if ((toe -= dt) < 0) { toe = 3.4 + R.rnd() * 2; R.drop(1.05, 49.4, .55); } // 脚尖偶尔碰一下水
    wave -= dt;
  },
  move(R, a, b) {
    if (R.calm || !b || wave > 0 || a.speed < .05) return; const g = R.ground(a.u, a.v); if (!g || g[1] > 150) return;
    wave = .16; R.drop(g[0], g[1], clamp(a.speed * .9, .25, 1));
  },
  press(R, a) { if (full) closing = true; const g = R.ground(a.u, a.v); if (g && g[1] < 200 && !R.calm) R.drop(g[0], g[1], 1.1); },
  key(R, k) { if (k !== 'Enter' && k !== ' ') return false; if (full && !keyHold) closing = true; keyHold = true; return true; },
  keyup() { keyHold = false; },
});
