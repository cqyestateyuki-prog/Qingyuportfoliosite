/**
 * GBK 案例页的可点演示:看的人当审核员,走一遍 2026-10-14 那次真实的误排。
 * 事实出处:gbk-ads-ops/scripts/amazon/build_bulk.py 的 SYNONYM_GUARD(别名词表、尺寸不对才放行)
 * 和 案例配图/源文件/build_ps.py(10-14 误排、10-20 发现)。界面是简化的,没有任何经营数字。
 */
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n';
import { trackDemoInteract } from '../Analytics';
import '../../styles/gbk-demo.css';

const NAMES = ['coupler', 'connector', 'sleeve', 'band', 'lap joint', 'seal', 'clamp'];
const FIRST = 'stainless steel exhaust coupler';
const SECOND = '4 exhaust band clamp';
const SIZE = /(^|\s)(\d+(?:\.\d+)?)(?=\s|"|″|$|in\b|inch)/i;

// 和脚本同一条规则:含别名就拦;除非尺寸不对,那就交给人
const check = (term) => {
  const t = term.toLowerCase();
  const size = t.match(SIZE)?.[2];
  if (size && Number(size) !== 5) return { to: 'person', mark: size };
  const name = NAMES.find((n) => t.includes(n));
  return name ? { to: 'code', mark: name } : { to: 'person', mark: null };
};

const COPY = {
  en: {
    region: 'Try the approval flow',
    steps: ['Agent asks', 'Code checks', 'You decide', 'Live'],
    typed: 'A buyer searches',
    sponsored: 'Sponsored',
    product: 'GBK 5″ Stainless Steel Exhaust Clamp',
    hidden: 'Ad hidden',
    ask: { tag: 'October 14', title: 'Block this search?', text: 'The agent says it’s a mismatch: we sell clamps, and this buyer wants a coupler.', yes: 'Block it', no: 'Keep the ad' },
    slip: {
      tag: 'October 20', yes: 'The agent did the same.', no: 'You caught it. The agent didn’t.',
      text: 'A coupler is what some buyers call this clamp. The ad was hidden from them for six days before I found it.', next: 'Add a rule',
    },
    rule: { tag: 'Stopped by code', title: 'The ad stays up.', text: 'Now the agent can’t block a search that uses another name for the product.', next: 'Next request' },
    person: { tag: 'Waiting for you', title: 'Block this one?', text: 'The agent says the size is wrong. The rule lets it through to a person.', yes: 'Approve', no: 'Send it back' },
    live: { yes: 'Approved. This search is blocked.', no: 'Sent back. The ad stays up.', tag: 'Your turn', text: 'Type any search and see where the agent’s request would stop.', again: 'Start over' },
    out: { code: (m) => (m === 'clamp' ? 'Stopped by code. This buyer wants our clamp.' : `Stopped by code. “${m}” is another name for this clamp.`), size: (m) => `Goes to you. ${m} is not 5 inch.`, person: 'Goes to you. No rule covers it.' },
    input: 'Type a search', note: 'A simplified version of the real tool. The mistake, the dates and the rule are real.',
  },
  zh: {
    region: '试一试审批流程',
    steps: ['Agent 提出', '代码检查', '你来决定', '上线'],
    typed: '买家在搜',
    sponsored: 'Sponsored',
    product: 'GBK 5″ Stainless Steel Exhaust Clamp',
    hidden: '广告被隐藏',
    ask: { tag: '10 月 14 日', title: '要屏蔽这个搜索词吗？', text: 'Agent 说对不上：我们卖的是 clamp，这位买家要的是 coupler。', yes: '屏蔽', no: '保留广告' },
    slip: {
      tag: '10 月 20 日', yes: '当时 Agent 也是这么做的。', no: '你看出来了，Agent 没有。',
      text: '有些买家就管这个卡箍叫 coupler。广告对他们隐藏了六天，我才发现。', next: '加一条规则',
    },
    rule: { tag: '被代码拦下', title: '广告照常展示。', text: '搜索词里只要用了这个产品的别名，Agent 就不能屏蔽。', next: '下一条请求' },
    person: { tag: '等你决定', title: '这个要屏蔽吗？', text: 'Agent 说尺寸不对。规则放行，交给人来定。', yes: '批准', no: '退回' },
    live: { yes: '已批准，这个搜索词被屏蔽。', no: '已退回，广告照常展示。', tag: '换你试试', text: '随便输入一个搜索词，看 Agent 的请求会停在哪一步。', again: '重新开始' },
    out: { code: (m) => (m === 'clamp' ? '被代码拦下。这位买家要的就是我们的卡箍。' : `被代码拦下。“${m}”是这个卡箍的别名。`), size: (m) => `交给你决定。${m} 不是 5 英寸。`, person: '交给你决定。没有规则管到它。' },
    input: '输入搜索词', note: '这是真实工具的简化版。那次错误、日期和规则都是真的。',
  },
};

const AT = { ask: 0, slip: 3, rule: 1, person: 2, live: 3 };

const Marked = ({ text, mark }) => {
  const i = mark ? text.toLowerCase().indexOf(mark) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + mark.length)}</mark>{text.slice(i + mark.length)}</>;
};

export default function AdReview() {
  const { language } = useLanguage();
  const c = COPY[language] || COPY.en;
  const [scene, setScene] = useState('ask');
  const [pick, setPick] = useState('yes');
  const [term, setTerm] = useState('');
  const trial = useMemo(() => (scene === 'live' && term.trim() ? check(term) : null), [scene, term]);

  const go = (next, choice) => {
    if (choice) setPick(choice);
    setScene(next);
    trackDemoInteract('gbk_ad_review', next, choice || '');
  };
  const at = trial ? (trial.to === 'code' ? 1 : 2) : scene === 'live' && pick === 'no' ? 2 : AT[scene];
  const stopped = scene === 'rule' || trial?.to === 'code';
  const adHidden = scene === 'slip' || (scene === 'live' && pick === 'yes' && !term.trim());
  const sizeCase = scene === 'person' || (trial?.to === 'person' && trial.mark);
  const search = scene === 'person' ? SECOND : FIRST;
  const mark = scene === 'person' ? '4' : scene === 'rule' || scene === 'slip' ? 'coupler' : null;

  const say = {
    ask: { ...c.ask }, rule: { ...c.rule }, person: { ...c.person },
    slip: { ...c.slip, title: c.slip[pick] },
    live: { tag: c.live.tag, title: c.live[pick], text: c.live.text },
  }[scene];
  if (trial) say.title = trial.to === 'code' ? c.out.code(trial.mark) : trial.mark ? c.out.size(trial.mark) : c.out.person;

  return (
    <div className="adr" role="group" aria-label={c.region} data-scene={scene}>
      <ol className="adr-track" style={{ '--at': at }} data-stopped={stopped || undefined}>
        {c.steps.map((s, i) => <li key={s} data-on={i <= at || undefined} aria-current={i === at ? 'step' : undefined}>{s}</li>)}
        <i aria-hidden="true" />
      </ol>

      <div className="adr-body">
        <div className="adr-shop">
          <p className="adr-small">{c.typed}</p>
          <div className="adr-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
            {scene === 'live'
              ? <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={c.input} aria-label={c.input} maxLength={48} spellCheck="false" autoComplete="off" data-cue="native" />
              : <span key={search}><Marked text={search} mark={mark} /></span>}
          </div>
          <div className="adr-ad" data-hidden={adHidden || undefined}>
            <img src="/media/projects/gbkparts/demo/clamp.webp" alt="" width="640" height="640" loading="lazy" decoding="async" />
            <p><small>{c.sponsored}</small><Marked text={c.product} mark={sizeCase ? '5″' : null} /></p>
            <b aria-hidden={!adHidden}>{c.hidden}</b>
          </div>
        </div>

        <div className="adr-side" aria-live="polite">
          <div key={scene} className="adr-say">
            <p className="adr-tag">{say.tag}</p>
            <h4>{say.title}</h4>
            <p>{say.text}</p>
          </div>
          <div className="adr-act">
            {scene === 'ask' && <><button type="button" onClick={() => go('slip', 'yes')}>{c.ask.yes}</button><button type="button" onClick={() => go('slip', 'no')}>{c.ask.no}</button></>}
            {scene === 'slip' && <button type="button" className="is-main" onClick={() => go('rule')}>{c.slip.next}</button>}
            {scene === 'rule' && <button type="button" className="is-main" onClick={() => go('person')}>{c.rule.next}</button>}
            {scene === 'person' && <><button type="button" className="is-main" onClick={() => go('live', 'yes')}>{c.person.yes}</button><button type="button" onClick={() => go('live', 'no')}>{c.person.no}</button></>}
            {scene === 'live' && <button type="button" onClick={() => { setTerm(''); go('ask'); }}>{c.live.again}</button>}
          </div>
        </div>
      </div>
      <p className="adr-note">{c.note}</p>
    </div>
  );
}
