/**
 * 空响荒野 · 互动版
 * 一排大听音碟全都朝着一个人。指针一动就起风,点一下,沙上传出一圈声音,碰到碟子就被吞掉,没有回音。
 * 只有停下来,什么都不做,那个人身上才会慢慢传出很轻的一圈,碟子这才一只一只回应。
 * 这一域没有暖色。
 *
 * ?state=answer   直接给出碟子回应的样子(截图用)
 */
import { realm, clamp, smooth, mix } from '../lib/realm.js';
import { Flock, sheet } from '../lib/flock.js';

const ME = [-10, 60], DISH = [[63, 88, 20, .42], [66, 205, 17, .20], [70, 330, 20, .10], [76, 465, 15, .05], [84, 615, 19, 0], [94, 790, 16, 0]]; // x, y, z, 朝向
const vec = (a, n) => a.map((v) => v.toFixed(n)).join(',');
const ax = DISH.map(([, , , e]) => { const l = Math.hypot(1, e, .16); return [-1 / l, -e / l, .16 / l]; });
let wind = 0, dir = [-.8, -.6], still = 0, voice = -1, quiet = 1, sand, grains = [], blow = 0, gA = [-.8, -.6], gB = [-.8, -.6], gk = 1; // blow 手带起来的风,wind 慢慢跟上;gA gB 新旧两阵风,换方向时一阵接一阵

realm({
  base: import.meta.url, seed: 13, focus: [.45, .5],
  images: { plate: 'plate.webp', depth: 'depth.png', ids: 'ids.png' },
  aria: { en: 'A row of giant listening dishes in the sand, all turned toward one person. Moving stirs the wind. Hold still and a quiet ring begins.', zh: '沙漠里一排巨大的听音碟，全都朝着一个人。指针一动就起风；停下来，才会有很轻的一圈声音。' },
  scene: `
uniform sampler2D uIds; uniform float uWind,uVoice,uQuiet; uniform vec2 uDir,uDirB; uniform float uGk;
float gale(vec2 p,vec2 d){ vec2 w=vec2(dot(p,d),dot(p,vec2(-d.y,d.x))); float f=fbm(vec2(w.x*.045-uTime*1.05,w.y*.22+sin(w.x*.05-uTime*.6)*.6)); return smoothstep(.42,.80,f)*(.55+.45*fbm(vec2(w.x*.3-uTime*4.6,w.y*1.4))); }
const vec3 DC[6]=vec3[6](${DISH.map((d) => `vec3(${vec(d.slice(0, 3), 1)})`).join(',')});
const vec3 DX[6]=vec3[6](${ax.map((d) => `vec3(${vec(d, 4)})`).join(',')});
const float SP=24.;
float band(float x,float w){ return exp(-x*x/(w*w)); }
vec3 scene(vec2 uv){
  vec3 c=pic(uPlate,uv), g=world(uv); float D=dist(uv); bool dish=texture(uIds,uv).r>.5, sand=!dish&&D<1e5; float air=exp(-pow(D/520.,1.3));
  if(sand){
    float e=1./(1.+D*.006); vec2 s=vec2(0.); float swallow=1.; for(int i=0;i<6;i++) swallow*=1.-.85*exp(-pow(max(length(g.xy-DC[i].xy)-30.,0.)/16.,2.));
    s=ripples(g.xy,SP,2.6,2.6)*swallow;
    if(uVoice>=0.){ // 自己的那一圈,和碟子送回来的
      float r=length(g.xy-vec2(${ME.join(',')})),q=r-13.*uVoice; s+=(g.xy-vec2(${ME.join(',')}))/max(r,.1)*cos(q*2.2)*band(q,2.6)*.95*uQuiet*exp(-uVoice/6.)*smoothstep(0.,.5,uVoice)*1.25;
      for(int i=0;i<3;i++){ float t=uVoice-3.4-1.5*float(i); if(t<0.) continue; vec2 d=g.xy-DC[i].xy; float l=length(d),k=l-34.-17.*t; s+=d/l*cos(k*1.5)*band(k,4.2)*.62*uQuiet*exp(-t/5.); }
    }
    float slope=dot(s,vec2(.86,.50)); c*=1.+clamp(slope,-1.,1.)*.135*air; c+=vec3(.92,.97,1.)*max(slope,0.)*.045*air;
    // 风:贴着地面的一层沙
    float f=0.; if(uWind>.003){ f=gale(g.xy,uDir)*uGk; if(uGk<.999) f+=gale(g.xy,uDirB)*(1.-uGk); }
    c=mix(c,vec3(.925,.962,.992),clamp(f*uWind*.62*(.35+.65*air),0.,.7));
  }
  if(dish){
    int k=0; float best=1e9; for(int i=0;i<6;i++){ float l=length(g-DC[i]); if(l<best){best=l;k=i;} }
    vec3 v=g-DC[k]; float r=length(v-DX[k]*dot(v,DX[k])), glow=0., ring=0.;
    for(int i=0;i<12;i++){ vec4 d=uDrop[i]; if(d.w<=0.) continue; float t=d.z-(length(DC[k].xy-d.xy)-32.)/SP; if(t<0.||t>2.4) continue; ring+=band(r-40.*(1.-t/1.8),1.1)*d.w*(1.-t/2.4)*exp(-length(DC[k].xy-d.xy)/260.); } // 声音从边缘收到中心,没了
    c=mix(c,vec3(.93,.975,1.),clamp(ring*.50,0.,.6)*(.35+.65*air));
    if(uVoice>=0.){ float t=uVoice-3.-1.5*float(k); if(t>0.){ float o=0.; for(int j=0;j<3;j++) o+=band(r-13.*(t-1.35*float(j)),1.5)*step(0.,t-1.35*float(j))*exp(-max(t-1.35*float(j),0.)*.42); float lift=smoothstep(0.,1.6,t)*exp(-max(t-3.5,0.)*.28); glow=(o*.95+lift*.46*exp(-r/30.))*uQuiet; } }
    c=mix(c,vec3(.965,.99,1.),clamp(glow*(.55+.45*air),0.,.92));
  }
  // 声音从碟子的收音头回来时,空气里很淡的一层亮
  if(uVoice>=0.) for(int k=0;k<4;k++){ float t=uVoice-3.-1.5*float(k); if(t<0.) continue; vec3 m=DC[k]+DX[k]*(17.5); vec3 rd=ray(uv); float b=length(cross(m-uEye,rd)), z=dot(m-uEye,rd); if(z<D+30.) c=1.-(1.-c)*(1.-vec3(.86,.95,1.)*uQuiet*smoothstep(0.,.8,t)*exp(-max(t-2.,0.)*.35)*(.80*exp(-b*b/2.6)+.24*exp(-b/9.))*exp(-z/420.)); }
  return c;
}`,
  build(R) {
    sand = new Flock(R, 520, sheet(1, 1, (u, v) => [(u - .5) * .12, (v - .5) * 2, 0]), `vec4 paint(vec3 n,vec3 V,vec2 uv){ float e=(1.-abs(uv.x*2.-1.))*smoothstep(0.,.5,uv.y)*smoothstep(1.,.6,uv.y); return vec4(vec3(.95,.98,1.),e*.62*exp(-vD/150.)); }`, { bias: .004 });
  },
  start(R) { if (R.state === 'answer') { voice = 5.6; still = 99; R.touched = true; } },
  uniforms(R, u) { const { gl } = R; gl.uniform1f(u.uWind, wind); gl.uniform1f(u.uVoice, voice); gl.uniform1f(u.uQuiet, quiet); gl.uniform2f(u.uDir, ...gA); gl.uniform2f(u.uDirB, ...gB); gl.uniform1f(u.uGk, smooth(0, 1, gk)); },
  over(R) {
    sand.begin(); for (const p of grains) sand.put(p.x, p.y, p.z, p.s, 0, 0, 1, Math.atan2(p.dy, p.dx) - Math.PI / 2 + p.a, Math.sin(Math.PI * clamp(p.age / p.life)) * p.k); sand.draw();
  },
  step(R, dt) {
    still += dt; blow *= Math.exp(-dt * .75); wind += (blow - wind) * (1 - Math.exp(-dt * 5)); if (blow < .004 && wind < .004) wind = blow = 0;
    gk = Math.min(1, gk + dt / .8); if (gk >= 1 && gA[0] * dir[0] + gA[1] * dir[1] < .95) { gB = gA; gA = [...dir]; gk = 0; }
    if (voice < 0) { quiet = 1; if (still > (R.touched ? 4.2 : 3.2) && wind < .10) { voice = 0; if (R.touched) R.learned = true; R.say(R.zh ? '安静下来以后，听见了自己。' : 'In the quiet, a ring of your own.'); } }
    else { voice += dt; if (still < .5) quiet = Math.max(0, quiet - dt * 1.7); if (quiet <= 0 || voice > 17) { voice = -1; still = quiet <= 0 ? 0 : 2; R.say(''); } }
    if (!R.calm && wind > .06) for (let i = 0; i < 9 && grains.length < 500; i++) if (R.rnd() < wind) { const a = R.rnd(), y = 24 + a * a * 150, x = (R.rnd() * 2 - 1) * y * .72; grains.push({ x, y, z: .12 + R.rnd() * R.rnd() * 2.2, s: .35 + R.rnd() * .9, a: (R.rnd() - .5) * .12, k: .3 + .7 * R.rnd(), v: 9 + R.rnd() * 14, dx: dir[0], dy: dir[1], age: 0, life: .8 + R.rnd() * 1.3 }); }
    for (const p of grains) { p.age += dt; p.dx += (dir[0] - p.dx) * dt * 1.5; p.dy += (dir[1] - p.dy) * dt * 1.5; p.x += p.dx * p.v * dt; p.y += p.dy * p.v * dt; p.z += Math.sin(p.age * 5 + p.a * 60) * .25 * dt; } grains = grains.filter((p) => p.age < p.life);
  },
  move(R, a, b, du, dv) {
    if (!b || Math.hypot(du, dv) < .0012) return; still = 0; R.touched = true; if (R.calm) return; blow = clamp(blow + clamp(a.speed, 0, 2) * .035, 0, 1);
    const g = R.ground(a.u, Math.max(a.v, .66)), h = R.ground(b.u, Math.max(b.v, .66)); if (g && h) { const x = g[0] - h[0], y = (g[1] - h[1]) * .45, l = Math.hypot(x, y); if (l > .01) { const k = .10; dir = [mix(dir[0], x / l, k), mix(dir[1], y / l, k)]; const m = Math.hypot(...dir) || 1; dir = dir.map((v) => v / m); } }
  },
  cue(R) { return { kind: voice >= 0 && voice > 1.5 ? 'none' : 'still', k: voice >= 0 ? 1 : clamp(still / (R.touched ? 4.2 : 3.2)), keep: true, jig: clamp(wind * 6), at: [.5, .5] }; },
  warm: false,
  press(R, a) { still = 0; const g = R.ground(a.u, a.v); if (g && g[1] < 420) R.drop(g[0], g[1], 1); },
  key(R, k) { if (k === 'Enter' || k === ' ') { still = 0; R.drop(-10 + (R.rnd() - .5) * 26, 40 + R.rnd() * 16, 1); return true; } if (k === 'ArrowLeft' || k === 'ArrowRight') { still = 0; dir = [k === 'ArrowLeft' ? -.95 : .95, -.3]; blow = Math.min(1, blow + .4); return true; } return false; },
});
