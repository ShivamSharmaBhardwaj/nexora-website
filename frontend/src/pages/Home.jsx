import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageCircle } from 'lucide-react';
import Talk from '../components/Talk';
import { cx, Faq } from '../components/ui';
import { company } from '../data/company';
import { packages } from '../data/offers';
import { tools } from '../data/tools';
import { DemoFrame } from '../demos';
import { software } from '../data/software';
import { homeFaq } from '../lib/seo';
import { GuideLinks } from './Guides';

const heroDemos = [['task-management', 'Tasks'], ['hrms', 'HRMS'], ['billing', 'Rent and GST'], ['estate-registry', 'Property registry'], ['complaint-management', 'Complaints'], ['stp-solar', 'STP and solar'], ['property-management', 'Rent and tenants'], ['whatsapp-bot', 'WhatsApp bot']];
const steps = [['You tell us the problem', 'A call or a visit, free of charge. We ask how the work is done today.'], ['You get a written quote', 'What will be built, the price and the date. Nothing starts before you agree.'],
  ['You see it as it is built', 'Working parts are shared early, so changes are cheap to make.'], ['We hand over and stay', 'Training for your staff, then a support period included in the price.']];

export default function Home() {
  const [demo, setDemo] = useState('task-management');
  return (
    <>
      <section className="wrap pb-20 pt-4 sm:pt-5"><h1 className="mx-auto mb-6 max-w-[11em] text-center !text-[clamp(42px,5.6vw,78px)]">Tell us your business. See your software.</h1><Talk /><p className="mx-auto mt-8 max-w-3xl text-center text-xl leading-relaxed">Nipunantra makes business software and websites in Agra for companies across India. Eight systems are ready, each with a working demo, and most run on your own office computer.</p></section>

      <section className="bg-navy py-20 text-white sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="!text-[clamp(38px,4.8vw,68px)] !text-white">What the AI does all day</h2>
          <div className="space-y-7 text-xl leading-snug sm:text-[23px]">
            <p><b className="text-lime">Listens.</b> A voice note becomes a task with a name, a date and a reminder.</p><p><b className="text-lime">Checks.</b> Staff send a photo when the work is done, and you approve it or send it back.</p>
            <p><b className="text-lime">Answers.</b> Customers get prices and timings on WhatsApp, at any hour.</p><p><b className="text-lime">Warns.</b> You hear about a late job before the date, with someone free to take it.</p>
            <p className="text-[#C9D7E8]">It asks you before it sends or changes anything.</p>
            <p className="flex flex-wrap gap-3 pt-2"><Link to="/demos/task-management" className="btn !bg-lime !text-navy hover:!bg-white">Speak a task</Link><Link to="/plan" className="btn !bg-panel !text-white hover:!bg-white hover:!text-navy">Make my plan</Link></p>
          </div>
        </div>
      </section>

      <section className="wrap mt-20 sm:mt-24"><h2 className="mb-3 !text-[clamp(38px,4.8vw,68px)]">Do not take our word. Click it.</h2><p className="mb-7 max-w-xl text-lg">Eight working demos with sample data. No sign-up. Six of them also open as the full program.</p>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{heroDemos.map(([id, label]) => <button key={id} type="button" aria-pressed={demo === id} onClick={() => setDemo(id)} className={cx('min-h-12 whitespace-nowrap rounded-full px-5 text-[17px] font-bold', demo === id ? 'bg-navy text-white dark:bg-lime dark:text-navy' : 'bg-card text-ink')}>{label}</button>)}</div>
        <DemoFrame key={demo} slug={demo} title={heroDemos.find((d) => d[0] === demo)[1]} /><p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">{software[demo].live && <Link className="link" to={`/demos/${demo}`}>Open the full program</Link>}<Link className="link" to={`/products/${demo}`}>About {software[demo].name}</Link><Link className="link" to="/products">All products</Link></p></section>

      <section className="wrap mt-24"><h2 className="!text-[clamp(38px,4.8vw,68px)]">Need a website first?</h2><Packages /></section>

      <section className="wrap mt-24 grid items-center gap-10 md:grid-cols-[320px_1fr] md:gap-16">
        <img src="/founder.webp" alt={company.founder.name} width="720" height="900" loading="lazy" className="w-full max-w-xs rounded-[28px] object-cover" />
        <div><h2>You deal with the person who builds it</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">{company.founder.name} started the company in Agra in March 2024. He is a full-stack developer and data analyst with more than 8 years of experience, including projects for teams at Torrent Power, Tech Mahindra and Romsons. He takes the first call and stays on the project until handover.</p>
          <p className="mt-5 flex gap-5"><a className="link" href={company.founder.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a className="link" href={company.founder.github} target="_blank" rel="noreferrer">GitHub</a></p></div>
      </section>

      <section className="wrap mt-24"><h2>How a project runs</h2><ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([t, d], i) => <li key={t} className="card p-6"><span className="text-3xl font-extrabold text-brand">{i + 1}</span><h3 className="mt-2 text-xl">{t}</h3><p className="mt-2 leading-relaxed">{d}</p></li>)}</ol></section>

      <section className="wrap mt-24"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2>Free tools for office work</h2><p className="mt-3 max-w-xl text-lg">Your files are processed on your own device and never uploaded.</p></div><Link className="link" to="/tools">All 12 tools</Link></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{['merge-pdf', 'pdf-compressor', 'image-resizer', 'qr-generator'].map((id) => tools.find((t) => t.id === id)).map((t) => <Link key={t.id} to={`/tools/${t.id}`} className="card flex items-center gap-3.5 p-5 hover:bg-lime dark:hover:text-navy [&:hover_*]:!text-navy"><t.icon className="h-7 w-7 shrink-0 text-brand" aria-hidden /><span><span className="block text-lg font-bold text-ink">{t.name}</span><span>{t.text}</span></span></Link>)}</div></section>

      <section className="wrap mt-24"><div className="mb-6 flex flex-wrap items-end justify-between gap-4"><h2>Guides with worked examples</h2><Link className="link" to="/guides">All guides</Link></div><GuideLinks list={['tenant-electricity-bill', 'rent-split-joint-owners', 'hrms-checklist-india', 'solar-plant-daily-units']} /></section>

      <section className="wrap mt-24 grid gap-8 lg:grid-cols-[1fr_2fr]"><h2>Common questions</h2><div><Faq items={homeFaq} /><p className="mt-5"><Link className="link" to="/faq">All questions</Link></p></div></section>

      <section className="wrap mt-24 flex flex-wrap items-center justify-between gap-7"><h2 className="max-w-[10em] !text-[clamp(38px,4.8vw,68px)]">A person answers too</h2><div className="text-lg"><a href={company.whatsapp} target="_blank" rel="noreferrer" className="btn mb-3 !min-h-16 !px-9 !text-xl"><MessageCircle aria-hidden />WhatsApp {company.phone.slice(4)}</a><p>{company.city}. {company.hours}</p></div></section>
    </>
  );
}

export const Packages = () => (
  <>
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {packages.map((p, i) => (
        <div key={p.name} className={cx('flex flex-col rounded-[28px] p-7', i === 1 ? 'bg-lime text-navy [&_*]:!text-navy [&_a]:!border-navy/30 [&_a]:!bg-white' : 'bg-card')}>
          <h3 className="text-lg">{p.name}</h3>
          <p className="mt-2 text-[50px] font-extrabold leading-none tracking-tighter text-ink">{p.price}<span className="text-lg font-semibold tracking-normal text-body"> onwards</span></p>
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
