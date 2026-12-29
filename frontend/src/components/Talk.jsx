import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Mic, Square } from 'lucide-react';
import { businesses } from '../data/businesses';
import { api } from '../lib/api';
import { reply } from '../lib/assistant';
import { useVoice } from '../lib/voice';
import { cx } from './ui';

const Bubble = ({ me, children }) => <div className={cx('max-w-[21em] whitespace-pre-line px-5 py-3.5 leading-snug', me ? 'self-end rounded-[22px] rounded-br-md bg-navy text-white dark:bg-lime dark:text-navy' : 'self-start rounded-[22px] rounded-bl-md bg-mist text-ink')}>{children}</div>;
export const Links = ({ list }) => (list?.length ? <div className="flex flex-wrap gap-2 self-start">{list.map(([l, to]) => <Link key={to} to={to} className="inline-flex min-h-10 items-center rounded-full border-2 border-line px-4 text-[15px] font-bold text-ink hover:border-ink">{l}</Link>)}</div> : null);

/** One place for the chat rules: instant built-in answer, then a fuller one if the server has an AI model. */
export function useTalk(first = []) {
  const [log, setLog] = useState(first); const [biz, setBiz] = useState(null); const seq = useRef(0);
  const ask = (q) => {
    const text = q.trim().slice(0, 600); if (!text) return; const a = reply(text); const id = (seq.current += 1); if (a.business) setBiz(a.business);
    setLog((l) => [...(l[0]?.sample ? [] : l), { me: true, text }, { id, text: a.text, cost: a.cost, links: a.links?.map(([l, to]) => [l, to === '/plan' && a.business ? `/plan?for=${a.business.id}` : to]) }].slice(-24));
    api('/assistant', { data: { question: text, known: a.known, page: window.location.pathname } }).then((r) => { if (r.reply) setLog((l) => l.map((x) => (x.id === id ? { ...x, text: r.reply, cost: null } : x))); }).catch(() => { /* the built-in answer is already shown */ });
  };
  return { log, ask, biz, setBiz, setLog };
}
export function AskBox({ onAsk, autoFocus }) {
  const [v, setV] = useState(''); const voice = useVoice((t) => onAsk(t));
  return (
    <form className="mt-auto" onSubmit={(e) => { e.preventDefault(); onAsk(v); setV(''); }}>
      <div className="flex items-center gap-2">
        <label className="min-w-0 flex-1"><span className="sr-only">Ask a question</span><input type="text" autoFocus={autoFocus} maxLength={600} placeholder={voice?.on ? 'Listening…' : 'Type here, Hindi or English'} value={v} onChange={(e) => setV(e.target.value)} className="h-14 w-full rounded-full border-2 border-line bg-card px-5 text-lg text-ink placeholder:text-body focus:border-ink focus:outline-none" /></label>
        {voice && <button type="button" onClick={voice.toggle} aria-label={voice.on ? 'Stop listening' : 'Speak'} className={cx('grid h-14 w-14 shrink-0 place-items-center rounded-full', voice.on ? 'bg-bad text-white' : 'bg-mist text-ink')}>{voice.on ? <Square className="h-5 w-5" /> : <Mic className="h-6 w-6" />}</button>}
        <button aria-label="Send" className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-lime text-navy"><ArrowUp className="h-6 w-6" strokeWidth={2.6} /></button>
      </div>
      {voice?.note && <p className="mt-2 px-2 text-sm text-bad" role="status">{voice.note}</p>}
    </form>
  );
}
export function Messages({ log }) {
  return log.map((m, i) => (m.me ? <Bubble key={i} me>{m.text}</Bubble> : <div key={i} className="contents"><Bubble>{m.text}</Bubble>{m.cost && <Bubble>{m.cost}</Bubble>}<Links list={m.links} /></div>));
}
export const say = (b) => [{ me: true, sample: true, text: b.say }, { text: b.reply, cost: b.cost }];

export default function Talk() {
  const t = useTalk(say(businesses[0])); const b = t.biz || businesses[0]; const box = useRef(null);
  const ask = (q) => { t.ask(q); setTimeout(() => { if (box.current) box.current.scrollTop = 1e6; }, 30); };
  return (
    <>
      <div className="mb-5 flex flex-wrap justify-center gap-2.5" role="group" aria-label="Your business">
        {businesses.map((x) => <button key={x.id} type="button" aria-pressed={x === b} onClick={() => { t.setBiz(x); t.setLog(say(x)); }} className={cx('min-h-11 rounded-full px-4 text-lg font-bold transition-colors sm:min-h-12 sm:px-6', x === b ? 'bg-navy text-white dark:bg-lime dark:text-navy' : 'bg-card text-ink hover:bg-white/70 dark:hover:bg-mist')}>{x.n}</button>)}
      </div>
      <div className="grid gap-4 rounded-[36px] bg-card p-3 [overflow-anchor:none] sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
        <div className="flex flex-col gap-3.5 p-3 text-lg sm:p-5"><div ref={box} className="flex max-h-[430px] flex-col gap-3.5 overflow-y-auto" aria-live="polite"><Messages log={t.log} /></div><AskBox onAsk={ask} /></div>
        <div key={b.id} className="panel-in flex flex-col gap-4 rounded-[24px] bg-navy p-5 text-white sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="!text-3xl !text-white">{b.title}</h2><span className="text-[#A9BDD6]">Sample data</span></div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">{b.nums.map((x) => <div key={x.l} className="rounded-[18px] bg-panel p-3.5 sm:p-5"><div className="text-[clamp(26px,3vw,44px)] font-extrabold leading-tight tracking-tight text-lime">{x.v}</div><div className="leading-tight sm:text-[17px]">{x.l}</div></div>)}</div>
          <div className="flex flex-col gap-2">{b.rows.map((x) => <div key={x.a} className="flex justify-between gap-4 rounded-[14px] bg-panel px-4 py-2.5 sm:px-5 sm:text-lg"><span className="font-semibold">{x.a}</span><span className="text-right text-[#C9D7E8]">{x.b}</span></div>)}</div>
          <div className="mt-auto flex flex-wrap gap-3 pt-1"><Link to={`/demos/${b.demo}`} className="btn !bg-lime !text-navy hover:!bg-white">Open the working demo</Link><Link to={`/plan?for=${b.id}`} className="btn !bg-panel !text-white hover:!bg-white hover:!text-navy">Make my plan</Link></div>
        </div>
      </div>
    </>
  );
}
