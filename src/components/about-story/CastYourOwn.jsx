/**
 * CastYourOwn — 第四幕:访客自己起一卦(三钱法,摇六次,自下而上)。
 * 每枚铜钱 3 或 2:6 老阴(动)、7 少阳、8 少阴、9 老阳(动)。问题只存在本页 state 里,不发送。
 * 结尾把人带到 HexaEdge(完整解读)或直接联系我。
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { hexagramOf, lineName } from './hexagrams';

const EMAIL = 'cqyestateyuki@gmail.com';
const RESUME = '/files/Qingyu_Cao_Resume.pdf';

const CastYourOwn = ({ c, reduced }) => {
  const [question, setQuestion] = useState('');
  const [lines, setLines] = useState([]);
  const [coins, setCoins] = useState(null);
  const [tossing, setTossing] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const done = lines.length === 6;
  const toss = () => {
    if (tossing || done) return;
    setTossing(true);
    timer.current = setTimeout(() => {
      const cs = [0, 0, 0].map(() => (Math.random() < 0.5 ? 3 : 2));
      setCoins(cs);
      setLines((l) => [...l, cs[0] + cs[1] + cs[2]]);
      setTossing(false);
    }, reduced ? 0 : 650);
  };
  const reset = () => { setLines([]); setCoins(null); };

  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { /* 旧浏览器:静默 */ }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const bits = lines.map((v) => v % 2);
  const moving = lines.some((v) => v === 6 || v === 9);
  const primary = done ? hexagramOf(bits) : null;
  const changed = done && moving ? hexagramOf(lines.map((v) => (v === 6 ? 1 : v === 9 ? 0 : v % 2))) : null;
  const last = lines[lines.length - 1];

  return (
    <section className="as-cast" aria-labelledby="as-cast-title">
      <div className="as-cast-paper">
        <p className="as-tag">{c.castTag}</p>
        <h2 id="as-cast-title">{c.castTitle}</h2>
        <div className="as-cast-hex" aria-live="polite">
          {[5, 4, 3, 2, 1, 0].map((i) => {
            const v = lines[i];
            const has = v != null;
            return (
              <div key={i} className={`as-cline${has ? ' is-in' : ''}${has && v % 2 === 0 ? ' is-yin' : ''}${v === 6 || v === 9 ? ' is-moving' : ''}`}>
                <span className="pos">{has && c.lang === 'zh' ? lineName(i, v % 2 === 1) : ''}</span>
                <span className="bar"><i><b /><b /><b /></i><i><b /><b /><b /></i></span>
                <span className="mark">{v === 9 ? '○' : v === 6 ? '×' : ''}</span>
              </div>
            );
          })}
        </div>
        {question && <p className="as-cast-q">“{question}”</p>}
      </div>

      <div className="as-cast-night">
        {!done ? (
          <>
            <p className="as-cast-sub">{c.castSub}</p>
            <input
              className="as-cast-input"
              value={question}
              maxLength={80}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={c.placeholder}
              aria-label={c.placeholder}
            />
            <div className={`as-coins${tossing ? ' is-tossing' : ''}`} aria-hidden="true">
              {(coins || [3, 2, 3]).map((v, k) => (
                <span key={k} className={`as-coin${v === 3 ? ' is-yang' : ''}${coins ? '' : ' is-idle'}`}>{coins ? v : ''}</span>
              ))}
            </div>
            <p className="as-tally">
              {coins && last != null ? `${coins.join(' + ')} = ${last} · ${c.kinds[last]}` : '\u00a0'}
            </p>
            <button type="button" className="as-btn" onClick={toss} disabled={tossing}>
              {tossing ? c.tossing : c.toss(lines.length + 1)}
            </button>
          </>
        ) : (
          <div className="as-result">
            <p className="as-kicker">{c.resultTitle} · {c.guaKicker(primary.n)}</p>
            <div className="as-gua as-gua--big">
              <span className="sym">{primary.sym}</span>
              <span className="nm">{c.lang === 'zh' ? primary.zh : primary.en}</span>
            </div>
            {changed ? (
              <p className="as-becomes">
                {c.becomes} <span className="sym">{changed.sym}</span> {c.guaKicker(changed.n)} · {c.lang === 'zh' ? changed.zh : changed.en}
              </p>
            ) : (
              <p className="as-becomes">{c.noMoving}</p>
            )}
            <p className="as-cast-cta">{c.fullReading}</p>
            <a className="as-btn" href="https://hexaedge.co" target="_blank" rel="noopener noreferrer" data-cue="out">
              {c.openHexaedge} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <p className="as-cast-or">{c.orEmail}</p>
            <div className="as-cast-links">
              <button type="button" onClick={copy}>
                {copied && <Check size={13} aria-hidden="true" />} {copied ? c.copied : c.copyEmail}
              </button>
              <a href={RESUME} target="_blank" rel="noopener noreferrer" data-cue="out">
                {c.resume} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <button type="button" onClick={reset}>
                <RotateCcw size={13} aria-hidden="true" /> {c.again}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CastYourOwn;
