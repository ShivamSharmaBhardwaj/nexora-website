import { useState } from 'react';
import { rupees } from '../components/ui';
import { inDays, Mini, Stat, Stats, Table, Tabs, Tag } from './kit';

const start = [
  { id: 'Shop 1', type: 'Shop', tenant: 'Gupta Medicals', rent: 35000, paid: 35000, lease: 210 }, { id: 'Shop 2', type: 'Shop', tenant: 'Mobile Point', rent: 32000, paid: 0, lease: 24 },
  { id: 'Office 101', type: 'Office', tenant: 'Verma & Associates', rent: 48000, paid: 20000, lease: 400 }, { id: 'Office 102', type: 'Office', tenant: null, rent: 45000, paid: 0, lease: 0 },
  { id: 'Flat 201', type: 'Flat', tenant: 'A. Srivastava', rent: 18000, paid: 18000, lease: 95 },
];

export default function Property() {
  const [tab, setTab] = useState('Rent');
  const [units, setUnits] = useState(start);
  const [jobs, setJobs] = useState([{ id: 1, unit: 'Shop 2', what: 'Shutter not closing', done: false }, { id: 2, unit: 'Flat 201', what: 'Water leak in kitchen', done: false }]);
  const [form, setForm] = useState({ unit: 'Shop 1', what: '' });
  const let_ = units.filter((u) => u.tenant);
  const due = let_.reduce((t, u) => t + u.rent - u.paid, 0);
  const pay = (id, paid) => setUnits((l) => l.map((u) => (u.id === id ? { ...u, paid } : u)));
  const add = (e) => { e.preventDefault(); if (form.what.trim()) { setJobs([...jobs, { id: Date.now(), unit: form.unit, what: form.what.trim(), done: false }]); setForm({ ...form, what: '' }); } };

  return (
    <div className="space-y-4">
      <Stats><Stat label="Occupied" value={`${let_.length} of ${units.length}`} /><Stat label="Collected" value={rupees(let_.reduce((t, u) => t + u.paid, 0))} tone="ok" /><Stat label="Still due" value={rupees(due)} tone={due ? 'bad' : 'ok'} /><Stat label="Open repairs" value={jobs.filter((j) => !j.done).length} /></Stats>
      <Tabs value={tab} onChange={setTab} items={['Rent', 'Leases', 'Maintenance']} />
      {tab === 'Rent' && (
        <Table fit head={['Unit', '~Tenant', '~Rent', '~Due', 'Status', '']}>
          {units.map((u) => {
            const left = u.rent - u.paid;
            return <tr key={u.id}><td className="font-semibold">{u.id}</td><td className="wide">{u.tenant || '–'}</td><td className="wide">{rupees(u.rent)}</td><td className={left && u.tenant ? 'wide font-bold' : 'wide'}>{u.tenant ? rupees(left) : '–'}</td>
              <td>{!u.tenant ? <Tag>Vacant</Tag> : !left ? <Tag tone="ok">Paid</Tag> : u.paid ? <Tag tone="warn">Part paid</Tag> : <Tag tone="bad">Unpaid</Tag>}</td>
              <td className="text-right">{u.tenant && (left ? <Mini onClick={() => pay(u.id, u.rent)}>Record {rupees(left)}</Mini> : <Mini onClick={() => pay(u.id, 0)}>Undo</Mini>)}</td></tr>;
          })}
        </Table>
      )}
      {tab === 'Leases' && (
        <Table head={['Unit', 'Tenant', 'Lease ends', '']}>
          {let_.sort((a, b) => a.lease - b.lease).map((u) => <tr key={u.id}><td className="font-semibold">{u.id}</td><td>{u.tenant}</td><td>{inDays(u.lease)} ({u.lease} days)</td><td className="text-right">{u.lease < 30 ? <Tag tone="bad">Renew now</Tag> : u.lease < 100 ? <Tag tone="warn">Coming up</Tag> : <Tag tone="ok">Active</Tag>}</td></tr>)}
        </Table>
      )}
      {tab === 'Maintenance' && (
        <>
          <form onSubmit={add} className="flex flex-wrap gap-2">
            <select aria-label="Unit" className="field !w-auto !py-2 !text-sm" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>{units.map((u) => <option key={u.id}>{u.id}</option>)}</select>
            <input aria-label="Problem" className="field min-w-40 flex-1 !py-2 !text-sm" placeholder="What needs fixing?" maxLength={80} value={form.what} onChange={(e) => setForm({ ...form, what: e.target.value })} />
            <button className="btn btn-sm">Add request</button>
          </form>
          <Table head={['Unit', 'Problem', 'Status', '']}>
            {jobs.map((j) => <tr key={j.id}><td className="font-semibold">{j.unit}</td><td>{j.what}</td><td><Tag tone={j.done ? 'ok' : 'warn'}>{j.done ? 'Fixed' : 'Open'}</Tag></td><td className="text-right"><Mini onClick={() => setJobs(jobs.map((x) => (x.id === j.id ? { ...x, done: !x.done } : x)))}>{j.done ? 'Reopen' : 'Mark fixed'}</Mini></td></tr>)}
          </Table>
        </>
      )}
    </div>
  );
}
