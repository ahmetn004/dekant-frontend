import { Link } from 'react-router-dom';
import { Kontakt, PravniDokument } from '../components/PravniDokument';
import type { Dio } from '../components/PravniDokument';
import { ADRESA_FIRME, FIRMA } from '../lib/firma';
import { engleski } from '../lib/jezik';
import { LicencaEn } from './en/LicencaEn';

const DIJELOVI: Dio[] = [
  { id: 'dozvola', naslov: 'Šta smiješ', tekst: <p>Dajemo ti besplatnu, neisključivu i neprenosivu dozvolu da koristiš sajt, 3D katalog, slagač seta i savjetnik za svoje potrebe i za kupovinu. Dozvola važi dok koristiš sajt u skladu sa ovom licencom.</p> },
  {
    id: 'zabrane', naslov: 'Šta ne smiješ', tekst: (
      <ul>
        <li>da kopiraš, prodaješ ili objavljuješ sajt, njegov kod, dizajn, 3D scenu ili fotografije kao svoje</li>
        <li>da ih koristiš u drugoj prodavnici ili reklami bez naše pisane saglasnosti</li>
        <li>da masovno preuzimaš sadržaj automatskim alatima</li>
        <li>da zaobilaziš zaštitu, pristupaš tuđim nalozima ili ometaš rad sajta</li>
        <li>da rastavljaš kod sajta, osim koliko zakon izričito dozvoljava</li>
      </ul>
    ),
  },
  {
    id: 'vlasnistvo', naslov: 'Čije je šta', tekst: (
      <>
        <p>Ova licenca ti daje pravo korišćenja, a ne vlasništvo. Prava na sajt, dizajn i sadržaj zadržavaju {FIRMA.naziv} i drugi nosioci prava.</p>
        <p>Nazivi, žigovi i bočice parfema pripadaju svojim vlasnicima. Dijelovi otvorenog koda koje sajt koristi ostaju pod svojim licencama.</p>
      </>
    ),
  },
  { id: 'tvoj-sadrzaj', naslov: 'Tvoj sadržaj', tekst: <p>Recenzija ostaje tvoja. Kad je pošalješ, dozvoljavaš nam da je besplatno prikazujemo na sajtu dok je ne uklonimo ili dok ne zatražiš brisanje. Šalji samo ono što je tvoje i istinito.</p> },
  {
    id: 'odgovornost', naslov: 'Dostupnost i odgovornost', tekst: (
      <>
        <p>Trudimo se da sajt radi bez prekida, ali to ne možemo garantovati. Možemo ga mijenjati, a dijelove i ukinuti. 3D prikaz zavisi od tvog uređaja i pregledača, pa se na nekima ne prikazuje. Kupovina radi i bez njega.</p>
        <p>Ova tačka ne ograničava našu odgovornost za štetu nanesenu namjerno ili krajnjom nepažnjom, ni prava koja kao kupac imaš po zakonu i <Link to="/uslovi">Uslovima korišćenja</Link>.</p>
      </>
    ),
  },
  { id: 'prestanak', naslov: 'Prestanak', tekst: <p>Dozvola prestaje kad prekršiš ovu licencu ili prestaneš da koristiš sajt. To ne utiče na narudžbe koje su već poslane ni na tvoja prava iz njih.</p> },
  { id: 'pravo', naslov: 'Pravo i kontakt', tekst: <p>Važi pravo Republike Srbije. Za pitanja i saglasnosti javi se <Kontakt />.</p> },
];

export function LicencaPage() {
  if (engleski) return <LicencaEn />;
  return <PravniDokument naslov="Licenca za korišćenje" uvod={<p>Ovo je ugovor sa krajnjim korisnikom (EULA) između tebe i prodavca {FIRMA.naziv}, vlasnik {FIRMA.vlasnik}, {ADRESA_FIRME}. Odnosi se na sajt i sve što je na njemu, a kupovinu uređuju <Link to="/uslovi">Uslovi korišćenja</Link>.</p>} dijelovi={DIJELOVI} />;
}
