import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function GemstonePage() {
  return (
    <>
      <Helmet>
        <title>Gemstone Jewellery — Diamonday</title>
        <meta name="description" content="Shop gemstone jewellery at Diamonday — ruby, emerald, sapphire and coloured gemstone pieces in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Gemstone Jewellery</h1>
      <CatalogPage
        title="Gemstone"
        subtitle="Ruby, emerald, sapphire and coloured gemstone jewellery — colour that speaks volumes."
        categorySlug="gemstone"
      />
    </>
  );
}
