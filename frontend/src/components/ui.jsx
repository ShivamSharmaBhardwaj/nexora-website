import { createContext, useCallback, useContext, useEffect, useId, useState } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle } from 'lucide-react';

export const cx = (...a) => a.filter(Boolean).join(' ');
export const rupees = (n, digits = 0) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const date = (s) => {
  const d = new Date(/^\d{4}-\d\d-\d\d \d/.test(s) ? s.slice(0, 19).replace(' ', 'T') + 'Z' : s);
  return Number.isNaN(+d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function Field({ label, error, hint, as = 'input', options, className, optional, children, ...props }) {
  const id = useId();
  const Tag = options ? 'select' : as;
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}{optional && <span className="font-normal text-body"> (optional)</span>}
      </label>
      <Tag id={id} className={cx('field', error && '!border-bad')} aria-invalid={!!error} aria-describedby={note ? `${id}-n` : undefined} {...props}>
        {options ? options.map((o) => (typeof o === 'object' ? <option key={o.value} value={o.value}>{o.label}</option> : <option key={o}>{o}</option>)) : children}
      </Tag>
      {note && <p id={`${id}-n`} className={cx('mt-1.5 text-sm', error && 'text-bad')}>{note}</p>}
    </div>
  );
}

/** A row of choices where one is selected. */
export function Choice({ label, value, onChange, options, className }) {
  return (
    <fieldset className={className}>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const [v, text] = Array.isArray(o) ? o : [o, o];
          return (
            <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
              className={cx('min-h-10 rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                value === v ? 'border-brand bg-brand/10 text-brand' : 'border-line bg-card text-body hover:border-brand/60')}>{text}</button>
          );
        })}
      </div>
    </fieldset>
  );
}

export const Spinner = ({ className }) => <LoaderCircle className={cx('h-5 w-5 animate-spin', className)} aria-hidden />;
export const Loading = () => <div className="flex min-h-[50vh] items-center justify-center gap-3" role="status"><Spinner /> Loading</div>;

export const Alert = ({ kind = 'bad', children, className }) => (
  <div role={kind === 'bad' ? 'alert' : 'status'} className={cx('flex items-start gap-2.5 rounded-lg border px-4 py-3 text-[15px]',
    kind === 'bad' ? 'border-bad/40 bg-bad/5 text-bad' : kind === 'warn' ? 'border-warn/40 bg-warn/5 text-warn' : 'border-ok/40 bg-ok/5 text-ok', className)}>
    {kind === 'ok' ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> : <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />}
    <div className="min-w-0">{children}</div>
  </div>
);

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const show = useCallback((text, bad) => setT({ text, bad, id: Date.now() }), []);
  useEffect(() => { if (!t) return undefined; const x = setTimeout(() => setT(null), 4500); return () => clearTimeout(x); }, [t]);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
        {t && <div className={cx('rounded-lg px-4 py-3 text-[15px] font-medium text-white shadow-lg', t.bad ? 'bg-[#A8211C]' : 'bg-navy')}>{t.text}</div>}
      </div>
    </ToastCtx.Provider>
  );
}

export const PageHead = ({ title, children }) => (
  <div className="wrap pb-8 pt-12 sm:pt-16">
    <h1 className="max-w-3xl">{title}</h1>
    {children && <p className="mt-4 max-w-2xl text-lg leading-relaxed">{children}</p>}
  </div>
);

export const Faq = ({ items }) => (
  <div className="divide-y divide-line border-y border-line">
    {items.map(([q, a]) => (
      <details key={q} className="group py-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
          {q}<span aria-hidden className="text-xl leading-none text-brand transition-transform group-open:rotate-45">+</span>
        </summary>
        <p className="mt-2 max-w-2xl leading-relaxed">{a}</p>
      </details>
    ))}
  </div>
);
