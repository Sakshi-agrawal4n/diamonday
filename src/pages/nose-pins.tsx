import { Helmet } from '@dr.pogodin/react-helmet';
import CatalogPage from '@/components/catalog/CatalogPage';

export default function NosePinsPage() {
  return (
    <>
      <Helmet>
        <title>Diamond Nose Pins — Diamonday</title>
        <meta name="description" content="Shop diamond nose pins at Diamonday — gold and diamond nose pins and nose rings for everyday and bridal wear." />
      </Helmet>
      <h1 className="sr-only">Diamond Nose Pins</h1>
      <CatalogPage
        title="Nose Pins"
        subtitle="Diamond and gold nose pins and nose rings — the smallest detail, the biggest statement."
        categorySlug="nose-pins"
      />
    </>
  );
}
