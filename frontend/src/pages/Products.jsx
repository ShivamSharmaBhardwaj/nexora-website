import ProductCard from '../components/ProductCard';
import { Alert, Loading, PageHead } from '../components/ui';
import { useProducts } from '../lib/products';

export default function Products() {
  const { products, error } = useProducts();
  return (
    <>
      <PageHead title="Products">Eight systems for daily work. Each has a working demo you can open now, with no sign-up.</PageHead>
      <div className="wrap">
        {error && !products ? <Alert>{error}</Alert> : !products ? <Loading />
          : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>}
      </div>
    </>
  );
}
