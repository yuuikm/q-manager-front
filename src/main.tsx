import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from 'store/store';
// @ts-ignore
import 'styles/index.css';
import App from 'pages/App.tsx';
import Header from 'pages/layout/Header';
import Footer from 'pages/layout/Footer';
import FaqBotWidget from 'components/FaqBotWidget';
import { LeadModalProvider } from 'components/shared/LeadModal';
import { OrdersProvider } from 'hooks/useOrders';
import SeoManager from 'components/seo/SeoManager';
import { loadDeferredAnalytics } from 'utils/analytics';

function LayoutWrapper() {
  const location = useLocation();
  const isImmersivePage = location.pathname === '/login' || 
                          location.pathname === '/register' || 
                          location.pathname.startsWith('/learn');

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [location.pathname]);

  useEffect(() => {
    loadDeferredAnalytics();
  }, []);

  return (
    <OrdersProvider>
    <LeadModalProvider>
    <div className="flex flex-col min-h-screen">
      <SeoManager />
      {!isImmersivePage && <Header />}
      <main className={!isImmersivePage ? 'pt-16 flex-grow' : 'flex-grow'}>
        <App />
      </main>
      {!isImmersivePage && <Footer />}
      <FaqBotWidget />
    </div>
    </LeadModalProvider>
    </OrdersProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <BrowserRouter>
      <StrictMode>
        <LayoutWrapper />
      </StrictMode>
    </BrowserRouter>
  </Provider>,
);
