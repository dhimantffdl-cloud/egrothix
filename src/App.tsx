import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer.tsx';
import { KineticGrowthBackground } from './components/KineticGrowthBackground.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PageTransition } from './components/PageTransition.tsx';
import { SupportAndWhatsApp } from './components/SupportAndWhatsApp.tsx';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { GetStartedPage } from './pages/GetStartedPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages.tsx';
import { PortfolioPage } from './pages/PortfolioPage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ThankYouPage } from './pages/ThankYouPage.tsx';
import { UserDashboardPage } from './pages/UserDashboardPage.tsx';

function RouteObserver() {
  const { pathname } = useLocation();
  const { trackEvent } = useApp();

  useEffect(() => {
    window.scrollTo(0, 0);
    trackEvent('page_view', pathname);
  }, [pathname, trackEvent]);

  return null;
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#B68B4C] via-[#D4AB6E] to-[#B68B4C] origin-left z-50 pointer-events-none"
    />
  );
}

function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]/90 text-[#1A1614] dark:bg-[#0B0A09]/90 dark:text-[#F4EFE6] transition-colors relative isolate">
      <ScrollProgress />
      <KineticGrowthBackground />
      <RouteObserver />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
            <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
            <Route path="/services" element={<PageTransition><ServicesPage /></PageTransition>} />
            <Route path="/services/:slug" element={<PageTransition><ServicesPage /></PageTransition>} />
            <Route path="/portfolio" element={<PageTransition><PortfolioPage /></PageTransition>} />
            <Route path="/portfolio/:slug" element={<PageTransition><PortfolioPage /></PageTransition>} />
            <Route path="/pricing" element={<PageTransition><PricingPage /></PageTransition>} />
            <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
            <Route path="/get-started" element={<PageTransition><GetStartedPage /></PageTransition>} />
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
            <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
            <Route path="/dashboard" element={<PageTransition><UserDashboardPage /></PageTransition>} />
            <Route path="/admin" element={<PageTransition><AdminDashboardPage /></PageTransition>} />
            <Route path="/checkout" element={<PageTransition><CheckoutPage /></PageTransition>} />
            <Route path="/thank-you" element={<PageTransition><ThankYouPage /></PageTransition>} />
            <Route path="/privacy-policy" element={<PageTransition><PrivacyPolicyPage /></PageTransition>} />
            <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
            <Route path="*" element={<PageTransition><HomePage /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <SupportAndWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
