import ProductListingPage from './ProductListingPage.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useSiteContent } from '../context/SiteContentContext.jsx';

export default function TShirtsPage() {
  const { tshirts, loading } = useProducts();
  const { pageContent } = useSiteContent();
  return (
    <ProductListingPage
      products={tshirts}
      loading={loading}
      title={pageContent.collectionPages.tshirts.title}
      subtitle={pageContent.collectionPages.tshirts.subtitle}
      heroImage={pageContent.collectionPages.tshirts.heroImage}
    />
  );
}
