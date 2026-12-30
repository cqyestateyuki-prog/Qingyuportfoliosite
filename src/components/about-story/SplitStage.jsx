/**
 * SplitStage — 第一幕(真实 WebGL 星空 ℝ² / 蓝图网格 ℤ² 台阶分屏)+ 折叠过场 + 第二幕(六道星光 × 比特)
 *
 * 直接透出底层全站持久的 WebGL 星空与星云(CosmosCanvas),不再自画假星云。
 * 右侧 .as-under 是一层半透明深空蓝图网格,由 12px 台阶 clip-path 裁切;
 * 往下切到第二幕时,曲线拉直到 --seam-x,六道星光从分界处长出来。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { hexagramOf } from './hexagrams';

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
  const [picked, setPicked] = useState(5);
  const shown = hover ?? picked;
  const zh = c.lang === 'zh';

  const gua = useMemo(() => hexagramOf(MINE), []);
  const line = c.lines[shown];

  return (
    <div className={`as-a2${live ? ' is-live' : ''}`} onMouseLeave={() => setHover(null)}>
      <div className="as-row as-a2-head">
        <div className="L"><h2>{c.headL}</h2></div>
        <div className="R"><h2>{c.headR}</h2></div>
      </div>

      <div className="as-a2-lines">
        {[5, 4, 3, 2, 1, 0].map((i) => {
          const moving = i === MOVING;
          const l = c.lines[i];
          return (
            <button
              type="button"
              key={i}
              className={`as-row as-line${shown === i ? ' is-on' : ''}${moving ? ' is-moving' : ''}`}
              style={{ '--i': i }}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setPicked(i)}
            >
              <span className="L">
                <span className="as-lab"><small>{l.year}</small><b>{l.org}</b></span>
                <span className={`as-ink${MINE[i] ? '' : ' is-yin'}`}><i><b /><b /><b /></i><i><b /><b /><b /></i></span>
              </span>
              <span className="R">
                <span className="as-bitword">{l.tag}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="as-row as-a2-foot">
        <div className="L">
          <div className="as-reading">
            <div className="as-gua">
              <span className="sym">{gua.sym}</span>
              <span className="nm">{zh ? gua.zh : gua.en}</span>
            </div>
            <p className="gloss">{c.reading.gloss}</p>
            <a href="/files/Qingyu_Cao_Resume.pdf" target="_blank" rel="noopener noreferrer" className="as-link" data-cue="out">
              {c.resume} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="R">
          <div className="as-detail">
            <h3>{line.org}</h3>
            <p>{line.desc}</p>
            {line.link && (
              <Link to={line.link} className="as-link" data-cue="enter">
                {c.caseStudy} <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SplitStage = ({ c, mode, targetP = 0, horizontal = false, reduced = false }) => {
  const pinRef = useRef(null);
  const stageRef = useRef(null);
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
    if (!stage) return undefined;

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
      if (document.hidden) { prevNow = now; return; }
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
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
      const t = reduced ? 0 : (now - t0) / 1000;
      const seamX = Math.round((W * 0.5) / STEP) * STEP;
      stage.style.setProperty('--seam-x', `${seamX}px`);

      // 1. 分界:平滑曲线 → 量化成 12px 台阶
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

      // 2. 用台阶裁切左右两层:左(上)透明透出真实 WebGL 星空,右(下)是半透明蓝图网格
      const n = bands.length;
      const end = n * STEP;
      if (horizontal) {
        const pts = [];
        bands.forEach((yq, k) => { pts.push(`${k * STEP}px ${yq}px`, `${(k + 1) * STEP}px ${yq}px`); });
        if (topRef.current) topRef.current.style.clipPath = `polygon(0px 0px,${pts.join(',')},${end}px 0px)`;
        if (underRef.current) underRef.current.style.clipPath = `polygon(0px 9999px,${pts.join(',')},${end}px 9999px)`;
      } else {
        const pts = [];
        bands.forEach((xq, k) => { pts.push(`${xq}px ${k * STEP}px`, `${xq}px ${(k + 1) * STEP}px`); });
        if (topRef.current) topRef.current.style.clipPath = `polygon(0px 0px,${pts.join(',')},0px ${end}px)`;
        if (underRef.current) underRef.current.style.clipPath = `polygon(9999px 0px,${pts.join(',')},9999px ${end}px)`;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [mode, horizontal, reduced, fixedP]);

  const stage = (
    <div
      ref={stageRef}
      className={`as-stage as-stage--${mode}${horizontal ? ' is-h' : ''}`}
      style={{ '--p': mode === 'deck' ? targetP : fixedP }}
    >
      <div className="as-under" ref={underRef}>{showAct1 && <Act1Layer c={c} side="z" />}</div>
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
