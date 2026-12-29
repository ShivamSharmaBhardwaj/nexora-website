import { useState } from 'react';
import { Check, Mic, Square, Trash2, Undo2 } from 'lucide-react';
import { cx } from '../components/ui';
import { readTasks } from '../lib/brain';
import { useVoice } from '../lib/voice';
import { inDays, Mini, Stat, Stats, Tag } from './kit';

const cols = ['To do', 'In progress', 'To approve', 'Done']; const tone = { High: 'bad', Medium: 'warn', Low: 'none' };
const people = [['Neha Agarwal', '1'], ['Imran Khan', '2'], ['Pooja Yadav', '3'], ['Vikas Chauhan', '4']].map(([name, mobile]) => ({ name, mobile, department: '' })); const first = (m) => people.find((p) => p.mobile === m)?.name.split(' ')[0] || '';
const days = (d) => { const [y, m, x] = d.split('-').map(Number); return Math.round((new Date(y, m - 1, x) - new Date(new Date().toDateString())) / 864e5); }; const now = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const EXAMPLES = ['Imran ko bolo kal tak Sharma ji ka quotation bheje, urgent', 'नेहा शुक्रवार तक GST रिटर्न भर दे', 'Vikas to check stock every Monday'];

export default function Tasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'File GST return', who: '1', pr: 'High', due: -1, col: 0 }, { id: 2, title: 'Call vendor for quotation', who: '2', pr: 'Medium', due: 2, col: 0 }, { id: 3, title: 'Update price list', who: '3', pr: 'Low', due: 4, col: 1 },
    { id: 4, title: 'Clean the display fridge', who: '4', pr: 'High', due: 0, col: 2, photo: 1 }, { id: 5, title: 'Send monthly invoices', who: '2', pr: 'Medium', due: -3, col: 3 }]);
  const [v, setV] = useState(''); const [draft, setDraft] = useState([]); const voice = useVoice((t) => read(t));
  const read = (t) => { const l = readTasks(t, people, now()).map((x, i) => ({ id: Date.now() + i, title: x.title, who: x.assignees[0] || '', pr: x.priority, due: days(x.due_date || x.start_date), repeat: x.frequency, col: 0 })); setDraft(l); setV(''); };
  const set = (id, x) => setTasks((l) => l.map((t) => (t.id === id ? { ...t, ...x } : t))); const late = (t) => t.due < 0 && t.col < 3; const done = tasks.filter((t) => t.col === 3).length;
  return (
    <div className="space-y-4">
      <Stats><Stat label="All tasks" value={tasks.length} /><Stat label="Overdue" value={tasks.filter(late).length} tone={tasks.some(late) ? 'bad' : 'ok'} /><Stat label="To approve" value={tasks.filter((t) => t.col === 2).length} /><Stat label="Done" value={done} tone="ok" /></Stats>
      <div className="rounded-2xl bg-mist p-3 sm:p-4"><form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim().length > 3) read(v); }}><input aria-label="Say or type the work" className="field min-w-52 flex-1" placeholder={voice?.on ? 'Listening…' : 'Say or type the work, Hindi or English'} maxLength={300} value={v} onChange={(e) => setV(e.target.value)} />{voice && <button type="button" className="btn-line !px-4" aria-label={voice.on ? 'Stop' : 'Speak'} onClick={voice.toggle}>{voice.on ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5" />}</button>}<button className="btn">Make task</button></form>
        {!draft.length ? <div className="mt-3 flex flex-wrap gap-2">{EXAMPLES.map((x) => <Mini key={x} onClick={() => read(x)}>{x}</Mini>)}</div> : draft.map((d) => <div key={d.id} className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-card p-3"><b className="min-w-40 flex-1 text-ink">{d.title}</b><select aria-label="Person" className="field !w-auto !py-1.5" value={d.who} onChange={(e) => setDraft(draft.map((x) => (x === d ? { ...x, who: e.target.value } : x)))}><option value="">Who?</option>{people.map((p) => <option key={p.mobile} value={p.mobile}>{first(p.mobile)}</option>)}</select><span>{inDays(d.due)}</span><Tag tone={tone[d.pr]}>{d.pr}</Tag>{d.repeat !== 'One Time' && <Tag>{d.repeat}</Tag>}<button type="button" className="btn btn-sm" disabled={!d.who} onClick={() => { setTasks([d, ...tasks]); setDraft(draft.filter((x) => x !== d)); }}>Add</button><Mini onClick={() => setDraft(draft.filter((x) => x !== d))}>Cancel</Mini></div>)}
        {voice?.note && <p className="mt-2 text-bad" role="status">{voice.note}</p>}</div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{cols.map((c, i) => (
        <section key={c} className="rounded-2xl bg-mist p-3"><h3 className="mb-2.5 text-base">{c} ({tasks.filter((t) => t.col === i).length})</h3><div className="space-y-2">{tasks.filter((t) => t.col === i).map((t) => (
          <article key={t.id} className="rounded-2xl bg-card p-3.5"><p className={cx('font-bold', i === 3 ? 'text-body line-through' : 'text-ink')}>{t.title}</p><p className={cx('mt-1 text-[15px]', late(t) && 'font-bold text-bad')}>{first(t.who)}, {late(t) ? 'was due' : 'due'} {inDays(t.due)}</p>{t.back && <p className="mt-1 text-[15px] text-warn">Sent back: do it again</p>}
            {t.photo && i === 2 && <div className="mt-2 flex h-20 items-center justify-center rounded-xl bg-navy text-sm font-semibold text-lime">Photo, 10:42 am, 12 m from site</div>}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5"><Tag tone={tone[t.pr]}>{t.pr}</Tag><span className="ml-auto flex gap-1.5">{i === 0 && <Mini onClick={() => set(t.id, { col: 1 })}>Start</Mini>}{i === 1 && <Mini onClick={() => set(t.id, { col: 2, photo: 1, back: 0 })}>Done, add photo</Mini>}{i === 2 && <><Mini aria-label={`Send back ${t.title}`} onClick={() => set(t.id, { col: 1, back: 1 })}><Undo2 className="h-4 w-4" /></Mini><Mini onClick={() => set(t.id, { col: 3 })}><Check className="mr-1 inline h-4 w-4" aria-hidden />Approve</Mini></>}{i === 3 && <Mini aria-label={`Delete ${t.title}`} onClick={() => setTasks(tasks.filter((x) => x !== t))}><Trash2 className="h-4 w-4" /></Mini>}</span></div></article>))}</div></section>))}</div>
    </div>
  );
}
