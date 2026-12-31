import { Link } from 'react-router-dom';
import { Kontakt, PodaciFirme, PravniDokument } from '../../components/PravniDokument';
import type { Dio } from '../../components/PravniDokument';
import { FIRMA } from '../../lib/firma';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, rsd } from '../../lib/format';

const DIJELOVI: Dio[] = [
  { id: 'prodavac', naslov: 'Who sells', tekst: <PodaciFirme /> },
  {
    id: 'ponuda', naslov: 'What we sell', tekst: (
      <>
        <p>We sell 5 and 10 ml decants and full bottles of perfume. A decant is original perfume transferred from a large bottle into a smaller one. The decant bottle is not a product of the house whose perfume is in it.</p>
        <p>{FIRMA.naziv} is not connected with the perfume houses. Their names and trademarks belong to their owners and are used here only to say which perfume is in the bottle.</p>
        <p>The colour of the liquid and the look of the bottle in photos and in the 3D view may differ slightly from what you receive.</p>
      </>
    ),
  },
  {
    id: 'nalog', naslov: 'Account', tekst: (
      <>
        <p>You need an account to order. Enter correct details and keep your password safe. If you suspect that someone else is using it, change it at once.</p>
        <p>If you are under 18, order with the consent of a parent or guardian.</p>
        <p>We may disable an account that is used for fraud, false orders or disrupting the site. This does not affect rights from orders that have already been delivered.</p>
      </>
    ),
  },
  {
    id: 'cijene', naslov: 'Prices, delivery and payment', tekst: (
      <>
        <p>Prices are in Serbian dinars (RSD). Only delivery is added: {rsd(DOSTAVA)}, and it is free for orders from {rsd(BESPLATNA_DOSTAVA_OD)}. You see the total in the cart before you place the order.</p>
        <p>The set discount depends on the number of decants in the set and is calculated in the cart. The price shown when the order was placed applies.</p>
        <p>You pay cash on delivery, when the goods arrive. Nothing is charged on the site and we never ask for a card number.</p>
      </>
    ),
  },
  {
    id: 'narudzba', naslov: 'Order and delivery', tekst: (
      <>
        <p>By placing an order you offer to buy what is in the cart and undertake to pay the amount shown. The contract is concluded when the order gets the status “Confirmed”. You can follow the status on the <Link to="/profil">My account</Link> page.</p>
        <p>We ship to the address you enter. Delivery takes at most 30 days from confirmation. If we can’t deliver something, we tell you at once and refund the money if it has already been paid.</p>
        <p>You can cancel an order until it is shipped. Contact us <Kontakt />.</p>
      </>
    ),
  },
  {
    id: 'povrat', naslov: 'Withdrawal, returns and complaints', tekst: (
      <>
        <p>You can withdraw from a purchase within 14 days of receiving it without giving a reason. The exception is sealed goods that can’t be returned once opened for health or hygiene reasons. We are responsible for defects in the goods for two years from delivery.</p>
        <p>The time limits, costs, procedure and form are on the <Link to="/povrat">Returns and refunds</Link> page, which is part of these terms.</p>
      </>
    ),
  },
  {
    id: 'recenzije', naslov: 'Reviews', tekst: (
      <p>Anyone with an account can leave a review, one per perfume. We do not check whether the perfume was bought from us. The name from the account is shown with it. We delete reviews that are offensive, false, promotional or reveal other people’s data.</p>
    ),
  },
  {
    id: 'sporovi', naslov: 'Disputes and applicable law', tekst: (
      <>
        <p>The law of the Republic of Serbia applies. If we do not resolve a complaint, you can also start an out-of-court dispute before a body on the list kept by the ministry responsible for consumer protection, or before the competent court.</p>
        <p>Nothing in these terms reduces the rights you have under the Consumer Protection Act (“Official Gazette of RS”, no. 35/2026). If a provision conflicts with it, the law applies.</p>
      </>
    ),
  },
  {
    id: 'izmjene', naslov: 'Changes to the terms', tekst: <p>We may change the terms. Your order is governed by those that were shown here when it was placed.</p>,
  },
];

export function UsloviEn() {
  return (
    <PravniDokument
      naslov="Terms of use"
      uvod={<p>These are the rules for using the site and shopping. You accept them when you create an account or place an order. The <Link to="/privatnost">Privacy policy</Link> explains what we do with your data, and the <Link to="/licenca">Licence</Link> what you may do with the site’s content.</p>}
      dijelovi={DIJELOVI}
    />
  );
}
