import { Link } from 'react-router-dom';
import { Kontakt, PodaciFirme, PravniDokument } from '../components/PravniDokument';
import type { Dio } from '../components/PravniDokument';
import { FIRMA } from '../lib/firma';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, rsd } from '../lib/format';
import { engleski } from '../lib/jezik';
import { UsloviEn } from './en/UsloviEn';

const DIJELOVI: Dio[] = [
  { id: 'prodavac', naslov: 'Ko prodaje', tekst: <PodaciFirme /> },
  {
    id: 'ponuda', naslov: 'Šta prodajemo', tekst: (
      <>
        <p>Prodajemo dekante od 5 i 10 ml i cijele boce parfema. Dekant je originalni parfem pretočen iz velike bočice u manju. Bočica dekanta nije proizvod kuće čiji je parfem u njoj.</p>
        <p>{FIRMA.naziv} nije povezan sa kućama parfema. Njihovi nazivi i žigovi pripadaju njihovim vlasnicima i ovdje samo označavaju koji je parfem u bočici.</p>
        <p>Boja tečnosti i izgled bočice na slikama i u 3D prikazu mogu se malo razlikovati od onoga što dobiješ.</p>
      </>
    ),
  },
  {
    id: 'nalog', naslov: 'Nalog', tekst: (
      <>
        <p>Za naručivanje ti treba nalog. Upiši tačne podatke i čuvaj lozinku. Ako posumnjaš da je neko drugi koristi, odmah je promijeni.</p>
        <p>Ako imaš manje od 18 godina, naručuj uz saglasnost roditelja ili staratelja.</p>
        <p>Nalog možemo isključiti ako se koristi za prevaru, lažne narudžbe ili ometanje sajta. To ne utiče na prava iz narudžbi koje su već isporučene.</p>
      </>
    ),
  },
  {
    id: 'cijene', naslov: 'Cijene, dostava i plaćanje', tekst: (
      <>
        <p>Cijene su u dinarima. Na njih se dodaje samo dostava: {rsd(DOSTAVA)}, a besplatna je za narudžbe od {rsd(BESPLATNA_DOSTAVA_OD)}. Ukupan iznos vidiš u korpi prije slanja narudžbe.</p>
        <p>Popust za set zavisi od broja dekanata u setu i obračunava se u korpi. Važi cijena koja je stajala kad je narudžba poslana.</p>
        <p>Plaćaš pouzećem, kad ti roba stigne. Na sajtu se ništa ne naplaćuje i nigdje se ne traži broj kartice.</p>
      </>
    ),
  },
  {
    id: 'narudzba', naslov: 'Narudžba i isporuka', tekst: (
      <>
        <p>Slanjem narudžbe nudiš da kupiš ono što je u korpi i obavezuješ se da platiš prikazani iznos. Ugovor je zaključen kad narudžba dobije stanje „Potvrđena”. Stanje pratiš na strani <Link to="/profil">Moj nalog</Link>.</p>
        <p>Šaljemo na adresu koju upišeš. Rok za isporuku je najviše 30 dana od potvrde. Ako nešto ne možemo da isporučimo, odmah ti javljamo i vraćamo novac ako je već plaćeno.</p>
        <p>Dok narudžba nije poslana možeš da je otkažeš. Javi se <Kontakt />.</p>
      </>
    ),
  },
  {
    id: 'povrat', naslov: 'Odustanak, povrat i reklamacije', tekst: (
      <>
        <p>Od kupovine možeš odustati u roku od 14 dana od prijema, bez navođenja razloga. Izuzetak je zapečaćena roba koja se zbog zdravlja ili higijene ne može vratiti kad se otvori. Za nedostatke robe odgovaramo dvije godine od isporuke.</p>
        <p>Rokovi, troškovi, postupak i obrazac su na strani <Link to="/povrat">Povrat robe i novca</Link>, koja je dio ovih uslova.</p>
      </>
    ),
  },
  {
    id: 'recenzije', naslov: 'Recenzije', tekst: (
      <p>Recenziju može ostaviti svako ko ima nalog, jednu po parfemu. Ne provjeravamo da li je parfem kupljen kod nas. Uz nju stoji ime sa naloga. Brišemo recenzije koje su uvredljive, lažne, reklamne ili otkrivaju tuđe podatke.</p>
    ),
  },
  {
    id: 'sporovi', naslov: 'Sporovi i pravo koje važi', tekst: (
      <>
        <p>Važi pravo Republike Srbije. Ako reklamaciju ne riješimo, spor možeš pokrenuti i vansudski, pred tijelom sa liste koju vodi ministarstvo nadležno za zaštitu potrošača, ili pred nadležnim sudom.</p>
        <p>Ništa u ovim uslovima ne umanjuje prava koja ti daje Zakon o zaštiti potrošača („Sl. glasnik RS”, br. 35/2026). Ako je neka odredba u suprotnosti sa njim, važi zakon.</p>
      </>
    ),
  },
  {
    id: 'izmjene', naslov: 'Izmjene uslova', tekst: <p>Uslove možemo promijeniti. Za tvoju narudžbu važe oni koji su stajali ovdje kad je poslana.</p>,
  },
];

export function UsloviPage() {
  if (engleski) return <UsloviEn />;
  return (
    <PravniDokument
      naslov="Uslovi korišćenja"
      uvod={<p>Ovo su pravila za korišćenje sajta i kupovinu. Kad napraviš nalog ili pošalješ narudžbu, prihvataš ih. Šta radimo sa tvojim podacima piše u <Link to="/privatnost">Politici privatnosti</Link>, a šta smiješ sa sadržajem sajta u <Link to="/licenca">Licenci</Link>.</p>}
      dijelovi={DIJELOVI}
    />
  );
}
