/**
 * NebulaLayer — 全屏星云流体(域扭曲 fbm)
 */

import { Program, Mesh, Triangle, RenderTarget } from 'ogl';
import { nebulaVertex, nebulaFragment } from '../shaders/nebula';
import { NIGHT } from '../palettes';

// 星云很柔,半分辨率画看不出差别,像素量只有四分之一;颗粒单独在全分辨率加
const SCALE = 0.5;
const blitFragment = `precision highp float;
uniform sampler2D tMap;uniform float uTime,uLife;uniform vec2 uScale;uniform vec4 uMeteor;varying vec2 vUv;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture2D(tMap,vUv).rgb;
 if(uLife>0.){vec2 p=(vUv-.5)*uScale*2.2-uMeteor.xy;float s=dot(p,uMeteor.zw),d=length(p-uMeteor.zw*clamp(s,-.62,0.)),k=clamp(1.+s/.62,0.,1.);
  c+=vec3(.93,.9,1.)*(exp(-d*d*mix(90000.,26000.,k))*k*k+exp(-dot(p,p)*1400.)*.5)*uLife;}
 c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.028;gl_FragColor=vec4(c,1.);}`;

export default class NebulaLayer {
  constructor(gl, config) {
    const geometry = new Triangle(gl);
    this.program = new Program(gl, {
      vertex: nebulaVertex,
      fragment: nebulaFragment(config.octaves || 4),
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [1, 1] },
        uMouse: { value: [0.5, 0.5] },
        uMouseVel: { value: [0, 0] },
        uScroll: { value: 0 },
        uDayness: { value: 0 },
        uArc: { value: 1 },
        uRem: { value: 0 },
        uColA: { value: [...NIGHT.colA] },
        uColB: { value: [...NIGHT.colB] },
        uColC: { value: [...NIGHT.colC] },
        uColD: { value: [...NIGHT.colD] },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.mesh = new Mesh(gl, { geometry, program: this.program });
    this.gl = gl;
    this.target = new RenderTarget(gl, { width: 2, height: 2, depth: false });
    this.blit = new Program(gl, {
      vertex: nebulaVertex,
      fragment: blitFragment,
      uniforms: {
        tMap: { value: this.target.texture },
        uTime: { value: 0 },
        uLife: { value: 0 },
        uScale: { value: [1, 1] },
        uMeteor: { value: [0, 0, 1, 0] },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.screen = new Mesh(gl, { geometry, program: this.blit });
    this.nextMeteor = 7;
  }

  render(renderer) {
    renderer.render({ scene: this.mesh, target: this.target });
    renderer.render({ scene: this.screen, clear: true });
  }

  // 流星:隔 7–15 秒一颗,从上半边斜着划下来
  meteor(state) {
    const u = this.blit.uniforms;
    const [sx, sy] = state.aspect >= 1 ? [state.aspect, 1] : [1, 1 / state.aspect];
    u.uScale.value = [sx, sy];
    if (state.time > this.nextMeteor) {
      const a = -0.45 - Math.random() * 0.35;
      const side = Math.random() < 0.5 ? 1 : -1;
      this.shot = { t0: state.time, x: -side * sx * (0.2 + Math.random() * 0.7), y: sy * (0.65 + Math.random() * 0.45), dx: Math.cos(a) * side, dy: Math.sin(a) };
      this.nextMeteor = state.time + 7 + Math.random() * 8;
    }
    const k = this.shot ? (state.time - this.shot.t0) / 1.1 : 1;
    u.uLife.value = k < 1 ? Math.sin(Math.PI * Math.sqrt(k)) * (1 - state.dayness) : 0;
    if (k < 1) {
      const { x, y, dx, dy } = this.shot;
      u.uMeteor.value = [x + dx * k * 1.7, y + dy * k * 1.7, dx, dy];
    }
  }

  update(state) {
    this.blit.uniforms.uTime.value = state.time;
    this.meteor(state);
    const u = this.program.uniforms;
    u.uTime.value = state.time;
    u.uMouse.value = state.mouseUv;
    u.uMouseVel.value = state.mouseVel;
    u.uScroll.value = state.scroll;
    u.uDayness.value = state.dayness;
    u.uArc.value = state.arc;
    u.uRem.value = state.rem;
    u.uColA.value = state.palette.colA;
    u.uColB.value = state.palette.colB;
    u.uColC.value = state.palette.colC;
    u.uColD.value = state.palette.colD;
  }

  resize(w, h) {
    this.program.uniforms.uResolution.value = [w, h];
    const { width, height } = this.gl.canvas;
    this.target.setSize(Math.max(2, Math.round(width * SCALE)), Math.max(2, Math.round(height * SCALE)));
  }

  dispose() {
    this.mesh.geometry.remove();
    this.program.remove();
    this.blit.remove();
  }
}
