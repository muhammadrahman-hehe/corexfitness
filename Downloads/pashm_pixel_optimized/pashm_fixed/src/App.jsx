import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import React, { useEffect } from 'react';
import { CartProvider } from './context/CartContext.jsx';
import { SiteContentProvider } from './context/SiteContentContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';
import AIChatbot from './components/AIChatbot.jsx';
import HomePage from './pages/HomePage.jsx';
import TShirtsPage from './pages/TShirtsPage.jsx';
import PolosPage from './pages/PolosPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import ReturnsPolicy from './pages/policies/ReturnsPolicy.jsx';
import PrivacyPolicy from './pages/policies/PrivacyPolicy.jsx';
import TermsOfService from './pages/policies/TermsOfService.jsx';
import ShippingPolicy from './pages/policies/ShippingPolicy.jsx';
import ContactPage from './pages/policies/ContactPage.jsx';
import ReactGA from 'react-ga4';
import { pixelPageView } from './lib/pixel.js';

// Initialize Google Analytics
ReactGA.initialize('G-PFHWJZY53V');

// ── ScrollTop: scroll to top on every route change ───────────────────────────
function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

// ── Layout: fires GA + Meta Pixel PageView on every route change ─────────────
function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Google Analytics page view
    ReactGA.send({ hitType: 'pageview', page: pathname });
    // Meta Pixel page view — using central helper
    pixelPageView();
  }, [pathname]);

  const hideFooter = pathname === '/checkout';

  return (
    <>
      <ScrollTop />
      <Navbar />
      <CartDrawer />
      <WhatsAppButton />
      <AIChatbot />
      <Routes>
        <Route path="/"                  element={<HomePage />} />
        <Route path="/tshirts"           element={<TShirtsPage />} />
        <Route path="/polos"             element={<PolosPage />} />
        <Route path="/checkout"          element={<CheckoutPage />} />
        <Route path="/product/:id"       element={<ProductDetailPage />} />
        <Route path="/policies/returns"  element={<ReturnsPolicy />} />
        <Route path="/policies/privacy"  element={<PrivacyPolicy />} />
        <Route path="/policies/terms"    element={<TermsOfService />} />
        <Route path="/policies/shipping" element={<ShippingPolicy />} />
        <Route path="/policies/contact"  element={<ContactPage />} />
      </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <SiteContentProvider>
          <Layout />
        </SiteContentProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
