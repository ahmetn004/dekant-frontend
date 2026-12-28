import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { SRCE } from './Srce';

const crta = { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

export function Header() {
  const { user, cartCount, wishlistIds, products, jeAdmin: admin, jeKupac, setIsCartOpen, setIsSearchOpen } = useStore();
  const { pathname } = useLocation();
  const omiljenih = products.filter((p) => wishlistIds.includes(p._id)).length;
  return (
    <header id="vrh" className={pathname === '/' ? undefined : 'puna'}>
      <Link className="znak" to="/#hero">DEKANTCE</Link>
      <nav aria-label="Glavni meni">
        <Link to="/#izbor" className="sirok">3D katalog</Link>
        <NavLink to="/katalog">Parfemi</NavLink>
        {!admin && <Link to="/#set" className="sirok">Složi set</Link>}
        <NavLink to="/savjetnik" className="sirok">Savjetnik</NavLink>
      </nav>
      <div className="ikone">
        {jeKupac && (
          <NavLink className="ikona" to="/lista-zelja" aria-label={omiljenih ? `Omiljeni, ${omiljenih}` : 'Omiljeni'}>
            <svg {...crta}><path d={SRCE} /></svg>
            {omiljenih > 0 && <span>{omiljenih}</span>}
          </NavLink>
        )}
        <NavLink className="ikona" to={admin ? '/admin' : '/profil'} aria-label={admin ? 'Admin panel' : user ? `Moj nalog, ${user.name}` : 'Prijava'}>
          <svg {...crta}><circle cx="12" cy="8" r="4" /><path d="M4 20.500c.8-4 4-6 8-6s7.200 2 8 6" /></svg>
        </NavLink>
        <button type="button" className="ikona trazi" aria-label="Pretraga" onClick={() => setIsSearchOpen(true)}>
          <svg {...crta}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.500 15.500 21 21" /></svg>
          <em>Pretraga</em>
        </button>
        {!admin && (
          <button id="korpaDugme" type="button" className="ikona" style={{ visibility: jeKupac ? undefined : 'hidden' }} aria-label={`Korpa, ${cartCount}`} onClick={() => setIsCartOpen(true)}>
            <svg {...crta}><path d="M5 8.500h14l1 12H4z" /><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4" /></svg>
            {cartCount > 0 && <span>{cartCount}</span>}
          </button>
        )}
      </div>
    </header>
  );
}
