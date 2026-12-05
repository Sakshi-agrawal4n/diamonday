import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function BestSellersPage() {
  return (
    <>
      <Helmet>
        <title>Best Sellers — Diamonday</title>
        <meta name="description" content="Shop best sellers at Diamonday — the most loved lab-grown diamond jewellery pieces in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Best Sellers</h1>
      <CatalogPage
        title="Best Sellers"
        subtitle="The pieces our customers love most — tried, tested and treasured."
        categorySlug="best-sellers"
      />
    </>
  );
}
