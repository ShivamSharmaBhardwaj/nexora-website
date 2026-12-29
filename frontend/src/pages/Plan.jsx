import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Copy, MessageCircle, Printer } from 'lucide-react';
import { cx, PageHead, rupees, useToast } from '../components/ui';
import { businesses, modules } from '../data/businesses';
import { company } from '../data/company';

const Pick = ({ on, children, ...p }) => <button type="button" aria-pressed={on} className={cx('min-h-12 rounded-full px-5 text-left text-lg font-bold', on ? 'bg-navy text-white dark:bg-lime dark:text-navy' : 'bg-card text-ink')} {...p}>{on && <Check className="-ml-1 mr-2 inline h-5 w-5" aria-hidden />}{children}</button>;
const SIZE = ['1 to 5 people', '6 to 25', '26 to 100', 'More than 100']; const NOW = ['Registers and paper', 'Excel or Google Sheets', 'Another software', 'Only WhatsApp']; const WHERE = ['On our own computer', 'Online', 'Not sure'];

export function makePlan({ biz, needs, size, now, where }) {
  const l = needs.map((k) => modules[k]); const known = l.filter((m) => m.from); const total = known.reduce((s, m) => s + m.from, 0); const quote = l.filter((m) => !m.from);
  const steps = [now === NOW[0] ? 'We visit or call, and copy one real page of your register to see every column you need.' : now === NOW[1] ? 'You share your sheets. We clean them and import the old entries.' : now === NOW[2] ? 'We check what can be exported from your present software before you leave it.' : 'We list the messages you send every day and turn them into forms and replies.',
    `Start with ${l[0].name}, because it is the first problem you chose.${l.length > 1 ? ` Add ${l.slice(1).map((m) => m.name).join(', then ')} after people are used to it.` : ''}`, size === SIZE[0] ? 'One training session, on your phones.' : 'Train one person in each team first, then everyone. Run old and new side by side for a week.', where === WHERE[0] ? 'It runs on your office computer. Keep that computer on, and copy the backup to another disk.' : where === WHERE[1] ? 'It runs online, so you can open it from anywhere. Hosting is part of the quote.' : 'We help you choose between your own computer and online hosting.'];
  const weeks = [Math.max(...l.map((m) => m.weeks[0])), l.reduce((s, m) => s + m.weeks[1], 0)];
  const price = total ? `From ${rupees(total)}${quote.length ? `, plus a quote for ${quote.map((m) => m.name).join(' and ')}` : ''}` : `Quoted after a free talk: ${quote.map((m) => m.name).join(' and ')}`;
  const time = weeks[1] >= 12 ? 'Most custom systems take 3 to 6 months, with working parts earlier' : `About ${weeks[0]} to ${weeks[1]} weeks, depending on the order`;
  const text = [`Software plan for: ${biz.n}`, `People: ${size}. Today: ${now}. Runs: ${where}.`, '', ...l.map((m) => `- ${m.name}: ${m.what}`), '', `Price: ${price}`, `Time: ${time}`, '', ...steps.map((s, i) => `${i + 1}. ${s}`)].join('\n');
  return { l, steps, price, time, text };
}
export default function Plan() {
  const [params] = useSearchParams(); const start = businesses.find((b) => b.id === params.get('for')); const [f, setF] = useState({ biz: start || null, needs: start ? start.needs : [], size: '', now: '', where: '' }); const set = (x) => setF({ ...f, ...x }); const go = useNavigate(); const toast = useToast(); const ready = f.biz && f.needs.length && f.size && f.now && f.where; const p = ready ? makePlan(f) : null;
  const send = () => { try { sessionStorage.setItem('plan', JSON.stringify({ text: p.text, about: p.l[0].name })); } catch { /* the form still opens */ } go('/contact?plan=1'); };
  const Q = ({ t, list, k }) => <fieldset><legend className="mb-3 text-2xl font-extrabold tracking-tight text-ink">{t}</legend><div className="flex flex-wrap gap-2.5">{list.map((x) => <Pick key={x} on={f[k] === x} onClick={() => set({ [k]: x })}>{x}</Pick>)}</div></fieldset>;
  return (
    <>
      <PageHead title="Your software plan, in a minute">Answer five questions. You get the parts you need, a starting price and the order to do it in.</PageHead>
      <div className="wrap grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="no-print space-y-9">
          <fieldset><legend className="mb-3 text-2xl font-extrabold tracking-tight text-ink">What do you run?</legend><div className="flex flex-wrap gap-2.5">{[...businesses, { id: 'other', n: 'Something else', needs: [] }].map((b) => <Pick key={b.id} on={f.biz?.id === b.id} onClick={() => set({ biz: b, needs: f.needs.length ? f.needs : b.needs })}>{b.n}</Pick>)}</div></fieldset>
          <fieldset><legend className="mb-1 text-2xl font-extrabold tracking-tight text-ink">What troubles you most?</legend><p className="mb-3">Tap the biggest one first.</p><div className="flex flex-wrap gap-2.5">{Object.entries(modules).map(([k, m]) => <Pick key={k} on={f.needs.includes(k)} onClick={() => set({ needs: f.needs.includes(k) ? f.needs.filter((x) => x !== k) : [...f.needs, k].slice(0, 4) })}>{m.ask}</Pick>)}</div></fieldset>
          {Q({ t: 'How many people will use it?', list: SIZE, k: 'size' })}{Q({ t: 'How is it done today?', list: NOW, k: 'now' })}{Q({ t: 'Where should it run?', list: WHERE, k: 'where' })}
        </div>
        <div className="rounded-[28px] bg-navy p-6 text-white sm:p-8 lg:sticky lg:top-24" aria-live="polite">
          {!p ? <><h2 className="!text-white">Your plan appears here</h2><p className="mt-3 text-lg text-[#C9D7E8]">{[!f.biz && 'choose your business', !f.needs.length && 'choose a problem', !f.size && 'how many people', !f.now && 'how it is done today', !f.where && 'where it runs'].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase())}.</p></>
            : <><h2 className="!text-white">Plan for your {f.biz.id === 'other' ? 'business' : f.biz.n.toLowerCase()}</h2><p className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-lime">{p.price}</p><p className="mt-1.5 text-lg">{p.time}</p>
              <ul className="mt-6 space-y-2">{p.l.map((m) => <li key={m.name} className="rounded-[14px] bg-panel px-4 py-3"><b>{m.name}</b><span className="block text-[#C9D7E8]">{m.what}</span></li>)}</ul>
              <h3 className="mt-6 text-lg !text-white">In this order</h3><ol className="mt-2 list-decimal space-y-2 pl-5 text-[#DCE6F2]">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              <div className="no-print mt-7 flex flex-wrap gap-2.5"><button type="button" className="btn !bg-lime !text-navy hover:!bg-white" onClick={send}>Ask for a fixed quote</button><a className="btn !bg-panel !text-white hover:!bg-white hover:!text-navy" target="_blank" rel="noreferrer" href={`${company.whatsapp}?text=${encodeURIComponent(p.text)}`}><MessageCircle className="h-5 w-5" aria-hidden />WhatsApp it</a>
                <button type="button" aria-label="Copy the plan" className="btn !bg-panel !px-3.5 !text-white hover:!bg-white hover:!text-navy" onClick={async () => { try { await navigator.clipboard.writeText(p.text); toast('Plan copied'); } catch { toast('The browser did not allow copying', true); } }}><Copy className="h-5 w-5" /></button><button type="button" aria-label="Print the plan" className="btn !bg-panel !px-3.5 !text-white hover:!bg-white hover:!text-navy" onClick={() => window.print()}><Printer className="h-5 w-5" /></button></div>
              <p className="mt-5 text-[#A9BDD6]">These are starting prices. The fixed quote comes after a free talk.</p></>}
        </div>
      </div>
    </>
  );
}
