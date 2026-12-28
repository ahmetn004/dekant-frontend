import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { PerfumeDetailModal } from './components/PerfumeDetailModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { AIAdvisorPage } from './pages/AIAdvisorPage';
import { WishlistPage } from './pages/WishlistPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import './App.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="skip-link">Preskoči na sadržaj</a>
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/katalog" element={<ShopPage />} />
        <Route path="/savjetnik" element={<AIAdvisorPage />} />
        <Route path="/lista-zelja" element={<WishlistPage />} />
        <Route path="/profil" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/admin' && <Footer />}
      <SearchModal />
      <PerfumeDetailModal />
      <CartDrawer />
      <AuthModal />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}
