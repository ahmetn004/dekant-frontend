import { Link } from 'react-router-dom';
import { FREE_SHIPPING_FROM, SHIPPING_PRICE, formatPrice } from '../lib/format';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand">Dekantce</Link>
          <p>Dekanti od 2, 5 i 10 ml i originalne bočice. Probaj miris na svojoj koži, pa odluči.</p>
        </div>
        <nav aria-label="Podnožje">
          <h2>Prodavnica</h2>
          <Link to="/katalog">Katalog</Link>
          <Link to="/savjetnik">Pomoć pri izboru</Link>
          <Link to="/lista-zelja">Lista želja</Link>
          <Link to="/profil">Moj profil</Link>
        </nav>
        <div>
          <h2>Dostava i plaćanje</h2>
          <p>Besplatna dostava za narudžbe od {formatPrice(FREE_SHIPPING_FROM)}. Ispod toga dostava je {formatPrice(SHIPPING_PRICE)}.</p>
          <p>Plaćanje pouzećem ili karticom.</p>
        </div>
      </div>
      <p className="footer-legal">© {new Date().getFullYear()} Dekantce</p>
    </footer>
  );
}
