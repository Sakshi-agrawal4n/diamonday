import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function BanglesPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Bangles — Diamonday</title>
        <meta name="description" content="Shop diamond bangles at Diamonday — classic, pavé and stackable bangles in 18K gold with lab-grown diamonds." />
      </Helmet>
      <h1 className="sr-only">Diamond Bangles</h1>
      <CatalogPage
        title="Bangles"
        subtitle="Classic, diamond-set and stackable bangles — the sound of gold, the sparkle of diamonds."
        categorySlug="bangles"
      />
    </>
  );
}
