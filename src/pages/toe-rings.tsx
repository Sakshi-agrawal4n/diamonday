import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function ToeRingsPage() {
  return (
    <>
      <Helmet>
        <title>Gold Toe Rings — Diamonday</title>
        <meta name="description" content="Shop gold toe rings at Diamonday — traditional and contemporary bichiya in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Gold Toe Rings</h1>
      <CatalogPage
        title="Toe Rings"
        subtitle="Traditional and contemporary gold toe rings — bichiya reimagined for the modern woman."
        categorySlug="toe-rings"
      />
    </>
  );
}
