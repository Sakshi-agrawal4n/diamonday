import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function RingsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Rings — Diamonday</title>
        <meta name="description" content="Shop diamond rings at Diamonday — solitaire, cocktail, eternity and engagement rings in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Rings</h1>
      <CatalogPage
        title="Rings"
        subtitle="Solitaires, cocktail rings, eternity bands — find the ring that tells your story."
        categorySlug="rings"
      />
    </>
  );
}
