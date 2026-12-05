import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function BodyChainsPage() {
  return (
    <>
      <Helmet>
        <title>Body Chains — Diamonday</title>
        <meta name="description" content="Shop body chains at Diamonday — elegant gold and diamond body chains for every occasion." />
      </Helmet>
      <h1 className="sr-only">Body Chains</h1>
      <CatalogPage
        title="Body Chains"
        subtitle="Elegant body chains for every occasion — wear your confidence."
        categorySlug="body-chains"
      />
    </>
  );
}
