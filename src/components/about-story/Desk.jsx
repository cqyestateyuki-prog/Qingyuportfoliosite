/**
 * Desk — 第三幕:我的桌面(2026)。
 * 第一行:ME OS(重点大图) + 纽约黑客松合照(拍立得) + Serena 月之灵个人 IP。
 * 第二行:HexaEdge 个人玄学品牌 + 七角色量化交易系统卡片 + GBK Parts / Kbaso 两张小卡片(已有独立案例页)。
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const Desk = ({ c }) => {
  const [open, setOpen] = useState(null);
  const toggle = (k) => setOpen((o) => (o === k ? null : k));
  const d = c.desk;

  return (
    <section className="as-desk" aria-labelledby="as-desk-title">
      <header className="as-desk-head">
        <h2 id="as-desk-title">{c.deskTitle}</h2>
      </header>

      <div className="as-desk-grid">
        {/* Row 1: ME OS (featured) · Hackathon Polaroid · Moon Spirit IP */}
        <button
          type="button"
          className={`as-obj as-obj--shot as-obj--meos${open === 'meos' ? ' is-open' : ''}`}
          style={{ '--r': '-1.2deg', '--span': 5 }}
          aria-expanded={open === 'meos'}
          onClick={() => toggle('meos')}
        >
          <img src="/media/about/meos-desk.webp" alt="ME OS" />
          <span className="as-badge">{d.meos.tag}</span>
          <span className="as-story" role="note">{d.meos.story}</span>
        </button>

        <button
          type="button"
          className={`as-obj as-obj--polaroid${open === 'photo' ? ' is-open' : ''}`}
          style={{ '--r': '2.4deg', '--span': 3 }}
          aria-expanded={open === 'photo'}
          onClick={() => toggle('photo')}
        >
          <img src="/media/about/hackathon.webp" alt={d.photo.cap} />
          <span className="cap">{d.photo.cap}</span>
          <span className="as-story" role="note">{d.photo.story}</span>
        </button>

        <button
          type="button"
          className={`as-obj as-obj--shot as-obj--ip${open === 'ip' ? ' is-open' : ''}`}
          style={{ '--r': '-1.8deg', '--span': 4 }}
          aria-expanded={open === 'ip'}
          onClick={() => toggle('ip')}
        >
          <img src="/media/about/moon-spirit.webp" alt={d.ip.tag} />
          <span className="as-badge">{d.ip.tag}</span>
          <span className="as-story" role="note">{d.ip.story}</span>
        </button>

        {/* Row 2: HexaEdge Brand · Quant Multi-Agent Case Study · Compact GBK + Kbaso */}
        <button
          type="button"
          className={`as-obj as-obj--shot is-up${open === 'hexaedge' ? ' is-open' : ''}`}
          style={{ '--r': '1.6deg', '--span': 4 }}
          aria-expanded={open === 'hexaedge'}
          onClick={() => toggle('hexaedge')}
        >
          <img src="/media/about/hexaedge.webp" alt="HexaEdge" />
          <span className="as-badge">{d.hexaedge.tag}</span>
          <span className="as-story" role="note">{d.hexaedge.story}</span>
        </button>

        <button
          type="button"
          className={`as-obj as-obj--quant is-up${open === 'quant' ? ' is-open' : ''}`}
          style={{ '--r': '-1.4deg', '--span': 4 }}
          aria-expanded={open === 'quant'}
          onClick={() => toggle('quant')}
        >
          <span className="as-quant-in">
            <span className="as-quant-k">{d.quant.kicker}</span>
            <b>{d.quant.title}</b>
            <span className="as-quant-metrics">
              {d.quant.stats.map((s) => <em key={s}>{s}</em>)}
            </span>
          </span>
          <span className="as-story" role="note">{d.quant.story}</span>
        </button>

        <div className="as-mini-stack">
          <Link to="/project/gbkparts" className="as-obj as-obj--mini is-up" style={{ '--r': '1.5deg' }} data-cue="enter">
            <img src="/media/projects/gbkparts/gbk-hero-169.png" alt="GBK Parts" />
            <span className="as-mini-bar">
              <b>GBK Parts</b>
              <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </Link>
          <Link to="/project/kogna" className="as-obj as-obj--mini is-up" style={{ '--r': '-1.5deg' }} data-cue="enter">
            <img src="/media/projects/kogna/redesign-2026-10/kit-home.jpg" alt="Kbaso" />
            <span className="as-mini-bar">
              <b>Kbaso</b>
              <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Desk;
