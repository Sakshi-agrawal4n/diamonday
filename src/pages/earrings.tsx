import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function EarringsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Earrings — Diamonday</title>
        <meta name="description" content="Shop diamond earrings at Diamonday — studs, hoops, jhumkas and drop earrings in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Earrings</h1>
      <CatalogPage
        title="Earrings"
        subtitle="Studs, hoops, jhumkas, drops — diamond earrings for every mood and moment."
        categorySlug="earrings"
      />
    </>
  );
}
