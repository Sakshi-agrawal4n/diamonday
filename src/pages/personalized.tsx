import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function PersonalizedPage() {
  return (
    <>
      <Helmet>
        <title>Personalized Jewellery — Diamonday</title>
        <meta name="description" content="Shop personalized jewellery at Diamonday — custom name necklaces, initial pendants and bespoke pieces in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Personalized Jewellery</h1>
      <CatalogPage
        title="Personalized"
        subtitle="Custom name plates, initials and bespoke pieces — jewellery that is uniquely yours."
        categorySlug="personalized"
      />
    </>
  );
}
