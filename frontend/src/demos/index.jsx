import { lazy, Suspense, useEffect, useState } from 'react';
import { Maximize2, Play } from 'lucide-react';
import { cx, Spinner } from '../components/ui';
import { software } from '../data/software';

/** Small demos inside the page: everything in them can be changed. */
export const demos = {
  hrms: lazy(() => import('./Hrms')), 'property-management': lazy(() => import('./Property')), billing: lazy(() => import('./Billing')),
  'whatsapp-bot': lazy(() => import('./WhatsApp')), 'task-management': lazy(() => import('./Tasks')), 'complaint-management': lazy(() => import('./Complaints')),
  'estate-registry': lazy(() => import('./Estate')), 'stp-solar': lazy(() => import('./StpSolar')),
};
const Wait = () => <div className="flex h-80 items-center justify-center gap-3" role="status"><Spinner />Opening the demo</div>;

export function DemoFrame({ slug, title, bare }) {
  const Demo = demos[slug]; const [on, set] = useState(false); useEffect(() => set(true), []); // dates inside differ from the prepared page
  if (!Demo) return null;
  return (
    <div id="demo" className="card overflow-hidden shadow-2xl shadow-navy/10">
      {!bare && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mist px-4 py-2.5 text-sm sm:px-6"><span className="font-semibold text-ink">{title}</span><span>Sample data. Resets when you reload.</span></div>}
      <div className="min-h-[380px] p-4 sm:p-6">{on ? <Suspense fallback={<Wait />}><Demo /></Suspense> : <Wait />}</div>
    </div>
  );
}

/** The real program with a sample company, in a frame. Loads only when asked, because it is a whole program. */
export function LiveDemo({ slug, image, open }) {
  const s = software[slug]; const live = s?.live; const [on, setOn] = useState(false); const [who, setWho] = useState(live?.people[0]?.[0] || ''); const [at, setAt] = useState('');
  useEffect(() => { if (open) setOn(true); }, [open]);
  if (!live) return null;
  const hash = at.startsWith('#'); const src = `/live/${live.app}/${hash ? '' : at}${who ? `?as=${who}` : ''}${hash ? at : ''}`;
  const Pick = ({ on: y, ...p }) => <button type="button" aria-pressed={y} className={cx('min-h-10 rounded-full px-4 text-[15px] font-bold', y ? 'bg-lime text-navy' : 'bg-panel text-white hover:bg-white hover:text-navy')} {...p} />;
  return (
    <div className="overflow-hidden rounded-[24px] bg-navy text-white shadow-2xl shadow-navy/20">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
        <span className="mr-auto font-semibold">{live.full ? 'The real program. Changes stay until you reload.' : 'The real program with a sample company. Nothing is saved.'}</span>
        {live.people.length > 1 && <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="See it as">{live.people.map(([id, n]) => <Pick key={id} on={who === id} onClick={() => { setWho(id); setAt(''); setOn(true); }}>{n}</Pick>)}</span>}
        <a href={src} target="_blank" rel="nofollow noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[15px] font-bold text-lime hover:underline"><Maximize2 className="h-4 w-4" aria-hidden />Full screen</a>
      </div>
      {on ? <iframe key={src} src={src} title={`${s.name} demo`} className="block h-[78dvh] min-h-[560px] w-full border-0 bg-white" />
        : <button type="button" onClick={() => setOn(true)} className="group relative block w-full"><img src={image} alt={`${s.name}, a screen of the program`} width="960" height="600" className="aspect-[8/5] max-h-[640px] w-full object-cover object-top opacity-60" /><span className="absolute inset-0 grid place-items-center"><span className="inline-flex min-h-16 items-center gap-3 rounded-full bg-lime px-8 text-xl font-extrabold text-navy group-hover:bg-white"><Play className="h-6 w-6" aria-hidden />Open the program</span></span></button>}
      {s.tryit.some((t) => t[1]) && <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5"><span className="text-[#C9D7E8]">Go to</span>{s.tryit.map(([t, to]) => <Pick key={t} on={on && at === to} onClick={() => { setAt(to); setOn(true); }}>{t}</Pick>)}</div>}
    </div>
  );
}
