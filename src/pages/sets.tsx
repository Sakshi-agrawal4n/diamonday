import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function SetsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Jewellery Sets — Diamonday</title>
        <meta name="description" content="Shop diamond jewellery sets at Diamonday — matching earring, necklace and bracelet sets in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Diamond Jewellery Sets</h1>
      <CatalogPage
        title="Sets"
        subtitle="Perfectly matched jewellery sets — because some things are better together."
        categorySlug="sets"
      />
    </>
  );
}
