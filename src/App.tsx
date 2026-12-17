import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AppProvider, useApp } from '@/store/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import ChatPage from '@/pages/ChatPage';
import RecommendPage from '@/pages/RecommendPage';
import SchemeDetailsPage from '@/pages/SchemeDetailsPage';
import DashboardPage from '@/pages/DashboardPage';
import AdminPage from '@/pages/AdminPage';
import ComparePage from '@/pages/ComparePage';
import ProfilePage from '@/pages/profile';
import AuthGate from '@/components/AuthGate';

// Synchronize direct browser navigation to /admin with hash router
function RouteWatcher() {
  useEffect(() => {
    // If user accesses /admin directly without hash (e.g. http://localhost:3000/admin)
    if (
      window.location.pathname.toLowerCase() === '/admin' &&
      !window.location.hash.toLowerCase().startsWith('#/admin')
    ) {
      window.location.hash = '#/admin';
    }
  }, []);
  return null;
}

function AppContent() {
  const { user } = useApp();
  const location = useLocation();
  const isAdminRoute = location.pathname.toLowerCase() === '/admin';

  // If user is on /admin route, don't show the citizen AuthGate.
  // AdminPage manages its own standalone Admin Login & authentication.
  if (!user && !isAdminRoute) {
    return <AuthGate />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/browse" element={<RecommendPage mode="browse" />} />
          <Route path="/recommend" element={<RecommendPage mode="personalized" />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/scheme/:id" element={<SchemeDetailsPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <RouteWatcher />
        <AppContent />
      </HashRouter>
    </AppProvider>
  );
}

export default App;
