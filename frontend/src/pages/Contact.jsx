import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import { Alert, Choice, Field, PageHead, Spinner } from '../components/ui';
import { company } from '../data/company';
import { api } from '../lib/api';

const interests = ['Website', 'Online store', 'HRMS', 'Property management', 'Rent and GST billing', 'Property registry', 'WhatsApp bot', 'Task management', 'Complaint management', 'STP and solar', 'Custom software', 'Something else'];

export default function Contact() {
  const [params] = useSearchParams(); const [plan] = useState(() => { try { return params.get('plan') ? JSON.parse(sessionStorage.getItem('plan')) : null; } catch { return null; } });
  const about = (params.get('about') || plan?.about || '').slice(0, 80);
  const known = interests.find((i) => i.toLowerCase() === about.toLowerCase());
  const [f, setF] = useState({ name: '', email: '', phone: '', company: '', interest: known || about || 'Website', budget: 'Not sure yet', timeline: 'No fixed date', preferred: 'Phone', message: plan ? `My plan from your website:\n\n${plan.text}\n\n` : '', website: '' });
  const [state, setState] = useState({ errors: {} });
  const bind = (k) => ({ value: f[k], error: state.errors?.[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, errors: {} });
    try {
      await api('/contact', { data: f });
      setState({ done: true, errors: {} }); window.scrollTo(0, 0);
    } catch (err) {
      setState({ errors: err.errors, message: err.message });
      setTimeout(() => document.querySelector('[aria-invalid=true]')?.focus(), 0);
    }
  };

  if (state.done) return (
    <div className="wrap py-20"><CheckCircle2 className="h-12 w-12 text-ok" aria-hidden /><h1 className="mt-5">Thank you, {f.name.split(' ')[0]}</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed">We have your message and will reply by {f.preferred === 'Email' ? 'email' : f.preferred === 'Phone' ? 'phone' : 'WhatsApp'} during working hours: {company.hours}.</p></div>
  );
  return (
    <>
      <PageHead title="Tell us what you need">A few lines are enough. The first consultation is free.</PageHead>
      <div className="wrap grid gap-12 lg:grid-cols-[1.7fr_1fr]">
        <form onSubmit={submit} noValidate className="space-y-5">
          {state.message && <Alert>{state.message}</Alert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name" autoComplete="name" maxLength={80} {...bind('name')} />
            <Field label="Company" optional autoComplete="organization" maxLength={120} {...bind('company')} />
            <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
            <Field label="Phone" optional={f.preferred === 'Email'} type="tel" autoComplete="tel" maxLength={20} {...bind('phone')} />
          </div>
          <Field label="What is it about?" options={about && !known ? [about, ...interests] : interests} {...bind('interest')} />
          <Field label="Message" as="textarea" rows={plan ? 14 : 6} maxLength={5000} placeholder="What do you want to build or fix? How is it done today?" {...bind('message')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Budget" options={['Not sure yet', '₹15,000 to ₹50,000', '₹50,000 to ₹1 lakh', '₹1 lakh to ₹5 lakh', 'Above ₹5 lakh']} {...bind('budget')} />
            <Field label="When do you need it?" options={['No fixed date', 'As soon as possible', 'Within a month', '1 to 3 months', 'Later than 3 months']} {...bind('timeline')} />
          </div>
          <Choice label="Reply to me by" value={f.preferred} onChange={(v) => setF({ ...f, preferred: v })} options={['Phone', 'WhatsApp', 'Email']} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
          <button className="btn w-full sm:w-auto" disabled={state.busy}>{state.busy && <Spinner />}Send message</button>
        </form>
        <aside className="space-y-3">
          {[[Phone, 'Call', company.phone, company.phoneLink], [MessageCircle, 'WhatsApp', company.phone, company.whatsapp], [Mail, 'Email', company.email, `mailto:${company.email}`]].map(([Icon, label, text, href]) => (
            <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card flex items-center gap-4 p-4 hover:border-brand"><Icon className="h-6 w-6 shrink-0 text-brand" aria-hidden /><span className="min-w-0"><span className="block text-sm">{label}</span><span className="block break-words font-semibold text-ink">{text}</span></span></a>
          ))}
          <p className="px-1 pt-2 leading-relaxed">{company.city}<br />{company.hours}</p>
        </aside>
      </div>
    </>
  );
}
