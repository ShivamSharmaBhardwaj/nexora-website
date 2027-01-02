import { useState } from 'react';
import { rupees } from '../components/ui';
import { Stat, Stats, Table, Tabs, Tag } from './kit';

const LIMITS = { 'Ministry rule, 2017': { pH: [6.5, 9], BOD: [0, 30], COD: null, TSS: [0, 100] }, 'NGT order, 2019': { pH: [5.5, 9], BOD: [0, 10], COD: [0, 50], TSS: [0, 20] } };
const In = ({ label, value, onChange }) => <label className="text-sm font-semibold text-ink">{label}<input type="number" step="any" min="0" className="field mt-1 !py-2 font-normal" value={value} onChange={(e) => onChange(e.target.value)} /></label>;
const n = (v) => Math.max(0, Number(v) || 0);

export default function StpSolar() {
  const [tab, setTab] = useState('Water test'); const [rule, setRule] = useState('NGT order, 2019'); const [t, setT] = useState({ pH: 7.4, BOD: 14, COD: 42, TSS: 18 });
  const [s, setS] = useState({ size: 100, units: 412, grid: 96, rate: 8, credit: 3 }); const [w, setW] = useState({ old: 184320, now: 184395, kwh: 62 });
  const judge = (k) => { const l = LIMITS[rule][k]; return l ? (t[k] !== '' && n(t[k]) >= l[0] && n(t[k]) <= l[1] ? 'ok' : 'bad') : 'none'; }; const bad = Object.keys(t).filter((k) => judge(k) === 'bad');
  const out = Math.min(n(s.grid), n(s.units)); const own = n(s.units) - out; const per = n(s.size) ? n(s.units) / n(s.size) : 0; const kl = n(w.now) - n(w.old);
  return (
    <div className="space-y-4">
      <Tabs value={tab} onChange={setTab} items={['Water test', 'STP today', 'Solar today']} />
      {tab === 'Water test' && <>
        <label className="block max-w-xs text-sm font-semibold text-ink">Compare with<select className="field mt-1 !py-2 font-normal" value={rule} onChange={(e) => setRule(e.target.value)}>{Object.keys(LIMITS).map((x) => <option key={x}>{x}</option>)}</select></label>
        <Table fit head={['Value', 'Result', 'Limit', '']}>{Object.keys(t).map((k) => { const l = LIMITS[rule][k]; const j = judge(k); return <tr key={k}><td className="font-semibold">{k}</td><td className="w-28"><input aria-label={k} type="number" step="any" min="0" className="field !px-2 !py-1.5 !text-sm" value={t[k]} onChange={(e) => setT({ ...t, [k]: e.target.value })} /></td><td>{l ? (k === 'pH' ? `${l[0]} to ${l[1]}` : `up to ${l[1]} mg/l`) : 'not set'}</td><td><Tag tone={j}>{{ ok: 'Inside', bad: 'Outside', none: 'No limit' }[j]}</Tag></td></tr>; })}</Table>
        <p role="status" className={bad.length ? 'font-semibold text-bad' : 'font-semibold text-ok'}>{bad.length ? `${bad.join(' and ')} outside the limit. The manager gets a warning.` : 'All values are inside the limits.'}</p></>}
      {tab === 'STP today' && <>
        <div className="grid gap-3 sm:grid-cols-3"><In label="Meter yesterday, kL" value={w.old} onChange={(v) => setW({ ...w, old: v })} /><In label="Meter today, kL" value={w.now} onChange={(v) => setW({ ...w, now: v })} /><In label="Electricity used, units" value={w.kwh} onChange={(v) => setW({ ...w, kwh: v })} /></div>
        {kl < 0 ? <p role="status" className="font-semibold text-bad">Today is lower than yesterday. Check the reading, or tick “new meter” in the full program.</p> : <Stats><Stat label="Water treated" value={`${kl.toLocaleString('en-IN')} kL`} tone="ok" /><Stat label="Units for each kL" value={kl ? (n(w.kwh) / kl).toFixed(2) : '–'} /></Stats>}</>}
      {tab === 'Solar today' && <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5"><In label="Plant, kWp" value={s.size} onChange={(v) => setS({ ...s, size: v })} /><In label="Units made" value={s.units} onChange={(v) => setS({ ...s, units: v })} /><In label="Given to grid" value={s.grid} onChange={(v) => setS({ ...s, grid: v })} /><In label="Your rate ₹" value={s.rate} onChange={(v) => setS({ ...s, rate: v })} /><In label="Grid credit ₹" value={s.credit} onChange={(v) => setS({ ...s, credit: v })} /></div>
        <Stats><Stat label="Units for each kWp" value={per.toFixed(2)} tone={per >= 3 ? 'ok' : 'bad'} /><Stat label="CUF" value={`${((per / 24) * 100).toFixed(1)}%`} /><Stat label="Used yourself" value={`${own.toLocaleString('en-IN')} units`} /><Stat label="Saved today" value={rupees(own * n(s.rate) + out * n(s.credit))} tone="ok" /></Stats>
        <p className="text-[13px]">A clear day gives about 4 to 5.5 units for each kWp. Below 3 is marked here as low.</p></>}
    </div>
  );
}
