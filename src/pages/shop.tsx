import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function ShopAllPage() {
  return (
    <>
      <Helmet>
        <title>Shop All Jewellery — Diamonday</title>
        <meta name="description" content="Shop all Diamonday lab-grown diamond jewellery — earrings, rings, necklaces, bracelets, bangles, mangalsutra and more in 18K gold." />
      </Helmet>
      <h1 className="sr-only">Shop All Jewellery</h1>
      <CatalogPage
        title="Shop All"
        subtitle="Every piece, every category — lab-grown diamonds in 18K gold, crafted for the modern Indian woman."
      />
    </>
  );
}
