import { Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { talasNaKlik } from './lib/pokret';
import { STRANE, pripremiStranu } from './lib/strane';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { CartDrawer } from './components/CartDrawer';
import { Dodano } from './components/Dodano';
import { PerfumeDetailModal } from './components/PerfumeDetailModal';
import { HomePage } from './pages/HomePage';
import { tr } from './lib/jezik';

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

/** Čim kupac pređe mišem, dodirne ili fokusira vezu, počinje učitavanje strane na koju ona vodi. */
function pripremaVeza() {
  const krenuo = (e: Event) => {
    const veza = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]');
    if (veza?.origin === location.origin) pripremiStranu(veza.pathname);
  };
  const dogadjaji = ['pointerover', 'pointerdown', 'focusin'];
  for (const d of dogadjaji) document.addEventListener(d, krenuo, { passive: true });
  return () => { for (const d of dogadjaji) document.removeEventListener(d, krenuo); };
}

function AppShell() {
  const { pathname } = useLocation();
  useEffect(talasNaKlik, []);
  useEffect(pripremaVeza, []);
  return (
    <>
      <a href="#main" className="preskoci">{tr('Preskoči na sadržaj', 'Skip to content')}</a>
      <NovaStrana />
      <Header />
      <Suspense fallback={<main id="main" className="strana ceka" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {STRANE.map(({ put, Strana }) => <Route key={put} path={put} element={<Strana />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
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
