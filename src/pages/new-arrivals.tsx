import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function NewArrivalsPage() {
  return (
    <>
      <Helmet>
        <title>New Arrivals — Diamonday</title>
        <meta name="description" content="Shop new arrivals at Diamonday — the latest lab-grown diamond jewellery in 18K gold." />
      </Helmet>
      <h1 className="sr-only">New Arrivals</h1>
      <CatalogPage
        title="New Arrivals"
        subtitle="The latest additions to the Diamonday collection — fresh designs, timeless craftsmanship."
        categorySlug="new-arrivals"
      />
    </>
  );
}
