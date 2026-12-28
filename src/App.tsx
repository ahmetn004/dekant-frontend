import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { talasNaKlik } from './lib/pokret';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { CartDrawer } from './components/CartDrawer';
import { Dodano } from './components/Dodano';
import { PerfumeDetailModal } from './components/PerfumeDetailModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { AIAdvisorPage } from './pages/AIAdvisorPage';
import { WishlistPage } from './pages/WishlistPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { UsloviPage } from './pages/UsloviPage';
import { PovratPage } from './pages/PovratPage';
import { PrivatnostPage } from './pages/PrivatnostPage';
import { LicencaPage } from './pages/LicencaPage';

function NovaStrana() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    // stil po ovome zna da li se vide platno scene i dugme za izlaz
    document.body.dataset.strana = pathname === '/' ? 'pocetna' : 'ostalo';
  }, [pathname]);
  return null;
}

function Obavijest() {
  const { message } = useStore();
  const mjesto = useRef<HTMLDivElement>(null);
  // popover: poruka se crta iznad otvorenog dijaloga, a ne iza njegove pozadine
  useEffect(() => {
    const el = mjesto.current;
    if (!message.visible || !el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover();
  }, [message]);
  return <div id="obavijest" role="status" ref={mjesto} popover="manual" className={message.visible ? 'vidi' : undefined}>{message.text}</div>;
}

function AppShell() {
  const { pathname } = useLocation();
  useEffect(talasNaKlik, []);
  return (
    <>
      <a href="#main" className="preskoci">Preskoči na sadržaj</a>
      <NovaStrana />
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/katalog" element={<ShopPage />} />
        <Route path="/savjetnik" element={<AIAdvisorPage />} />
        <Route path="/lista-zelja" element={<WishlistPage />} />
        <Route path="/profil" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/uslovi" element={<UsloviPage />} />
        <Route path="/povrat" element={<PovratPage />} />
        <Route path="/privatnost" element={<PrivatnostPage />} />
        <Route path="/licenca" element={<LicencaPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/admin' && <Footer />}
      <SearchModal />
      <PerfumeDetailModal />
      <CartDrawer />
      <Dodano />
      <Obavijest />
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
