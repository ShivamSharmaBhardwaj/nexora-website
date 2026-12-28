import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { cx } from '../components/ui';

const menu = ['Prices', 'Timings', 'Order status', 'Talk to a person'];
const hello = { bot: true, text: 'Namaste! This is Agra Sweets & Snacks. How can I help?', options: menu };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

export default function WhatsApp() {
  const [log, setLog] = useState([hello]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [step, setStep] = useState(null);
  const [lead, setLead] = useState({});
  const list = useRef(null);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [log, typing]);

  const reply = (msg) => {
    const t = msg.toLowerCase();
    if (step === 'order') { setStep(null); return /\d{3,}/.test(t) ? { text: `Order ${t.match(/\d{3,}/)[0]} is packed and leaves the shop at 4 pm today.`, options: menu } : { text: 'I could not find that. Order numbers look like 1042.', options: ['Order status', 'Talk to a person'] }; }
    if (step === 'name') { setLead({ name: msg }); setStep('need'); return { text: `Thanks, ${msg}. What do you need?` }; }
    if (step === 'need') { setLead((l) => ({ ...l, need: msg })); setStep(null); return { text: 'Noted. Our team will call you back within working hours.', options: menu }; }
    if (/price|rate|cost|kitna|daam/.test(t)) return { text: 'Petha ₹280/kg\nDalmoth ₹320/kg\nMixed gift box ₹650\n\nFor bulk orders I can take your details.', options: ['Bulk order', 'Timings'] };
    if (/tim|open|close|kab/.test(t)) return { text: 'We are open 9 am to 9 pm, every day.', options: menu };
    if (/order status|track|status/.test(t)) { setStep('order'); return { text: 'Please send your order number, for example 1042.' }; }
    if (/person|human|call|bulk|talk/.test(t)) { setStep('name'); return { text: 'Sure. May I have your name?' }; }
    if (/hi|hello|namaste|hey/.test(t)) return { text: 'Hello! What would you like to know?', options: menu };
    return { text: 'I am not sure about that one. Choose an option, or I can pass you to our staff.', options: menu };
  };
  const send = async (msg) => {
    if (!msg.trim() || typing) return;
    setText(''); setLog((l) => [...l.map((m) => ({ ...m, options: null })), { text: msg.trim() }]); setTyping(true);
    const r = reply(msg.trim());
    await wait(700);
    setTyping(false); setLog((l) => [...l, { bot: true, ...r }]);
  };

  return (
    <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
      <div className="flex h-[430px] flex-col overflow-hidden rounded-xl border border-line">
        <div className="bg-[#0B5D50] px-4 py-3 text-white"><p className="font-semibold">Agra Sweets & Snacks</p><p className="text-[13px] text-white/80">{typing ? 'typing…' : 'online'}</p></div>
        <div ref={list} className="flex-1 space-y-2.5 overflow-y-auto bg-[#EFE9E1] p-3.5 dark:bg-[#0C1720]" aria-live="polite">
          {log.map((m, i) => (
            <div key={i} className={cx('flex flex-col', m.bot ? 'items-start' : 'items-end')}>
              <p className={cx('max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-sm', m.bot ? 'bg-white text-[#14231F] dark:bg-[#1F2C34] dark:text-white' : 'bg-[#D6F8C8] text-[#14231F]')}>{m.text}</p>
              {m.options && <div className="mt-1.5 flex flex-wrap gap-1.5">{m.options.map((o) => <button key={o} type="button" onClick={() => send(o)} className="min-h-9 rounded-full border border-[#0B5D50]/40 bg-white px-3 text-[13px] font-semibold text-[#0B5D50] hover:bg-[#E3F5F1]">{o}</button>)}</div>}
            </div>
          ))}
        </div>
        <form className="flex gap-2 border-t border-line bg-card p-2.5" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <input aria-label="Message" className="field !py-2" placeholder="Type a message" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} />
          <button className="btn !px-3.5" aria-label="Send"><Send className="h-5 w-5" /></button>
        </form>
      </div>
      <div className="space-y-3">
        <h3 className="text-base">What your staff see</h3>
        <div className="rounded-lg bg-mist p-4 text-sm">
          {lead.name ? <dl className="space-y-1.5"><div><dt className="inline font-semibold text-ink">Lead: </dt><dd className="inline">{lead.name}</dd></div><div><dt className="inline font-semibold text-ink">Needs: </dt><dd className="inline">{lead.need || 'answering now…'}</dd></div></dl> : 'No leads yet. Choose “Talk to a person” in the chat and one appears here.'}
        </div>
        <p className="text-[13px]">The replies here follow a fixed script. Yours would use your own menu, prices and orders.</p>
        <button type="button" className="btn-line btn-sm" onClick={() => { setLog([hello]); setLead({}); setStep(null); }}>Start again</button>
      </div>
    </div>
  );
}
