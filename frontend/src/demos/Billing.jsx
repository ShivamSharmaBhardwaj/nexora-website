import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { rupees } from '../components/ui';
import { Stat, Stats, Table, Tabs } from './kit';

const states = ['Uttar Pradesh', 'Delhi', 'Haryana', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan'];
const money = (n) => rupees(n, 2);

function Invoice() {
  const [customer, setCustomer] = useState('Sharma Traders');
  const [place, setPlace] = useState('Uttar Pradesh');
  const [paid, setPaid] = useState(false);
  const [rows, setRows] = useState([{ id: 1, item: 'Dining chair', qty: 4, rate: 4200, gst: 18 }, { id: 2, item: 'Cotton table cover', qty: 10, rate: 650, gst: 5 }]);
  const set = (id, k, v) => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: k === 'item' ? v : v === '' ? '' : Math.min(1e7, Math.max(0, +v)) } : r)));
  const base = (r) => (+r.qty || 0) * (+r.rate || 0);
  const taxable = rows.reduce((t, r) => t + base(r), 0);
  const tax = rows.reduce((t, r) => t + (base(r) * r.gst) / 100, 0);
  const total = Math.round(taxable + tax);
  const cell = 'field !px-2 !py-1.5 !text-sm';

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm font-semibold text-ink">Bill to<input className="field mt-1 !py-2 font-normal" value={customer} maxLength={60} onChange={(e) => setCustomer(e.target.value)} /></label>
        <label className="text-sm font-semibold text-ink">Place of supply<select className="field mt-1 !py-2 font-normal" value={place} onChange={(e) => setPlace(e.target.value)}>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button type="button" onClick={() => setPaid(!paid)} className={paid ? 'btn !bg-ok dark:!text-navy' : 'btn-line'}>{paid ? 'Paid' : 'Mark as paid'}</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="border-b border-line">{['Item', 'Qty', 'Rate', 'GST', 'Amount', ''].map((h) => <th key={h} className="px-1 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="text-ink [&_td]:px-1 [&_td]:py-1.5">
            {rows.map((r) => (
              <tr key={r.id}>
                <td><input aria-label="Item" className={cell} value={r.item} maxLength={60} onChange={(e) => set(r.id, 'item', e.target.value)} /></td>
                <td className="w-20"><input aria-label="Quantity" type="number" min="0" className={cell} value={r.qty} onChange={(e) => set(r.id, 'qty', e.target.value)} /></td>
                <td className="w-28"><input aria-label="Rate" type="number" min="0" className={cell} value={r.rate} onChange={(e) => set(r.id, 'rate', e.target.value)} /></td>
                <td className="w-24"><select aria-label="GST rate" className={cell} value={r.gst} onChange={(e) => set(r.id, 'gst', e.target.value)}>{[0, 5, 18, 40].map((g) => <option key={g} value={g}>{g}%</option>)}</select></td>
                <td className="w-28 whitespace-nowrap font-semibold">{money(base(r))}</td>
                <td className="w-10"><button type="button" className="icon-btn !h-9 !w-9" aria-label={`Remove ${r.item || 'item'}`} disabled={rows.length < 2} onClick={() => setRows(rows.filter((x) => x.id !== r.id))}><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <button type="button" className="btn-line btn-sm" disabled={rows.length >= 8} onClick={() => setRows([...rows, { id: Date.now(), item: '', qty: 1, rate: 0, gst: 18 }])}><Plus className="h-4 w-4" aria-hidden />Add item</button>
        <dl className="w-full space-y-1.5 text-sm sm:w-72 [&>div]:flex [&>div]:justify-between [&_dd]:text-ink">
          <div><dt>Taxable value</dt><dd>{money(taxable)}</dd></div>
          {place === 'Uttar Pradesh'
            ? <><div><dt>CGST</dt><dd>{money(tax / 2)}</dd></div><div><dt>SGST</dt><dd>{money(tax / 2)}</dd></div></>
            : <div><dt>IGST</dt><dd>{money(tax)}</dd></div>}
          <div className="border-t border-line pt-2 text-lg font-bold text-ink"><dt>Total</dt><dd>{rupees(total)}</dd></div>
        </dl>
      </div>
      <p className="text-[13px]">Seller is in Uttar Pradesh. Change the place of supply and the tax switches between CGST + SGST and IGST.</p>
    </div>
  );
}

const num = (v) => Math.max(0, Number(v) || 0);
const Num = ({ label, value, set, step = 'any' }) => <label className="text-sm font-semibold text-ink">{label}<input type="number" min="0" step={step} className="field mt-1 !py-2 font-normal" value={value} onChange={(e) => set(e.target.value)} /></label>;

/** One rent, several owners. The last owner takes the last paise, so the parts always add up. */
function Split() {
  const [rent, setRent] = useState(100000); const [own, setOwn] = useState([{ id: 1, n: 'Owner A', p: 50, g: true }, { id: 2, n: 'Owner B', p: 25, g: true }, { id: 3, n: 'Owner C', p: 25, g: false }]);
  const set = (id, x) => setOwn(own.map((o) => (o.id === id ? { ...o, ...x } : o))); const sum = Math.round(own.reduce((t, o) => t + num(o.p), 0) * 1000) / 1000; const ok = sum === 100; let used = 0;
  const rows = own.map((o, i) => { const part = ok && i === own.length - 1 ? Math.round((num(rent) - used) * 100) / 100 : Math.round(num(rent) * num(o.p)) / 100; used += part; const gst = o.g ? Math.round(part * 18) / 100 : 0; return { ...o, part, gst }; });
  return (
    <div className="space-y-4">
      <div className="max-w-xs"><Num label="Rent of the shop each month" value={rent} set={setRent} /></div>
      <Table head={['Owner', 'Share %', 'GST number', 'Rent', 'GST 18%', 'Bill']}>{rows.map((o) => <tr key={o.id}><td><input aria-label="Owner" className="field !px-2 !py-1.5 !text-sm" value={o.n} maxLength={40} onChange={(e) => set(o.id, { n: e.target.value })} /></td><td className="w-24"><input aria-label={`Share of ${o.n}`} type="number" min="0" max="100" step="any" className="field !px-2 !py-1.5 !text-sm" value={o.p} onChange={(e) => set(o.id, { p: e.target.value })} /></td><td><label className="flex items-center gap-2"><input type="checkbox" checked={o.g} onChange={(e) => set(o.id, { g: e.target.checked })} />Registered</label></td><td>{money(o.part)}</td><td>{money(o.gst)}</td><td className="font-bold">{money(o.part + o.gst)}</td></tr>)}</Table>
      <p role="status" className={ok ? 'text-ok font-semibold' : 'text-bad font-semibold'}>{ok ? `The shares make 100%. ${own.length} bills, one for each owner.` : `The shares make ${sum}%. They must make 100%.`}</p>
    </div>
  );
}
function Meter() {
  const [f, setF] = useState({ a: 12480, b: 13390, m: 1, r: 8.32, kw: 30, fx: 430, fp: 5.72, du: 7.5 }); const set = (k) => (v) => setF({ ...f, [k]: v }); const g = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, num(v)]));
  const bad = g.b < g.a; const units = bad ? 0 : Math.round((g.b - g.a) * g.m * 100) / 100; const en = units * g.r; const fix = g.kw * g.fx; const base = en + fix; const fp = (base * g.fp) / 100; const du = (base * g.du) / 100;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Num label="Last reading" value={f.a} set={set('a')} /><Num label="This reading" value={f.b} set={set('b')} /><Num label="Multiplier" value={f.m} set={set('m')} /><Num label="Rate per unit" value={f.r} set={set('r')} /><Num label="Load, kW" value={f.kw} set={set('kw')} /><Num label="Fixed per kW" value={f.fx} set={set('fx')} /><Num label="FPPA %" value={f.fp} set={set('fp')} /><Num label="Duty %" value={f.du} set={set('du')} /></div>
      {bad ? <p role="status" className="font-semibold text-bad">This reading is lower than the last one. Was the meter changed?</p> : <Stats><Stat label="Units" value={units.toLocaleString('en-IN')} /><Stat label="Energy and fixed" value={money(base)} /><Stat label="FPPA and duty" value={money(fp + du)} /><Stat label="Bill" value={money(base + fp + du)} tone="ok" /></Stats>}
      <p className="text-[13px]">Sample rates. Here both percentages are charged on energy and fixed charge together.</p>
    </div>
  );
}
const views = { 'GST invoice': Invoice, 'Split a rent': Split, 'Electricity bill': Meter };
export default function Billing() { const [tab, setTab] = useState('Split a rent'); const V = views[tab]; return <div className="space-y-4"><Tabs value={tab} onChange={setTab} items={Object.keys(views)} /><V /></div>; }
