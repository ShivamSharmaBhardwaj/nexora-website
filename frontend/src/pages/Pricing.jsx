import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Alert, date, PageHead, rupees, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { software } from '../data/software';
import { useAuth } from '../lib/auth';
import { Packages } from './Home';

const loadCheckout = () => new Promise((resolve, reject) => {
  if (window.Razorpay) { resolve(); return; }
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = resolve;
  s.onerror = () => { s.remove(); reject(new Error('The payment window could not load. Check your internet or ad blocker and try again.')); };
  document.head.append(s);
});

export default function Pricing() {
  const { user, setUser } = useAuth();
  const go = useNavigate();
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);
  useEffect(() => { api('/plans').then(setInfo).catch((e) => setMsg(['bad', e.message])); }, []);
  useEffect(() => { if (info && window.location.hash === '#premium') document.getElementById('premium')?.scrollIntoView(); }, [info]);

  const buy = async (plan) => {
    if (!user) { go('/login?next=/pricing%23premium'); return; }
    setBusy(plan.id); setMsg(null);
    try {
      await loadCheckout();
      const o = await api('/payments/order', { data: { plan: plan.id } });
      const box = new window.Razorpay({
        key: o.key_id, order_id: o.order_id, amount: o.amount, currency: o.currency, name: 'Nipunantra', description: `Premium tools, ${o.plan_name}`,
        prefill: { name: user.name, email: user.email }, theme: { color: '#0B4FE0' }, modal: { ondismiss: () => setBusy(null) },
        handler: async (r) => {
          try {
            const v = await api('/payments/verify', { data: { order_id: r.razorpay_order_id, payment_id: r.razorpay_payment_id, signature: r.razorpay_signature } });
            setUser(v.user); go('/account?welcome=1');
          } catch (e) { setMsg(['bad', `${e.message} Payment ID: ${r.razorpay_payment_id}`]); setBusy(null); }
        },
      });
      box.on('payment.failed', (r) => setMsg(['bad', r.error?.description || 'The payment failed. You can try again.']));
      box.open();
    } catch (e) { setMsg(['bad', e.message]); setBusy(null); }
  };
  const month = info?.plans.find((p) => p.id === 'monthly');

  return (
    <>
      <PageHead title="Pricing">Websites and software are priced per project. The online tools are free every day, with a paid plan for heavy use.</PageHead>
      <section className="wrap"><h2 className="!text-3xl">Software</h2><p className="mt-3 max-w-2xl text-lg">Starting prices for a small business, with setup and training. You get the final price in writing before work starts.</p><ul className="mt-6 grid gap-x-10 sm:grid-cols-2">{Object.entries(software).map(([k, s]) => <li key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-4"><Link className="text-lg font-bold text-ink hover:text-brand" to={`/products/${k}`}>{s.nav}</Link><span>{s.from ? <b className="text-ink">from {rupees(s.from)}</b> : 'written quote'}</span></li>)}</ul></section>
      <section className="wrap mt-16"><h2 className="!text-3xl">Websites</h2><Packages /></section>
      <section id="premium" className="mt-20 scroll-mt-16 bg-mist py-16">
        <div className="wrap">
          <h2>Premium tools</h2>
          <p className="mt-2 max-w-xl">Pay once for the period you need. It does not renew by itself, so there is nothing to cancel.</p>
          {msg && <Alert kind={msg[0]} className="mt-6">{msg[1]}</Alert>}
          {info && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Plan name="Free" price="₹0" note="No account needed" items={[`Every tool, ${info.free_daily_limit} times a day each`, 'Three resume templates', 'Small Nipunantra line on documents you create here']}><Link className="btn-line" to="/tools">Open the tools</Link></Plan>
              {info.plans.map((p) => (
                <Plan key={p.id} name={`Premium, ${p.days} days`} price={rupees(p.amount / 100)} items={['No daily limit', 'All six resume templates', 'No Nipunantra line on your documents', 'Batches of up to 100 files']}
                  note={p.id === 'yearly' && month ? `${rupees(p.amount / 1200)} a month, ${rupees((month.amount * 12 - p.amount) / 100)} less than paying monthly` : `About ${rupees(p.amount / 100 / p.days, 2)} a day`}>
                  <button type="button" className="btn" disabled={!!busy || !info.enabled} onClick={() => buy(p)}>{busy === p.id && <Spinner />}{user?.is_premium ? `Add ${p.days} days` : 'Buy'}</button>
                </Plan>
              ))}
            </div>
          )}
          {info && !info.enabled && <Alert kind="warn" className="mt-6">Online payment is being set up. <Link className="underline" to="/contact?about=Premium tools">Contact us to upgrade</Link>.</Alert>}
          {user?.is_premium && user.premium_expiry && <p className="mt-5">You have Premium until {date(user.premium_expiry)}. Buying again adds to that date.</p>}
          <p className="mt-5 text-sm">UPI, cards and net banking through Razorpay. See the <Link className="link" to="/refund-policy">refund policy</Link>.</p>
        </div>
      </section>
    </>
  );
}

const Plan = ({ name, price, note, items, children }) => (
  <div className="card flex flex-col p-6">
    <h3 className="text-lg">{name}</h3><p className="mt-1 text-3xl font-bold text-ink">{price}</p><p className="mt-1 text-sm">{note}</p>
    <ul className="my-5 flex-1 space-y-2">{items.map((i) => <li key={i} className="flex gap-2.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden />{i}</li>)}</ul>
    {children}
  </div>
);
