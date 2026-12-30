/**
 * SplitStage — 第一幕(星云凝成星点:ℝ² / ℤ² 台阶分屏)+ 折叠过场 + 第二幕(六道星光 × 比特)
 *
 * mode:
 *  - 'pinned'  桌面:一段 320vh 的滚动钉住舞台,滚动进度 p 驱动全部变化
 *  - 'act1'    窄屏 / 减少动效:只画第一幕(horizontal=true 时上下切)
 *  - 'act2'    窄屏 / 减少动效:只画第二幕
 *
 * 分界线:一条平滑曲线(虚线)被量化到 12px 网格(台阶)。左边星云连续,右边同一片星云和脸被采样成光点。鼠标会把曲线往自己这边拉,
 * 网格只能用台阶去追。往下滚,曲线拉直到 --seam-x,六道台阶长成六爻。
 * 每帧只改 canvas / clip-path / svg / --p,不触发 React 渲染。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { hexagramOf } from './hexagrams';
import { makeField, buildNebula, buildStars, buildDots } from './cosmosField';

const FACE = '/media/about/serena.webp';
const STEP = 12;
const MINE = [1, 0, 1, 1, 1, 1]; // 自下而上:1 = 上线给真实用户,0 = 学习阶段
const MOVING = 1; // Parsons 那一爻
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const Act1Layer = ({ c, side }) => {
  const r = side === 'r';
  return (
    <div className={`as-a1 as-a1--${side}`}>
      <div className="as-axis" aria-hidden="true">
        <b>{r ? 'ℝ²' : 'ℤ²'}</b>
      </div>
      <h1 className="as-name" aria-hidden={!r}>{c.name}</h1>
      <div className="as-stmt">
        <p>{r ? c.stmtR : c.stmtZ}</p>
      </div>
      <div className="as-face"><img src={FACE} alt={r ? c.name : ''} /></div>
      <ul className="as-facts">
        {(r ? c.factsR : c.factsZ).map(([a, b]) => (
          <li key={a}>{a}<small>{b}</small></li>
        ))}
      </ul>
    </div>
  );
};

const Act2 = ({ c, live }) => {
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const shown = hover ?? picked;
  const zh = c.lang === 'zh';

  const primary = useMemo(() => hexagramOf(MINE), []);
  const turned = useMemo(() => hexagramOf(MINE.map((b, i) => (i === MOVING ? 1 - b : b))), []);
  const gua = flipped ? turned : primary;
  const read = flipped ? c.changed : c.reading;
  const bitsNow = MINE.map((b, i) => (flipped && i === MOVING ? 1 - b : b));
  const line = shown != null ? c.lines[shown] : null;

  const pick = (i) => {
    if (i === MOVING) setFlipped((f) => !f);
    setPicked((p) => (p === i ? null : i));
  };

  return (
    <div className={`as-a2${live ? ' is-live' : ''}`} onMouseLeave={() => setHover(null)}>
      <div className="as-row as-a2-head">
        <div className="L">
          <h2>{c.headL}</h2>
          <p className="as-legend">{c.legend}</p>
        </div>
        <div className="R"><h2>{c.headR}</h2></div>
      </div>

      <div className="as-a2-lines">
        {[5, 4, 3, 2, 1, 0].map((i) => {
          const moving = i === MOVING;
          const l = c.lines[i];
          const word = moving && flipped ? c.bitTurn : MINE[i] ? c.bitOn : c.bitOff;
          return (
            <button
              type="button"
              key={i}
              className={`as-row as-line${shown === i ? ' is-on' : ''}${moving ? ' is-moving' : ''}`}
              style={{ '--i': i }}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => pick(i)}
            >
              <span className="L">
                <span className="as-lab"><small>{l.year}</small><b>{l.org}</b></span>
                <span className={`as-ink${bitsNow[i] ? '' : ' is-yin'}`}><i><b /><b /><b /></i><i><b /><b /><b /></i></span>
              </span>
              <span className="R">
                <span className="as-bit">{bitsNow[i]}</span>
                <span className="as-bitword">{word}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="as-row as-a2-foot">
        <div className="L">
          <div className="as-reading">
            <span className="as-kicker">{c.guaKicker(gua.n)}</span>
            <div className="as-gua">
              <span className="sym">{gua.sym}</span>
              <span className="nm">{zh ? gua.zh : gua.en}</span>
            </div>
            {read.ci && <p className="ci">{read.ci}</p>}
            <p className="gloss">{read.gloss}</p>
            <button type="button" className="as-flip" onClick={() => setFlipped((f) => !f)}>
              <RotateCcw size={14} aria-hidden="true" /> {flipped ? c.unflip : c.flip}
            </button>
          </div>
        </div>
        <div className="R">
          {line ? (
            <div className="as-detail">
              <span className="as-kicker">{line.dates}</span>
              <h3>{line.org}</h3>
              <p className="role">{line.role}</p>
              <p>{line.desc}</p>
              {line.link && (
                <Link to={line.link} className="as-link" data-cue="enter">
                  {c.caseStudy} <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          ) : (
            <p className="as-prompt">{c.prompt}</p>
          )}
        </div>
      </div>
    </div>
  );
};

const SplitStage = ({ c, mode, targetP = 0, horizontal = false, reduced = false }) => {
  const pinRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const topRef = useRef(null);
  const underRef = useRef(null);
  const curveRef = useRef(null);
  const stairRef = useRef(null);
  const targetPRef = useRef(targetP);
  const [live, setLive] = useState(mode === 'act2' || (mode === 'deck' && targetP >= 0.5));

  useEffect(() => {
    targetPRef.current = targetP;
  }, [targetP]);

  const showAct1 = mode !== 'act2';
  const showAct2 = mode !== 'act1';
  const fixedP = mode === 'act2' ? 1 : 0;

  useEffect(() => {
    const stage = stageRef.current;
    const cv = canvasRef.current;
    if (!stage || !cv) return undefined;
    const g = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let dpr = 1;
    let neb = null;
    let stars = [];
    let groups = [];

    const build = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const field = makeField(W, H, horizontal ? 0.46 : 0.62); // 窄屏字压在星云上,星云调暗
      neb = showAct1 ? buildNebula(W, H, field) : null;
      stars = buildStars(W, H);
      groups = showAct1 ? buildDots(W, H, STEP, field, horizontal ? 0.22 : 0.3) : [];
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(stage);

    let raf = 0;
    const t0 = performance.now();
    let prevNow = t0;
    let deckP = targetPRef.current;
    const pointer = { x: null, y: 0 };
    const bump = { amt: 0, y: 0 };
    let lastP = -1;
    let liveNow = mode === 'act2' || (mode === 'deck' && deckP >= 0.5);
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => { pointer.x = null; };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || !W) { prevNow = now; return; }
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;
      let p = fixedP;
      if (mode === 'deck') {
        const goal = targetPRef.current;
        if (Math.abs(goal - deckP) < 0.002) {
          deckP = goal;
        } else {
          const step = dt / 0.85;
          deckP = goal > deckP ? Math.min(goal, deckP + step) : Math.max(goal, deckP - step);
        }
        p = smooth(deckP);
      } else if (mode === 'pinned') {
        const r = pinRef.current.getBoundingClientRect();
        if (r.bottom < -40 || r.top > window.innerHeight + 40) return;
        p = clamp01(-r.top / (r.height - window.innerHeight));
      }
      if (Math.abs(p - lastP) > 0.0005) {
        stage.style.setProperty('--p', p.toFixed(4));
        lastP = p;
      }
      const shouldLive = p > 0.7;
      if (shouldLive !== liveNow) { liveNow = shouldLive; setLive(shouldLive); }

      const f = smooth(clamp01((p - 0.08) / 0.26));
      const a1 = 1 - clamp01((p - 0.06) / 0.18);
      const t = reduced ? 0 : (now - t0) / 1000;
      const seamX = Math.round((W * 0.5) / STEP) * STEP;
      stage.style.setProperty('--seam-x', `${seamX}px`);

      // 1. 分界:平滑曲线 → 量化成台阶(bands[k] = 第 k 条的分界坐标)
      const bands = [];
      let curve = '';
      let stair = '';
      if (horizontal) {
        const yAt = (x) => H * 0.54 + H * 0.035 * Math.sin((x / W) * Math.PI * 1.4 + t * 0.35);
        for (let x = 0; x < W; x += STEP) bands.push(Math.round(yAt(x + STEP / 2) / STEP) * STEP);
        for (let x = 0; x <= W; x += 8) curve += `${x ? 'L' : 'M'}${x} ${yAt(x).toFixed(1)}`;
        stair = bands.map((yq, k) => `${k * STEP},${yq} ${(k + 1) * STEP},${yq}`).join(' ');
      } else {
        const cx = lerp(W * 0.53, seamX, f);
        const A = W * 0.06 * (1 - f);
        const target = pointer.x != null && !reduced ? (pointer.x - cx) * 0.42 : 0;
        bump.amt += (target - bump.amt) * 0.07;
        bump.y += (pointer.y - bump.y) * 0.12;
        const lo = W * 0.38;
        const hi = W * 0.72;
        const xAt = (y) => {
          const wave = A * Math.sin((y / H) * Math.PI * 1.6 + 0.4 + t * 0.35);
          const pull = bump.amt * Math.exp(-((y - bump.y) ** 2) / (2 * 130 * 130)) * (1 - f);
          return Math.max(lo, Math.min(hi, cx + wave + pull));
        };
        for (let y = 0; y < H; y += STEP) bands.push(f >= 0.999 ? seamX : Math.round(xAt(y + STEP / 2) / STEP) * STEP);
        for (let y = 0; y <= H; y += 8) curve += `${y ? 'L' : 'M'}${xAt(y).toFixed(1)} ${y}`;
        stair = bands.map((xq, k) => `${xq},${k * STEP} ${xq},${(k + 1) * STEP}`).join(' ');
        stage.style.setProperty('--curve-o', (1 - f).toFixed(3));
      }
      stairRef.current?.setAttribute('points', stair);
      curveRef.current?.setAttribute('d', curve);

      // 2. 两层文字各裁一半:左(上)= 衬线那层,右(下)= 等宽那层
      if (showAct1) {
        const n = bands.length;
        const end = n * STEP;
        const a = [];
        const b = [];
        if (horizontal) {
          bands.forEach((yq, k) => { a.push(`${k * STEP}px ${yq}px`, `${(k + 1) * STEP}px ${yq}px`); });
          const top = ['0px 0px', ...a, `${end}px 0px`];
          const bot = ['0px 9999px', ...a, `${end}px 9999px`];
          topRef.current.style.clipPath = `polygon(${top.join(',')})`;
          underRef.current.style.clipPath = `polygon(${bot.join(',')})`;
        } else {
          bands.forEach((xq, k) => { a.push(`${xq}px ${k * STEP}px`, `${xq}px ${(k + 1) * STEP}px`); });
          b.push(...a);
          topRef.current.style.clipPath = `polygon(0px 0px,${a.join(',')},0px ${end}px)`;
          underRef.current.style.clipPath = `polygon(9999px 0px,${b.join(',')},9999px ${end}px)`;
        }
      }

      // 3. 画布:左边连续星云 + 星星,右边网格光点;拉直后右边换成细网格
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.save();
      g.beginPath();
      bands.forEach((v, k) => (horizontal ? g.rect(k * STEP, 0, STEP, v) : g.rect(0, k * STEP, v, STEP)));
      g.clip();
      if (neb && a1 > 0) {
        g.globalAlpha = a1;
        g.drawImage(neb, 0, 0, W, H);
      }
      g.fillStyle = '#fff';
      for (const [x, y, rad, al] of stars) {
        g.globalAlpha = al;
        g.beginPath();
        g.arc(x, y, rad, 0, 6.2832);
        g.fill();
      }
      g.restore();

      if (a1 > 0 && groups.length) {
        g.globalAlpha = a1 * (horizontal ? 0.34 : 0.58);
        for (const [color, pts] of groups) {
          g.fillStyle = color;
          g.beginPath();
          for (let i = 0; i < pts.length; i += 3) {
            const x = pts[i];
            const y = pts[i + 1];
            const edge = bands[Math.floor((horizontal ? x : y) / STEP)];
            if ((horizontal ? y : x) < edge) continue;
            g.moveTo(x + pts[i + 2], y);
            g.arc(x, y, pts[i + 2], 0, 6.2832);
          }
          g.fill();
        }
      }
      if (!horizontal && f > 0.01) {
        g.globalAlpha = f;
        g.strokeStyle = 'rgba(196, 181, 253, 0.08)';
        g.lineWidth = 1;
        g.beginPath();
        for (let x = seamX; x <= W; x += 16) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); }
        for (let y = 0; y <= H; y += 16) { g.moveTo(seamX, y + 0.5); g.lineTo(W, y + 0.5); }
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [mode, horizontal, reduced, fixedP, showAct1]);

  const stage = (
    <div
      ref={stageRef}
      className={`as-stage as-stage--${mode}${horizontal ? ' is-h' : ''}`}
      style={{ '--p': mode === 'deck' ? targetP : fixedP }}
    >
      <canvas ref={canvasRef} className="as-sky" aria-hidden="true" />
      {showAct1 && <div className="as-under" ref={underRef}><Act1Layer c={c} side="z" /></div>}
      {showAct1 && <div className="as-top" ref={topRef}><Act1Layer c={c} side="r" /></div>}
      <svg className="as-seam" aria-hidden="true">
        <path ref={curveRef} className="as-seam-curve" />
        <polyline ref={stairRef} className="as-seam-stair" />
      </svg>
      {showAct1 && <p className="as-hint1">{c.hint1}</p>}
      {showAct2 && <Act2 c={c} live={live} />}
    </div>
  );

  if (mode === 'pinned') {
    return <section ref={pinRef} className="as-pin" aria-label={c.name}>{stage}</section>;
  }
  return <section aria-label={c.name}>{stage}</section>;
};

export default SplitStage;
