import { Link } from 'react-router-dom';
import { IzborJezika } from './Jezik';
import { useStore } from '../context/StoreContext';
import { ADRESA_FIRME, FIRMA } from '../lib/firma';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, rsd } from '../lib/format';
import { tr } from '../lib/jezik';

export function Footer() {
  const { jeAdmin } = useStore();
  return (
    <footer>
      <b>DEKANTCE</b>
      <p>{tr(
        `Dekanti od 5 i 10 ml i cijele boce originalnih parfema. Dostava je ${rsd(DOSTAVA)}, a besplatna od ${rsd(BESPLATNA_DOSTAVA_OD)}.`,
        `5 and 10 ml decants and full bottles of original perfumes. Delivery costs ${rsd(DOSTAVA)} and is free from ${rsd(BESPLATNA_DOSTAVA_OD)}.`,
      )}</p>
      {!jeAdmin && <Link to="/#set">{tr('Složi set', 'Build a set')}</Link>}
      <Link to="/katalog">{tr('Svi parfemi', 'All perfumes')}</Link>
      <Link to="/savjetnik">{tr('Savjetnik', 'Advisor')}</Link>
      <Link to="/#pitanja">{tr('Pitanja', 'Questions')}</Link>
      <Link to="/#hero">{tr('Na početak', 'Back to top')}</Link>
      <IzborJezika />
      <div className="pravnoDno">
        <span>{FIRMA.naziv}, {tr('vlasnik', 'owner')} {FIRMA.vlasnik}, {ADRESA_FIRME}</span>
        <Link to="/uslovi">{tr('Uslovi korišćenja', 'Terms of use')}</Link>
        <Link to="/povrat">{tr('Povrat robe i novca', 'Returns and refunds')}</Link>
        <Link to="/privatnost">{tr('Politika privatnosti', 'Privacy policy')}</Link>
        <Link to="/licenca">{tr('Licenca (EULA)', 'Licence (EULA)')}</Link>
      </div>
    </footer>
  );
}
