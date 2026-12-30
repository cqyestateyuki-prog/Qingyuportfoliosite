/**
 * StarfieldLayer — 有远近的星空:星尘、银河星、几颗亮星
 */

import { Program, Mesh, Geometry } from 'ogl';
import { starfieldVertex, starfieldFragment } from '../shaders/starfield';

export default class StarfieldLayer {
  constructor(gl, config) {
    const count = config.starCount;
    const position = new Float32Array(count * 2);
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const river = i < count * 0.42; // 这些聚在银河上,越靠中线越密
      position[i * 2] = (Math.random() * 2 - 1) * 1.15;
      position[i * 2 + 1] = river
        ? (Math.random() + Math.random() + Math.random() - 1.5) * 0.5
        : (Math.random() * 2 - 1) * 1.15;
      // 银河里只放细星,亮星散在别处
      seed.set([Math.random() * (river ? 0.88 : 1), Math.random(), Math.random(), river ? 1 : 0], i * 4);
    }

    const geometry = new Geometry(gl, {
      position: { size: 2, data: position },
      aSeed: { size: 4, data: seed },
    });

    this.program = new Program(gl, {
      vertex: starfieldVertex,
      fragment: starfieldFragment,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: Math.min(window.devicePixelRatio || 1, config.dprCap) },
        uScroll: { value: 0 },
        uStarAlpha: { value: 1 },
        uScale: { value: [1, 1] },
        uMouse: { value: [0.5, 0.5] },
        uRem: { value: 0 },
        uFocus: { value: 0 },
        uPulse: { value: [0.5, 0.5, 9] },
        uSpeed: { value: 0 },
        uArc: { value: 1 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    // 加色混合:星光叠加发亮
    this.program.setBlendFunc(gl.SRC_ALPHA, gl.ONE);

    this.mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program: this.program });
  }

  update(state) {
    const u = this.program.uniforms;
    u.uTime.value = state.time;
    u.uScroll.value = state.scroll;
    u.uStarAlpha.value = state.palette.starAlpha;
    u.uScale.value = state.aspect >= 1 ? [state.aspect, 1] : [1, 1 / state.aspect];
    u.uMouse.value = state.mouseUv;
    u.uRem.value = state.rem;
    u.uFocus.value = state.focus;
    u.uPulse.value = [state.pulse[0], state.pulse[1], state.pulseAge];
    u.uSpeed.value = state.remSpeed;
    u.uArc.value = state.arc;
  }

  dispose() {
    this.mesh.geometry.remove();
    this.program.remove();
  }
}
