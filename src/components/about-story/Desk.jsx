/**
 * Desk — 第二幕:我的桌面(2026)。
 * 第一行(各占 4 列):ME OS + GBK Parts + Kbaso(三大核心产品同等大卡展示)。
 * 第二行(各占 3 列):HexaEdge 个人品牌 + 七角色量化交易系统 + 纽约黑客松合照 + Serena 月之灵个人 IP。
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
        {/* Row 1: ME OS · GBK Parts · Kbaso (equal flagship size) */}
        <button
          type="button"
          className={`as-obj as-obj--shot as-obj--meos${open === 'meos' ? ' is-open' : ''}`}
          style={{ '--r': '-1.1deg', '--span': 4 }}
          aria-expanded={open === 'meos'}
          onClick={() => toggle('meos')}
        >
          <img src="/media/about/meos-desk.webp" alt="ME OS" />
          <span className="as-badge">{d.meos.tag}</span>
          <span className="as-story" role="note">{d.meos.story}</span>
        </button>

        <Link
          to="/project/gbkparts"
          className="as-obj as-obj--shot"
          style={{ '--r': '0.9deg', '--span': 4 }}
          data-cue="enter"
        >
          <img src="/media/projects/gbkparts/gbk-hero-169.png" alt="GBK Parts" />
          <span className="as-badge as-badge--link">
            {d.gbk.tag} <ArrowUpRight size={12} aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/project/kogna"
          className="as-obj as-obj--shot"
          style={{ '--r': '-1.2deg', '--span': 4 }}
          data-cue="enter"
        >
          <img src="/media/projects/kogna/redesign-2026-10/kit-home.jpg" alt="Kbaso" />
          <span className="as-badge as-badge--link">
            {d.kbaso.tag} <ArrowUpRight size={12} aria-hidden="true" />
          </span>
        </Link>

        {/* Row 2: HexaEdge · Quant Desk · NYC Hackathon · Moon Spirit IP */}
        <Link
          to="/project/hexaedge"
          className="as-obj as-obj--shot is-up"
          style={{ '--r': '1.2deg', '--span': 3 }}
          data-cue="enter"
        >
          <img src="/media/about/hexaedge.webp" alt="HexaEdge" />
          <span className="as-badge as-badge--link">
            {d.hexaedge.tag} <ArrowUpRight size={12} aria-hidden="true" />
          </span>
        </Link>

        <button
          type="button"
          className={`as-obj as-obj--quant is-up${open === 'quant' ? ' is-open' : ''}`}
          style={{ '--r': '-1.1deg', '--span': 3 }}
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

        <button
          type="button"
          className={`as-obj as-obj--polaroid is-up${open === 'photo' ? ' is-open' : ''}`}
          style={{ '--r': '2deg', '--span': 3 }}
          aria-expanded={open === 'photo'}
          onClick={() => toggle('photo')}
        >
          <img src="/media/about/hackathon.webp" alt={d.photo.cap} />
          <span className="cap">{d.photo.cap}</span>
          <span className="as-story" role="note">{d.photo.story}</span>
        </button>

        <button
          type="button"
          className={`as-obj as-obj--shot as-obj--ip is-up${open === 'ip' ? ' is-open' : ''}`}
          style={{ '--r': '-1.4deg', '--span': 3 }}
          aria-expanded={open === 'ip'}
          onClick={() => toggle('ip')}
        >
          <img src="/media/about/moon-spirit.webp" alt={d.ip.tag} />
          <span className="as-badge">{d.ip.tag}</span>
          <span className="as-story" role="note">{d.ip.story}</span>
        </button>
      </div>
    </section>
  );
};

export default Desk;
