import { cx } from '../components/ui';

export const Stat = ({ label, value, tone }) => (
  <div className="rounded-lg bg-mist px-3.5 py-3">
    <p className="text-[13px]">{label}</p>
    <p className={cx('text-xl font-bold tabular-nums', tone === 'bad' ? 'text-bad' : tone === 'ok' ? 'text-ok' : 'text-ink')}>{value}</p>
  </div>
);
export const Stats = ({ children }) => <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">{children}</div>;

const tones = { ok: 'bg-ok/10 text-ok', warn: 'bg-warn/10 text-warn', bad: 'bg-bad/10 text-bad', info: 'bg-brand/10 text-brand', none: 'bg-mist text-body' };
export const Tag = ({ tone = 'none', children }) => <span className={cx('chip whitespace-nowrap', tones[tone])}>{children}</span>;

/** Column names starting with ~ are hidden on phones; give their cells className="wide". */
export const Table = ({ head, fit, children }) => (
  <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <table className={cx('w-full text-left text-sm', fit ? 'sm:min-w-[560px]' : 'min-w-[560px]')}>
      <thead><tr className="border-b border-line">{head.map((h) => <th key={h} scope="col" className={cx('px-2 py-2 font-semibold text-body', h[0] === '~' && 'hidden sm:table-cell')}>{h.replace('~', '')}</th>)}</tr></thead>
      <tbody className="divide-y divide-line text-ink [&_td]:px-2 [&_td]:py-2.5 [&_td.wide]:hidden sm:[&_td.wide]:table-cell">{children}</tbody>
    </table>
  </div>
);
export const Tabs = ({ value, onChange, items }) => (
  <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist">
    {items.map((t) => (
      <button key={t} type="button" role="tab" aria-selected={value === t} onClick={() => onChange(t)}
        className={cx('-mb-px min-h-11 whitespace-nowrap border-b-2 px-3 text-sm font-semibold', value === t ? 'border-brand text-brand' : 'border-transparent text-body hover:text-ink')}>{t}</button>
    ))}
  </div>
);
export const Mini = ({ className, ...p }) => <button type="button" className={cx('min-h-9 rounded-md border border-line px-2.5 py-1 text-[13px] font-semibold text-ink hover:border-brand hover:text-brand', className)} {...p} />;
export const inDays = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
