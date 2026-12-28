import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { SRCE } from './Srce';

const crta = { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

export function Header() {
  const { user, cartCount, wishlistIds, products, setIsCartOpen, setIsSearchOpen } = useStore();
  const { pathname } = useLocation();
  const omiljenih = products.filter((p) => wishlistIds.includes(p._id)).length;
  return (
    <header id="vrh" className={pathname === '/' ? undefined : 'puna'}>
      <Link className="znak" to="/#hero">DEKANTCE</Link>
      <nav aria-label="Glavni meni">
        <Link to="/#izbor" className="sirok">3D katalog</Link>
        <NavLink to="/katalog">Parfemi</NavLink>
        <Link to="/#set" className="sirok">Složi set</Link>
        <NavLink to="/savjetnik" className="sirok">Savjetnik</NavLink>
        {user?.role === 'admin' && <NavLink to="/admin" id="adminVeza">Admin</NavLink>}
      </nav>
      <button type="button" className="ikona trazi" aria-label="Pretraga" onClick={() => setIsSearchOpen(true)}>
        <svg {...crta}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.500 15.500 21 21" /></svg>
      </button>
      <NavLink className="ikona" to="/lista-zelja" aria-label={omiljenih ? `Omiljeni, ${omiljenih}` : 'Omiljeni'}>
        <svg {...crta}><path d={SRCE} /></svg>
        {omiljenih > 0 && <span>{omiljenih}</span>}
      </NavLink>
      <NavLink className="ikona" to="/profil" aria-label={user ? `Moj nalog, ${user.name}` : 'Prijava'}>
        <svg {...crta}><circle cx="12" cy="8" r="4" /><path d="M4 20.500c.8-4 4-6 8-6s7.200 2 8 6" /></svg>
      </NavLink>
      <button id="korpaDugme" type="button" onClick={() => setIsCartOpen(true)}>Korpa <span aria-live="polite">{cartCount}</span></button>
    </header>
  );
}
