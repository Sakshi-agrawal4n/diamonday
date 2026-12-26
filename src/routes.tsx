import { Navigate, RouteObject } from 'react-router';
import { lazy } from 'react';
import HomePage from './pages/index';
import ProdNotFoundPage from './pages/_404';

const NotFoundPage = ProdNotFoundPage;

// Catalog pages
const ShopAllPage = lazy(() => import('./pages/shop'));
const EarringsPage = lazy(() => import('./pages/earrings'));
const RingsPage = lazy(() => import('./pages/rings'));
const NecklacesPage = lazy(() => import('./pages/necklaces'));
const BraceletsPage = lazy(() => import('./pages/bracelets'));
const BanglesPage = lazy(() => import('./pages/bangles'));
const AnkletsPage = lazy(() => import('./pages/anklets'));
const ToeRingsPage = lazy(() => import('./pages/toe-rings'));
const KamarbandhPage = lazy(() => import('./pages/kamarbandh'));
const ArmletsPage = lazy(() => import('./pages/armlets'));
const BodyChainsPage = lazy(() => import('./pages/body-chains'));
const MangalsutraPage = lazy(() => import('./pages/mangalsutra'));
const NosePinsPage = lazy(() => import('./pages/nose-pins'));
const SetsPage = lazy(() => import('./pages/sets'));
const GemstonePage = lazy(() => import('./pages/gemstone'));
const BridalPage = lazy(() => import('./pages/bridal'));
const PersonalizedPage = lazy(() => import('./pages/personalized'));
const NewArrivalsPage = lazy(() => import('./pages/new-arrivals'));
const BestSellersPage = lazy(() => import('./pages/best-sellers'));
const SevenMoodsPage = lazy(() => import('./pages/seven-moods'));
const ProductDetailPage = lazy(() => import('./pages/product/[slug]'));
const CartPage = lazy(() => import('./pages/cart'));
const LoginPage = lazy(() => import('./pages/login'));
const SignupPage = lazy(() => import('./pages/signup'));
const AccountPage = lazy(() => import('./pages/account'));
const AdminPage = lazy(() => import('./pages/admin'));
const CheckoutPage = lazy(() => import('./pages/checkout'));
const AboutPage = lazy(() => import('./pages/about'));
const ContactPage = lazy(() => import('./pages/contact'));
const FaqPage = lazy(() => import('./pages/faq'));
const OrderConfirmationPage = lazy(() => import('./pages/order-confirmation/[orderNumber]'));

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },

  // Catalog
  { path: '/shop', element: <ShopAllPage /> },
  { path: '/earrings', element: <EarringsPage /> },
  { path: '/rings', element: <RingsPage /> },
  { path: '/necklaces', element: <NecklacesPage /> },
  { path: '/bracelets', element: <BraceletsPage /> },
  { path: '/bangles', element: <BanglesPage /> },
  { path: '/anklets', element: <AnkletsPage /> },
  { path: '/toe-rings', element: <ToeRingsPage /> },
  { path: '/kamarbandh', element: <KamarbandhPage /> },
  { path: '/armlets', element: <ArmletsPage /> },
  { path: '/body-chains', element: <BodyChainsPage /> },
  { path: '/mangalsutra', element: <MangalsutraPage /> },
  { path: '/nose-pins', element: <NosePinsPage /> },
  { path: '/sets', element: <SetsPage /> },
  { path: '/gemstone', element: <GemstonePage /> },
  { path: '/bridal', element: <BridalPage /> },
  { path: '/personalized', element: <PersonalizedPage /> },
  { path: '/new-arrivals', element: <NewArrivalsPage /> },
  { path: '/best-sellers', element: <BestSellersPage /> },
  { path: '/seven-moods', element: <SevenMoodsPage /> },
  { path: '/product/:slug', element: <ProductDetailPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/account', element: <AccountPage /> },
  // Header links here; the wishlist lives as a tab on the account page
  { path: '/wishlist', element: <Navigate to="/account?tab=wishlist" replace /> },
  { path: '/admin', element: <AdminPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/faq', element: <FaqPage /> },
  { path: '/order-confirmation/:orderNumber', element: <OrderConfirmationPage /> },

  {
    id: 'airo-not-found',
    path: '*',
    element: <NotFoundPage />,
  },
];

export type Path =
  | '/'
  | '/shop'
  | '/earrings'
  | '/rings'
  | '/necklaces'
  | '/bracelets'
  | '/bangles'
  | '/anklets'
  | '/toe-rings'
  | '/kamarbandh'
  | '/armlets'
  | '/body-chains'
  | '/mangalsutra'
  | '/nose-pins'
  | '/sets'
  | '/gemstone'
  | '/bridal'
  | '/personalized'
  | '/new-arrivals'
  | '/best-sellers'
  | '/seven-moods'
  | '/cart'
  | '/login'
  | '/signup'
  | '/account'
  | '/wishlist'
  | '/admin'
  | '/checkout'
  | '/order-confirmation/:orderNumber'
  | '/about'
  | '/contact'
  | '/faq';

export type Params = Record<string, string | undefined>;
