import { useState } from 'react';
import { rupees } from '../components/ui';
import { Mini, Stat, Stats, Table, Tabs, Tag } from './kit';

const staff = [
  { id: 1, name: 'Neha Agarwal', dept: 'Accounts', salary: 32000, absent: 1 }, { id: 2, name: 'Imran Khan', dept: 'Sales', salary: 28000, absent: 0 },
  { id: 3, name: 'Pooja Yadav', dept: 'Operations', salary: 24000, absent: 3 }, { id: 4, name: 'Vikas Chauhan', dept: 'Warehouse', salary: 19000, absent: 2 },
  { id: 5, name: 'Ritu Saxena', dept: 'Sales', salary: 30000, absent: 0 },
];
const next = { Present: 'Absent', Absent: 'On leave', 'On leave': 'Present' };
const tone = { Present: 'ok', Absent: 'bad', 'On leave': 'warn' };
const DAYS = 26;

export default function Hrms() {
  const [tab, setTab] = useState('Attendance');
  const [marks, setMarks] = useState({ 1: 'Present', 2: 'Present', 3: 'On leave', 4: 'Absent', 5: 'Present' });
  const [leaves, setLeaves] = useState([{ id: 1, who: 'Pooja Yadav', days: '2 days', why: 'Family function', status: 'Pending' }, { id: 2, who: 'Imran Khan', days: '1 day', why: 'Medical', status: 'Pending' }]);
  const pay = staff.map((s) => {
    const absent = s.absent + (marks[s.id] === 'Absent' ? 1 : 0);
    const earned = Math.round((s.salary / DAYS) * (DAYS - absent));
    const pf = Math.round(Math.min(earned * 0.5, 25000) * 0.12);
    return { ...s, absent, earned, pf, net: earned - pf };
  });
  const count = (k) => Object.values(marks).filter((m) => m === k).length;
  const decide = (id, status) => setLeaves((l) => l.map((x) => (x.id === id ? { ...x, status } : x)));

  return (
    <div className="space-y-4">
      <Stats><Stat label="Employees" value={staff.length} /><Stat label="Present today" value={count('Present')} tone="ok" /><Stat label="Absent today" value={count('Absent')} tone="bad" /><Stat label="Payroll this month" value={rupees(pay.reduce((t, p) => t + p.net, 0))} /></Stats>
      <Tabs value={tab} onChange={setTab} items={['Attendance', 'Payroll', 'Leave requests']} />
      {tab === 'Attendance' && (
        <Table fit head={['Employee', '~Department', 'Today', '']}>
          {staff.map((s) => <tr key={s.id}><td className="font-semibold">{s.name}</td><td className="wide">{s.dept}</td><td><Tag tone={tone[marks[s.id]]}>{marks[s.id]}</Tag></td>
            <td className="text-right"><Mini onClick={() => setMarks({ ...marks, [s.id]: next[marks[s.id]] })}>Mark {next[marks[s.id]].toLowerCase()}</Mini></td></tr>)}
        </Table>
      )}
      {tab === 'Payroll' && (
        <>
          <Table head={['Employee', 'Monthly', 'Absent', 'Earned', 'PF', 'To pay']}>
            {pay.map((p) => <tr key={p.id}><td className="font-semibold">{p.name}</td><td>{rupees(p.salary)}</td><td>{p.absent}</td><td>{rupees(p.earned)}</td><td>{rupees(p.pf)}</td><td className="font-bold">{rupees(p.net)}</td></tr>)}
          </Table>
          <p className="text-[13px]">Mark someone absent in Attendance and their salary changes here. {DAYS} working days; PF at 12% of basic (half of salary earned, up to ₹25,000) in this sample.</p>
        </>
      )}
      {tab === 'Leave requests' && (
        <Table head={['Employee', 'Length', 'Reason', 'Status', '']}>
          {leaves.map((l) => <tr key={l.id}><td className="font-semibold">{l.who}</td><td>{l.days}</td><td>{l.why}</td><td><Tag tone={l.status === 'Approved' ? 'ok' : l.status === 'Declined' ? 'bad' : 'warn'}>{l.status}</Tag></td>
            <td><div className="flex justify-end gap-2">{l.status === 'Pending' ? <><Mini onClick={() => decide(l.id, 'Approved')}>Approve</Mini><Mini onClick={() => decide(l.id, 'Declined')}>Decline</Mini></> : <Mini onClick={() => decide(l.id, 'Pending')}>Undo</Mini>}</div></td></tr>)}
        </Table>
      )}
    </div>
  );
}
