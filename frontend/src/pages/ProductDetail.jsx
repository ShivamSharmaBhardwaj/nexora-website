import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import ProductCard, { hasDemo } from '../components/ProductCard';
import { Alert, Faq, Loading, rupees } from '../components/ui';
import { software } from '../data/software';
import { DemoFrame, LiveDemo } from '../demos';
import { useProducts } from '../lib/products';
import { GuideLinks } from './Guides';
import NotFound from './NotFound';

const youtube = (u) => u?.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/)?.[1];

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, error } = useProducts();
  const p = products?.find((x) => x.slug === slug);
  const s = software[slug];
  if (error && !products) return <div className="wrap py-16"><Alert>{error}</Alert></div>;
  if (!products) return <Loading />;
  if (!p) return <NotFound />;
  const video = youtube(p.video_url); const demo = hasDemo(p); const live = demo && s?.live;
  const near = [...products].filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <div className="wrap pt-10">
      <Link className="link" to="/products">All products</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1>{p.title}</h1>
          {s && <p className="mt-5 max-w-xl text-xl leading-relaxed text-ink">{s.answer}</p>}
          <p className="mt-4 max-w-xl whitespace-pre-line text-lg leading-relaxed">{s ? <><b className="text-ink">For:</b> {s.fit}</> : p.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="btn" to={`/contact?about=${encodeURIComponent(p.title)}`}>{p.is_upcoming ? 'Tell me when it is ready' : 'Get a quote'}</Link>
            {demo && <Link className="btn-line" to={`/demos/${slug}`}>Open the demo</Link>}
            {!demo && p.demo_url && <a className="btn-line" href={p.demo_url} target="_blank" rel="noreferrer">Open demo</a>}
          </div>
          {s && <dl className="mt-8 grid max-w-xl gap-4 sm:grid-cols-2"><div><dt className="font-bold text-ink">Price</dt><dd>{s.from ? `From ${rupees(s.from)}` : 'Written quote after a free talk'}{s.service && <>. <Link className="link" to={s.service}>What is included</Link></>}</dd></div><div><dt className="font-bold text-ink">Where it runs</dt><dd>{s.runs}</dd></div></dl>}
        </div>
        {p.features.length > 0 && (
          <div className="card h-fit p-6"><h2 className="!text-lg">What it covers</h2><ul className="mt-4 space-y-2.5">{p.features.map((f) => <li key={f} className="flex gap-2.5 text-ink"><Check className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden />{f}</li>)}</ul></div>
        )}
      </div>
      {live && <section className="mt-16"><h2 className="mb-5">Open the real program</h2><LiveDemo slug={slug} image={p.image_url} /></section>}
      {s && <section className="mt-16"><h2>What is inside</h2><div className="mt-6 grid gap-x-10 sm:grid-cols-2">{s.parts.map(([t, d]) => <div key={t} className="border-t border-line py-5"><h3 className="text-xl">{t}</h3><p className="mt-1.5 text-lg leading-relaxed">{d}</p></div>)}</div></section>}
      {demo && <section className="mt-14"><h2 className="mb-5">{live ? 'Try one job yourself' : 'Try it'}</h2><DemoFrame slug={p.slug} title={p.title} /></section>}
      {video && <iframe className="mt-14 aspect-video w-full rounded-xl" src={`https://www.youtube-nocookie.com/embed/${video}`} title={`${p.title} video`} allowFullScreen loading="lazy" />}
      {s && <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]"><h2>Common questions</h2><Faq items={s.faq} /></section>}
      {s?.guides.length > 0 && <section className="mt-16"><h2 className="mb-6">Useful guides</h2><GuideLinks list={s.guides} /></section>}
      <section className="mt-20"><h2 className="mb-6">Other products</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{near.map((x) => <ProductCard key={x.slug} p={x} />)}</div></section>
    </div>
  );
}
