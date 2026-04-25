import ProductListingPage from './ProductListingPage.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useSiteContent } from '../context/SiteContentContext.jsx';

export default function PolosPage() {
  const { polos, loading } = useProducts();
  const { pageContent } = useSiteContent();
  return (
    <ProductListingPage
      products={polos}
      loading={loading}
      title={pageContent.collectionPages.polos.title}
      subtitle={pageContent.collectionPages.polos.subtitle}
      heroImage={pageContent.collectionPages.polos.heroImage}
    />
  );
}
