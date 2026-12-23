import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { QuoteProvider } from './context/QuoteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { DesignDetailPage } from './pages/DesignDetailPage';
import { OrderPage } from './pages/OrderPage';
import { AtelierPage } from './pages/AtelierPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-24 text-center sm:px-8">
      <p className="font-mono text-xs text-[#8F6F38]">404</p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-[#1C1917]">Page not found</h1>
      <p className="mt-2 text-sm text-[#57524C]">
        Explore our wedding invitation collection or start a new quotation.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          to="/"
          className="rounded-[4px] bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#F8F7F4]"
        >
          Return Home
        </Link>
        <Link
          to="/collection"
          className="rounded-[4px] border border-[#D8D2C7] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917]"
        >
          Collection
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <QuoteProvider>
          <ScrollToTop />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/collection" element={<CollectionPage />} />
              <Route path="/design/:slug" element={<DesignDetailPage />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="/atelier" element={<AtelierPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </QuoteProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
