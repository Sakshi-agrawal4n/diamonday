import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function NecklacesPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Necklaces & Pendants — Diamonday</title>
        <meta name="description" content="Shop diamond necklaces at Diamonday — pendants, chains and layered necklaces in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Necklaces & Pendants</h1>
      <CatalogPage
        title="Necklaces"
        subtitle="Pendants, chains, layered sets — necklaces that frame your finest moments."
        categorySlug="necklaces"
      />
    </>
  );
}
