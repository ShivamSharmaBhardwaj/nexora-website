import { Link, useParams } from 'react-router-dom';
import { Loading } from '../components/ui';
import { software } from '../data/software';
import { DemoFrame, demos, LiveDemo } from '../demos';
import { useProducts } from '../lib/products';
import NotFound from './NotFound';

export default function Demo() {
  const { slug } = useParams();
  const { products, error } = useProducts();
  const p = products?.find((x) => x.slug === slug); const s = software[slug];
  if (!demos[slug] || (products && !p)) return <NotFound />;
  if (!p && !error) return <Loading />;
  const title = p?.title || s?.name || 'Product';
  return (
    <div className="wrap pt-10">
      <Link className="link" to={`/products/${slug}`}>About {title}</Link>
      <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4"><h1 className="!text-3xl sm:!text-4xl">{title} demo</h1><Link className="btn" to={`/contact?about=${encodeURIComponent(title)}`}>Get this for my business</Link></div>
      {s?.live ? <><LiveDemo slug={slug} image={p?.image_url} open /><section className="mt-16"><h2 className="mb-5">Try one job yourself</h2><DemoFrame slug={slug} title={title} /></section></> : <DemoFrame slug={slug} title={title} />}
      {s && <section className="mt-14 max-w-3xl"><h2 className="!text-3xl">What you are looking at</h2><p className="mt-4 text-lg leading-relaxed">{s.answer}</p><p className="mt-3 text-lg leading-relaxed">All names, numbers and amounts in the demo are invented.</p></section>}
    </div>
  );
}
