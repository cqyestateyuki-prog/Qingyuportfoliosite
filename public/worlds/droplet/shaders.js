/* 水滴透镜 · 着色器
   坐标一律用设备像素,原点左上、y 向下;z 朝向眼睛。 */

export const MAX_BEADS = 12;

/* ── 液面:主水滴 + 小水珠的一整片高度场 ── */
const FIELD = `
#define NB ${MAX_BEADS}
uniform vec2 uRes;
uniform vec4 uDrop;        // xy 位置, z 半径, w 鼓起的程度
uniform vec4 uStretch;     // xy 拉伸方向 × 量, zw 液面倾向
uniform vec4 uShape;       // 轮廓的不规则:二次、三次谐波的 cos / sin 系数
uniform vec3 uBeads[NB];   // xy 位置, z 半径
uniform int uCount;

const float CAP2 = 1.1325, CAP0 = .3640;   // 接触角约 70 度的球冠

float dropD(vec2 p, out vec2 q){
  q = p - uDrop.xy;
  float e = length(uStretch.xy);
  if (e > 1e-4) {
    vec2 u = uStretch.xy/e, v = vec2(-u.y, u.x);
    float a = dot(q, u), b = dot(q, v);
    float along = 1. + e, across = inversesqrt(along);
    float tail = 1. + .34*e*clamp(a/uDrop.z, -1.6, 1.2);   // 迎面圆,尾巴收
    q = u*(a/along) + v*(b/(across*tail));
  }
  float r = length(q)/uDrop.z;
  vec2 n = q/max(length(q), 1e-3);
  float c2 = n.x*n.x - n.y*n.y, s2 = 2.*n.x*n.y, c3 = n.x*(c2 - 2.*n.y*n.y) , s3 = n.y*(2.*n.x*n.x + c2);
  float w = dot(vec4(c2, s2, c3, s3), uShape);
  w *= smoothstep(0., .9, r);
  return (r - 1. - w)*uDrop.z;
}
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.)/k; return min(a, b) - h*h*k*.25; }

// x: 到液面边缘的距离(负 = 水里)  y: 该处水体的半径
vec2 field(vec2 p){
  vec2 q; float d = dropD(p, q), R = uDrop.z, wsum = 1., rsum = R;
  for (int i = 0; i < NB; i++) {
    if (i >= uCount) break;
    vec3 b = uBeads[i];
    float k = b.z*1.1 + 1e-3, db = length(p - b.xy) - b.z;
    if (db > 6.*b.z + 8. ) continue;
    float w = clamp(.5 + .5*(d - db)/k, 0., 1.);
    R = mix(R, b.z, w);
    d = smin(d, db, k);
  }
  return vec2(d, R);
}
float height(vec2 p){
  vec2 f = field(p);
  if (f.x >= 0.) return 0.;
  float x = 1. - clamp(-f.x/f.y, 0., 1.);
  float h = sqrt(CAP2 - x*x) - CAP0;
  float big = smoothstep(.4, .9, f.y/uDrop.z);
  h *= mix(.92, uDrop.w, big);
  h *= 1. + dot(p - uDrop.xy, uStretch.zw)/uDrop.z*big;   // 惯性把水推向一侧
  return max(h, 0.)*f.y;
}
vec3 surface(vec2 p, float e, out float h){
  h = height(p);
  float hx = height(p + vec2(e, 0.)) - height(p - vec2(e, 0.));
  float hy = height(p + vec2(0., e)) - height(p - vec2(0., e));
  return normalize(vec3(-hx, -hy, 2.*e));
}
const vec3 L = vec3(-.5406, -.4865, .6864);   // 晨光从左上来
`;

export const QUAD_VS = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos*.5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;

/* ── 焦散:把一张光的网格穿过液面折下去,落到纸上哪里挤在一起哪里就亮 ── */
export const CAUSTIC_VS = `#version 300 es
precision highp float; precision highp int;
in vec2 aGrid; out vec2 vOld; out float vFlux;
${FIELD}
float dense(float u, float a, float b, float size){      // 六成的网格线都用在主水滴附近
  a = clamp(a, size*.02, size*.98); b = clamp(b, a + size*.01, size*.99);
  return u < .2 ? u/.2*a : u > .8 ? mix(b, size, (u - .8)/.2) : mix(a, b, (u - .2)/.6);
}
void main(){
  float ext = uDrop.z*1.55;
  vec2 s = vec2(dense(aGrid.x, uDrop.x - ext, uDrop.x + ext, uRes.x), dense(aGrid.y, uDrop.y - ext, uDrop.y + ext, uRes.y));
  vec2 f0 = field(s); vec2 g0 = s/uRes*2. - 1.;
  if (f0.x > uDrop.z*.7) { vOld = s; vFlux = 1.; gl_Position = vec4(g0.x, -g0.y, 0., 1.); return; }
  float h; vec3 N = surface(s, max(1.5, uDrop.z*.013), h);
  float flux = max(dot(N, L), 0.)/(max(N.z, .06)*L.z);
  vec3 T = refract(-L, N, 1./1.333);
  vec2 q = s + T.xy/max(-T.z, .2)*h*1.75;
  if (h <= 0.) {                       // 平纸:看这束光有没有先撞上水滴
    vec2 dir = normalize(L.xy); float tanE = L.z/length(L.xy), occ = 0.;
    for (int i = 1; i <= 7; i++) { float r = float(i)*uDrop.z*.085; occ = max(occ, smoothstep(0., uDrop.z*.05, height(s + dir*r) - r*tanE)); }
    flux = 1. - occ;
  } else {
    float c = 1. - clamp(dot(N, L), 0., 1.); flux *= 1. - (.02 + .98*c*c*c*c*c);
  }
  flux = mix(1., flux, smoothstep(0., uDrop.z*.012, abs(f0.x)));   // 紧贴水边的那一圈三角形跨在两种坡度上,不让它冒刺
  vOld = s; vFlux = min(flux, 4.);
  vec2 g = q/uRes*2. - 1.; gl_Position = vec4(g.x, -g.y, 0., 1.);
}`;
export const CAUSTIC_FS = `#version 300 es
precision highp float;
in vec2 vOld; in float vFlux; uniform vec2 uTexel; out vec4 o;
void main(){
  vec2 a = dFdx(vOld), b = dFdy(vOld);
  float gain = abs(a.x*b.y - a.y*b.x)/(uTexel.x*uTexel.y);
  o = vec4(min(vFlux*gain, 7.)*OUT_SCALE, 0., 0., 1.);
}`;

/* ── 纸:纤维、纸浆的云絮、一道折痕。烘一次存成贴图 ── */
export const PAPER_FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uFib, uInk; uniform vec2 uRes, uOrg; uniform float uU;   // uU: 设计稿一单位等于多少像素
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a*noise(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p; a *= .5; } return s; }
float crease(vec2 d){ return (d.x - 1085.) + 9.*sin(d.y*.0031 + .6) + 3.*(noise(vec2(d.y*.02, 3.)) - .5); }
float relief(vec2 d, vec2 uv){
  float fib = texture(uFib, uv).r - .5;
  float tooth = fbm(d*.34) - .5, pulp = fbm(d*.045 + 7.) - .5, c = crease(d);
  float fold = -1.5*exp(-c*c/9.) + .9*exp(-abs(c)/46.);
  return fib*3.4 + tooth*1.7 + pulp*3.2 + fold;
}
void main(){
  vec2 uv = vec2(vUv.x, 1. - vUv.y), d = (uv*uRes - uOrg)/uU, e = vec2(.8, 0.);
  vec2 uvx = vec2(e.x*uU/uRes.x, 0.), uvy = vec2(0., e.x*uU/uRes.y);
  float sx = relief(d + e.xy, uv + uvx) - relief(d - e.xy, uv - uvx);
  float sy = relief(d + e.yx, uv + uvy) - relief(d - e.yx, uv - uvy);
  float lit = 1. + clamp(dot(vec2(sx, sy), vec2(.55, .5))*.074, -.20, .16);   // 斜光扫过纸面
  float cloud = fbm(d*.0062 + 2.3) - .5, mottle = fbm(d*.05) - .5;
  vec3 alb = vec3(.905, .912, .908);
  alb *= 1. + cloud*.075 + mottle*.035;
  alb = mix(alb, alb*vec3(1.02, .992, .945), smoothstep(-.08, .3, cloud)*.6);          // 旧纸泛起的一点暖
  float speck = smoothstep(.985, 1., noise(d*.21 + 40.)); alb *= 1. - speck*vec3(.10, .12, .14);
  float c = crease(d); alb *= 1. - .035*exp(-c*c/5.);
  float ink = texture(uInk, uv).r;
  ink *= .90 + .16*(fbm(d*.6) - .5) + .10*(texture(uFib, uv).r - .5);                    // 墨吃进纸里,不是印死的
  o = vec4(alb*lit, ink);
}`;

/* 纸的失焦版:墨糊得多,纤维糊得少 */
export const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o; uniform sampler2D uSrc; uniform vec2 uDir; uniform vec2 uSigma;
void main(){
  vec4 s = vec4(0.); vec2 w = vec2(0.);
  for (int i = -18; i <= 18; i++) {
    float x = float(i)/18.*2.6; vec4 t = texture(uSrc, vUv + uDir*x*uSigma.y);
    vec4 t2 = texture(uSrc, vUv + uDir*x*uSigma.x); float g = exp(-.5*x*x);
    s += vec4(t2.rgb, t.a)*g; w += g;
  }
  o = vec4(s.rgb/w.x, s.a/w.y);
}`;

/* ── 成像 ── */
export const MAIN_FS = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
${FIELD}
uniform sampler2D uSharp, uSoft, uCaust; uniform float uTime, uU; uniform vec2 uOrg;
uniform float uInvScale;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }

vec2 uvOf(vec2 p){ return vec2(p.x/uRes.x, 1. - p.y/uRes.y); }

float caustic(vec2 p){
  float r = uDrop.z*.034, s = 0., w = 0.;
  for (int i = 0; i < 13; i++) {
    float a = float(i)*2.39996, l = sqrt(float(i)/13.); vec2 k = vec2(cos(a), sin(a))*l;
    float g = exp(-1.6*l*l); s += texture(uCaust, uvOf(p + k*r)).r*g; w += g;
  }
  return s/w*uInvScale;
}
// 窗格落在纸上的晨光,边缘很软
float dawn(vec2 p){
  vec2 d = (p - uOrg)/uU;
  float a = d.x*.86 + d.y*.51, b = -d.x*.51 + d.y*.86;
  a += 12.*sin(b*.004 + uTime*.05);
  float pane = smoothstep(210., 420., a)*(1. - smoothstep(1060., 1420., a));
  float bar = 1. - .52*exp(-pow((a - 742.)/44., 2.));
  float cross = 1. - .34*exp(-pow((b - 96.)/38., 2.));
  float mist = .90 + .20*noise(d*.0021 + vec2(uTime*.018, -uTime*.011));
  return (.30 + .70*pane*bar*cross)*mist;
}
vec3 light(vec2 p, float caust, float ao){
  vec3 sky = vec3(.628, .680, .722);
  vec3 sun = vec3(.338, .302, .240);
  return sky*ao + sun*dawn(p)*caust;
}
// 水面映见的房间:左上一扇窗,其余是雾
vec3 room(vec3 r){
  float up = smoothstep(-.15, .9, r.z);
  vec3 c = mix(vec3(.50, .55, .59), vec3(.86, .92, .97), up);
  if (r.z > .02) {
    vec2 a = r.xy/r.z, rad = normalize(L.xy);
    vec2 e = vec2(dot(a, rad) - 1.86, dot(a, vec2(-rad.y, rad.x)) + .10);   // 沿半径、沿弧:窗的长边顺着水面弯
    vec2 q = abs(e) - vec2(.34, .56);
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .12;
    float win = 1. - smoothstep(-.17, .13, d);
    win *= (1. - .62*exp(-pow((e.y + .06)/.062, 2.)))*(1. - .28*exp(-pow((e.x - .05)/.06, 2.)));   // 糊掉的窗棂
    win *= mix(.72, 1.12, smoothstep(-.6, .6, e.x));
    c += vec3(1., .985, .955)*(win*34. + 3.2*exp(-max(d, 0.)*2.6));
  }
  return c;
}
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y)*uRes;
  vec2 f = field(p); float R = uDrop.z;
  float inside = 1. - smoothstep(-.8, .8, f.x);

  // 水滴外:失焦的纸
  vec3 col = vec3(0.);
  if (inside < 1.) {
    vec4 t = texture(uSoft, uvOf(p));
    float od = max(f.x, 0.), ao = 1. - .17*exp(-od/(.07*f.y)) - .035*exp(-od/(.30*f.y));
    vec3 E = light(p, od < R*1.1 ? caustic(p) : 1., ao);
    col = t.rgb*mix(vec3(1.), vec3(.36, .41, .48), t.a*.74)*E;
  }
  // 水滴里:一条视线折进去,落在纸上
  if (inside > 0.) {
    float h; vec3 N = surface(p, max(1., R*.006), h);
    float gap = h*1.9;
    vec3 tr = refract(vec3(0., 0., -1.), N, 1./1.324), tg = refract(vec3(0., 0., -1.), N, 1./1.333), tb = refract(vec3(0., 0., -1.), N, 1./1.344);
    vec2 qr = p + tr.xy/-tr.z*gap, qg = p + tg.xy/-tg.z*gap, qb = p + tb.xy/-tb.z*gap;
    vec4 a = texture(uSharp, uvOf(qr)), b = texture(uSharp, uvOf(qg)), c = texture(uSharp, uvOf(qb));
    vec3 alb = vec3(a.r, b.g, c.b), ink = vec3(a.a, b.a, c.a);
    alb = pow(alb, vec3(1.22, 1.18, 1.14));              // 湿纸更深、更透
    vec3 E = light(qg, caustic(qg), .93);
    vec3 wet = alb*mix(vec3(1.), vec3(.105, .135, .185), ink*.96)*E;
    wet *= exp(-h/R*vec3(.085, .040, .030));             // 水自己的一点点青
    float cf = 1. - clamp(N.z, 0., 1.), F = .02 + .98*cf*cf*cf*cf*cf;
    vec3 refl = room(reflect(vec3(0., 0., -1.), N));
    vec3 drop = wet*(1. - F) + refl*F;
    col = mix(col, drop, inside);
  }
  // 显影:高光缓缓压住,留一层极细的颗粒
  col = mix(col, 1. - exp(-(col - .84)/.16)*.16, step(.84, col));
  float g = hash(p + fract(uTime)*61.) + hash(p*1.7 + 9. + fract(uTime)*37.) - 1.;
  col += g*.011;
  o = vec4(clamp(col, 0., 1.), 1.);
}`;
