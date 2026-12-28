import ProductCard from '../components/ProductCard';
import { Alert, Loading, PageHead } from '../components/ui';
import { useProducts } from '../lib/products';

export default function Products() {
  const { products, error } = useProducts();
  return (
    <>
      <PageHead title="Products">Each one has a working demo you can open now, with no sign-up.</PageHead>
      <div className="wrap">
        {error && !products ? <Alert>{error}</Alert> : !products ? <Loading />
          : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </div>
    </>
  );
}
