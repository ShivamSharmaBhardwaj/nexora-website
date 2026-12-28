import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { rupees } from '../components/ui';

const states = ['Uttar Pradesh', 'Delhi', 'Haryana', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan'];
const money = (n) => rupees(n, 2);

export default function Billing() {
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
