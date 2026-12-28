import { Link } from 'react-router-dom';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, rsd } from '../lib/format';

export function Footer() {
  return (
    <footer>
      <b>DEKANTCE</b>
      <p>Dekanti od 5 i 10 ml i cijele boce originalnih parfema. Dostava je {rsd(DOSTAVA)}, a besplatna od {rsd(BESPLATNA_DOSTAVA_OD)}.</p>
      <Link to="/#set">Složi set</Link>
      <Link to="/katalog">Svi parfemi</Link>
      <Link to="/savjetnik">Savjetnik</Link>
      <Link to="/#pitanja">Pitanja</Link>
      <Link to="/#hero">Na početak</Link>
    </footer>
  );
}
