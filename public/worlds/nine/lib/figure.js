/**
 * 那个人。十来段圆锥体拼成的剪影,关节在 JS 里算好,着色器里用距离场画,所以怎么转镜头都对。
 * 局部坐标:x 右,y 前,z 上,脚底是 0,身高约 1.7。
 */
export const PARTS = 15;
const HEM = .40; // 长衣下摆的高度
const L = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** o: pos, yaw, tilt(往前倒的角度,只为俯视时好看), scale, phase 0–1, walk 0–1 步幅, hold 0–1 双手捧起, bow 低头, sit */
export function pose(o, out = new Float32Array(PARTS * 8)) {
  const { pos, yaw = 0, tilt = 0, scale = 1, phase = 0, walk = 1, hold = 0, bow = .1, frame = null } = o, T = Math.PI * 2; let n = 0;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
  const W = (p) => { const x0 = cy * p[0] - sy * p[1], y0 = sy * p[0] + cy * p[1], y1 = ct * y0 + st * p[2], z1 = -st * y0 + ct * p[2], f = frame || 0, x = Math.cos(f) * x0 - Math.sin(f) * y1, y = Math.sin(f) * x0 + Math.cos(f) * y1; return [pos[0] + x * scale, pos[1] + y * scale, pos[2] + z1 * scale]; };
  const cap = (a, ra, b, rb) => { out.set([...W(a), ra * scale, ...W(b), rb * scale], n++ * 8); };
  const bob = .018 * Math.cos(2 * T * phase) * walk, lean = .05 * walk, up = (p) => [p[0], p[1] + lean * (p[2] - .9), p[2] + bob];
  cap(up([0, .0, .98]), .125, up([0, .03, 1.34]), .118); cap(up([-.095, .012, 1.345]), .064, up([.095, .012, 1.345]), .064); // 躯干、肩
  cap(up([0, .015, 1.38]), .092, up([0, .04 + bow * .08, 1.55]), .088); cap(up([0, .055 + bow * .14, 1.60 - bow * .02]), .104, up([0, .035 + bow * .15, 1.640 - bow * .03]), .108); // 兜帽、头
  const sw = Math.sin(T * phase) * walk; cap(up([0, 0, 1.06]), .124, [0, .02 * sw, .34], .196); cap(up([0, .01, .98]), .118, [.02 * walk, .13 * sw, .36], .176); cap(up([0, .01, .98]), .118, [-.02 * walk, -.13 * sw, .36], .176); const h0 = W([0, 0, HEM]), h1 = W([0, 0, HEM + 1]), hl = Math.hypot(h1[0] - h0[0], h1[1] - h0[1], h1[2] - h0[2]), hn = [0, 1, 2].map((i) => (h1[i] - h0[i]) / hl); out.hem = [...hn, hn[0] * h0[0] + hn[1] * h0[1] + hn[2] * h0[2]]; // 长衣
  for (const s of [1, -1]) {
    const a = T * (phase + (s > 0 ? 0 : .5)), th = (4 + 25 * Math.sin(a)) * Math.PI / 180 * walk, kn = (8 + 50 * Math.max(0, Math.sin(a + 1.9)) ** 1.4) * Math.PI / 180 * walk, k = [s * .07, .40 * Math.sin(th), .80 - .40 * Math.cos(th)], q = th - kn, an = [s * .07, k[1] + .36 * Math.sin(q), k[2] - .36 * Math.cos(q)], ft = q * .55 + .1 * walk;
    cap(k, .062, an, .040); cap([s * .07, an[1] + .02, an[2] - .035], .040, [s * .07, an[1] + .16 * Math.cos(ft), an[2] - .045 + .16 * Math.sin(ft)], .030);
    const b = T * (phase + (s > 0 ? .5 : 0)), t2 = 22 * Math.PI / 180 * Math.sin(b) * walk, e = t2 + (14 + 8 * Math.sin(b)) * Math.PI / 180, el = L([s * .190, .27 * Math.sin(t2), 1.10], [s * .185, .12, 1.10], hold), w = L([s * .200, el[1] + .25 * Math.sin(e), el[2] - .25 * Math.cos(e)], [s * .055, .33, 1.16], hold);
    cap(up([s * .150, .01, 1.35]), .050, up(el), .043); cap(up(el), .043, up(w), .030);
  }
  return out;
}
/** 着色器部分:uniform vec4 uFig[PARTS*2] */
export const FIG = `
uniform vec4 uFig[${PARTS * 2}]; uniform vec4 uFigB,uFigH; // 包围球、下摆
float figCap(vec3 p,vec4 a,vec4 b){ vec3 d=b.xyz-a.xyz; float h=clamp(dot(p-a.xyz,d)/max(dot(d,d),1e-6),0.,1.); return length(p-a.xyz-d*h)-mix(a.w,b.w,h); }
float figMin(float d,float c,float k){ float h=clamp(.5+.5*(d-c)/k,0.,1.); return mix(d,c,h)-k*h*(1.-h); }
float figMap(vec3 p){ float d=1e3,k=.035*uFigB.w,w=1e3; for(int i=4;i<7;i++) w=figMin(w,figCap(p,uFig[i*2],uFig[i*2+1]),k*1.6); w=max(w,uFigH.w-dot(p,uFigH.xyz)); for(int i=0;i<${PARTS};i++){ if(i>3&&i<7) continue; d=figMin(d,figCap(p,uFig[i*2],uFig[i*2+1]),k); } return figMin(d,w,k*.6); }
// 命中返回距离,否则 -1;edge 给抗锯齿用的覆盖率
float figHit(vec3 ro,vec3 rd,float px,out float edge){ edge=0.; vec3 o=ro-uFigB.xyz; float b=dot(o,rd),c=dot(o,o)-uFigB.w*uFigB.w,h=b*b-c; if(h<0.) return -1.; h=sqrt(h); float t=max(-b-h,.02),e=-b+h,m=1e3,tm=t; for(int i=0;i<72;i++){ float d=figMap(ro+rd*t); if(d<px*t*.45){ edge=1.; return t; } if(d/t<m){ m=d/t; tm=t; } if(t>e) break; t+=d*.94; } if(t<e){ edge=1.; return t; } edge=clamp(1.55-m/px*1.22,0.,1.); return edge>0.?tm:-1.; }
vec3 figNor(vec3 p,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*figMap(p+k.xyy*e)+k.yyx*figMap(p+k.yyx*e)+k.yxy*figMap(p+k.yxy*e)+k.xxx*figMap(p+k.xxx*e)); }`;
