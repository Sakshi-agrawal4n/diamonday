import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function ArmletsPage() {
  return (
    <>
      <Helmet>
        <title>Armlets & Bajubandh — Diamonday</title>
        <meta name="description" content="Shop armlets and bajubandh at Diamonday — gold and gemstone armlets for traditional and contemporary wear." />
      </Helmet>
      <h1 className="sr-only">Armlets & Bajubandh</h1>
      <CatalogPage
        title="Armlets"
        subtitle="Bajubandh and armlets in gold and gemstones — adorn every part of you."
        categorySlug="armlets"
      />
    </>
  );
}
