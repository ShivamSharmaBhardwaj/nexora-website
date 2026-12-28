import { Link, useParams } from 'react-router-dom';
import { Faq } from '../components/ui';
import { company } from '../data/company';
import { services } from '../data/offers';
import { DemoFrame } from '../demos';
import { Packages } from './Home';
import NotFound from './NotFound';

export default function Service() {
  const { id } = useParams();
  const s = services[id];
  if (!s) return <NotFound />;
  return (
    <>
      <section className="border-b border-line bg-mist">
        <div className="wrap py-14 sm:py-20">
          <h1 className="max-w-3xl">{s.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed">{s.intro}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3"><Link className="btn" to={`/contact?about=${encodeURIComponent(s.interest)}`}>Get a free quote</Link><a className="link" href={company.phoneLink}>or call {company.phone}</a></div>
        </div>
      </section>
      <section className="wrap mt-16">
        <h2>What you get</h2>
        <div className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {s.parts.map(([t, d, price]) => <div key={t} className="border-t border-line py-5"><h3 className="flex flex-wrap justify-between gap-2 text-lg">{t}{price && <span className="text-base font-semibold text-brand">{price}</span>}</h3><p className="mt-1.5 leading-relaxed">{d}</p></div>)}
        </div>
      </section>
      {id === 'web-development-agra' && <section className="wrap mt-16"><h2>Packages</h2><Packages /></section>}
      {s.demo && <section className="wrap mt-16"><h2 className="mb-5">{id === 'enterprise-software' ? 'One example: a GST invoice module' : 'Try a working version'}</h2><DemoFrame slug={s.demo} title={s.nav} /></section>}
      <section className="wrap mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]"><h2>Common questions</h2><Faq items={s.faq} /></section>
    </>
  );
}
