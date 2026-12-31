import { Link } from 'react-router-dom';
import { Kontakt, PravniDokument, Tabela } from '../../components/PravniDokument';
import type { Dio } from '../../components/PravniDokument';
import { ADRESA_FIRME, FIRMA } from '../../lib/firma';

const SLUCAJEVI = [
  ['You cancel before shipping', 'Everything that was paid', 'Without delay', 'Nothing to return'],
  ['You withdraw within 14 days', 'The price of the goods and basic delivery', 'At most 14 days after we receive your statement', 'You'],
  ['You terminate the contract because of a defect', 'The price of the goods', 'At most 3 days after we receive the goods or proof that they were sent', 'We do'],
  ['You keep defective goods at a lower price', 'Part of the price, in proportion to the defect', 'Within the time limit for resolving the complaint', 'Nothing to return'],
];

const DIJELOVI: Dio[] = [
  { id: 'ukratko', naslov: 'In short', tekst: <Tabela glava={['Case', 'What we refund', 'When', 'Who pays for return shipping']} redovi={SLUCAJEVI} /> },
  {
    id: 'odustanak', naslov: 'Withdrawal within 14 days', tekst: (
      <>
        <p>You have the right to withdraw from a purchase within 14 days without giving a reason. The period starts on the day the goods reach you or a person you name. If goods from the same order arrive separately, it starts with the last parcel.</p>
        <p>It is enough to send your statement before the period ends, <Kontakt />. You can use the <a href="#obrazac">form at the bottom of the page</a> or write in your own words that you are withdrawing.</p>
        <ul>
          <li>Send the goods back at most 14 days after the day you send the statement. You pay the cost of return.</li>
          <li>We refund everything that was paid, including basic delivery, at most 14 days after we receive the statement. We may wait until the goods arrive or until we get proof that they were sent.</li>
          <li>If the goods were used more than is needed to check what they are like, you are responsible for the loss in their value.</li>
        </ul>
        <p><b>Exception:</b> you can’t withdraw from a purchase when the goods were delivered sealed, can’t be returned for health or hygiene reasons, and were opened after delivery. This applies to sealed bottles and decants that you open. If the goods are defective, you have the right to complain even when they have been opened.</p>
      </>
    ),
  },
  {
    id: 'novac', naslov: 'How we refund money', tekst: (
      <>
        <p>We refund money the same way it was paid, unless we agree otherwise, at no cost to you. If you paid cash on delivery, we can agree to pay it into the account you write in the form.</p>
        <p>For a set we refund the price shown for that decant in the order, with the discount included.</p>
      </>
    ),
  },
  {
    id: 'reklamacije', naslov: 'Complaints', tekst: (
      <>
        <p>By law we are responsible for goods that do not conform to the contract if this shows within two years of delivery, for example if the wrong perfume, a smaller quantity or a damaged bottle arrived. Tell us at most two months after the day you notice it.</p>
        <p>You send a complaint <Kontakt />. Attach the receipt or other proof of purchase. The packaging is not required.</p>
        <ul>
          <li>We confirm receipt of the complaint at once and give you the number it is filed under.</li>
          <li>We reply within 8 days at most and resolve the complaint within 15 days of the day it was submitted.</li>
          <li>Answer our proposal within 3 days of receiving it. While we wait for your answer, the time limit for resolving is paused. If you don’t answer, it is taken that you don’t agree with the proposal.</li>
          <li>We can extend the time limit only once and only with your consent.</li>
        </ul>
        <p>You have the right to free repair or replacement, a price reduction or termination of the contract, under the conditions set by law. If the defect shows within the first 30 days of delivery, you choose between replacement, a price reduction and termination. Termination is not possible for a minor defect. We pay the costs of removing the defect and returning the faulty goods.</p>
      </>
    ),
  },
  {
    id: 'obrazac', naslov: 'Withdrawal form', tekst: (
      <>
        <p>Fill it in and send it only if you want to withdraw from the contract.</p>
        <div className="obrazac">
          <p><b>To:</b> {FIRMA.naziv}, {FIRMA.vlasnik}, {ADRESA_FIRME}{FIRMA.email && `, ${FIRMA.email}`}</p>
          <p>I hereby give notice that I withdraw from the contract for the sale of the following goods:</p>
          {['Goods', 'Order number', 'Date the goods were received', 'Full name', 'Address', 'Account number for the refund, if needed', 'Date', 'Signature, only if sent on paper'].map((p) => <p key={p} className="crta">{p}:</p>)}
        </div>
        <button type="button" className="obrub" onClick={() => window.print()}>Print or save as PDF</button>
      </>
    ),
  },
];

export function PovratEn() {
  return <PravniDokument naslov="Returns and refunds" uvod={<p>This page explains when you can return goods, how to report a defect and when we refund your money. It is part of the <Link to="/uslovi">Terms of use</Link>.</p>} dijelovi={DIJELOVI} />;
}
