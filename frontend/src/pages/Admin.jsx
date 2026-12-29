import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Download, Trash2 } from 'lucide-react';
import ChangePassword from '../components/ChangePassword';
import { Alert, cx, date, Field, Loading, rupees, Spinner, useToast } from '../components/ui';
import { tools } from '../data/tools';
import { Stat, Table, Tabs, Tag } from '../demos/kit';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { csv, download } from '../lib/files';

const TABS = ['Overview', 'Enquiries', 'Questions', 'Reviews', 'Products', 'Customers', 'Payments', 'Settings'];

export default function Admin() {
  const { user, ready, signOut } = useAuth();
  const [tab, setTab] = useState('Overview');
  useEffect(() => { document.title = 'Admin | Nipunantra'; }, []);
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (user.role !== 'admin') return <Navigate to="/account" replace />;
  const Panel = { Overview, Enquiries, Questions, Reviews, Products, Customers, Payments, Settings: ChangePassword }[tab];
  return (
    <div className="wrap pt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="!text-3xl">Admin</h1><button type="button" className="btn-line btn-sm" onClick={signOut}>Sign out</button></div>
      <Tabs value={tab} onChange={setTab} items={TABS} />
      <div className="pt-7"><Panel go={setTab} /></div>
    </div>
  );
}

function useList(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const toast = useToast();
  const load = useCallback(() => api(path).then(setData).catch((e) => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  const act = async (url, opts, done) => { try { await api(url, opts); if (done) toast(done); await load(); return true; } catch (e) { toast(e.message, true); return false; } };
  return { data, act, wait: error ? <Alert>{error}</Alert> : !data ? <Spinner /> : null };
}

/** Asks once, in place, before deleting. */
function Delete({ onYes, what }) {
  const [ask, setAsk] = useState(false);
  return ask
    ? <span className="inline-flex items-center gap-2"><button type="button" className="btn btn-sm !bg-bad dark:!text-navy" onClick={onYes}>Delete</button><button type="button" className="btn-line btn-sm" onClick={() => setAsk(false)}>Keep</button></span>
    : <button type="button" className="icon-btn" aria-label={`Delete ${what}`} onClick={() => setAsk(true)}><Trash2 className="h-4 w-4" /></button>;
}
const Export = ({ name, rows, cols }) => <button type="button" className="btn-line btn-sm" disabled={!rows.length} onClick={() => download(csv([cols.map((c) => c[0]), ...rows.map((r) => cols.map((c) => r[c[1]]))]), `${name}.csv`)}><Download className="h-4 w-4" aria-hidden />Export</button>;

function Overview({ go }) {
  const { data: d, wait } = useList('/admin/overview');
  if (wait) return wait;
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Unread enquiries" value={d.unread} tone={d.unread ? 'bad' : ''} /><Stat label="Enquiries, last 30 days" value={d.enquiries_30d} /><Stat label="Reviews to check" value={d.pending_reviews} />
        <Stat label="Customer accounts" value={d.customers} /><Stat label="On Premium now" value={d.premium} /><Stat label="Premium sales, last 30 days" value={rupees(d.revenue_30d / 100)} />
      </div>
      <div className="flex flex-wrap gap-3">{d.unread > 0 && <button type="button" className="btn" onClick={() => go('Enquiries')}>Read enquiries</button>}{d.pending_reviews > 0 && <button type="button" className="btn-line" onClick={() => go('Reviews')}>Check reviews</button>}</div>
      <div className="grid gap-8 md:grid-cols-2">
        <section><h2 className="mb-3 !text-xl">Setup</h2><ul className="space-y-2.5">
          <li><Tag tone={d.setup.email ? 'ok' : 'bad'}>{d.setup.email ? 'Set' : 'Missing'}</Tag> Email alerts</li>
          <li><Tag tone={{ live: 'ok', test: 'warn', off: 'bad' }[d.setup.payments]}>{{ live: 'Live', test: 'Test mode', off: 'Off' }[d.setup.payments]}</Tag> Razorpay payments</li>
          <li><Tag tone={d.setup.webhook ? 'ok' : 'none'}>{d.setup.webhook ? 'Set' : 'Optional'}</Tag> Razorpay webhook</li></ul></section>
        <section><h2 className="mb-3 !text-xl">Tool use, last 30 days</h2>
          {d.tools.length ? <ul className="space-y-2">{d.tools.map((t) => <li key={t.tool} className="grid grid-cols-[130px_1fr_auto] items-center gap-3 text-sm"><span>{tools.find((x) => x.id === t.tool)?.name || t.tool}</span><span className="h-2.5 rounded-full bg-mist"><span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(3, (t.runs / d.tools[0].runs) * 100)}%` }} /></span><span className="font-semibold text-ink">{t.runs}</span></li>)}</ul> : <p>No use recorded yet.</p>}</section>
      </div>
    </div>
  );
}

function Enquiries() {
  const { data, act, wait } = useList('/contact');
  const [q, setQ] = useState(''); const [first, setFirst] = useState(false);
  if (wait) return wait;
  const rows = [...data].sort((a, b) => (first ? b.rating.score - a.rating.score : 0)).filter((c) => `${c.name} ${c.email} ${c.phone} ${c.company_name} ${c.message}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3"><input type="search" aria-label="Search enquiries" placeholder="Search" className="field !w-64 !py-2" value={q} onChange={(e) => setQ(e.target.value)} /><button type="button" aria-pressed={first} className={first ? 'btn btn-sm' : 'btn-line btn-sm'} onClick={() => setFirst(!first)}>Most urgent first</button>
        <Export name="enquiries" rows={rows} cols={[['Date', 'created_at'], ['Name', 'name'], ['Email', 'email'], ['Phone', 'phone'], ['Company', 'company_name'], ['About', 'subject'], ['Budget', 'budget'], ['Timeline', 'timeline'], ['Message', 'message']]} /></div>
      {!rows.length && <p>No enquiries {q ? 'match' : 'yet'}.</p>}
      {rows.map((c) => {
        const digits = (c.phone || '').replace(/\D/g, '');
        return (
          <article key={c.id} className={cx('card p-5', !c.is_read && 'border-l-4 border-l-brand')}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-lg">{c.name}{c.company_name && <span className="font-medium text-body">, {c.company_name}</span>}</h3><p className="text-sm">{date(c.created_at)}{[c.subject, c.budget, c.timeline, c.preferred_contact && `prefers ${c.preferred_contact.toLowerCase()}`].filter(Boolean).map((x) => ` · ${x}`)}</p></div>
              <div className="flex items-center gap-1"><button type="button" className="btn-line btn-sm" onClick={() => act(`/contact/${c.id}/read`, { method: 'PUT', data: { read: !c.is_read } })}>Mark {c.is_read ? 'unread' : 'read'}</button><Delete what={`enquiry from ${c.name}`} onYes={() => act(`/contact/${c.id}`, { method: 'DELETE' }, 'Enquiry deleted')} /></div>
            </div>
            <p className="my-3 whitespace-pre-line break-words text-ink">{c.message}</p>
            <p className="flex flex-wrap gap-x-5 gap-y-1"><a className="link break-all" href={`mailto:${c.email}`}>{c.email}</a>{digits && <><a className="link" href={`tel:${c.phone}`}>{c.phone}</a><a className="link" target="_blank" rel="noreferrer" href={`https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`}>WhatsApp</a></>}</p>
            <p className="mt-2 text-[15px]"><Tag tone={c.rating.score >= 60 ? 'ok' : c.rating.score >= 40 ? 'info' : 'none'}>{c.rating.score >= 60 ? 'Call first' : c.rating.score >= 40 ? 'Good' : 'Normal'}</Tag> {c.rating.why.join(', ')}</p><Draft c={c} />
          </article>
        );
      })}
    </div>
  );
}

function Questions() {
  const { data, wait } = useList('/admin/questions'); const [only, setOnly] = useState(false); if (wait) return wait; const rows = data.items.filter((q) => !only || !q.answered); const missed = data.items.filter((q) => !q.answered).length;
  return <div className="space-y-4"><p>What visitors asked the assistant. {data.ai ? 'Gemini is connected.' : 'The built-in assistant is answering. Add GEMINI_API_KEY in backend/.env for freer answers.'} Questions are deleted after 180 days.</p><label className="flex items-center gap-2 font-semibold text-ink"><input type="checkbox" className="h-5 w-5" checked={only} onChange={(e) => setOnly(e.target.checked)} />Only those without an answer ({missed})</label>{!rows.length ? <p>Nothing here yet.</p> : <Table head={['Question', 'Page', 'Answered', 'Date']}>{rows.map((q) => <tr key={q.id}><td className="break-words font-semibold">{q.question}</td><td>{q.page}</td><td><Tag tone={q.answered ? 'ok' : 'warn'}>{!q.answered ? 'No' : q.by_ai ? 'By AI' : 'Yes'}</Tag></td><td className="whitespace-nowrap">{date(q.created_at)}</td></tr>)}</Table>}</div>;
}
function Draft({ c }) {
  const [t, setT] = useState(null); const [busy, setBusy] = useState(false); const toast = useToast(); const digits = (c.phone || '').replace(/\D/g, '');
  const make = async () => { setBusy(true); try { setT((await api(`/admin/enquiries/${c.id}/reply`, { data: {} })).text); } catch (e) { toast(e.message, true); } setBusy(false); };
  return t == null ? <button type="button" className="btn btn-sm mt-4" disabled={busy} onClick={make}>{busy && <Spinner />}Write a reply</button> : <div className="mt-4 space-y-3"><Field label="Reply. Check it before you send." as="textarea" rows={9} value={t} onChange={(e) => setT(e.target.value)} /><div className="flex flex-wrap gap-2"><a className="btn btn-sm" href={`mailto:${c.email}?subject=${encodeURIComponent(`About ${c.subject || 'your enquiry'}`)}&body=${encodeURIComponent(t)}`}>Open in email</a>{digits && <a className="btn-line btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(t)}`}>Open in WhatsApp</a>}<button type="button" className="btn-line btn-sm" onClick={() => setT(null)}>Close</button></div></div>;
}

function Reviews() {
  const { data, act, wait } = useList('/testimonials/all');
  if (wait) return wait;
  if (!data.length) return <p>No reviews yet.</p>;
  return <div className="space-y-4">
    <p>Publish only reviews you know came from real clients.</p>
    {data.map((r) => (
      <article key={r.id} className="card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-base">{r.client_name}{r.client_company && `, ${r.client_company}`}</h3><p className="text-sm">{r.rating} of 5 · {date(r.created_at)}</p></div><div className="flex items-center gap-2"><Tag tone={r.is_approved ? 'ok' : 'warn'}>{r.is_approved ? 'Published' : 'Hidden'}</Tag><button type="button" className="btn-line btn-sm" onClick={() => act(`/testimonials/${r.id}/approve`, { method: 'PUT', data: { approved: !r.is_approved } })}>{r.is_approved ? 'Hide' : 'Publish'}</button><Delete what="review" onYes={() => act(`/testimonials/${r.id}`, { method: 'DELETE' }, 'Review deleted')} /></div></div><p className="mt-3 whitespace-pre-line text-ink">{r.feedback}</p></article>))}
  </div>;
}

const blank = { title: '', category: '', short_desc: '', description: '', features: '', image_url: '', demo_url: '', video_url: '', priority: 0, is_active: true, is_featured: false, is_upcoming: false };
function Products() {
  const { data, act, wait } = useList('/projects/all');
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});
  const toast = useToast();
  if (wait) return wait;
  const bind = (k) => ({ value: f[k] ?? '', error: errors[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const save = async (e) => {
    e.preventDefault(); setErrors({});
    try { await api(f.id ? `/projects/${f.id}` : '/projects', { method: f.id ? 'PUT' : 'POST', data: { ...f, features: f.features.split('\n') } }); } catch (err) { setErrors(err.errors); toast(err.message, true); return; }
    toast('Product saved'); setF(null); act('/projects/all', {});
  };
  if (f) return (
    <form onSubmit={save} noValidate className="max-w-2xl space-y-4">
      <h2 className="!text-xl">{f.id ? `Edit ${f.title}` : 'New product'}</h2>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" {...bind('title')} /><Field label="Category" {...bind('category')} /></div>
      <Field label="One-line summary" maxLength={200} {...bind('short_desc')} /><Field label="Description" as="textarea" rows={5} {...bind('description')} /><Field label="Features" hint="One per line" as="textarea" rows={6} {...bind('features')} />
      <Field label="Image address" optional hint="https://… or /products/name.webp" {...bind('image_url')} /><Field label="Demo address" optional {...bind('demo_url')} /><Field label="YouTube link" optional {...bind('video_url')} />
      <Field label="Order" type="number" hint="Higher numbers come first" {...bind('priority')} />
      <div className="flex flex-wrap gap-6">{[['is_active', 'Show on website'], ['is_upcoming', 'Coming soon']].map(([k, l]) => <label key={k} className="flex items-center gap-2 font-semibold text-ink"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--brand))]" checked={!!f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} />{l}</label>)}</div>
      <div className="flex gap-3"><button className="btn">Save</button><button type="button" className="btn-line" onClick={() => { setF(null); setErrors({}); }}>Cancel</button></div>
    </form>
  );
  return (
    <div className="space-y-4"><button type="button" className="btn btn-sm" onClick={() => setF(blank)}>Add product</button>
      <Table head={['Product', 'Category', 'Status', '']}>{data.map((p) => <tr key={p.id}><td className="font-semibold">{p.title}</td><td>{p.category}</td><td><Tag tone={!p.is_active ? 'none' : p.is_upcoming ? 'warn' : 'ok'}>{!p.is_active ? 'Hidden' : p.is_upcoming ? 'Coming soon' : 'Live'}</Tag></td><td><div className="flex items-center justify-end gap-1"><button type="button" className="btn-line btn-sm" onClick={() => setF({ ...p, features: p.features.join('\n') })}>Edit</button><Delete what={p.title} onYes={() => act(`/projects/${p.id}`, { method: 'DELETE' }, 'Product deleted')} /></div></td></tr>)}</Table></div>
  );
}

function Customers() {
  const { data, act, wait } = useList('/admin/customers');
  if (wait) return wait;
  if (!data.length) return <p>No customer accounts yet.</p>;
  return (
    <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><p>If someone pays you by UPI or cash, switch Premium on here.</p><Export name="customers" rows={data} cols={[['Name', 'name'], ['Email', 'email'], ['Joined', 'created_at'], ['Premium until', 'premium_expiry']]} /></div>
      <Table head={['Customer', 'Joined', 'Plan', '']}>{data.map((c) => <tr key={c.id}><td><span className="font-semibold">{c.name}</span><span className="block text-body">{c.email}</span></td><td>{date(c.created_at)}</td><td>{c.is_premium ? <Tag tone="ok">Premium{c.premium_expiry && ` to ${date(c.premium_expiry)}`}</Tag> : <Tag>Free</Tag>}</td>
        <td className="text-right"><span className="inline-flex gap-2">{c.is_premium ? <button type="button" className="btn-line btn-sm" onClick={() => act(`/admin/customers/${c.id}/premium`, { method: 'PUT', data: { days: 0 } }, 'Premium switched off')}>Switch off</button> : [30, 365].map((d) => <button key={d} type="button" className="btn-line btn-sm" onClick={() => act(`/admin/customers/${c.id}/premium`, { method: 'PUT', data: { days: d } }, `Premium on for ${d} days`)}>{d} days</button>)}</span></td></tr>)}</Table></div>
  );
}

function Payments() {
  const { data, wait } = useList('/admin/payments');
  if (wait) return wait;
  if (!data.length) return <p>No payments yet.</p>;
  return (
    <div className="space-y-4"><Export name="payments" rows={data.map((p) => ({ ...p, rupees: p.amount / 100 }))} cols={[['Date', 'created_at'], ['Name', 'name'], ['Email', 'email'], ['Plan', 'plan_type'], ['Rupees', 'rupees'], ['Status', 'status'], ['Payment ID', 'razorpay_payment_id'], ['Order ID', 'razorpay_order_id']]} />
      <Table head={['Date', 'Customer', 'Plan', 'Amount', 'Status', 'Payment ID']}>{data.map((p) => <tr key={p.id}><td className="whitespace-nowrap">{date(p.created_at)}</td><td>{p.name}<span className="block text-body">{p.email}</span></td><td>{p.plan_type}</td><td>{rupees(p.amount / 100)}</td><td><Tag tone={p.status === 'completed' ? 'ok' : 'none'}>{p.status === 'completed' ? 'Paid' : 'Not completed'}</Tag></td><td className="break-all text-[13px]">{p.razorpay_payment_id || '–'}</td></tr>)}</Table></div>
  );
}
