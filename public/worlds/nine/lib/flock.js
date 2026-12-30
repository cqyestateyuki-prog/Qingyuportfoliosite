/**
 * 会飞的小片:花瓣、书页、沙。每一片是一块带弧度的小网格,位置由网页实时算,
 * 用底图的深度做遮挡,所以能从柱子和人的后面飞过去。
 */
export class Flock {
  /** warp: 顶点着色器里改 P0(位置)、N0(法线)的一小段,让每一片自己弯 */
  /** mesh: {pos:[x,y,z,...], uv:[u,v,...], idx:[...]};paint: 着色器里的 vec4 paint(vec3 n, vec3 V, vec2 uv) */
  constructor(R, max, mesh, paint, { bias = 0.02, uniforms = '', warp = '' } = {}) {
    const { gl, HEAD, LIB } = R; this.R = R; this.max = max; this.n = 0; this.data = new Float32Array(max * 12);
    const io = 'vec3 vN,vP; %s vec2 vU; %s vec4 vK; %s vec2 vC; %s float vD;';
    this.p = R.prog(HEAD + LIB + `layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; layout(location=2) in vec3 aN; layout(location=3) in vec4 iP; layout(location=4) in vec4 iR; layout(location=5) in vec4 iK;
uniform mat4 uPV; out ${io.replace(/%s/g, 'out')}
mat3 rotA(vec3 a,float t){ float c=cos(t),s=sin(t); vec3 k=a*(1.-c); return mat3(k.x*a+vec3(c,a.z*s,-a.y*s),k.y*a+vec3(-a.z*s,c,a.x*s),k.z*a+vec3(a.y*s,-a.x*s,c)); }
void main(){ mat3 M=rotA(normalize(iR.xyz),iR.w); vec3 P0=aP,N0=aN; ${warp} vec3 w=iP.xyz+M*P0*iP.w; vN=M*N0; vP=w; vU=aU; vK=iK; vD=length(w-uEye); gl_Position=uPV*vec4(w,1.); vC=uView.xy+(gl_Position.xy/gl_Position.w*vec2(.5,-.5)+.5)*uView.zw; vC*=gl_Position.w; vK.w=gl_Position.w; }`,
    HEAD + LIB + `in ${io.replace(/%s/g, 'in')} out vec4 o; ${uniforms}
${paint}
void main(){ vec2 uv=vC/vK.w; if(vD>dist(uv)+${bias.toFixed(3)}*vD) discard; vec3 V=normalize(uEye-vP),n=normalize(vN); if(dot(n,V)<0.) n=-n; vec4 c=paint(n,V,vU); c.a*=vK.x; if(c.a<.004) discard; o=vec4(c.rgb*c.a,c.a); }`);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const buf = (loc, size, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
    const nrm = new Float32Array(mesh.pos.length); for (let i = 0; i < mesh.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => mesh.idx[i + k] * 3), P = mesh.pos, e = [0, 1, 2].map((k) => P[b + k] - P[a + k]), f = [0, 1, 2].map((k) => P[c + k] - P[a + k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nrm[v + k] += n[k]; }
    buf(0, 3, mesh.pos); buf(1, 2, mesh.uv); buf(2, 3, nrm);
    this.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(3 + k); gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(3 + k, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.idx), gl.STATIC_DRAW); this.count = mesh.idx.length; gl.bindVertexArray(null);
  }
  begin() { this.n = 0; }
  /** 位置、大小、转轴、角度、透明度、两个自定参数 */
  put(x, y, z, size, ax, ay, az, ang, alpha, a = 0, b = 0) { if (this.n >= this.max) return; const d = this.data, i = this.n++ * 12; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = size; d[i + 4] = ax; d[i + 5] = ay; d[i + 6] = az; d[i + 7] = ang; d[i + 8] = alpha; d[i + 9] = a; d[i + 10] = b; }
  draw(set) { if (!this.n) return; const { R } = this, { gl } = R; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.n * 12)); const u = R.bind(this.p); set?.(u); gl.drawElementsInstanced(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0, this.n); gl.bindVertexArray(null); }
}
/** 一块 nx×ny 的薄片,shape(u,v)→[x,y,z] */
export function sheet(nx, ny, shape) {
  const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { pos.push(...shape(i / nx, j / ny)); uv.push(i / nx, j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } return { pos, uv, idx };
}
/** 蒙版:在底图坐标里记住哪儿被碰过。每帧跑一遍 step 着色器(读上一帧,写下一帧) */
export class Memory {
  constructor(R, w, h, body, uniforms = '') {
    const { gl, HEAD, LIB } = R; this.R = R; this.w = w; this.h = h; this.k = 0;
    this.p = R.prog(HEAD + `out vec2 vS; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vS=p; gl_Position=vec4(p*2.-1.,0.,1.); }`, HEAD + LIB + `in vec2 vS; out vec4 o; uniform sampler2D uOld; ${uniforms} void main(){ vec2 uv=vS; vec4 old=texture(uOld,uv); ${body} }`);
    this.t = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  get tex() { return this.t[this.k].t; }
  step(set) { const { R, p } = this, { gl } = R, o = this.t[this.k], n = this.t[this.k = 1 - this.k]; gl.bindFramebuffer(gl.FRAMEBUFFER, n.f); gl.viewport(0, 0, this.w, this.h); gl.disable(gl.BLEND); gl.bindVertexArray(R.empty); const u = R.bind(p); R.tex(u.uOld, o.t); set?.(u); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
}
