import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function MangalsutraPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Mangalsutra — Diamonday</title>
        <meta name="description" content="Shop diamond mangalsutra at Diamonday — modern and traditional designs in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Mangalsutra</h1>
      <CatalogPage
        title="Mangalsutra"
        subtitle="Modern and traditional mangalsutra designs — redefining the symbol of love."
        categorySlug="mangalsutra"
      />
    </>
  );
}
