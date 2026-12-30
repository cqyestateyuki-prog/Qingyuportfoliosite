/**
 * ElarisOpening — 伊拉里斯首图,实时画的
 * 底图分三层(没雾、有雾、远近),船是 64 个划桨姿势。雾在岛和字之间飘,水往镜头这边流。
 * 滑出屏幕就停;系统设了"减少动态"就只画一张。
 */
import { useEffect, useRef, useState } from 'react'
import { STAR, STAR_ZH, TITLE, TITLE_BOX, TITLE_ZH, TITLE_ZH_BOX } from '../../data/elarisTitle'

const DIR = '/media/projects/elaris/opening/'
const STROKE = 3.1 // 划一下几秒

const VS = `#version 300 es
out vec2 v; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0.,1.); }`

const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uC,uF,uD,uB,uN,uT; uniform float t,uPh,uIn; uniform vec4 uV; uniform vec2 uPar;
const float HZ=.5534, EYE=17., KX=1.2, KY=.675; const vec2 BOAT=vec2(-10.,74.), DIRB=vec2(-.2221,.975);
float N(vec2 p){ return texture(uN,p).r; }
float fbm(vec2 p){ return N(p)*.55+N(p*2.03+.37)*.29+N(p*4.1+.71)*.16; }
vec2 pj(vec3 p){ return vec2(.5+p.x/(KX*p.z),HZ+(EYE-p.y)/(KY*p.z)); }
vec4 cell(float f,float side,vec2 q){ f=mod(f,64.); vec2 c=vec2(mod(f,8.)+side*8.,floor(f/8.)); return texture(uB,(c+clamp(q,.01,.99))/vec2(16.,8.)); }
vec4 boat(float side,vec2 q){ float f=uPh*64.; return mix(cell(floor(f),side,q),cell(floor(f)+1.,side,q),fract(f)); }
void main(){
  vec2 uv=uV.xy+v*uV.zw; vec3 D=texture(uD,uv).rgb; float dist=8.*exp2(6.*D.r);
  uv=clamp(uv+uPar*min(60./dist,1.),vec2(.001),vec2(.999)); D=texture(uD,uv).rgb; dist=8.*exp2(6.*D.r);
  float wet=step(.5,D.g), lit=0.; vec2 q=uv, P=vec2(0.); float rip=0.;
  float zw=EYE/(max(uv.y-HZ,.0012)*KY); P=vec2((uv.x-.5)*KX*zw,zw);
  // 水:两层波往镜头这边走,近处看得清,远处自己糊掉
  float a=N(vec2(P.x*.021+t*.004,(P.y+t*2.2)*.055)), b=N(vec2(P.x*.067-t*.011,(P.y+t*3.1)*.160)), c=N(vec2(P.x*.17+t*.02,(P.y+t*3.6)*.42));
  rip=(a-.5)*1.+(b-.5)*.8+(c-.5)*.5; float nr=clamp(70./zw,.10,1.4);
  if(wet>.5){ q=uv+vec2(((a-.5)*1.1+(b-.5)*.45)*.0046,(a-.5)*.010+(b-.5)*.006)*nr; if(texture(uD,q).g<.5) q=uv;
    float cur=N(vec2(P.x*.010+a*.10,(P.y+t*2.6)*.105)); lit=smoothstep(.56,.80,cur)*.085*min(nr,1.)+smoothstep(.62,.86,c*.6+b*.5)*.13*min(nr,1.)-smoothstep(.50,.22,cur)*.045*min(nr,1.); }
  vec3 A=texture(uC,q).rgb, F=texture(uF,q).rgb;
  // 雾:在"没雾"和"有雾"两张之间流动
  float X=(uv.x-.5)*KX*min(dist,320.); vec2 w=vec2(X*.0021-t*.0060,uv.y*.9+t*.0016); float n=fbm(w+.10*vec2(N(w*1.7+t*.002),N(w*1.3-t*.003)));
  vec3 col=mix(A,F,clamp(mix(.20,1.45,smoothstep(.34,.64,n)),0.,1.35));
  float shade=1.-smoothstep(.25,.62,dot(col,vec3(.3,.5,.2))); col+=shade*(1.-wet)*vec3(.0,-.012,.050);   // 暗部偏紫,不发灰
  col+=lit*vec3(.80,.80,1.);
  // 金线:光从下往上走
  col+=D.b*vec3(1.,.86,.48)*(.05+.30*pow(.5+.5*sin(uv.y*42.+t*1.5),6.));
  // 字:在天上,在塔和岛后面
  float sky=smoothstep(.94,.985,D.r)*(1.-wet); vec3 T=texture(uT,v).rgb; float rv=fbm(v*vec2(.9,.5)+vec2(-t*.004,.2)); float show=smoothstep(rv-.10,rv+.12,uIn*1.05-.05+(1.-v.y)*.12*uIn);
  float mist=smoothstep(.30,.53,uv.y)*smoothstep(.36,.62,fbm(vec2(uv.x*.55-t*.009,uv.y*.9+t*.002)));
  vec2 e1=vec2(1.7,0.)/1440., e2=vec2(0.,1.7)/832.; float gx=texture(uT,v+e1).r-texture(uT,v-e1).r, gy=texture(uT,v+e2).r-texture(uT,v-e2).r;
  float face=clamp(.5+gx*.55+gy*.30,0.,1.), low=smoothstep(.16,.52,uv.y);   // 光从左上来,和塔一样:左边亮,右边是紫影
  float veil=clamp(mist*.80+smoothstep(.50,.70,fbm(vec2(uv.x*.8-t*.012,uv.y*1.5+3.)))*.55*smoothstep(.10,.34,uv.y),0.,.92);
  float ink=T.r*sky*show*(1.-veil);
  vec3 glow=1.-(1.-col)*(1.-vec3(.80,.79,.86)); col=1.-(1.-col)*(1.-vec3(.34,.33,.44)*T.g*sky*show*.42*(1.-.6*veil));
  float warm=exp(-length((uv-vec2(.655,.20))*vec2(1.7778,1.))/.13), foot=smoothstep(.36,.47,uv.y);   // 塔尖的金光照到最近的字,脚底化进雾里
  col=mix(col,mix(glow,mix(vec3(1.,.99,.97),vec3(1.,.93,.70),clamp(warm*1.5,0.,.75)),.35+.4*face),ink*(1.-.25*low)*(1.-.72*foot));
  float st=T.b*show*(.90+.10*sin(t*1.3)); col=mix(col,vec3(1.,.93,.66),clamp(st,0.,1.));
  // 贴着水面飘的三层雾,各有远近,从岛和岛之间穿过去
  for(int i=0;i<3;i++){ float fi=float(i), dl=290.-fi*75.; float h=EYE-(uv.y-HZ)*KY*dl; float x=(uv.x-.5)*KX*dl; vec2 s=vec2(x*.0034-t*(.0085+.004*fi)+fi*.37,h*.010+fi*.21); float m=fbm(s+.12*N(s*1.4+t*.004)); float top=9.+22.*smoothstep(.40,.66,N(vec2(x*.0022-t*.006,fi*.3)));
    float al=smoothstep(.41,.66,m)*exp(-max(h,0.)/top)*smoothstep(-7.,1.,h)*smoothstep(dl-14.,dl+22.,dist+wet*30.); col=mix(col,mix(vec3(.73,.74,.92),vec3(.93,.93,.985),smoothstep(.45,.72,m)),al*(.62-.08*fi)); }
  // 船尾的水痕和桨尖的涟漪,跟着水往后退
  vec2 L=P-BOAT; vec2 l=vec2(dot(L,vec2(DIRB.y,-DIRB.x)),dot(L,DIRB)); float ln=0.;
  if(wet>.5&&zw<110.){ float bk=-l.y-1.9; if(bk>0.){ float wd=.05+.012*bk; for(int i=0;i<2;i++){ float k=.22+.30*float(i)+(.17+.05*float(i))*pow(bk,.82); ln+=exp(-pow((abs(l.x+.06*sin(bk*1.3-t*2.4))-k)/(wd*1.9),2.))*exp(-bk*.24)*(.20-.07*float(i))*(.55+.75*N(vec2(l.x*.2,bk*.09-t*.16))); } }
    for(int i=0;i<3;i++) for(int j=0;j<2;j++){ float age=fract(uPh-(j==0?.04:.44))*3.1+float(i)*3.1; float r=.12+.62*pow(age,.72); vec2 c0=vec2(2.05,(j==0?.95:-.5)-age*1.25); float d=length(vec2(abs(l.x)-c0.x,l.y-c0.y)); float wd=.045+.022*age; ln+=(exp(-pow((d-r)/wd,2.))+.5*exp(-pow((d-r*.55)/wd,2.)))*(j==0?.24:.34)*pow(max(0.,1.-age/9.3),2.); } }
  col+=ln*vec3(.60,.60,.70);
  // 船:先倒影,再船。人一用力,船往前送一点
  float sg=sin((uPh-.36)*6.2832), bob=sin(uPh*6.2832-.9)*.00035+sin(t*.7)*.00025; vec2 sz=vec2(.1,.125), o0=vec2(.38739-.05,.88366-.0625)+vec2(-.0002*sg,-.0011*sg+bob); vec2 bq=(uv-o0)/sz;
  if(bq.x>0.&&bq.x<1.&&bq.y>0.&&bq.y<1.){ vec2 rq=bq+vec2(sin(bq.y*50.+t*2.6)*.010+rip*.05,0.)*smoothstep(.5,.8,bq.y); vec4 r=boat(1.,rq); col=mix(col,r.rgb/max(r.a,.001)*.8+vec3(.10,.10,.18),r.a*.62); vec4 s=boat(0.,bq); col=mix(col,s.rgb/max(s.a,.001),s.a); }
  vec3 lp=vec3(-10.53,1.5,76.4); vec2 e=pj(lp)+vec2(-.0002*sg,-.0011*sg+bob); vec2 g=(uv-e)*vec2(1.7778,1.); float fl=1.+.07*sin(t*1.9)+.05*sin(t*3.7+1.); col=1.-(1.-col)*(1.-clamp(vec3(1.,.93,.66)*fl*(.95*exp(-dot(g,g)/.0000045)+.30*exp(-dot(g,g)/.00016)+.13*exp(-length(g)/.030)),0.,1.));
  vec2 m=(uv-pj(vec3(-10.53,-1.5,76.4)))*vec2(1.7778,1.); m.x+=rip*.010; col+=wet*vec3(1.,.90,.60)*fl*(.34*exp(-m.x*m.x/.000010-m.y*m.y/.0011)+.07*exp(-m.x*m.x/.00035-m.y*m.y/.0040));
  o=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`

const picture = (name) => new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = DIR + name })

// 能四边接起来的噪声
function noise(n = 256) {
  const out = new Float32Array(n * n); let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (const [cells, amp] of [[8, 0.5], [16, 0.28], [32, 0.15], [64, 0.07]]) {
    const g = Array.from({ length: cells * cells }, rnd); const s = (x) => x * x * (3 - 2 * x)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n) * cells, w = (y / n) * cells, i = u | 0, j = w | 0, a = s(u - i), b = s(w - j), i2 = (i + 1) % cells, j2 = (j + 1) % cells
      out[y * n + x] += amp * ((g[j * cells + i] * (1 - a) + g[j * cells + i2] * a) * (1 - b) + (g[j2 * cells + i] * (1 - a) + g[j2 * cells + i2] * a) * b)
    }
  }
  let lo = 1, hi = 0; for (const q of out) { lo = Math.min(lo, q); hi = Math.max(hi, q) }
  return Uint8Array.from(out, (q) => ((q - lo) / (hi - lo)) * 255)
}

const ElarisOpening = ({ lang }) => {
  const boxRef = useRef(null)
  const canvasRef = useRef(null)
  const titleRef = useRef(() => {})
  const langRef = useRef(lang)
  const [state, setState] = useState('') // '' 还没好 / on 画着 / off 这台机器画不了

  useEffect(() => { langRef.current = lang; titleRef.current() }, [lang])

  useEffect(() => {
    const box = boxRef.current, cv = canvasRef.current
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    if (!gl) { setState('off'); return undefined }
    let dead = false, raf = 0, seen = true, ready = false, last = 0, time = 0, born = 0, W = 0, H = 0
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = [0, 0], eased = [0, 0]
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('ElarisOpening', gl.getProgramInfoLog(pr)); setState('off'); return undefined }
    gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray())
    const U = Object.fromEntries(['uC', 'uF', 'uD', 'uB', 'uN', 'uT', 't', 'uPh', 'uIn', 'uV', 'uPar'].map((k) => [k, gl.getUniformLocation(pr, k)]))
    const texture = (unit, name, upload, repeat) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); upload(); gl.uniform1i(U[name], unit)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeat ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
      if (repeat) gl.generateMipmap(gl.TEXTURE_2D)
    }

    // 标题画成一张贴图:红=字 绿=字后面的淡影 蓝=星
    const pad = document.createElement('canvas')
    const drawTitle = () => {
      if (!ready || !W) return
      const c = pad.getContext('2d'), small = box.clientWidth <= 800, css = box.clientWidth, zh = langRef.current === 'zh'
      pad.width = W; pad.height = H; c.fillStyle = '#000'; c.fillRect(0, 0, W, H)
      const [x0, y0, x1] = zh ? TITLE_ZH_BOX : TITLE_BOX, k = small ? (css - 48) / (x1 - x0) : css / 1440, r = W / css
      c.setTransform(k * r, 0, 0, k * r, (small ? 24 - x0 * k : 0) * r, (small ? 44 - y0 * k : -68 * k - Math.max(0, 1 - box.clientHeight / (css * 0.5625)) * 40) * r)
      c.globalCompositeOperation = 'lighter'
      const word = new Path2D(zh ? TITLE_ZH : TITLE), letters = () => c.fill(word)
      c.save(); c.shadowColor = '#0f0'; c.shadowBlur = 26 * k * r; c.fillStyle = '#0f0'; letters(); c.restore()
      c.fillStyle = '#f00'; letters()
      const star = new Path2D(zh ? STAR_ZH : STAR)
      c.save(); c.shadowColor = '#00f'; c.shadowBlur = 14 * k * r; c.fillStyle = '#00f'; c.fill(star); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0)
      gl.activeTexture(gl.TEXTURE5); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad)
      if (calm) frame(performance.now())
    }
    titleRef.current = drawTitle

    const resize = () => {
      const w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)))
      W = cv.width = Math.round(w * d); H = cv.height = Math.round(h * d); gl.viewport(0, 0, W, H)
      const A = 16 / 9, r = w / h, sw = Math.min(1, r / A), sh = Math.min(1, A / r), at = w <= 800 ? 0.38 : 0.5
      gl.uniform4f(U.uV, (1 - sw) * at, 0, sw, sh); drawTitle()
    }

    function frame(now) {
      raf = 0; if (dead || !ready) return
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt; if (!born) born = time
      for (const i of [0, 1]) eased[i] += (mouse[i] - eased[i]) * (1 - Math.exp(-dt * 2.4))
      gl.uniform1f(U.t, calm ? 20 : time + 20); gl.uniform1f(U.uPh, calm ? 0.2 : (time / STROKE) % 1); gl.uniform1f(U.uIn, calm ? 1.2 : Math.min(1.2, (time - born) / 2.9))
      gl.uniform2f(U.uPar, eased[0] * 0.007, eased[1] * 0.004); gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (seen && !calm && !document.hidden) raf = requestAnimationFrame(frame)
    }
    const wake = () => { if (!raf && ready && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() })
    const sizes = new ResizeObserver(() => { if (ready) { resize(); wake() } })
    const move = (e) => { if (e.pointerType === 'mouse') { mouse[0] = -(e.clientX / window.innerWidth - 0.5); mouse[1] = -(e.clientY / window.innerHeight - 0.5) } }
    const lost = (e) => { e.preventDefault(); dead = true; setState('off') }
    window.addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', wake); cv.addEventListener('webglcontextlost', lost)

    Promise.all(['clear.webp', 'fog.webp', 'depth.png', 'boat.webp'].map(picture)).then((pics) => {
      if (dead) return
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      pics.forEach((p, i) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 3); texture(i, ['uC', 'uF', 'uD', 'uB'][i], () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p)) })
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
      texture(4, 'uN', () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noise()), true)
      texture(5, 'uT', () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)))
      ready = true; resize(); last = performance.now(); frame(last); setState('on'); watch.observe(box); sizes.observe(box)
    }).catch(() => { if (!dead) setState('off') })

    return () => {
      dead = true; cancelAnimationFrame(raf); watch.disconnect(); sizes.disconnect(); titleRef.current = () => {}
      window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', wake); cv.removeEventListener('webglcontextlost', lost)
      for (let i = 0; i < 6; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D)) }
      gl.deleteProgram(pr)
    }
  }, [])

  return (
    <div ref={boxRef} className="el-lake" data-on={state === 'on' ? 'yes' : 'no'} aria-hidden="true">
      <img src="/media/projects/elaris/realms/opening.webp" alt="" />
      <canvas ref={canvasRef} />
      {state === 'off' && <svg viewBox="0 68 1440 810" preserveAspectRatio="xMidYMin slice"><path d={lang === 'zh' ? TITLE_ZH : TITLE} fill="#fff" /><path d={lang === 'zh' ? STAR_ZH : STAR} fill="#FFF0B8" /></svg>}
    </div>
  )
}

export default ElarisOpening
