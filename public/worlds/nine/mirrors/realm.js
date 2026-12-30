/**
 * 镜影塔 · 互动版
 * 每面镜子里站着一个别人期待的你。指针经过哪一面,那个角色就散掉,换成你自己。
 * 十面镜子都是你了,那扇门才亮起来,中间的人自己走过去。
 *
 * ?state=half | door   直接给出某个样子(截图用)
 */
import { realm, clamp, smooth, mix } from '../lib/realm.js';
import { pose, FIG, PARTS } from '../lib/figure.js';

const VH = .7314; // 水平线
// 左右边、顶、脚底、人的中心、墨色
const ROLES = [[.0836, .0988, .7201, .7679, .0901, 98], [.1656, .1762, .7292, .7784, .1711, 88], [.1840, .2406, .7278, .8364, .2133, 63], [.3285, .3457, .7278, .8142, .3367, 72], [.3961, .4145, .7292, .7827, .4044, 87], [.6027, .6281, .7215, .7716, .6164, 90], [.6543, .6762, .7299, .8086, .6657, 74], [.7641, .7797, .6958, .7895, .7709, 81], [.8023, .8363, .7229, .8284, .8176, 64], [.9098, .9191, .7278, .7630, .9143, 153]];
const DWELL = 1.1, kv = ROLES.map(() => 0), k = ROLES.map(() => 0), on = ROLES.map(() => false), dwell = ROLES.map(() => 0), fig = new Float32Array(PARTS * 8); let ids = null, mirror = [], turned = 0, door = 0, walk = 0, phase = 'room', t = 0, demo = -1, demoT = 0, me, wave = 1, ph = 0, ghost = 1;

realm({
  base: import.meta.url, seed: 41, focus: [.5, .55],
  images: { plate: 'plate.webp', roles: 'roles.webp', depth: 'depth.png', ids: 'ids.png', me: 'me.png' },
  aria: { en: 'A hall of tall mirrors, each holding a role someone else expects. Touch a mirror, or press Enter, and the role gives way to your own reflection.', zh: '一间立满镜子的大厅，每面镜子里都是别人期待的样子。碰一下镜子，或按回车，里面就会变成你自己。' },
  scene: FIG + `
uniform sampler2D uRoles,uIds,uMe; uniform float uK[10],uDoor,uGhost; uniform vec4 uBox[10],uFoot[10]; uniform vec4 uLit[4];
vec3 scene(vec2 uv){
  vec3 rd=ray(uv), g=world(uv); bool wet=rd.z<0.&&g.z<.03&&water(uv); vec2 r=vec2(0.); vec3 w=vec3(0.);
  if(wet){ w=uEye+rd*(-uEye.z/rd.z); r=ripples(w.xy,1.15,.62,3.4)*.030/(1.+w.y*.03+.4); r+=vec2(sin(w.y*1.3+uTime*.5),sin(w.x*.6+w.y*.9-uTime*.45))*.0009/(1.+max(w.y,0.)*.05); }
  vec2 q=clear(uv,uv+vec2(r.x,-r.y*uAsp)*1.2); vec3 c=pic(uPlate,q); if(wet) c+=vec3(.36,.36,.46)*clamp(r.y*7.,-.09,.16);
  for(int i=0;i<10;i++){
    vec4 b=uBox[i],f=uFoot[i]; float hh=f.y-${VH}; if(q.x<b.x-.012||q.x>b.y+.012||q.y<b.z-.02||q.y>f.y+hh*1.25) continue;
    float up=(f.y-q.y)/hh, n=fbm(q*vec2(uAsp,1.)*46.+float(i)*3.)*.62+h21(floor(q*vec2(uAsp,1.)*210.))*.20; float e=uK[i];
    vec2 lift=vec2(sin(q.y*90.+uTime*1.5+float(i)),1.4)*.006*smoothstep(.1,.7,e)*(up>0.?1.:0.); float keep=smoothstep(e*1.35-.18,e*1.35,n+.22*(1.-abs(up)));
    float s=exp(-pow((q.x-f.x)/(b.y-b.x+.02),8.)); c=mix(c,pic(uRoles,q+lift),keep*step(b.x-.010,q.x)*step(q.x,b.y+.010));
    // 换上来的是自己:从脚底往上长
    float H=hh*.983,y=up>0.?1.-(f.y-q.y)/H:1.-(q.y-f.y)/H; vec2 m=vec2((q.x-f.x)*uAsp/(H*(82./253.))+.5,y); if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){ float a=textureLod(uMe,m,max(0.,log2(253./(H*float(textureSize(uPlate,0).y)))+uLod)).r; float grow=smoothstep(.45,1.,e)*1.3; a*=smoothstep(1.-grow-.12,1.-grow+.12,m.y); vec3 ink=vec3(f.z,f.z*1.0,f.z+16.)/255.; c=mix(c,mix(ink,pic(uPlate,q),up>0.?0.:.50+.40*(1.-m.y)),a*.97); }
  }
  // 换过来的镜子,花格亮一点
  vec2 a=vec2(uAsp,1.); int id=int(texture(uIds,uv).r*255.+.5); vec3 soft=textureLod(uPlate,uv,4.5).rgb; float line=max(dot(pic(uPlate,uv)-soft,vec3(.34)),0.); if(id>0&&id<16){ float lit=uLit[(id-1)/4][(id-1)%4]; c+=vec3(1.,.985,.94)*line*lit*1.5+vec3(.95,.94,1.)*lit*.022; }
  // 门
  vec3 warm=vec3(1.,.955,.83); vec2 d=vec2((uv.x-.5)*uAsp,uv.y-.56); float lum=dot(pic(uPlate,uv),vec3(.3,.5,.2)), in_=smoothstep(.022,.0185,abs(uv.x-.5))*smoothstep(.70,.86,lum)*smoothstep(.225,.25,uv.y)*smoothstep(.785,.768,uv.y); float L=uDoor*(.70*in_+.30*exp(-abs(d.x)/.040)*exp(-pow(max(abs(d.y+.02)-.13,0.)/.135,2.))+.15*exp(-length(d*vec2(1.,.55))/.24)); if(wet) L+=uDoor*(.55*exp(-pow((uv.x-.5+r.x*6.)*uAsp/(.030+.05*(uv.y-.77)),2.))*smoothstep(1.35,.77,uv.y)+.12*exp(-abs(d.x)/.30));
  c=1.-(1.-c)*(1.-clamp(warm*L,0.,.96));
  // 中间的人,和他在水里的倒影
  float px=uView.w/float(textureSize(uPlate,0).y)*1.2,e; px=max(px,.0009); if(uGhost>0.){
    if(wet){ vec3 rr=normalize(vec3(rd.x+r.x*3.,rd.y,-rd.z)); float z=figHit(w,rr,px*1.3,e); if(z>0.) c=mix(c,mix(vec3(.115,.115,.185),c*vec3(.8,.85,1.),.16),e*uGhost*.95); }
    float z=figHit(uEye,rd,px,e); if(z>0.){ vec3 p=uEye+rd*z,n=figNor(p,.012); float rim=pow(1.-max(dot(n,-rd),0.),3.); c=mix(c,vec3(.030,.034,.066)+vec3(1.,.93,.78)*rim*uDoor*.30,e*uGhost); }
  }
  return c;
}`,
  start(R) {
    const c = document.createElement('canvas'), im = R.img.ids; c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; ids = (u, v) => d[(clamp(Math.floor(v * c.height), 0, c.height - 1) * c.width + clamp(Math.floor(u * c.width), 0, c.width - 1)) * 4];
    mirror = ROLES.map(([, , , f, cx]) => { const c = {}; for (const du of [-.004, 0, .004]) for (let v = VH - .10; v < f - .01; v += .01) { const i = ids(cx + du, v); if (i) c[i] = (c[i] || 0) + 1; } return +(Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || 0); });
    if (R.state === 'half') { [2, 3, 6].forEach((i) => { on[i] = true; k[i] = 1; }); R.touched = true; } if (R.state === 'door') { on.fill(true); k.fill(1); phase = 'open'; door = 1; walk = .45; t = 99; R.touched = true; } stand(R);
  },
  uniforms(R, u) {
    const { gl } = R; gl.uniform1fv(u.uK, k.map((v, i) => (demo === i ? Math.max(v, demoT) : v))); gl.uniform1f(u.uDoor, door * (R.calm ? 1 : 1 + .03 * Math.sin(R.time * .9)) * 1.0); gl.uniform1f(u.uGhost, ghost); gl.uniform4fv(u.uBox, ROLES.flatMap((r) => [r[0], r[1], r[2], 0])); gl.uniform4fv(u.uFoot, ROLES.flatMap((r) => [r[4], r[3], r[5], 0])); gl.uniform4fv(u.uFig, fig); gl.uniform4f(u.uFigB, ...me, 1.06); gl.uniform4f(u.uFigH, ...fig.hem);
    const lit = new Float32Array(16); ROLES.forEach((_, i) => { if (mirror[i]) lit[mirror[i] - 1] = Math.max(lit[mirror[i] - 1], k[i]); }); if (door > 0) lit.fill(1); gl.uniform4fv(u.uLit, lit);
  },
  step(R, dt) {
    t += dt; ROLES.forEach((_, i) => { const look = on[i] ? 1 : .16 * smooth(.1, DWELL, dwell[i]), w = on[i] ? 2.6 : 3.2; kv[i] += ((look - k[i]) * w * w - 2 * w * kv[i]) * dt; k[i] = clamp(k[i] + kv[i] * dt); if (on[i] && k[i] > .996) { k[i] = 1; kv[i] = 0; } }); const n = on.filter(Boolean).length; if (n !== turned) { turned = n; R.say(n ? (R.zh ? `已经有 ${n} 面镜子里是你自己。` : `${n} of 10 mirrors now show you.`) : ''); }
    if (phase === 'room') {
      door = Math.max(0, door - dt / 2) + 0; ghost = Math.min(1, ghost + dt); if (n === 10 && k.every((v) => v >= 1)) { phase = 'open'; t = 0; R.say(R.zh ? '门亮了。' : 'The door is bright now.'); }
      if (R.demo.on && !R.calm) { demo = 2; demoT += (smooth(.6, 1.9, R.demo.t) * .30 - demoT) * (1 - Math.exp(-dt * 3)); } else { demoT = Math.max(0, demoT - dt * .35); if (demoT <= 0) demo = -1; } // 示范的时候,那一面松动一下,但不会替人换掉
    } else if (phase === 'open') { door = Math.min(1, smooth(0, 2.6, t)); if (t > 2.2 && R.state !== 'door') walk = Math.min(1, walk + dt / 13); ghost = 1 - smooth(.955, 1, walk); if (walk >= 1 && t > 22) { phase = 'back'; t = 0; } }
    else { door = 1 - smooth(0, 3, t); on.fill(false); if (t > 3) { phase = 'room'; walk = 0; ghost = 0; t = 0; R.touched = false; } }
    if (!R.calm && (wave -= dt) < 0) { wave = phase === 'open' && walk > 0 && walk < 1 ? .62 : 2.5; const p = place(); if (ghost > .5 && p[1] < 26) R.drop(p[0], p[1], walk > 0 ? .55 : .8); }
    if (phase === 'open' && walk > 0 && walk < 1) ph = (ph + dt * 1.02) % 1; stand(R);
    if (phase === 'room' && R.ptr) hover(R, dt);
  },
  move(R, a, b) { R.touched = true; if (!b || phase !== 'room') return; const g = R.ground(a.u, a.v); if (g && a.v > .84 && a.speed > .2 && !R.calm && R.rnd() < .06) R.drop(g[0], g[1], .5); },
  press(R, a) { if (phase === 'open' && walk > .6) { t = 99; walk = 1; return; } if (phase !== 'room') return; const i = pick(a.u, a.v); if (i >= 0) on[i] = true; },
  leave(R) { R.cursor('default'); },
  cue(R) { const p = R.ptr, i = p && phase === 'room' ? pick(p.u, p.v) : -1, f = ROLES.findIndex((_, j) => !on[j] && j === 2) >= 0 ? 2 : on.findIndex((v) => !v); return phase === 'room' ? { kind: 'still', hot: i >= 0 && !on[i], jig: 0, k: i >= 0 && !on[i] ? clamp(dwell[i] / DWELL) : 0, keep: true, at: f >= 0 ? [ROLES[f][4], (ROLES[f][2] + ROLES[f][3]) / 2] : [.5, .6] } : { kind: walk > .6 ? 'again' : 'none', at: [.5, .5] }; },
  key(R, key, rep) { if (key !== 'Enter' && key !== ' ' && key !== 'ArrowRight') return false; if (rep) return true; const i = [2, 8, 3, 6, 4, 5, 1, 7, 0, 9].find((j) => !on[j]); if (phase === 'room' && i !== undefined) on[i] = true; return true; },
});

function pick(u, v) { let b = -1, d = .05; ROLES.forEach((r, i) => { const x = Math.abs(u - r[4]), y = v < r[2] ? r[2] - v : v > r[3] ? v - r[3] : 0; if (y < .08 && x + y * .5 < d) { d = x + y * .5; b = i; } }); if (b >= 0) return b; const id = ids(u, v); return id ? mirror.findIndex((m, i) => m === id && !on[i]) : -1; }
function hover(R, dt) { const i = pick(R.ptr.u, R.ptr.v); R.cursor(i >= 0 && !on[i] ? 'pointer' : 'default'); dwell.forEach((v, j) => { dwell[j] = j === i && !on[i] ? v + dt : Math.max(0, v - dt * 3); }); if (i >= 0 && dwell[i] > DWELL) { on[i] = true; R.learned = true; } }
function place() { const y = 30.6 * walk, s = clamp((y - 27.6) / 2.9); return [0, y, s * .65]; }
function stand(R) { const p = place(), go = phase === 'open' && walk > 0 && walk < 1 ? smooth(0, .03, walk) : 0; pose({ pos: p, yaw: 0, scale: 1, phase: ph, walk: go, bow: .05 }, fig); if (!R.calm && !go) fig[3 * 8] += .004 * Math.sin(R.time * .7); me = [p[0], p[1], p[2] + .88]; }
