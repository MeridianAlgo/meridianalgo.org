import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import SkipToContent from './components/SkipToContent';
import AppLayout from './components/AppLayout';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Newsletters = lazy(() => import('./pages/Newsletters'));
const Partnerships = lazy(() => import('./pages/Partnerships'));
const Contact = lazy(() => import('./pages/Contact'));
const OpenSource = lazy(() => import('./pages/OpenSource'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Links like /tools#rent-vs-buy scroll themselves (see CollapsibleTool).
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <SkipToContent />
        <ScrollToTop />
        <Suspense fallback={
          <div className="page pt-10">
            <LoadingSpinner />
          </div>
        }>
          <Routes>
            {/* Public routes with standard layout */}
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="tools" element={<ToolsPage />} />
              <Route path="opensource" element={<OpenSource />} />
              <Route path="newsletters" element={<Newsletters />} />
              <Route path="partnerships" element={<Partnerships />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
