import { useState } from 'react';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { cx } from '../components/ui';
import { inDays, Stat, Stats, Tag } from './kit';

const cols = ['To do', 'In progress', 'Done'];
const people = ['Neha', 'Imran', 'Pooja'];
const tone = { High: 'bad', Medium: 'warn', Low: 'none' };

export default function Tasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'File GST return', who: 'Neha', pr: 'High', due: -1, col: 0 }, { id: 2, title: 'Call vendor for quotation', who: 'Imran', pr: 'Medium', due: 2, col: 0 },
    { id: 3, title: 'Update price list', who: 'Pooja', pr: 'Low', due: 4, col: 1 }, { id: 4, title: 'Renew fire safety certificate', who: 'Neha', pr: 'High', due: 6, col: 1 }, { id: 5, title: 'Send monthly invoices', who: 'Imran', pr: 'Medium', due: -3, col: 2 },
  ]);
  const [f, setF] = useState({ title: '', who: 'Neha', pr: 'Medium' });
  const move = (id, by) => setTasks((l) => l.map((t) => (t.id === id ? { ...t, col: t.col + by } : t)));
  const add = (e) => { e.preventDefault(); if (f.title.trim()) { setTasks([...tasks, { ...f, title: f.title.trim(), id: Date.now(), due: 3, col: 0 }]); setF({ ...f, title: '' }); } };
  const late = (t) => t.due < 0 && t.col < 2;
  const done = tasks.filter((t) => t.col === 2).length;
  return (
    <div className="space-y-4">
      <Stats><Stat label="All tasks" value={tasks.length} /><Stat label="Overdue" value={tasks.filter(late).length} tone={tasks.some(late) ? 'bad' : 'ok'} /><Stat label="Done" value={done} tone="ok" /><Stat label="Progress" value={`${tasks.length ? Math.round((done / tasks.length) * 100) : 0}%`} /></Stats>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input aria-label="New task" className="field min-w-48 flex-1 !py-2 !text-sm" placeholder="Add a task" maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <select aria-label="Owner" className="field !w-auto !py-2 !text-sm" value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })}>{people.map((p) => <option key={p}>{p}</option>)}</select>
        <select aria-label="Priority" className="field !w-auto !py-2 !text-sm" value={f.pr} onChange={(e) => setF({ ...f, pr: e.target.value })}>{Object.keys(tone).map((p) => <option key={p}>{p}</option>)}</select>
        <button className="btn btn-sm">Add</button>
      </form>
      <div className="grid gap-3 md:grid-cols-3">
        {cols.map((c, i) => (
          <section key={c} className="rounded-lg bg-mist p-3">
            <h3 className="mb-2.5 text-sm">{c} ({tasks.filter((t) => t.col === i).length})</h3>
            <div className="space-y-2">
              {tasks.filter((t) => t.col === i).map((t) => (
                <article key={t.id} className="rounded-lg border border-line bg-card p-3">
                  <p className={cx('text-sm font-semibold', i === 2 ? 'text-body line-through' : 'text-ink')}>{t.title}</p>
                  <p className={cx('mt-1 text-[13px]', late(t) && 'font-semibold text-bad')}>{t.who}, {late(t) ? 'was due' : 'due'} {inDays(t.due)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Tag tone={tone[t.pr]}>{t.pr}</Tag>
                    <span className="flex">
                      <button type="button" className="icon-btn !h-9 !w-9" disabled={i === 0} aria-label={`Move ${t.title} back`} onClick={() => move(t.id, -1)}><ArrowLeft className="h-4 w-4" /></button>
                      <button type="button" className="icon-btn !h-9 !w-9" disabled={i === 2} aria-label={`Move ${t.title} forward`} onClick={() => move(t.id, 1)}><ArrowRight className="h-4 w-4" /></button>
                      <button type="button" className="icon-btn !h-9 !w-9" aria-label={`Delete ${t.title}`} onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}><Trash2 className="h-4 w-4" /></button>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
