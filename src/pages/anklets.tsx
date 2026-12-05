import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function AnkletsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Anklets — Diamonday</title>
        <meta name="description" content="Shop diamond anklets at Diamonday — delicate gold payal and anklets with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Anklets</h1>
      <CatalogPage
        title="Anklets"
        subtitle="Delicate gold and diamond anklets — a whisper of luxury with every step."
        categorySlug="anklets"
      />
    </>
  );
}
