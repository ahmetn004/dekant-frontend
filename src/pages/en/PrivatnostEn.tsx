import { Link } from 'react-router-dom';
import { Kontakt, PodaciFirme, PravniDokument, Tabela } from '../../components/PravniDokument';
import type { Dio } from '../../components/PravniDokument';

const PODACI = [
  ['Name, email and password', 'So you can create an account and sign in. We store the password only in a form from which it can’t be read.', 'Contract'],
  ['Phone and address', 'To deliver your order. We keep them on your account only if you enter them there.', 'Contract'],
  ['Orders: what was ordered, amount, payment method, note and status', 'To process the order, resolve complaints and keep the records required by law.', 'Contract and legal obligation'],
  ['Favourite perfumes', 'So they are there when you sign in on another device.', 'Contract'],
  ['Reviews and ratings', 'So other customers can see them. The name from your account is shown publicly with the review.', 'Consent, because you publish them by choice'],
  ['IP address, browser type and number of failed sign-ins', 'To protect accounts and the site from abuse.', 'Legitimate interest'],
];

const U_PREGLEDACU = [
  ['refreshToken (cookie)', 'Keeps you signed in. Scripts on the page can’t read it.', '7 days or until you sign out'],
  ['dekantce_access_token', 'Tells the server who is signed in.', 'Until you sign out; it is valid for 15 minutes'],
  ['dekantce_korpa', 'Remembers what is in your cart.', 'Until you order or delete it'],
  ['dekantce_wishlist', 'Remembers your favourite perfumes.', 'Until you remove them or sign out'],
  ['dekantce_jezik', 'Remembers the language you chose.', 'Until you delete it'],
  ['dekantce_ponuda', 'Keeps the last list of perfumes and prices you saw, so the site opens faster.', 'Replaced on every visit and used for at most 24 hours'],
];

const DIJELOVI: Dio[] = [
  { id: 'rukovalac', naslov: 'Who is responsible for the data', tekst: <><PodaciFirme /><p>For anything about your data, contact us <Kontakt />.</p></> },
  {
    id: 'podaci', naslov: 'What data we take and why', tekst: (
      <>
        <Tabela glava={['Data', 'Why', 'Legal basis']} redovi={PODACI} />
        <p>Without a name, email and password you can’t create an account, and without a phone number and address we can’t deliver your order. We never ask for a card number.</p>
        <p>The advisor runs in your browser and does not send us your answers. We make no automated decisions about you and do not build a profile.</p>
      </>
    ),
  },
  {
    id: 'pregledac', naslov: 'Cookies and data in your browser', tekst: (
      <>
        <p>We use only what the site needs to work. There are no ads, no analytics and no tracking on other sites.</p>
        <Tabela glava={['Name', 'What it is for', 'How long it lasts']} redovi={U_PREGLEDACU} />
        <p>You can delete all of it in your browser settings. The site then signs you out and the cart is emptied.</p>
      </>
    ),
  },
  {
    id: 'primaoci', naslov: 'Who else sees the data', tekst: (
      <>
        <p>We do not sell data. We share it only as far as needed:</p>
        <ul>
          <li>with the delivery service: name, address, phone number and the amount to collect</li>
          <li>with the companies that store our database (MongoDB Atlas) and host the site</li>
          <li>with the accountant and public authorities, when the law requires it</li>
        </ul>
        <p>The servers of these companies may be outside Serbia. In that case data is transferred with the protection required by the Personal Data Protection Act. Contact us if you want to know where they are and how they are protected.</p>
      </>
    ),
  },
  {
    id: 'rok', naslov: 'How long we keep it', tekst: (
      <ul>
        <li><b>Account and favourites:</b> until you ask us to delete the account.</li>
        <li><b>Orders and invoices:</b> as long as accounting and tax rules require, even when the account has been deleted.</li>
        <li><b>Complaints:</b> at least two years from the day they were submitted, as the Consumer Protection Act requires.</li>
        <li><b>Reviews:</b> until we remove them or you ask us to delete them.</li>
        <li><b>Sign-in data:</b> the IP address and browser type are deleted when the sign-in expires, after 7 days at most.</li>
        <li><b>Technical server logs:</b> briefly, only to find errors and attacks.</li>
      </ul>
    ),
  },
  {
    id: 'zastita', naslov: 'How we protect it', tekst: (
      <p>Passwords are hashed, an account is locked after several failed sign-ins, and only an admin can access orders and customer data. If a data breach happens that could seriously harm you, we will tell you without delay.</p>
    ),
  },
  {
    id: 'prava', naslov: 'Your rights', tekst: (
      <>
        <p>You can ask us:</p>
        <ul>
          <li>to show you what data we have and give you a copy</li>
          <li>to correct wrong data (you can change your name, phone number and address on the <Link to="/profil">My account</Link> page)</li>
          <li>to delete data we no longer have to keep</li>
          <li>to restrict processing, or to transfer the data to someone else</li>
          <li>to stop processing that is based on legitimate interest</li>
          <li>to withdraw your consent, without affecting what was done before that</li>
        </ul>
        <p>You send a request <Kontakt />. We answer within 30 days at most. If the request is complex, we can extend this by another 60 days and will let you know.</p>
        <p>If you believe we are violating your rights, you can file a complaint with the Commissioner for Information of Public Importance and Personal Data Protection, Bulevar kralja Aleksandra 15, 11120 Beograd, <a href="https://www.poverenik.rs" target="_blank" rel="noreferrer">poverenik.rs</a>.</p>
      </>
    ),
  },
  { id: 'djeca', naslov: 'Children', tekst: <p>The site is not intended for anyone under 15. If we learn that we have taken a child’s data without a parent’s consent, we will delete it.</p> },
  { id: 'izmjene', naslov: 'Changes', tekst: <p>When we change how we use data, we change this text and the date at the top. We announce bigger changes on the site before they take effect.</p> },
];

export function PrivatnostEn() {
  return <PravniDokument naslov="Privacy policy" uvod={<p>This page explains what data we take, why, who sees it and how you can correct or delete it. The Personal Data Protection Act of the Republic of Serbia applies (“Official Gazette of RS”, no. 87/2018).</p>} dijelovi={DIJELOVI} />;
}
