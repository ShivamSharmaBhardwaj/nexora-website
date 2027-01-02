import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { demos } from '../demos';

export const hasDemo = (p) => p.demo_url === `/demos/${p.slug}` && !!demos[p.slug];

export default function ProductCard({ p }) {
  return (
    <article className="card flex flex-col overflow-hidden">
      {p.image_url && <Link to={`/products/${p.slug}`} tabIndex={-1} aria-hidden className="border-b border-line bg-mist"><img src={p.image_url} alt={`${p.title} software, a screen of the program`} loading="lazy" width="960" height="600" className="aspect-[8/5] w-full object-cover object-top" /></Link>}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg"><Link className="hover:text-brand" to={`/products/${p.slug}`}>{p.title}</Link></h3>
        <p className="mt-1.5 flex-1">{p.short_desc}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {p.is_upcoming ? <span className="font-semibold text-warn">Coming soon</span>
            : hasDemo(p) && <Link className="link inline-flex items-center gap-1.5" to={p.demo_url}>Try the demo<ArrowRight className="h-4 w-4" aria-hidden /></Link>}
          <Link className="font-semibold text-ink hover:text-brand" to={`/products/${p.slug}`} aria-label={`${p.title} details`}>Details</Link>
        </div>
      </div>
    </article>
  );
}
