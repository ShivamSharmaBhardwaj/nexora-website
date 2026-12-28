import { useState } from 'react';
import { Mini, Stat, Stats, Table, Tag } from './kit';

const flow = ['Open', 'In progress', 'Resolved'];
const tone = { Open: 'bad', 'In progress': 'warn', Resolved: 'ok' };
const staff = ['Not assigned', 'Ramesh (Electrical)', 'Sunil (Plumbing)', 'Kavita (Office)'];

export default function Complaints() {
  const [list, setList] = useState([
    { id: 1031, what: 'Lift stops at second floor', by: 'Flat 304', to: 'Ramesh (Electrical)', st: 'In progress' }, { id: 1032, what: 'Parking lights off', by: 'Gate 2', to: 'Not assigned', st: 'Open' },
    { id: 1033, what: 'Low water pressure', by: 'Flat 112', to: 'Sunil (Plumbing)', st: 'Open' }, { id: 1030, what: 'Access card not working', by: 'Flat 207', to: 'Kavita (Office)', st: 'Resolved' },
  ]);
  const [show, setShow] = useState('All');
  const [q, setQ] = useState('');
  const [f, setF] = useState({ what: '', by: '' });
  const set = (id, patch) => setList((l) => l.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const add = (e) => { e.preventDefault(); if (f.what.trim()) { setList([{ id: Math.max(...list.map((c) => c.id)) + 1, what: f.what.trim(), by: f.by.trim() || 'Front desk', to: staff[0], st: 'Open' }, ...list]); setF({ what: '', by: '' }); setShow('All'); setQ(''); } };
  const n = (s) => list.filter((c) => c.st === s).length;
  const rows = list.filter((c) => (show === 'All' || c.st === show) && `${c.id} ${c.what} ${c.by}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <Stats><Stat label="All complaints" value={list.length} /><Stat label="Open" value={n('Open')} tone="bad" /><Stat label="In progress" value={n('In progress')} /><Stat label="Resolved" value={n('Resolved')} tone="ok" /></Stats>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input aria-label="Complaint" className="field min-w-48 flex-[2] !py-2 !text-sm" placeholder="What is the problem?" maxLength={80} value={f.what} onChange={(e) => setF({ ...f, what: e.target.value })} />
        <input aria-label="Raised by" className="field min-w-28 flex-1 !py-2 !text-sm" placeholder="Raised by" maxLength={30} value={f.by} onChange={(e) => setF({ ...f, by: e.target.value })} />
        <button className="btn btn-sm">Raise complaint</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Status" className="field !w-auto !py-2 !text-sm" value={show} onChange={(e) => setShow(e.target.value)}>{['All', ...flow].map((s) => <option key={s}>{s}</option>)}</select>
        <input aria-label="Search" type="search" className="field !w-52 !py-2 !text-sm" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Table head={['Ticket', 'Problem', 'Assigned to', 'Status', '']}>
        {rows.map((c) => <tr key={c.id}><td className="font-semibold">#{c.id}</td><td>{c.what}<span className="block text-[13px] text-body">{c.by}</span></td>
          <td><select aria-label={`Assign ticket ${c.id}`} className="field !py-1.5 !text-sm" value={c.to} onChange={(e) => set(c.id, { to: e.target.value })}>{staff.map((s) => <option key={s}>{s}</option>)}</select></td>
          <td><Tag tone={tone[c.st]}>{c.st}</Tag></td><td className="text-right"><Mini onClick={() => set(c.id, { st: flow[(flow.indexOf(c.st) + 1) % 3] })}>{{ Open: 'Start', 'In progress': 'Resolve', Resolved: 'Reopen' }[c.st]}</Mini></td></tr>)}
      </Table>
      {!rows.length && <p className="text-sm">No complaints match.</p>}
    </div>
  );
}
