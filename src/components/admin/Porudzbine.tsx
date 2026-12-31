import { useState } from 'react';
import type { Order, Product } from '../../types/perfume';
import { orderApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { Slicice, StavkeNarudzbe } from '../StavkeNarudzbe';
import { STATUS, bezKvacica, brojNarudzbe, datum, greska, komada, parfema, rsd } from '../../lib/format';
import { tr } from '../../lib/jezik';

type Stanje = Order['status'];
// Isti prelazi koje dozvoljava server
const DALJE: Record<Stanje, Stanje[]> = {
  'na cekanju': ['potvrdjeno', 'otkazano'], potvrdjeno: ['poslato', 'otkazano'], poslato: ['isporuceno', 'otkazano'], isporuceno: [], otkazano: [],
};
const RADNJA: Partial<Record<Stanje, string>> = { potvrdjeno: tr('Potvrdi', 'Confirm'), poslato: tr('Pošalji', 'Ship'), isporuceno: tr('Isporuči', 'Deliver') };

export function Porudzbine({ lista, parfemi, naIzmjenu }: { lista: Order[]; parfemi: Product[]; naIzmjenu: (id: string, izmjena: Partial<Order>) => void }) {
  const { notify, refreshProducts } = useStore();
  const [stanje, setStanje] = useState<Stanje | ''>('');
  const [q, setQ] = useState('');

  const promijeni = async (n: Order, status: Stanje) => {
    try {
      await orderApi.updateStatus(n._id, status);
      naIzmjenu(n._id, { status });
      notify(`${tr('Porudžbina', 'Order')} ${brojNarudzbe(n)}: ${STATUS[status].toLowerCase()}.`);
      if (status === 'otkazano') void refreshProducts(); // zaliha se vratila
    } catch (err) { notify(greska(err)); }
  };
  const plati = async (n: Order, isPaid: boolean) => {
    try { await orderApi.setPaid(n._id, isPaid); naIzmjenu(n._id, { isPaid }); notify(isPaid ? tr('Označeno kao plaćeno.', 'Marked as paid.') : tr('Označeno kao neplaćeno.', 'Marked as unpaid.')); }
    catch (err) { notify(greska(err)); }
  };
  const vidljive = lista.filter((n) => (!stanje || n.status === stanje)
    && bezKvacica(`${brojNarudzbe(n)} ${n.shippingAddress.fullName} ${n.shippingAddress.city} ${n.shippingAddress.phone}`).includes(bezKvacica(q.trim())));

  return (
    <>
      <div className="trakaA">
        <div className="cipovi" id="pStanja" role="group" aria-label={tr('Stanje', 'Status')}>
          {(Object.entries({ '': tr('Sve', 'All'), ...STATUS }) as [Stanje | '', string][]).map(([k, t]) => (
            <button key={k} type="button" aria-pressed={stanje === k} onClick={() => setStanje(k)}>{t} <small>{lista.filter((n) => !k || n.status === k).length}</small></button>
          ))}
        </div>
        <label className="polje">{tr('Traži', 'Search')}<input type="search" placeholder={tr('Broj, ime ili grad', 'Number, name or city')} value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {vidljive.length === 0 && <p className="nema">{tr('Nema porudžbina za ovaj izbor.', 'No orders for this choice.')}</p>}
      {vidljive.map((n) => {
        const a = n.shippingAddress, broj = brojNarudzbe(n), sljedece = DALJE[n.status][0];
        return (
          <article className="porudzbina" key={n._id}>
            <div><b>{broj}</b><span>{datum(n.createdAt)}</span></div>
            <div className="kupacP"><b>{a.fullName}</b><span>{a.street}, {a.postalCode} {a.city}, {a.country}</span><span>{a.phone}</span></div>
            <div className="stavkeP">
              <details className="sklopi">
                <summary><b>{parfema(komada(n))}</b><Slicice stavke={n.items} parfemi={parfemi} /></summary>
                <StavkeNarudzbe stavke={n.items} parfemi={parfemi} />
              </details>
              {n.note && <span>{tr('Napomena', 'Note')}: {n.note}</span>}</div>
            <div className="iznos"><b>{rsd(n.totalPrice)}</b><span>{n.paymentMethod === 'kartica' ? tr('Karticom', 'By card') : tr('Pouzećem', 'Cash on delivery')}</span></div>
            <div className="rukuj">
              <select aria-label={`${tr('Stanje porudžbine', 'Status of order')} ${broj}`} value={n.status} disabled={!DALJE[n.status].length} onChange={(e) => void promijeni(n, e.target.value as Stanje)}>
                {[n.status, ...DALJE[n.status]].map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
              </select>
              {sljedece ? <button type="button" className="obrub" onClick={() => void promijeni(n, sljedece)}>{RADNJA[sljedece]}</button> : <span />}
              <label className="red"><input type="checkbox" checked={!!n.isPaid} onChange={(e) => void plati(n, e.target.checked)} />{tr('Plaćeno', 'Paid')}</label>
            </div>
          </article>
        );
      })}
    </>
  );
}
