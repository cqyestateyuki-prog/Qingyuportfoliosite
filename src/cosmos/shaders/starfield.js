/**
 * 星空 shader — 有远近的星野
 * - 大小按幂律分布:绝大多数是星尘,只有几颗亮星(带十字星芒)
 * - 一部分星星聚在银河带上(位置和 nebula.js 的银河一致)
 * - uRem:首页月亮拉远时 1 → 0,近处的星从画面外收回来;uSpeed 把它们拉成光丝
 */

export const starfieldVertex = /* glsl */ `
attribute vec2 position;  // 普通星:clip 坐标;银河星:x = clip x, y = 离银河中线的距离
attribute vec4 aSeed;     // x 大小  y 闪烁  z 颜色  w 是否在银河上

uniform float uTime, uDpr, uScroll, uRem, uSpeed, uArc, uFocus;
uniform vec3 uPulse;
uniform vec2 uScale, uMouse;

varying float vLight, vTint, vSpike, vStretch;
varying vec2 vDir;

void main() {
  vec2 unit = uScale * 1.1;
  vec2 pos = position;
  float big = pow(aSeed.x, 9.0);          // 0 星尘 → 1 亮星
  float near = 0.06 + 0.5 * aSeed.x * aSeed.x + 0.44 * big;
  if (aSeed.w > 0.5) {
    float x = position.x * unit.x;
    pos.y = (x * 0.5 - 0.12 + position.y) / unit.y - uScroll * 1.45;
  } else {
    // 滚动视差:远星动得慢,近星动得快;wrap 保持满天
    pos.y += uScroll * 0.5 * (0.3 + near);
    pos.y = mod(pos.y + 1.15, 2.3) - 1.15;
  }
  vec2 sq = pos * unit;
  sq -= (uMouse - 0.5) * near * 0.16;      // 鼠标视差
  vec2 dir = sq - vec2(0.25, 0.1);
  sq = vec2(0.25, 0.1) + dir * exp(uRem * near * 2.4);

  // 光标附近的星亮起来;指着能点的东西时再靠过来一点
  vec2 md = sq - (uMouse - 0.5) * 2.0 * unit;
  float lit = exp(-dot(md, md) * mix(26.0, 15.0, uFocus));
  sq -= md * lit * (0.06 + 0.3 * uFocus) * (0.4 + 0.6 * near);
  // 点击:一圈波纹从星空里荡开
  vec2 pd = sq - (uPulse.xy - 0.5) * 2.0 * unit;
  float pr = length(pd), wave = uPulse.z < 1.6 ? exp(-pow((pr - uPulse.z * 0.85) * 9.0, 2.0)) * pow(1.0 - uPulse.z / 1.6, 1.5) : 0.0;
  sq += pd / max(pr, 0.02) * wave * 0.055;
  float glint = lit * (0.45 + 0.75 * uFocus) + wave * 1.3;

  float tw = 0.5 + 0.5 * sin(uTime * (0.4 + aSeed.y * 1.8) + aSeed.y * 43.0);
  vSpike = smoothstep(0.62, 0.8, big);
  vStretch = clamp(uSpeed * near * 1.5 * min(length(dir), 1.2), 0.0, 1.0);
  vDir = normalize(dir + 1e-4) * vec2(1.0, -1.0);
  vTint = aSeed.z;
  vLight = mix(0.3 + 0.55 * aSeed.x, 1.0, big) * mix(1.0, 0.45 + 0.55 * tw, 0.35 + 0.65 * aSeed.y);
  if (aSeed.w > 0.5) vLight *= 0.85 - 0.45 * uArc;

  vLight = vLight * (1.0 + glint) + glint * 0.25;
  float size = (1.15 + 1.3 * aSeed.x * aSeed.x + 3.2 * big) * (1.0 + 0.55 * min(glint, 1.6) * (1.0 - vSpike));
  size = mix(size, 26.0 + 16.0 * aSeed.y, vSpike) * (1.0 + 0.12 * tw);
  gl_Position = vec4(sq / unit, 0.0, 1.0);
  gl_PointSize = max(size, vStretch * 46.0) * uDpr;
  vStretch *= step(size, vStretch * 46.0);
}
`;

export const starfieldFragment = /* glsl */ `
precision highp float;

uniform float uStarAlpha;

varying float vLight, vTint, vSpike, vStretch;
varying vec2 vDir;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d), a;
  if (vStretch > 0.0) {
    // 拉远时的光丝
    float along = dot(d, vDir), side = abs(dot(d, vec2(-vDir.y, vDir.x)));
    a = smoothstep(0.03, 0.0, side) * smoothstep(0.5, 0.0, abs(along)) * 0.8;
  } else if (vSpike > 0.0) {
    // 亮星:核 + 柔光 + 十字星芒
    vec2 q = abs(d);
    float fade = smoothstep(0.5, 0.0, r);
    float cross_ = exp(-q.y * 95.0) * exp(-q.x * 9.0) + exp(-q.x * 95.0) * exp(-q.y * 9.0);
    a = (exp(-r * r * 900.0) + exp(-r * 13.0) * 0.28 + cross_ * 0.55) * fade;
  } else {
    a = smoothstep(0.5, 0.0, r);
    a *= a;
  }
  // 冷白、淡紫,少数暖金
  vec3 col = mix(vec3(0.95, 0.94, 1.0), vec3(0.76, 0.7, 1.0), smoothstep(0.3, 0.7, vTint));
  col = mix(col, vec3(1.0, 0.86, 0.68), smoothstep(0.86, 0.92, vTint));
  gl_FragColor = vec4(col, min(a * vLight, 1.0) * uStarAlpha);
}
`;
