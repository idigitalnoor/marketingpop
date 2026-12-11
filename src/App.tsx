import { AnimatePresence, MotionConfig } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { Nav } from './components/layout/Nav';
import { Footer } from './components/layout/Footer';
import { PageTransition } from './components/layout/PageTransition';
import { Cursor } from './components/ui/Cursor';
import { Loader } from './components/ui/Loader';
import { ScrollTopOnMount, SmoothScroll } from './components/ui/SmoothScroll';
import Home from './pages/Home';

const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const Contact = lazy(() => import('./pages/Contact'));
const Game = lazy(() => import('./pages/Game'));

export default function App() {
  const location = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10001] focus:rounded-full focus:bg-yellow focus:px-4 focus:py-2 focus:font-ui focus:font-bold">
        Skip to content
      </a>
      <Loader />
      <Cursor />
      <SmoothScroll />
      <Nav />
      <AnimatePresence mode="wait">
        <PageTransition key={location.pathname}>
          <ScrollTopOnMount />
          <main id="main">
            <Suspense fallback={<div className="min-h-screen bg-navy" />}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/:slug" element={<ServicePage />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/game" element={<Game />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </PageTransition>
      </AnimatePresence>
    </MotionConfig>
  );
}
