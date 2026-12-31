import { Link } from 'react-router-dom';
import { Kontakt, PravniDokument, Tabela } from '../components/PravniDokument';
import type { Dio } from '../components/PravniDokument';
import { ADRESA_FIRME, FIRMA } from '../lib/firma';
import { engleski } from '../lib/jezik';
import { PovratEn } from './en/PovratEn';

const SLUCAJEVI = [
  ['Otkažeš prije slanja', 'Sve što je plaćeno', 'Bez odlaganja', 'Nema vraćanja'],
  ['Odustaneš u roku od 14 dana', 'Cijena robe i osnovna dostava', 'Najkasnije 14 dana od prijema izjave', 'Ti'],
  ['Raskineš ugovor zbog nedostatka', 'Cijena robe', 'Najkasnije 3 dana od prijema robe ili dokaza da je poslana', 'Mi'],
  ['Zadržiš robu sa nedostatkom uz nižu cijenu', 'Dio cijene, srazmjerno nedostatku', 'U roku za rješavanje reklamacije', 'Nema vraćanja'],
];

const DIJELOVI: Dio[] = [
  { id: 'ukratko', naslov: 'Ukratko', tekst: <Tabela glava={['Slučaj', 'Šta vraćamo', 'Kada', 'Ko plaća slanje nazad']} redovi={SLUCAJEVI} /> },
  {
    id: 'odustanak', naslov: 'Odustanak u roku od 14 dana', tekst: (
      <>
        <p>Imaš pravo da odustaneš od kupovine u roku od 14 dana, bez navođenja razloga. Rok teče od dana kad roba stigne tebi ili osobi koju odrediš. Ako roba iz iste narudžbe stiže odvojeno, rok teče od posljednje pošiljke.</p>
        <p>Dovoljno je da izjavu pošalješ prije isteka roka, <Kontakt />. Možeš iskoristiti <a href="#obrazac">obrazac na dnu strane</a> ili napisati svojim riječima da odustaješ.</p>
        <ul>
          <li>Robu pošalji nazad najkasnije 14 dana od dana kad pošalješ izjavu. Trošak vraćanja plaćaš ti.</li>
          <li>Mi vraćamo sve što je plaćeno, i osnovnu dostavu, najkasnije 14 dana od prijema izjave. Možemo sačekati dok roba ne stigne ili dok ne dobijemo dokaz da je poslana.</li>
          <li>Ako je roba korišćena više nego što treba da se provjeri kakva je, odgovaraš za to koliko joj je vrijednost umanjena.</li>
        </ul>
        <p><b>Izuzetak:</b> od kupovine se ne može odustati kad je roba isporučena zapečaćena, ne može se vratiti zbog zaštite zdravlja ili higijene, a otpečaćena je poslije isporuke. To se odnosi na zapečaćene boce i dekante koje otvoriš. Ako roba ima nedostatak, pravo na reklamaciju imaš i kad je otvorena.</p>
      </>
    ),
  },
  {
    id: 'novac', naslov: 'Kako vraćamo novac', tekst: (
      <>
        <p>Novac vraćamo istim putem kojim je plaćeno, osim ako se dogovorimo drugačije, bez troška za tebe. Ako je plaćeno pouzećem, možemo se dogovoriti da ga uplatimo na račun koji upišeš u obrazac.</p>
        <p>Kod seta vraćamo cijenu koja za taj dekant piše u narudžbi, sa uračunatim popustom.</p>
      </>
    ),
  },
  {
    id: 'reklamacije', naslov: 'Reklamacije', tekst: (
      <>
        <p>Po zakonu odgovaramo za nesaobraznost robe koja se pojavi u roku od dvije godine od isporuke, na primjer ako je stigao pogrešan parfem, manja količina ili oštećena bočica. Javi nam to najkasnije dva mjeseca od dana kad primijetiš.</p>
        <p>Reklamaciju šalješ <Kontakt />. Priloži račun ili drugi dokaz o kupovini. Ambalaža nije uslov.</p>
        <ul>
          <li>Prijem reklamacije potvrđujemo odmah i dajemo ti broj pod kojim je zavedena.</li>
          <li>Odgovaramo najkasnije za 8 dana, a reklamaciju rješavamo najkasnije za 15 dana od podnošenja.</li>
          <li>Na naš prijedlog odgovori u roku od 3 dana od prijema. Dok čekamo odgovor, rok za rješavanje stoji. Ako ne odgovoriš, smatra se da se ne slažeš sa prijedlogom.</li>
          <li>Rok možemo produžiti samo jednom i samo uz tvoju saglasnost.</li>
        </ul>
        <p>Imaš pravo na opravku ili zamjenu bez naknade, umanjenje cijene ili raskid ugovora, pod uslovima iz zakona. Ako se nedostatak pojavi u prvih 30 dana od isporuke, biraš između zamjene, umanjenja cijene i raskida. Raskid nije moguć zbog neznatnog nedostatka. Troškove otklanjanja nedostatka i vraćanja neispravne robe plaćamo mi.</p>
      </>
    ),
  },
  {
    id: 'obrazac', naslov: 'Obrazac za odustanak', tekst: (
      <>
        <p>Popuni ga i pošalji samo ako želiš da odustaneš od ugovora.</p>
        <div className="obrazac">
          <p><b>Za:</b> {FIRMA.naziv}, {FIRMA.vlasnik}, {ADRESA_FIRME}{FIRMA.email && `, ${FIRMA.email}`}</p>
          <p>Obavještavam da odustajem od ugovora o prodaji sljedeće robe:</p>
          {['Roba', 'Broj narudžbe', 'Datum prijema robe', 'Ime i prezime', 'Adresa', 'Broj računa za povrat, ako je potreban', 'Datum', 'Potpis, samo ako šalješ na papiru'].map((p) => <p key={p} className="crta">{p}:</p>)}
        </div>
        <button type="button" className="obrub" onClick={() => window.print()}>Odštampaj ili sačuvaj kao PDF</button>
      </>
    ),
  },
];

export function PovratPage() {
  if (engleski) return <PovratEn />;
  return <PravniDokument naslov="Povrat robe i novca" uvod={<p>Ovdje piše kada možeš vratiti robu, kako prijaviti nedostatak i kad ti vraćamo novac. Strana je dio <Link to="/uslovi">Uslova korišćenja</Link>.</p>} dijelovi={DIJELOVI} />;
}
