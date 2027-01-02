import { useState } from 'react';
import { rupees } from '../components/ui';
import { inDays, Mini, Stat, Stats, Table, Tabs, Tag } from './kit';

const PAPERS = ['Registered deed', 'Mutation', 'Earlier deed', 'Tax receipt'];
const start = [
  { id: 'D-101', what: 'Land, 1,850 sq m, Nagla Example', price: 9200000, owners: [['Arjun Sample', 50], ['Kavita Sample', 50]], papers: [0, 2, 3], due: 21, why: 'Court date' },
  { id: 'D-102', what: 'Shop 14, Sample Market', price: 4100000, owners: [['Sample Estates LLP', 100]], papers: [0, 1, 2, 3], due: 88, why: 'Lease rent' },
  { id: 'D-103', what: 'House 7, Example Nagar', price: 6800000, owners: [['Arjun Sample', 40], ['Kavita Sample', 40]], papers: [0, 1], due: 6, why: 'House tax' },
];
export default function Estate() {
  const [list, setList] = useState(start); const [tab, setTab] = useState('Deeds'); const [at, setAt] = useState('D-103'); const d = list.find((x) => x.id === at); const set = (x) => setList(list.map((y) => (y.id === at ? { ...y, ...x } : y)));
  const sum = (x) => x.owners.reduce((t, o) => t + (Number(o[1]) || 0), 0); const wrong = (x) => (sum(x) !== 100 ? 1 : 0) + (PAPERS.length - x.papers.length);
  return (
    <div className="space-y-4">
      <Stats><Stat label="Properties" value={list.length} /><Stat label="Bought for" value={rupees(list.reduce((t, x) => t + x.price, 0))} /><Stat label="Papers missing" value={list.reduce((t, x) => t + PAPERS.length - x.papers.length, 0)} tone={list.some((x) => x.papers.length < PAPERS.length) ? 'bad' : 'ok'} /><Stat label="Dates in 30 days" value={list.filter((x) => x.due <= 30).length} /></Stats>
      <Tabs value={tab} onChange={setTab} items={['Deeds', 'Check one', 'Reminders']} />
      {tab === 'Deeds' && <Table head={['Deed', 'Property', 'Owners', 'Check', '']}>{list.map((x) => <tr key={x.id}><td className="font-semibold">{x.id}</td><td>{x.what}</td><td>{x.owners.map((o) => `${o[0]} ${o[1]}%`).join(', ')}</td><td>{wrong(x) ? <Tag tone="bad">{wrong(x)} to fix</Tag> : <Tag tone="ok">Complete</Tag>}</td><td className="text-right"><Mini onClick={() => { setAt(x.id); setTab('Check one'); }}>Open</Mini></td></tr>)}</Table>}
      {tab === 'Check one' && <div className="grid gap-5 md:grid-cols-2"><div><h3 className="mb-3 text-lg">{d.id}: {d.what}</h3>{d.owners.map((o, i) => <label key={o[0]} className="mb-2 flex items-center justify-between gap-3 text-sm font-semibold text-ink">{o[0]}<span className="flex items-center gap-2"><input type="number" min="0" max="100" step="any" aria-label={`Share of ${o[0]}`} className="field !w-24 !py-1.5" value={o[1]} onChange={(e) => set({ owners: d.owners.map((y, k) => (k === i ? [y[0], e.target.value] : y)) })} />%</span></label>)}
        <p role="status" className={sum(d) === 100 ? 'font-semibold text-ok' : 'font-semibold text-bad'}>{sum(d) === 100 ? 'The shares make 100%.' : `The shares make ${sum(d)}%. Something is missing in this deed.`}</p></div>
        <fieldset><legend className="mb-3 font-bold text-ink">Papers on this deed</legend>{PAPERS.map((p, i) => <label key={p} className="mb-2 flex items-center gap-3 text-ink"><input type="checkbox" className="h-5 w-5" checked={d.papers.includes(i)} onChange={(e) => set({ papers: e.target.checked ? [...d.papers, i] : d.papers.filter((y) => y !== i) })} />{p}{!d.papers.includes(i) && <Tag tone="bad">Missing</Tag>}</label>)}</fieldset></div>}
      {tab === 'Reminders' && <Table fit head={['Property', 'What', 'When', '']}>{[...list].sort((a, b) => a.due - b.due).map((x) => <tr key={x.id}><td className="font-semibold">{x.id}</td><td>{x.why}</td><td>{inDays(x.due)}</td><td><Tag tone={x.due < 10 ? 'bad' : x.due < 30 ? 'warn' : 'ok'}>{x.due} days</Tag></td></tr>)}</Table>}
    </div>
  );
}
