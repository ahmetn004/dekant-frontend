import { Link } from 'react-router-dom';
import { Kontakt, PodaciFirme, PravniDokument, Tabela } from '../components/PravniDokument';
import type { Dio } from '../components/PravniDokument';
import { engleski } from '../lib/jezik';
import { PrivatnostEn } from './en/PrivatnostEn';

// Engleski prevod je u en/PrivatnostEn.tsx, mijenjaj oba.
// Tekst opisuje šta kod stvarno radi. Ako dodaš analitiku, slanje emailova ili plaćanje karticom na sajtu, dopuni ga.
const PODACI = [
  ['Ime, email i lozinka', 'Da napraviš nalog i prijaviš se. Lozinku čuvamo samo u obliku iz kog se ne može pročitati.', 'Ugovor'],
  ['Telefon i adresa', 'Da isporučimo narudžbu. Na nalogu ih čuvamo samo ako ih upišeš.', 'Ugovor'],
  ['Narudžbe: šta je naručeno, iznos, način plaćanja, napomena i stanje', 'Da obradimo narudžbu, riješimo reklamaciju i vodimo propisane evidencije.', 'Ugovor i zakonska obaveza'],
  ['Omiljeni parfemi', 'Da te čekaju kad se prijaviš na drugom uređaju.', 'Ugovor'],
  ['Recenzije i ocjene', 'Da ih vide drugi kupci. Uz recenziju se javno vidi ime sa naloga.', 'Pristanak, jer ih objavljuješ po svojoj želji'],
  ['IP adresa, vrsta pregledača i broj neuspjelih prijava', 'Da zaštitimo naloge i sajt od zloupotrebe.', 'Legitimni interes'],
];

const U_PREGLEDACU = [
  ['refreshToken (kolačić)', 'Drži te prijavljenim. Skripte na strani ga ne mogu pročitati.', '7 dana ili do odjave'],
  ['dekantce_access_token', 'Potvrđuje serveru ko je prijavljen.', 'Do odjave, a sam važi 15 minuta'],
  ['dekantce_korpa', 'Pamti šta je u korpi.', 'Dok ne naručiš ili ne obrišeš'],
  ['dekantce_wishlist', 'Pamti omiljene parfeme.', 'Dok ih ne ukloniš ili se ne odjaviš'],
  ['dekantce_jezik', 'Pamti jezik koji izabereš.', 'Dok ga ne obrišeš'],
  ['dekantce_ponuda', 'Čuva zadnju viđenu listu parfema i cijena, da se sajt brže otvori.', 'Mijenja se pri svakoj posjeti, a koristi se najviše 24 sata'],
];

const DIJELOVI: Dio[] = [
  { id: 'rukovalac', naslov: 'Ko odgovara za podatke', tekst: <><PodaciFirme /><p>Za sve u vezi sa podacima javi se <Kontakt />.</p></> },
  {
    id: 'podaci', naslov: 'Koje podatke uzimamo i zašto', tekst: (
      <>
        <Tabela glava={['Podatak', 'Zašto', 'Osnov']} redovi={PODACI} />
        <p>Bez imena, emaila i lozinke ne možeš napraviti nalog, a bez telefona i adrese ne možemo isporučiti narudžbu. Broj kartice nigdje ne tražimo.</p>
        <p>Savjetnik radi u tvom pregledaču i odgovore ne šalje nama. O tebi ne donosimo automatske odluke i ne pravimo profil.</p>
      </>
    ),
  },
  {
    id: 'pregledac', naslov: 'Kolačići i podaci u pregledaču', tekst: (
      <>
        <p>Koristimo samo ono što sajtu treba da radi. Nema reklama, analitike ni praćenja na drugim sajtovima.</p>
        <Tabela glava={['Naziv', 'Čemu služi', 'Koliko traje']} redovi={U_PREGLEDACU} />
        <p>Sve možeš obrisati u podešavanjima pregledača. Tada te sajt odjavljuje, a korpa se prazni.</p>
      </>
    ),
  },
  {
    id: 'primaoci', naslov: 'Ko još vidi podatke', tekst: (
      <>
        <p>Podatke ne prodajemo. Dijelimo ih samo koliko je potrebno:</p>
        <ul>
          <li>sa dostavnom službom: ime, adresu, telefon i iznos pouzeća</li>
          <li>sa firmama koje za nas čuvaju bazu (MongoDB Atlas) i drže sajt na internetu</li>
          <li>sa knjigovođom i državnim organima, kad to traži zakon</li>
        </ul>
        <p>Serveri ovih firmi mogu biti van Srbije. Tada se podaci prenose uz zaštitu koju traži Zakon o zaštiti podataka o ličnosti. Javi se ako želiš da znaš gdje se nalaze i kako su zaštićeni.</p>
      </>
    ),
  },
  {
    id: 'rok', naslov: 'Koliko ih čuvamo', tekst: (
      <ul>
        <li><b>Nalog i omiljeni:</b> dok ne zatražiš brisanje naloga.</li>
        <li><b>Narudžbe i računi:</b> onoliko koliko traže propisi o računovodstvu i porezima, i kad je nalog obrisan.</li>
        <li><b>Reklamacije:</b> najmanje dvije godine od podnošenja, kako traži Zakon o zaštiti potrošača.</li>
        <li><b>Recenzije:</b> dok ih ne uklonimo ili ne zatražiš da ih obrišemo.</li>
        <li><b>Podaci o prijavama:</b> IP adresa i vrsta pregledača brišu se sa istekom prijave, najviše 7 dana.</li>
        <li><b>Tehnički zapisi servera:</b> kratko, samo za otkrivanje grešaka i napada.</li>
      </ul>
    ),
  },
  {
    id: 'zastita', naslov: 'Kako ih štitimo', tekst: (
      <p>Lozinke su heširane, nalog se zaključava poslije više pogrešnih prijava, a narudžbama i podacima kupaca pristupa samo admin. Ako dođe do povrede podataka koja može ozbiljno da te ugrozi, obavijestićemo te bez odlaganja.</p>
    ),
  },
  {
    id: 'prava', naslov: 'Tvoja prava', tekst: (
      <>
        <p>Možeš tražiti:</p>
        <ul>
          <li>da vidiš koje podatke imamo i dobiješ kopiju</li>
          <li>da ispravimo netačne podatke (ime, telefon i adresu mijenjaš na strani <Link to="/profil">Moj nalog</Link>)</li>
          <li>da obrišemo podatke koje više ne moramo da čuvamo</li>
          <li>da ograničimo obradu, ili da podatke prenesemo drugome</li>
          <li>da prestanemo sa obradom koja se zasniva na legitimnom interesu</li>
          <li>da povučeš pristanak, bez uticaja na ono što je urađeno prije toga</li>
        </ul>
        <p>Zahtjev šalješ <Kontakt />. Odgovaramo najkasnije za 30 dana. Ako je zahtjev složen, rok možemo produžiti za još 60 dana i o tome te obavještavamo.</p>
        <p>Ako smatraš da kršimo tvoja prava, možeš podnijeti pritužbu Povjereniku za informacije od javnog značaja i zaštitu podataka o ličnosti, Bulevar kralja Aleksandra 15, 11120 Beograd, <a href="https://www.poverenik.rs" target="_blank" rel="noreferrer">poverenik.rs</a>.</p>
      </>
    ),
  },
  { id: 'djeca', naslov: 'Djeca', tekst: <p>Sajt nije namijenjen mlađima od 15 godina. Ako saznamo da smo uzeli podatke djeteta bez saglasnosti roditelja, obrisaćemo ih.</p> },
  { id: 'izmjene', naslov: 'Izmjene', tekst: <p>Kad promijenimo način na koji koristimo podatke, mijenjamo ovaj tekst i datum na vrhu. O većim promjenama te obavještavamo na sajtu prije nego što počnu da važe.</p> },
];

export function PrivatnostPage() {
  if (engleski) return <PrivatnostEn />;
  return <PravniDokument naslov="Politika privatnosti" uvod={<p>Ovdje piše koje podatke uzimamo, zašto, ko ih vidi i kako da ih ispraviš ili obrišeš. Važi Zakon o zaštiti podataka o ličnosti („Sl. glasnik RS”, br. 87/2018).</p>} dijelovi={DIJELOVI} />;
}
