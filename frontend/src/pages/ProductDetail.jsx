import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import ProductCard, { hasDemo } from '../components/ProductCard';
import { Alert, Loading } from '../components/ui';
import { DemoFrame } from '../demos';
import { useProducts } from '../lib/products';
import NotFound from './NotFound';

const youtube = (u) => u?.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/)?.[1];

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, error } = useProducts();
  const p = products?.find((x) => x.slug === slug);
  useEffect(() => { if (p) document.title = `${p.title} software | Krynova Technologies`; }, [p]);
  if (error && !products) return <div className="wrap py-16"><Alert>{error}</Alert></div>;
  if (!products) return <Loading />;
  if (!p) return <NotFound />;
  const video = youtube(p.video_url);
  return (
    <div className="wrap pt-10">
      <Link className="link" to="/products">All products</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1>{p.title}</h1>
          <p className="mt-5 max-w-xl whitespace-pre-line text-lg leading-relaxed">{p.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="btn" to={`/contact?about=${encodeURIComponent(p.title)}`}>{p.is_upcoming ? 'Tell me when it is ready' : 'Get a quote'}</Link>
            {!hasDemo(p) && p.demo_url && <a className="btn-line" href={p.demo_url} target="_blank" rel="noreferrer">Open demo</a>}
          </div>
        </div>
        {p.features.length > 0 && (
          <div className="card h-fit p-6"><h2 className="!text-lg">What it covers</h2><ul className="mt-4 space-y-2.5">{p.features.map((f) => <li key={f} className="flex gap-2.5 text-ink"><Check className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden />{f}</li>)}</ul></div>
        )}
      </div>
      {hasDemo(p) && <section className="mt-14"><h2 className="mb-5">Try it</h2><DemoFrame slug={p.slug} title={p.title} /></section>}
      {video && <iframe className="mt-14 aspect-video w-full rounded-xl" src={`https://www.youtube-nocookie.com/embed/${video}`} title={`${p.title} video`} allowFullScreen loading="lazy" />}
      <section className="mt-20"><h2 className="mb-6">Other products</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.filter((x) => x.id !== p.id).slice(0, 3).map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
    </div>
  );
}
