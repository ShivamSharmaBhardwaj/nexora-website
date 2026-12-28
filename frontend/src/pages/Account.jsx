import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import ChangePassword from '../components/ChangePassword';
import { Alert, date, Loading, rupees, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Account() {
  const { user, ready, signOut, setUser } = useAuth();
  const [params] = useSearchParams();
  const [paid, setPaid] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = 'Your account | Krynova Technologies'; }, []);
  useEffect(() => { if (user) api('/payments/mine').then(setPaid).catch(() => {}); }, [user]);
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login?next=/account" replace />;
  const check = async () => {
    setBusy(true); setMsg(null);
    try { const r = await api('/payments/recheck', { data: {} }); setUser(r.user); setMsg(r.user.is_premium ? ['ok', 'Payment found. Premium is on.'] : ['warn', 'We found no completed payment. If money was deducted, it can take a few minutes to appear; banks return failed payments by themselves.']); } catch (e) { setMsg(['bad', e.message]); }
    setBusy(false);
  };
  return (
    <div className="wrap space-y-10 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="!text-3xl">{user.name}</h1><p className="mt-1">{user.email}</p></div><button type="button" className="btn-line" onClick={signOut}>Sign out</button></div>
      {params.get('welcome') && user.is_premium && <Alert kind="ok">Payment received. Premium is on for every tool.</Alert>}
      <section className="card p-6">
        <h2 className="!text-xl">{user.is_premium ? 'Premium' : 'Free plan'}</h2>
        <p className="mt-2">{user.is_premium ? (user.premium_expiry ? `Active until ${date(user.premium_expiry)}. It will not renew by itself.` : 'Active.') : 'The tools are free a few times a day. Premium removes the limit.'}</p>
        {msg && <Alert kind={msg[0]} className="mt-4">{msg[1]}</Alert>}
        <div className="mt-5 flex flex-wrap gap-3"><Link className="btn" to="/pricing#premium">{user.is_premium ? 'Add more time' : 'See Premium'}</Link><button type="button" className="btn-line" onClick={check} disabled={busy}>{busy && <Spinner />}Check my payment</button></div>
      </section>
      {paid.length > 0 && <section><h2 className="mb-3 !text-xl">Payments</h2><ul className="divide-y divide-line border-y border-line">{paid.map((p) => <li key={p.razorpay_payment_id} className="flex flex-wrap justify-between gap-2 py-3"><span className="text-ink">{rupees(p.amount / 100)}, {p.plan_type}</span><span className="text-sm">{date(p.updated_at)} · {p.razorpay_payment_id}</span></li>)}</ul></section>}
      <ChangePassword />
    </div>
  );
}
