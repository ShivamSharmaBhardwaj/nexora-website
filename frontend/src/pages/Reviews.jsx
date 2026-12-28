import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Alert, cx, date, Field, PageHead, Spinner } from '../components/ui';
import { api } from '../lib/api';

const Stars = ({ n }) => <span className="flex" role="img" aria-label={`${n} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={cx('h-5 w-5', i <= n ? 'fill-[#E9A100] text-[#E9A100]' : 'text-line')} />)}</span>;

export default function Reviews() {
  const [list, setList] = useState(null);
  const [f, setF] = useState({ client_name: '', client_company: '', rating: 0, feedback: '', website: '' });
  const [s, setS] = useState({ errors: {} });
  useEffect(() => { api('/testimonials').then(setList).catch((e) => setList(e.message)); }, []);
  const bind = (k) => ({ value: f[k], error: s.errors[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const submit = async (e) => {
    e.preventDefault(); setS({ busy: true, errors: {} });
    try { setS({ done: (await api('/testimonials', { data: f })).message, errors: {} }); } catch (err) { setS({ errors: err.errors, message: err.message }); }
  };
  return (
    <>
      <PageHead title="Client reviews">Written by the people we have worked with. We check that each one comes from a real client before it appears.</PageHead>
      <div className="wrap grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {typeof list === 'string' ? <Alert>{list}</Alert> : !list ? <Spinner /> : !list.length
            ? <div className="card p-8"><h2 className="!text-xl">No reviews published yet</h2><p className="mt-2 leading-relaxed">If you have worked with us, yours can be the first.</p></div>
            : <div className="divide-y divide-line border-y border-line">{list.map((r) => (
              <figure key={r.id} className="py-6"><Stars n={r.rating} /><blockquote className="mt-3 whitespace-pre-line text-lg leading-relaxed text-ink">{r.feedback}</blockquote><figcaption className="mt-3"><span className="font-semibold text-ink">{r.client_name}</span>{r.client_company && `, ${r.client_company}`}<span className="text-sm"> · {date(r.created_at)}</span></figcaption></figure>))}</div>}
        </div>
        <div className="card h-fit p-6">
          <h2 className="!text-xl">Write a review</h2>
          {s.done ? <Alert kind="ok" className="mt-4">{s.done}</Alert> : (
            <form onSubmit={submit} noValidate className="mt-4 space-y-4">
              {s.message && <Alert>{s.message}</Alert>}
              <fieldset><legend className="mb-1 text-sm font-semibold text-ink">Rating</legend>
                <div className="flex">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="cursor-pointer rounded p-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-brand"><input type="radio" name="rating" className="sr-only" checked={f.rating === n} onChange={() => setF({ ...f, rating: n })} aria-label={`${n} star${n > 1 ? 's' : ''}`} /><Star aria-hidden className={cx('h-7 w-7', n <= f.rating ? 'fill-[#E9A100] text-[#E9A100]' : 'text-body/50')} /></label>)}</div>
                {s.errors.rating && <p className="text-sm text-bad">{s.errors.rating}</p>}</fieldset>
              <Field label="Your name" maxLength={80} {...bind('client_name')} />
              <Field label="Company" optional maxLength={120} {...bind('client_company')} />
              <Field label="Your experience" as="textarea" rows={5} maxLength={2000} {...bind('feedback')} />
              <input type="text" tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
              <button className="btn w-full" disabled={s.busy}>{s.busy && <Spinner />}Send review</button>
            </form>)}
        </div>
      </div>
    </>
  );
}
