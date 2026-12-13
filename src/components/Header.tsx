import { Heart, Search, ShoppingBag, UserRound, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useLocation } from 'react-router-dom';

export function Header() {
  const { user, cart, setIsSearchOpen, setIsCartOpen, wishlistIds } = useStore();
  const location = useLocation();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="top-strip">KURIRANI MIRISI · AUTENTIČNE PRIČE · ORIGINALNI DEKANTI I BOČICE</div>
      <header className="header">
        <Link className="brand" to="/">
          <span className="brand-mark">D</span>
          <span>DEKANTCE</span>
        </Link>
        <nav className="main-nav" aria-label="Glavna navigacija">
          <Link className={location.pathname === '/' ? 'active' : ''} to="/">Početna</Link>
          <Link className={location.pathname === '/katalog' ? 'active' : ''} to="/katalog">Katalog</Link>
          <Link className={location.pathname === '/savjetnik' ? 'active' : ''} to="/savjetnik">AI Savjetnik</Link>
        </nav>
        <button className="search-trigger" onClick={() => setIsSearchOpen(true)}>
          <Search size={16} />
          <span>Pretraži parfeme</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="header-actions">
          <Link className="icon-button has-count" to="/lista-zelja" aria-label="Lista želja">
            <Heart size={20} />
            {wishlistIds.length > 0 && <b>{wishlistIds.length}</b>}
          </Link>
          {user?.role === 'admin' && (
            <Link className="icon-button" to="/admin" aria-label="Admin panel"><ShieldCheck size={20} /></Link>
          )}
          <Link className="icon-button" to="/profil" aria-label="Profil"><UserRound size={20} /></Link>
          <button className="icon-button has-count" onClick={() => setIsCartOpen(true)} aria-label="Korpa">
            <ShoppingBag size={20} />
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>
        </div>
      </header>
    </>
  );
}
