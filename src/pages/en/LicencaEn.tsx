import { Link } from 'react-router-dom';
import { Kontakt, PravniDokument } from '../../components/PravniDokument';
import type { Dio } from '../../components/PravniDokument';
import { ADRESA_FIRME, FIRMA } from '../../lib/firma';

const DIJELOVI: Dio[] = [
  { id: 'dozvola', naslov: 'What you may do', tekst: <p>We give you a free, non-exclusive and non-transferable permission to use the site, the 3D catalogue, the set builder and the advisor for your own needs and for shopping. The permission lasts as long as you use the site in line with this licence.</p> },
  {
    id: 'zabrane', naslov: 'What you may not do', tekst: (
      <ul>
        <li>copy, sell or publish the site, its code, design, 3D scene or photographs as your own</li>
        <li>use them in another shop or in advertising without our written consent</li>
        <li>download content in bulk with automated tools</li>
        <li>bypass security, access other people’s accounts or disrupt the site</li>
        <li>reverse engineer the site’s code, except as far as the law expressly allows</li>
      </ul>
    ),
  },
  {
    id: 'vlasnistvo', naslov: 'Who owns what', tekst: (
      <>
        <p>This licence gives you a right of use, not ownership. {FIRMA.naziv} and other rights holders keep the rights to the site, design and content.</p>
        <p>The names, trademarks and bottles of perfumes belong to their owners. Open-source parts used by the site stay under their own licences.</p>
      </>
    ),
  },
  { id: 'tvoj-sadrzaj', naslov: 'Your content', tekst: <p>Your review stays yours. When you send it, you allow us to show it on the site free of charge until we remove it or you ask us to delete it. Send only what is yours and true.</p> },
  {
    id: 'odgovornost', naslov: 'Availability and liability', tekst: (
      <>
        <p>We try to keep the site running without interruption, but we can’t guarantee it. We may change it and remove parts of it. The 3D view depends on your device and browser, so it does not show on some of them. Shopping works without it.</p>
        <p>This section does not limit our liability for damage caused intentionally or by gross negligence, or the rights you have as a customer under the law and the <Link to="/uslovi">Terms of use</Link>.</p>
      </>
    ),
  },
  { id: 'prestanak', naslov: 'Termination', tekst: <p>The permission ends when you break this licence or stop using the site. This does not affect orders that have already been placed or your rights under them.</p> },
  { id: 'pravo', naslov: 'Law and contact', tekst: <p>The law of the Republic of Serbia applies. For questions and consents, contact us <Kontakt />.</p> },
];

export function LicencaEn() {
  return <PravniDokument naslov="Licence to use the site" uvod={<p>This is an end-user licence agreement (EULA) between you and the seller {FIRMA.naziv}, owner {FIRMA.vlasnik}, {ADRESA_FIRME}. It covers the site and everything on it, while purchases are governed by the <Link to="/uslovi">Terms of use</Link>.</p>} dijelovi={DIJELOVI} />;
}
