import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { cx, Faq } from '../components/ui';
import { company } from '../data/company';
import { packages, services } from '../data/offers';
import { tools } from '../data/tools';
import { DemoFrame } from '../demos';

const heroDemos = [['hrms', 'HRMS'], ['property-management', 'Property'], ['billing', 'GST billing'], ['whatsapp-bot', 'WhatsApp bot'], ['task-management', 'Tasks'], ['complaint-management', 'Complaints']];
const steps = [['You tell us the problem', 'A call or a visit, free of charge. We ask how the work is done today.'], ['You get a written quote', 'What will be built, the price and the date. Nothing starts before you agree.'],
  ['You see it as it is built', 'Working parts are shared early, so changes are cheap to make.'], ['We hand over and stay', 'Training for your staff, then a support period included in the price.']];

export default function Home() {
  const [demo, setDemo] = useState('hrms');
  return (
    <>
      <section className="bg-navy pb-44 pt-14 text-[#C5D1EE] sm:pt-20">
        <div className="wrap">
          <h1 className="max-w-3xl !text-white">Business software you can try before you call us</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">We build websites, HR, rent, billing and WhatsApp systems for Indian businesses. The one below is working. Go on, click it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="btn !bg-white !text-navy hover:!bg-[#DCE7FF]">Get a free quote</Link>
            <a href={company.whatsapp} target="_blank" rel="noreferrer" className="btn border border-white/30 !bg-transparent !text-white hover:!bg-white/10"><MessageCircle className="h-5 w-5" aria-hidden />WhatsApp us</a>
          </div>
        </div>
      </section>

      <section className="wrap -mt-32" aria-label="Live product demos">
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
          {heroDemos.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={demo === id} onClick={() => setDemo(id)}
              className={cx('min-h-10 whitespace-nowrap rounded-lg px-4 text-[15px] font-semibold transition-colors', demo === id ? 'bg-white text-navy' : 'text-white hover:bg-white/15')}>{label}</button>
          ))}
        </div>
        <DemoFrame key={demo} slug={demo} title={heroDemos.find((d) => d[0] === demo)[1]} />
        <p className="mt-4 flex flex-wrap justify-between gap-3"><span>These are simplified versions. Yours is set up for how your business works.</span><Link className="link inline-flex items-center gap-1.5" to="/products">See all products<ArrowRight className="h-4 w-4" aria-hidden /></Link></p>
      </section>

      <section className="wrap mt-24">
        <h2>What we do</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {Object.entries(services).map(([id, s]) => (
            <Link key={id} to={`/services/${id}`} className="group grid gap-1 py-5 sm:grid-cols-[1fr_2fr_auto] sm:items-baseline sm:gap-6">
              <span className="text-lg font-bold text-ink group-hover:text-brand">{s.nav}</span>
              <span className="leading-relaxed">{s.intro}</span>
              <span className="font-semibold text-ink">{s.from.startsWith('₹') ? `From ${s.from}` : s.from}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-24 bg-mist py-16">
        <div className="wrap">
          <h2>Website packages</h2>
          <p className="mt-2 max-w-xl">Fixed prices for standard work. Anything unusual is quoted before we start.</p>
          <Packages />
        </div>
      </section>

      <section className="wrap mt-24">
        <h2>How a project runs</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => <li key={t} className="border-t-2 border-brand pt-4"><h3 className="text-base">{i + 1}. {t}</h3><p className="mt-2 leading-relaxed">{d}</p></li>)}
        </ol>
      </section>

      <section className="wrap mt-24 grid items-center gap-10 md:grid-cols-[320px_1fr] md:gap-16">
        <img src="/founder.webp" alt={company.founder.name} width="720" height="900" loading="lazy" className="w-full max-w-xs rounded-xl object-cover" />
        <div>
          <h2>You deal with the person who builds it</h2>
          <p className="mt-4 max-w-xl leading-relaxed">{company.founder.name} started Krynova in Agra in March 2024. He is a full-stack developer and data analyst with more than 8 years of experience, including projects for teams at Torrent Power, Tech Mahindra and Romsons. He takes the first call and stays on the project until handover.</p>
          <p className="mt-5 flex gap-5"><a className="link" href={company.founder.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a className="link" href={company.founder.github} target="_blank" rel="noreferrer">GitHub</a></p>
        </div>
      </section>

      <section className="wrap mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><h2>Free tools for everyday office work</h2><p className="mt-2 max-w-xl">Your files are processed on your own device and never uploaded.</p></div><Link className="link" to="/tools">All 12 tools</Link></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['merge-pdf', 'pdf-compressor', 'image-resizer', 'qr-generator'].map((id) => tools.find((t) => t.id === id)).map((t) => (
            <Link key={t.id} to={`/tools/${t.id}`} className="card flex items-center gap-3.5 p-4 hover:border-brand"><t.icon className="h-6 w-6 shrink-0 text-brand" aria-hidden /><span><span className="block font-semibold text-ink">{t.name}</span><span className="text-sm">{t.text}</span></span></Link>
          ))}
        </div>
      </section>

      <section className="wrap mt-24 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2>Common questions</h2>
        <Faq items={[
          ['How do I start?', 'Send a message or call. The first consultation is free, and you will get a written quote after it.'],
          ['Are the demos the real product?', 'They show how each system works, with sample data. The version you buy adds logins, your own data, backups and the rules of your business.'],
          ['Do you work outside Agra?', 'Yes. We work with clients across India by call and screen sharing.'],
          ['What happens after the support period?', 'You can continue on a maintenance plan, or run it yourself. We agree on this before the project starts.'],
        ]} />
      </section>
    </>
  );
}

export const Packages = () => (
  <>
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {packages.map((p) => (
        <div key={p.name} className="card flex flex-col p-6">
          <h3 className="text-lg">{p.name}</h3>
          <p className="mt-1 text-3xl font-bold text-ink">{p.price}<span className="text-base font-medium text-body"> onwards</span></p>
          <p className="mt-3 leading-relaxed">{p.fit}</p>
          <ul className="my-5 flex-1 space-y-2">{p.items.map((i) => <li key={i} className="flex gap-2.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden />{i}</li>)}</ul>
          <p className="mb-4 text-sm">Usually {p.time}</p>
          <Link className="btn-line" to={`/contact?about=${encodeURIComponent(p.name)}`}>Ask about this</Link>
        </div>
      ))}
    </div>
    <p className="mt-5">Need an ERP, a dashboard or something else entirely? <Link className="link" to="/services/enterprise-software">Custom software is quoted separately</Link>.</p>
  </>
);
