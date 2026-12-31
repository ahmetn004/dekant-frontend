import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ADRESA_FIRME, FIRMA, VAZI_OD } from '../lib/firma';
import { engleski, tr } from '../lib/jezik';

export interface Dio { id: string; naslov: string; tekst: ReactNode }

const DOKUMENTI = [['/uslovi', tr('Uslovi korišćenja', 'Terms of use')], ['/povrat', tr('Povrat robe i novca', 'Returns and refunds')], ['/privatnost', tr('Politika privatnosti', 'Privacy policy')], ['/licenca', tr('Licenca (EULA)', 'Licence (EULA)')]] as const;

/** Podaci o prodavcu, samo oni koji su upisani u lib/firma.ts */
export function PodaciFirme() {
  const redovi = [
    [tr('Prodavac', 'Seller'), FIRMA.naziv], [tr('Vlasnik', 'Owner'), FIRMA.vlasnik], [tr('Adresa', 'Address'), ADRESA_FIRME],
    [tr('Matični broj', 'Registration number'), FIRMA.maticniBroj], [tr('PIB', 'Tax number'), FIRMA.pib], [tr('Telefon', 'Phone'), FIRMA.telefon],
  ].filter(([, v]) => v);
  return (
    <dl className="firma">
      {redovi.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      {FIRMA.email && <div><dt>Email</dt><dd><a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a></dd></div>}
    </dl>
  );
}

/** „emailom na …, telefonom … ili pismom na adresu …”, prema onome što je upisano */
export function Kontakt() {
  return (
    <>
      {FIRMA.email && <>{tr('emailom na', 'by email at')} <a href={`mailto:${FIRMA.email}`}>{FIRMA.email}</a>{FIRMA.telefon ? ', ' : tr(' ili ', ' or ')}</>}
      {FIRMA.telefon && <>{tr('telefonom', 'by phone at')} {FIRMA.telefon} {tr('ili', 'or')} </>}
      {tr('pismom na adresu', 'by post to')} {FIRMA.naziv}, {FIRMA.vlasnik}, {ADRESA_FIRME}
    </>
  );
}

export function Tabela({ glava, redovi }: { glava: string[]; redovi: string[][] }) {
  return (
    <table>
      <thead><tr>{glava.map((g) => <th key={g} scope="col">{g}</th>)}</tr></thead>
      <tbody>{redovi.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i} data-l={glava[i]}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
    </table>
  );
}

export function PravniDokument({ naslov, uvod, dijelovi }: { naslov: string; uvod: ReactNode; dijelovi: Dio[] }) {
  const { hash } = useLocation();
  // veza sa druge strane, npr. /uslovi#odustanak
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  return (
    <main id="main" className="strana pravno">
      <nav className="cipovi" aria-label={tr('Pravni dokumenti', 'Legal documents')}>{DOKUMENTI.map(([put, t]) => <NavLink key={put} className="obrub" to={put}>{t}</NavLink>)}</nav>
      <h1>{naslov}</h1>
      <p className="podaci">{tr('Važi od', 'Valid from')} {VAZI_OD}</p>
      <div className="pravnoRad">
        <nav aria-label={tr('Sadržaj', 'Contents')}><ol>{dijelovi.map((d) => <li key={d.id}><a href={`#${d.id}`}>{d.naslov}</a></li>)}</ol></nav>
        <div>
          <div className="pravniTekst">{uvod}{engleski && <p>This is a translation. If it differs from the Bosnian version, the Bosnian version applies.</p>}</div>
          {dijelovi.map((d, i) => <section key={d.id} id={d.id} className="pravniTekst"><h2>{i + 1}. {d.naslov}</h2>{d.tekst}</section>)}
        </div>
      </div>
    </main>
  );
}
