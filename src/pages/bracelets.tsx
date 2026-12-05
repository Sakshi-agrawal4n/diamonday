import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function BraceletsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Bracelets — Diamonday</title>
        <meta name="description" content="Shop diamond bracelets at Diamonday — tennis, chain and delicate bracelets in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Bracelets</h1>
      <CatalogPage
        title="Bracelets"
        subtitle="Tennis bracelets, delicate chains, charm bracelets — wrist candy worth wearing every day."
        categorySlug="bracelets"
      />
    </>
  );
}
