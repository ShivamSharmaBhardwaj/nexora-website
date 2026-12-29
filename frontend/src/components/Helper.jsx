import { useEffect, useRef, useState } from 'react';
import { MessageCircleQuestion, X } from 'lucide-react';
import { company } from '../data/company';
import { AskBox, Messages, useTalk } from './Talk';

/** The same assistant on every page except home, where it is the page. */
export default function Helper() {
  const [open, setOpen] = useState(false); const t = useTalk([{ text: 'Hello. Ask about price, time or a demo, in Hindi or English.', links: [['Make my plan', '/plan']] }]); const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [t.log]); useEffect(() => { const k = (e) => e.key === 'Escape' && setOpen(false); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-50 inline-flex min-h-14 items-center gap-2 rounded-full bg-lime px-5 text-lg font-bold text-navy shadow-xl shadow-navy/25"><MessageCircleQuestion aria-hidden /><span className="sr-only sm:not-sr-only">Ask us</span></button>;
  return (
    <section role="dialog" aria-label="Assistant" className="fixed inset-x-3 bottom-3 z-50 flex max-h-[min(620px,calc(100dvh-24px))] flex-col overflow-hidden rounded-[28px] bg-card shadow-2xl shadow-navy/40 sm:left-auto sm:right-5 sm:w-[410px]">
      <div className="flex items-center justify-between bg-navy px-5 py-3 text-white"><b className="text-lg">Assistant</b><a href={company.whatsapp} target="_blank" rel="noreferrer" className="ml-auto mr-2 rounded-full px-3 py-1.5 font-semibold text-lime hover:underline">Person on WhatsApp</a><button type="button" aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" onClick={() => setOpen(false)}><X /></button></div>
      <div className="flex min-h-56 flex-1 flex-col gap-3 overflow-y-auto p-4 text-[17px]" aria-live="polite"><Messages log={t.log} /><span ref={end} /></div>
      <div className="p-3 pt-0"><AskBox onAsk={t.ask} autoFocus /><p className="px-3 pt-2 text-sm">Automatic answers. Your question is kept so we can improve them, so please leave out private details.</p></div>
    </section>
  );
}
