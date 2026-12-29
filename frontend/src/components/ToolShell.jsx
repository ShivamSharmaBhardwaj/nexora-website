import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Download, Upload, X } from 'lucide-react';
import { tools } from '../data/tools';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { download, size, zip } from '../lib/files';
import { Alert, cx, Spinner } from './ui';

/** Runs a job, counts it against the daily limit only if it worked, and keeps the finished files. */
export function useTool(id) {
  const { user } = useAuth();
  const [s, setS] = useState({});
  const running = useRef(false);
  const run = useCallback(async (job) => {
    if (running.current) return null;
    running.current = true; setS({ busy: true });
    try {
      const made = await job((note) => setS({ busy: true, note }));
      const { files, message, warn } = Array.isArray(made) ? { files: made } : made;
      let left;
      if (files?.length) {
        try { left = (await api('/tools/use', { data: { tool: id } })).remaining; } catch (e) { if (e.status === 429) { setS({ limit: e.message }); return null; } }
      }
      setS({ files, message, warn, left });
      return files;
    } catch (e) {
      if (!(e instanceof Error) || /^(Cannot|undefined|null)/.test(e.message)) console.error(e);
      setS({ error: e?.message || 'That did not work. Please try another file.' });
      return null;
    } finally { running.current = false; }
  }, [id]);
  return { ...s, run, reset: () => setS({}), premium: !!user?.is_premium, maxFiles: user?.is_premium ? 100 : 10 };
}

export function ToolShell({ id, tool, help, wide, children }) {
  const t = tools.find((x) => x.id === id);
  return (
    <div className={cx('wrap pt-10', !wide && '!max-w-3xl')}>
      <Link className="link" to="/tools">All tools</Link>
      <h1 className="mt-4 !text-3xl sm:!text-4xl">{t.name}</h1>
      <p className="mt-2 text-lg">{t.text}. Your files stay on this device.</p>
      <div className="mt-7 space-y-5">{children}<Results tool={tool} id={id} /></div>
      {help && <section className="mt-14 border-t border-line pt-6"><h2 className="!text-lg">Good to know</h2><ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed">{help.map((h) => <li key={h}>{h}</li>)}</ul></section>}
      <section className="mt-10"><h2 className="!text-lg">Other tools</h2><p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">{tools.filter((x) => x.id !== id).map((x) => <Link key={x.id} className="link" to={`/tools/${x.id}`}>{x.name}</Link>)}</p></section>
    </div>
  );
}

function Results({ tool: s, id }) {
  const [zipping, setZipping] = useState(false);
  if (s.busy) return <p role="status" className="flex items-center gap-3"><Spinner />{s.note || 'Working on it'}…</p>;
  if (s.limit) return <Alert kind="warn">{s.limit} <Link className="font-semibold underline" to="/pricing#premium">See Premium</Link></Alert>;
  if (s.error) return <Alert>{s.error}</Alert>;
  if (!s.files) return null;
  return (
    <div className="card border-ok/50 p-5" role="status">
      {s.message && <p className="mb-3 font-semibold text-ink">{s.message}</p>}{s.warn && <Alert kind="warn" className="mb-4">{s.warn}</Alert>}
      <ul className="max-h-80 divide-y divide-line overflow-y-auto">
        {s.files.map((f, i) => <li key={i} className="flex items-center justify-between gap-3 py-2.5"><span className="min-w-0"><span className="block truncate font-semibold text-ink">{f.name}</span><span className="text-sm">{size(f.blob.size)}{f.note && ` · ${f.note}`}</span></span><button type="button" className={cx(s.files.length > 1 ? 'btn-line' : 'btn', 'btn-sm shrink-0')} onClick={() => download(f.blob, f.name)}><Download className="h-4 w-4" aria-hidden />Download</button></li>)}
      </ul>
      {s.files.length > 1 && <button type="button" className="btn mt-4 w-full" disabled={zipping} onClick={async () => { setZipping(true); download(await zip(s.files), `nipunantra-${id}.zip`); setZipping(false); }}>{zipping && <Spinner />}Download all as ZIP</button>}
      {s.left != null && <p className="mt-3 text-sm">{s.left ? `${s.left} more free ${s.left === 1 ? 'use' : 'uses'} of this tool today.` : 'That was your last free use of this tool today.'}</p>}
    </div>
  );
}

const PDF = ['application/pdf', /\.pdf$/i, 'PDF'];
const IMG = ['image/jpeg,image/png,image/webp,image/gif,image/bmp', /\.(jpe?g|png|webp|gif|bmp)$/i, 'JPG, PNG or WebP'];

export function FilePick({ type, multiple, files, onChange, max = 1, sortable }) {
  const [accept, rule, label] = type === 'pdf' ? PDF : IMG;
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState(null);
  const add = (list) => {
    const all = [...list];
    const good = all.filter((f) => rule.test(f.name) || accept.split(',').includes(f.type));
    let err = good.length < all.length ? `Some files were skipped. This tool takes ${label} files.` : null;
    if (good.some((f) => f.size > 150 * 1048576)) err = 'Files over 150 MB are too large for a browser to handle safely.';
    let next = good.filter((f) => f.size && f.size <= 150 * 1048576);
    next = multiple ? [...files, ...next] : next.slice(0, 1);
    if (next.length > max) { err = `Up to ${max} files at a time${max < 100 ? ' on the free plan' : ''}.`; next = next.slice(0, max); }
    setError(err);
    if (next.length) onChange(next);
    input.current.value = '';
  };
  const move = (i, by) => { const n = [...files]; [n[i], n[i + by]] = [n[i + by], n[i]]; onChange(n); };
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={cx('flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 text-center transition-colors focus-within:border-brand', files.length ? 'py-6' : 'py-12', over ? 'border-brand bg-brand/5' : 'border-line bg-mist hover:border-brand')}>
        <Upload className="h-7 w-7 text-brand" aria-hidden />
        <span className="text-lg font-semibold text-ink">{files.length ? (multiple ? 'Add more files' : 'Choose a different file') : `Choose ${label} ${multiple ? 'files' : 'file'}`}</span>
        <span className="text-sm">or drop {multiple ? 'them' : 'it'} here</span>
        <input ref={input} type="file" className="sr-only" accept={type === 'pdf' ? '.pdf,application/pdf' : accept} multiple={multiple} onChange={(e) => add(e.target.files)} />
      </label>
      {error && <Alert className="mt-3">{error}</Alert>}
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
          {files.map((f, i) => (
            <li key={`${f.name}${f.size}${i}`} className="flex items-center gap-2 px-4 py-2">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{f.name}</span><span className="text-sm">{size(f.size)}</span></span>
              {sortable && files.length > 1 && <><button type="button" className="icon-btn" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${f.name} up`}><ArrowUp className="h-4 w-4" /></button><button type="button" className="icon-btn" disabled={i === files.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${f.name} down`}><ArrowDown className="h-4 w-4" /></button></>}
              <button type="button" className="icon-btn" onClick={() => onChange(files.filter((_, x) => x !== i))} aria-label={`Remove ${f.name}`}><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Files plus "clear the old result when anything changes". */
export function useFiles(tool) {
  const [files, setFiles] = useState([]);
  return [files, (f) => { setFiles(f); tool.reset(); }];
}
export const Go = ({ tool, disabled, children, ...p }) => <button type="button" className="btn w-full sm:w-auto" disabled={disabled || tool.busy} {...p}>{children}</button>;
