import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function BridalPage() {
  return (
    <>
      <Helmet>
        <title>Bridal Jewellery — Diamonday</title>
        <meta name="description" content="Shop bridal jewellery at Diamonday — complete bridal sets, necklaces, earrings and bangles in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Bridal Jewellery</h1>
      <CatalogPage
        title="Bridal"
        subtitle="Complete bridal jewellery collections — for the most important day of your life."
        categorySlug="bridal"
      />
    </>
  );
}
