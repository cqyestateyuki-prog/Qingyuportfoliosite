/**
 * moonEngine — 首页月亮(原生 WebGL,透明画布,叠在全站星空上)
 *
 * 开场一道大月牙 → 拉远成一轮月亮 → 月光扫过,照出作品封面。
 * 没人碰时月亮慢慢左右转,露出边上被切掉的内容;鼠标放上去就停正。
 * 贴图是带边距的方图:圆形可见区只占中间 80%,四周留给转动。
 */
import { uploadTexture } from '../../utils/uploadTexture';
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 R,C,L,wA,wB;uniform float T,K,rad,S,H,N,G,Z;uniform sampler2D A,B;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*noise(p);p=r*p*2.+13.7;a*=.5;}return v;}
vec2 at(vec2 s,vec2 w,float z){vec2 t=.5+.4*(s*(1.02-.075*Z)+L*.055*z+w*(.7+.3*z));t.y=1.-t.y;return t;}
void main(){
 vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 sc=as>=1.?vec2(as,1.):vec2(1.,1./as);
 vec2 p=(uv-.5)*sc*2.2,d=(p-C)/rad;float e=length(d),px=2.2/min(R.x,R.y)/rad;
 float sur=smoothstep(.35,1.,K);vec2 ld=normalize(L+1e-4);vec4 o=vec4(0.);
 if(sur>0.&&e<1.+px*2.){
  float z=sqrt(max(0.,1.-e*e));vec3 n=vec3(d,z);
  vec2 s=d*mix(1.,asin(min(e,1.))/max(e,1e-3)/1.5708,.4);
  // 阴影像月相一样扫过:左边是新的,右边是旧的
  float w=sqrt(max(1e-3,1.-d.y*d.y)),x=d.x/w,b=1.75-3.5*S;
  float nw=smoothstep(b-.02,b+.02,x),band=smoothstep(.06,.5,abs(x-b));
  band=mix(1.,band,step(.0005,S)*step(S,.9995));
  vec3 im=mix(texture2D(A,at(s,wA,z),-.75).rgb,texture2D(B,at(s,wB,z),-.75).rgb,nw);
  float on=mix(H,1.,nw),rock=S<.9995||H<1.?fbm(d*4.+4.):.5;
  vec3 dark=mix(mix(vec3(.05,.036,.12),vec3(.17,.13,.32),rock),mix(vec3(.72,.68,.89),vec3(.9,.88,.98),rock),N)*(.55+.45*z);
  float li=smoothstep(-.32,.62,dot(n,normalize(vec3(L*.8,.8))));
  vec3 lit=pow(im,vec3(1.12))*mix(vec3(.86,.83,.97),vec3(.96,.95,1.),li);
  lit*=.55+.45*pow(z,.4);
  vec3 mo=mix(dark,lit,mix(.86,1.,li)*band*on);
  mo+=vec3(.55,.48,.95)*pow(1.-z,3.)*(.10+.5*smoothstep(-.2,.9,dot(normalize(d+1e-4),ld)))*(1.-.6*N)*(1.+1.1*Z);
  float mask=smoothstep(1.+px,1.-px,e)*sur;o=vec4(clamp(mo,0.,1.)*mask,mask);
 }
 float dl=abs(e-1.)*rad;
 if(dl>.75&&e>1.){gl_FragColor=vec4(0.);return;}
 float an=smoothstep(-.15,1.,dot(normalize(d+1e-4),ld));
 float tb=smoothstep(2.,.1,abs(p.x-C.x))*step(p.y,C.y),tip=mix(tb,an,smoothstep(0.,.5,K));
 if(as>=1.)tip*=mix(1.,smoothstep(-.7,.15,p.x),smoothstep(.02,.2,K)*(1.-smoothstep(.8,1.,K)));
 // 月牙从正中往两边亮起来;外缘利落,光往里面散
 tip*=mix(smoothstep(G*3.4,G*3.4-.9,abs(p.x-C.x)),1.,K);
 float g=(exp(-dl*dl*mix(e>1.?1500.:mix(520.,52.,tb),e>1.?620.:2600.,K))*mix(1.,.95,K)+exp(-dl*dl*mix(11.,26.,K))*mix(.24,.34,K)*mix(1.,step(1.,e)*.75+.25,sur))*tip*(.86+.14*sin(T*.4))*(1.+.35*Z);
 g+=(hash(gl_FragCoord.xy)-.5)*.012*step(.004,g);g=max(g,0.);
 vec3 gn=vec3(.855,.835,.955)*g;
 vec4 night=vec4(o.rgb+gn,max(o.a,clamp(gn.b,0.,1.)));
 float gd=clamp(g*.72,0.,.9);
 float da=gd*(1.-o.a*.55);vec4 day=vec4(o.rgb*(1.-da)+vec3(.6,.53,.93)*da,o.a*(1.-da)+da);
 gl_FragColor=clamp(mix(night,day,N),0.,1.);
}`;
const PV = `attribute vec4 a;uniform vec2 C,sc,L;uniform float rad,K,T,D;varying float o;
void main(){float th=a.x*6.28318+T*.012;vec2 ring=C+vec2(cos(th),sin(th))*rad*(1.012+a.y*a.y*.16);
 vec2 free=vec2(a.x*2.-1.,a.w*2.-1.)*sc*1.15+.03*vec2(sin(T*.3+a.z*20.),cos(T*.25+a.z*31.));
 float k=smoothstep(a.z*.45,.55+a.z*.45,K);vec2 q=mix(free,ring,k);
 float an=smoothstep(-.35,1.,dot(normalize(ring-C),normalize(L+1e-4)));
 o=mix(.22,(.12+.88*an)*(1.-.75*a.y),k)*(.7+.3*sin(T*(1.+a.z)+a.w*50.));
 gl_Position=vec4(q/(sc*1.1),0.,1.);gl_PointSize=D*(1.+1.5*a.w*a.w);}`;
const PF = 'precision mediump float;uniform float N;varying float o;void main(){float d=length(gl_PointCoord-.5),k=o*smoothstep(.5,.15,d);gl_FragColor=vec4(mix(vec3(.93,.9,1.),vec3(.55,.48,.88),N)*k,k);}';

const HOLD = 8; // 每个作品停多久:够它从一侧慢慢转到另一侧
const TURN = 28; // 转一个来回的秒数,像星球自转那样慢
const ENTER = -4.2; // 新作品从偏一侧开始,停留时间里匀速转过正面
const SWAY = [0.12, 0.04];
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2);
const mix = (a, b, k) => a + (b - a) * k;

/** stay = 停在这一张时,鼠标在月亮里移动不换图(上面有小星球要点)。返回 null = 没有 WebGL,由组件给静态图 */
export function createMoon({ host, images, stay = -1, still, quick, day, onChange, onLayout, onTravel }) {
  // 画布每次新建:StrictMode 会挂载两次,释放过的 GL 上下文不能复用
  const cv = document.createElement('canvas');
  const opts = { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' };
  const gl2 = cv.getContext('webgl2', opts);
  const gl = gl2 || cv.getContext('webgl', opts);
  if (!gl) return null;
  cv.style.opacity = 0;
  host.append(cv);

  const program = (v, f) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    });
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.warn('[moon]', gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) };
  };
  const buffer = (data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return b;
  };
  const moonP = program(VS, FS);
  const dotsP = program(PV, PF);
  const count = window.innerWidth < 760 ? 900 : 2600;
  const quad = buffer([-1, -1, 3, -1, -1, 3]);
  const points = buffer(Array.from({ length: count * 4 }, Math.random));
  gl.enableVertexAttribArray(0);

  const tex = images.map(() => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 14, 45, 255]));
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    return t;
  });

  let dead = false;
  const ready = [];
  const jobs = [];
  const load = (i) => (jobs[i] ??= fetchImage(i)); // 每张只传一次;鼠标指到哪张就先传哪张
  const fetchImage = async (i) => {
    if (gl2) {
      if (!await uploadTexture(gl, tex[i], images[i], () => dead)) return;
    } else {
      // 老的 WebGL1 只认 2 的次方,缩到 2048
      const im = new Image();
      im.src = images[i];
      await im.decode();
      const small = Object.assign(document.createElement('canvas'), { width: 2048, height: 2048 });
      small.getContext('2d').drawImage(im, 0, 0, 2048, 2048);
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, small);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    const x = gl.getExtension('EXT_texture_filter_anisotropic');
    if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    ready[i] = true;
  };

  const n = images.length;
  let W, Hh, dpr, sc, moon, phone;
  let cap = 2, slow = 0, lastK = -1;
  let cur = -1, from = 0, to = 0, s = 1, first = true, next = null, touched = false, over = false;
  let time = quick ? 2 : 0, armed = false, last = 0, held = 0, raf = 0, visible = true;
  let dayNow = day, dayTo = day, amp = 0, zoom = 0, phaseA = 0, phaseB = 0;
  const light = [-0.55, 0.6], lightTo = [-0.55, 0.6];

  const place = () => {
    if (moon && !host.clientWidth) return; // 离开页面时画布已摘下
    W = host.clientWidth; Hh = host.clientHeight; phone = W <= 760;
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    const as = W / Hh; sc = as >= 1 ? [as, 1] : [1, 1 / as];
    const u = 2.2 / Math.min(W, Hh);
    const r = phone ? Math.min(W * 0.43, Hh * 0.2) : Math.min(Hh * 0.375, W * 0.238);
    const x = phone ? W / 2 : W * 0.655, y = phone ? 78 + r : Hh * 0.475;
    moon = { R: r, x, y, r: r * u, c: [(x - W / 2) * u, (Hh / 2 - y) * u] };
    onLayout(moon);
  };

  const sway = (ph) => {
    const a = (ph / TURN) * Math.PI * 2;
    return [-Math.sin(a) * SWAY[0] * amp, Math.sin(a * 0.5) * SWAY[1] * amp];
  };
  const draw = () => {
    const k = still ? 1 : ease(clamp((time - 1.5) / 2));
    if (k !== lastK) { lastK = k; onTravel(1 - k); } // 告诉星空拉远到哪了
    const big = phone ? [0, 2] : [0.32, 1.5];
    const c = [mix(big[0], moon.c[0], k), mix(big[1], moon.c[1], k)];
    const r = Math.exp(mix(Math.log(2.3), Math.log(moon.r), k));
    const la = Math.atan2(light[1], light[0]);
    // 光从底下经右边绕到左上,不从名字上扫过去;先慢后快,拉远途中月牙一直留在画面里
    const ang = mix(-Math.PI / 2, la, k ** 2.6);
    const len = mix(1, Math.hypot(light[0], light[1]), k);
    const L = [Math.cos(ang) * len, Math.sin(ang) * len];
    gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.BLEND);
    gl.useProgram(moonP.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = moonP.u;
    gl.uniform2f(u('R'), cv.width, cv.height);
    gl.uniform2f(u('C'), ...c); gl.uniform2f(u('L'), ...L);
    gl.uniform2f(u('wA'), ...sway(phaseA)); gl.uniform2f(u('wB'), ...sway(phaseB));
    gl.uniform1f(u('G'), still ? 1 : 1 - (1 - clamp(time / 1.5)) ** 3);
    gl.uniform1f(u('T'), time); gl.uniform1f(u('K'), k); gl.uniform1f(u('rad'), r);
    gl.uniform1f(u('S'), cur < 0 ? 0 : first ? 0.2 + 0.8 * (0.5 - Math.cos(s * Math.PI) / 2) : ease(s)); gl.uniform1f(u('H'), first ? 0 : 1); gl.uniform1f(u('N'), dayNow); gl.uniform1f(u('Z'), zoom);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[to]); gl.uniform1i(u('B'), 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[from]); gl.uniform1i(u('A'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(dotsP.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    const v = dotsP.u;
    gl.uniform2f(v('C'), ...c); gl.uniform2f(v('sc'), ...sc); gl.uniform2f(v('L'), ...L);
    gl.uniform1f(v('rad'), r); gl.uniform1f(v('K'), k); gl.uniform1f(v('T'), time); gl.uniform1f(v('D'), dpr); gl.uniform1f(v('N'), dayNow);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const start = (i) => {
    phaseA = phaseB; phaseB = ENTER;
    from = cur < 0 ? i : cur; to = i; cur = i; s = 0; held = 0;
    if (still) { s = 1; first = false; from = i; draw(); }
    onChange(i);
  };
  const step = (dt) => {
    time += dt; phaseA += dt; phaseB += dt;
    const e = 1 - Math.exp(-dt * 4);
    for (let i = 0; i < 2; i++) light[i] += (lightTo[i] - light[i]) * e;
    dayNow += (dayTo - dayNow) * (1 - Math.exp(-dt * 3.5));
    amp += ((over ? 0 : 1) - amp) * (1 - Math.exp(-dt * 2.2));
    zoom += ((over && cur >= 0 ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 5));
    if (cur < 0) { if (time > 2.45 && ready[0]) start(0); /* 还在拉远就开始照亮,不空着一个黑月亮 */ return; }
    if (s < 1) {
      s = Math.min(1, s + dt / (first ? 1.9 : 1.15));
      if (s === 1) { first = false; from = to; }
      return;
    }
    if (next !== null) {
      if (next === cur) next = null;
      else if (ready[next]) { const i = next; next = null; start(i); }
      return;
    }
    if (!touched) { held += dt; if (held > HOLD && ready[(cur + 1) % n]) start((cur + 1) % n); }
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const gap = last ? now - last : 0;
    last = now;
    if (!armed) return; // 第一张图到了才开演,免得边加载边卡
    // 一直掉帧才降一档,最低 1.5,字不能糊
    if (time > 6 && cap > 1.5) {
      slow = gap > 22 ? slow + 1 : Math.max(0, slow - 0.25);
      if (slow > 45) { cap = 1.5; place(); }
    }
    step(Math.min(gap / 1000, 0.05));
    draw();
  };
  const run = () => {
    const go = visible && !document.hidden && !still && !dead;
    if (go && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const pick = (i) => { touched = true; load(i).catch(() => {}); if (still) { if (ready[i] && i !== cur) start(i); return; } next = i; };

  const move = (ev) => {
    if (ev.pointerType === 'touch') return;
    const b = host.getBoundingClientRect();
    const dx = (ev.clientX - b.left - moon.x) / moon.R, dy = (moon.y - ev.clientY + b.top) / moon.R, l = Math.hypot(dx, dy) || 1;
    lightTo[0] = (l > 1 ? dx / l : dx) * 0.85; lightTo[1] = (l > 1 ? dy / l : dy) * 0.85;
    over = l < 1;
    const works = stay < 0 ? n : n - 1;
    if (over && cur >= 0 && (next ?? cur) !== stay) pick(Math.min(works - 1, Math.floor(((dx + 1) / 2) * works)));
    else if (over && cur >= 0) touched = true;
  };
  const resize = new ResizeObserver(() => { place(); if (!raf) draw(); });
  const watch = new IntersectionObserver(([x]) => { visible = x.isIntersecting; run(); });
  place();
  resize.observe(host); watch.observe(host);
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('visibilitychange', run);

  // 第一张先到;其余等开场演完再一张张传给显卡,免得开场掉帧
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    await Promise.race([load(0), wait(2500)]);
    if (dead) return;
    draw(); // 先画一帧,把着色器编译和贴图上传的卡顿留在露面之前
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (dead) return;
    armed = true;
    cv.style.opacity = 1;
    if (still) { await load(0); start(0); } else await wait(quick ? 3000 : 5000);
    // 往显卡传一张要几十毫秒:月亮不在屏幕上就先等着,别卡到下面项目的动画
    for (let i = 1; i < n && !dead; i++) {
      while (!visible && !dead) await wait(400);
      if (!dead) await load(i);
      await wait(250);
    }
  })().catch((err) => console.warn('[moon] image', err));
  run();

  return {
    pick,
    shift: (d) => { if (cur >= 0) pick(((next ?? cur) + d + n) % n); },
    setDay: (v) => { dayTo = v; if (still) { dayNow = v; draw(); } },
    destroy: () => {
      dead = true;
      cancelAnimationFrame(raf);
      resize.disconnect(); watch.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', run);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      cv.remove();
    },
  };
}
