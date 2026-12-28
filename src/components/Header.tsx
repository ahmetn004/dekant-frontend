import { Heart, Menu, Search, ShieldCheck, ShoppingBag, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const NAV = [
  { to: '/', label: 'Početna', end: true },
  { to: '/katalog', label: 'Katalog', end: false },
  { to: '/savjetnik', label: 'Pomoć pri izboru', end: false },
];

export function Header() {
  const { user, cart, setIsSearchOpen, setIsCartOpen, wishlistIds } = useStore();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" rel="home" aria-label="Dekantce, početna">
          Dekantce
        </Link>

        <nav className="main-nav" aria-label="Glavna navigacija">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>
          ))}
        </nav>

        <button type="button" className="search-trigger" onClick={() => setIsSearchOpen(true)}>
          <Search size={17} aria-hidden="true" />
          <span>Traži parfem, brend ili notu</span>
          <kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>

        <div className="header-actions">
          <button type="button" className="icon-btn search-mobile" onClick={() => setIsSearchOpen(true)} aria-label="Pretraga">
            <Search size={20} aria-hidden="true" />
          </button>
          <Link
            className="icon-btn"
            to="/lista-zelja"
            aria-label={wishlistIds.length ? `Lista želja, ${wishlistIds.length} sačuvano` : 'Lista želja'}
          >
            <Heart size={20} aria-hidden="true" />
            {wishlistIds.length > 0 && <span className="count" aria-hidden="true">{wishlistIds.length}</span>}
          </Link>
          {user?.role === 'admin' && (
            <Link className="icon-btn" to="/admin" aria-label="Administracija">
              <ShieldCheck size={20} aria-hidden="true" />
            </Link>
          )}
          <Link className="icon-btn" to="/profil" aria-label={user ? `Profil, ${user.name}` : 'Prijava i profil'}>
            <UserRound size={20} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="icon-btn cart-btn"
            onClick={() => setIsCartOpen(true)}
            aria-label={cartCount ? `Korpa, ${cartCount} artikala` : 'Korpa je prazna'}
          >
            <ShoppingBag size={20} aria-hidden="true" />
            {cartCount > 0 && <span className="count" aria-hidden="true">{cartCount}</span>}
          </button>
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Zatvori meni' : 'Otvori meni'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="mobile-nav" className={`mobile-nav ${menuOpen ? 'open' : ''}`} aria-label="Meni" hidden={!menuOpen}>
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>
        ))}
        <NavLink to="/lista-zelja">Lista želja</NavLink>
        <NavLink to="/profil">{user ? 'Moj profil' : 'Prijava'}</NavLink>
      </nav>
    </header>
  );
}
