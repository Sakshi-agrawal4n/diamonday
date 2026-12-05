import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function KamarbandhPage() {
  return (
    <>
      <Helmet>
        <title>Kamarbandh & Waist Chains — Diamonday</title>
        <meta name="description" content="Shop kamarbandh and waist chains at Diamonday — gold and diamond waist jewellery for every occasion." />
      </Helmet>
      <h1 className="sr-only">Kamarbandh & Waist Chains</h1>
      <CatalogPage
        title="Kamarbandh"
        subtitle="Waist chains and kamarbandh in gold and diamonds — where tradition meets contemporary design."
        categorySlug="kamarbandh"
      />
    </>
  );
}
