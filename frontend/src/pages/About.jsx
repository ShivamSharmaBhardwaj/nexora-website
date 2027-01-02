import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui';
import { company } from '../data/company';
import { software } from '../data/software';

export default function About() {
  const f = company.founder;
  return (
    <><PageHead title="About Nipunantra">Nipunantra is a small software company in Agra, India, started in March 2024. It makes ready business systems, websites and software made to order.</PageHead>
      <div className="wrap">
        <section id="founder" className="grid items-center gap-10 md:grid-cols-[300px_1fr] md:gap-16"><img src="/founder.webp" alt={`${f.name}, founder of Nipunantra`} width="720" height="900" className="w-full max-w-xs rounded-[28px] object-cover" />
          <div><h2>{f.name}</h2><p className="mt-5 max-w-xl text-lg leading-relaxed">Founder, full-stack developer and data analyst with more than 8 years of experience, including projects for teams at Torrent Power, Tech Mahindra and Romsons. He takes the first call and stays on the project until handover.</p><p className="mt-5 flex gap-5"><a className="link" href={f.linkedin} target="_blank" rel="me noreferrer">LinkedIn</a><a className="link" href={f.github} target="_blank" rel="me noreferrer">GitHub</a></p></div></section>
        <section className="mt-20"><h2>What we make</h2><ul className="mt-6 grid gap-x-10 sm:grid-cols-2">{Object.entries(software).map(([k, s]) => <li key={k} className="border-t border-line py-5"><h3 className="text-xl"><Link className="hover:text-brand" to={`/products/${k}`}>{s.name}</Link></h3><p className="mt-1.5 leading-relaxed">{s.answer.split('. ')[0]}.</p></li>)}</ul></section>
        <section className="mt-16 grid gap-10 md:grid-cols-2"><div><h2 className="!text-3xl">How we work</h2><ul className="mt-4 list-disc space-y-2 pl-6 text-lg leading-relaxed"><li>The first talk is free.</li><li>You get the price and the date in writing before work starts.</li><li>Working parts are shown early.</li><li>Training and a support period are part of the price.</li></ul></div>
          <div><h2 className="!text-3xl">Contact</h2><address className="mt-4 space-y-1.5 text-lg not-italic"><p>{company.name}, {company.city}, India</p><p><a className="link" href={company.phoneLink}>{company.phone}</a></p><p><a className="link break-all" href={`mailto:${company.email}`}>{company.email}</a></p><p>{company.hours}</p></address></div></section>
        <p className="mt-14 max-w-2xl text-lg">The name joins two words: nipun, skilled, and yantra, machine.</p>
      </div></>
  );
}
