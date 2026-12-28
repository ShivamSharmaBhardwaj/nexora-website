import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loading } from '../components/ui';
import { DemoFrame, demos } from '../demos';
import { useProducts } from '../lib/products';
import NotFound from './NotFound';

export default function Demo() {
  const { slug } = useParams();
  const { products, error } = useProducts();
  const p = products?.find((x) => x.slug === slug);
  useEffect(() => { if (p) document.title = `${p.title} live demo | Krynova Technologies`; }, [p]);
  if (!demos[slug] || (products && !p)) return <NotFound />;
  if (!p && !error) return <Loading />;
  const title = p?.title || 'Product';
  return (
    <div className="wrap pt-10">
      <Link className="link" to={`/products/${slug}`}>About {title}</Link>
      <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4"><h1 className="!text-3xl sm:!text-4xl">{title} demo</h1><Link className="btn" to={`/contact?about=${encodeURIComponent(title)}`}>Get this for my business</Link></div>
      <DemoFrame slug={slug} title={title} />
    </div>
  );
}
