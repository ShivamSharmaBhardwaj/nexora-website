import { Link } from 'react-router-dom';
import { Faq, PageHead } from '../components/ui';
import { allFaq } from '../lib/seo';

export default function Questions() {
  return (
    <><PageHead title="Questions and answers">Price, time, data and how each system works. If yours is missing, <Link className="link" to="/contact">ask us</Link>.</PageHead>
      <div className="wrap space-y-14">{allFaq().map((g) => <section key={g.h} className="grid gap-5 lg:grid-cols-[1fr_2fr]"><div><h2 className="!text-3xl">{g.h}</h2>{g.to && <p className="mt-3 flex gap-5"><Link className="link" to={g.to}>About it</Link><Link className="link" to={g.to.replace('products', 'demos')}>Live demo</Link></p>}</div><Faq items={g.items} /></section>)}</div></>
  );
}
