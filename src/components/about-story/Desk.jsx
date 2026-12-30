/**
 * Desk — 第二幕:我的桌面(2026)。
 * 第一行(各占 4 列):ME OS + GBK Parts + Kbaso(三大核心产品同等大卡展示)。
 * 第二行(各占 3 列):HexaEdge 个人品牌 + 七角色量化交易系统 + 纽约黑客松合照 + Serena 月之灵个人 IP。
 * 点击卡片展开大字文案卡片;有独立案例页的项目在展开文案中附直达入口。
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const Desk = ({ c }) => {
  const [open, setOpen] = useState(null);
  const gridRef = useRef(null);
  const toggle = (k) => setOpen((o) => (o === k ? null : k));
  const d = c.desk;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (gridRef.current && !gridRef.current.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <section className="as-desk" aria-labelledby="as-desk-title">
      <header className="as-desk-head">
        <h2 id="as-desk-title">{c.deskTitle}</h2>
      </header>

      <div className="as-desk-grid" ref={gridRef}>
        {/* Row 1: ME OS · GBK Parts · Kbaso */}
        <div
          className={`as-obj as-obj--shot as-obj--meos${open === 'meos' ? ' is-open' : ''}`}
          style={{ '--r': '-1.1deg', '--span': 4 }}
        >
          <button type="button" className="as-obj-btn" aria-expanded={open === 'meos'} onClick={() => toggle('meos')}>
            <img src="/media/about/meos-desk.webp" alt="ME OS" />
            <span className="as-badge as-badge--link">{d.meos.tag}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'meos'}>
            <p>{d.meos.story}</p>
            <Link to="/project/meos" className="as-story-link" data-cue="enter">
              {c.caseStudy} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          className={`as-obj as-obj--shot${open === 'gbk' ? ' is-open' : ''}`}
          style={{ '--r': '0.9deg', '--span': 4 }}
        >
          <button type="button" className="as-obj-btn" aria-expanded={open === 'gbk'} onClick={() => toggle('gbk')}>
            <img src="/media/projects/gbkparts/gbk-hero-169.png" alt="GBK Parts" />
            <span className="as-badge as-badge--link">{d.gbk.tag}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'gbk'}>
            <p>{d.gbk.story}</p>
            <Link to="/project/gbkparts" className="as-story-link" data-cue="enter">
              {c.caseStudy} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          className={`as-obj as-obj--shot is-right${open === 'kbaso' ? ' is-open' : ''}`}
          style={{ '--r': '-1.2deg', '--span': 4 }}
        >
          <button type="button" className="as-obj-btn" aria-expanded={open === 'kbaso'} onClick={() => toggle('kbaso')}>
            <img src="/media/projects/kogna/redesign-2026-10/kit-home.jpg" alt="Kbaso" />
            <span className="as-badge as-badge--link">{d.kbaso.tag}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'kbaso'}>
            <p>{d.kbaso.story}</p>
            <Link to="/project/kogna" className="as-story-link" data-cue="enter">
              {c.caseStudy} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Row 2: HexaEdge · Quant Desk · NYC Hackathon · Moon Spirit IP */}
        <div
          className={`as-obj as-obj--shot is-up${open === 'hexaedge' ? ' is-open' : ''}`}
          style={{ '--r': '1.2deg', '--span': 3 }}
        >
          <button type="button" className="as-obj-btn" aria-expanded={open === 'hexaedge'} onClick={() => toggle('hexaedge')}>
            <img src="/media/about/hexaedge.webp" alt="HexaEdge" />
            <span className="as-badge as-badge--link">{d.hexaedge.tag}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'hexaedge'}>
            <p>{d.hexaedge.story}</p>
            <Link to="/project/hexaedge" className="as-story-link" data-cue="enter">
              {c.caseStudy} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          className={`as-obj as-obj--quant is-up${open === 'quant' ? ' is-open' : ''}`}
          style={{ '--r': '-1.1deg', '--span': 3 }}
        >
          <button type="button" className="as-obj-btn as-obj-btn--quant" aria-expanded={open === 'quant'} onClick={() => toggle('quant')}>
            <span className="as-quant-in">
              <span className="as-quant-k">{d.quant.kicker}</span>
              <b>{d.quant.title}</b>
              <span className="as-quant-metrics">
                {d.quant.stats.map((s) => <em key={s}>{s}</em>)}
              </span>
            </span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'quant'}>
            <p>{d.quant.story}</p>
          </div>
        </div>

        <div
          className={`as-obj as-obj--polaroid is-up${open === 'photo' ? ' is-open' : ''}`}
          style={{ '--r': '2deg', '--span': 3 }}
        >
          <button type="button" className="as-obj-btn as-obj-btn--polaroid" aria-expanded={open === 'photo'} onClick={() => toggle('photo')}>
            <img src="/media/about/hackathon.webp" alt={d.photo.cap} />
            <span className="cap">{d.photo.cap}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'photo'}>
            <p>{d.photo.story}</p>
          </div>
        </div>

        <div
          className={`as-obj as-obj--shot as-obj--ip is-up is-right${open === 'ip' ? ' is-open' : ''}`}
          style={{ '--r': '-1.4deg', '--span': 3 }}
        >
          <button type="button" className="as-obj-btn" aria-expanded={open === 'ip'} onClick={() => toggle('ip')}>
            <img src="/media/about/moon-spirit.webp" alt={d.ip.tag} />
            <span className="as-badge">{d.ip.tag}</span>
          </button>
          <div className="as-story" role="region" aria-hidden={open !== 'ip'}>
            <p>{d.ip.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Desk;
