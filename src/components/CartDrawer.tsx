import { tr } from '../lib/jezik';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Order } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, brojNarudzbe, greska, rsd, setOd, velicina } from '../lib/format';
import { Dijalog } from './Dijalog';
import { Foto } from './Foto';
import { Vijala } from './Vijala';

const POLJA = [
  { k: 'fullName', naziv: tr('Ime i prezime', 'Full name'), auto: 'name', min: 2 },
  { k: 'street', naziv: tr('Ulica i broj', 'Street and number'), auto: 'street-address', min: 3 },
  { k: 'city', naziv: tr('Grad', 'City'), auto: 'address-level2', min: 2, pola: true },
  { k: 'postalCode', naziv: tr('Poštanski broj', 'Postal code'), auto: 'postal-code', min: 2, pola: true },
  { k: 'country', naziv: tr('Država', 'Country'), auto: 'country-name', min: 2, pola: true },
  { k: 'phone', naziv: tr('Telefon', 'Phone'), auto: 'tel', min: 5, pola: true },
] as const;

function Korpa({ zatvori }: { zatvori: () => void }) {
  const { user, cart, cartTotal, available, removeLine, setQty, submitOrder, notify } = useStore();
  const navigate = useNavigate();
  const [dostava, setDostava] = useState(false);
  const [salje, setSalje] = useState(false);
  const [pogresno, setPogresno] = useState('');
  const [gotova, setGotova] = useState<Order | null>(null);
  const [napomena, setNapomena] = useState('');
  const [f, setF] = useState({
    fullName: user?.name ?? '', phone: user?.phone ?? '', street: user?.address?.street ?? '',
    city: user?.address?.city ?? '', postalCode: user?.address?.postalCode ?? '', country: user?.address?.country || tr('Srbija', 'Serbia'),
  });
  const cijenaDostave = cartTotal >= BESPLATNA_DOSTAVA_OD ? 0 : DOSTAVA;

  const dalje = async () => {
    if (!user) { zatvori(); notify(tr('Prijavi se da završiš narudžbu.', 'Sign in to finish your order.')); void navigate('/profil', { state: { korpa: true } }); return; }
    if (!dostava) { setDostava(true); return; }
    const prazno = POLJA.find((p) => f[p.k].trim().length < p.min);
    if (prazno) { setPogresno(tr(`Provjeri polje „${prazno.naziv}”.`, `Check the “${prazno.naziv}” field.`)); document.getElementById(`k-${prazno.k}`)?.focus(); return; }
    setSalje(true); setPogresno('');
    try { setGotova(await submitOrder({ shippingAddress: f, paymentMethod: 'pouzecem', note: napomena.trim() })); }
    catch (err) { setPogresno(`${tr('Narudžba nije poslana.', 'The order was not sent.')} ${greska(err)}`); }
    finally { setSalje(false); }
  };

  if (gotova) {
    return (
      <>
        <h2>{tr('Korpa', 'Cart')}</h2>
        <div id="stavke"><p id="poruka" role="status"><b>{tr(`Narudžba ${brojNarudzbe(gotova)} je zabilježena.`, `Order ${brojNarudzbe(gotova)} has been received.`)}</b><br />{tr(`Ukupno ${rsd(gotova.totalPrice)}. Stanje pratiš na strani Moj nalog.`, `Total ${rsd(gotova.totalPrice)}. You can follow its status in My account.`)}</p></div>
        <div className="zbir"><Link className="dugme" to="/profil" onClick={zatvori}>{tr('Moje narudžbe', 'My orders')}</Link></div>
      </>
    );
  }

  return (
    <>
      <h2>{tr('Korpa', 'Cart')}</h2>
      <div id="stavke">
        {cart.length === 0 && <p>{tr('Korpa je prazna. Izaberi parfem iz kataloga.', 'Your cart is empty. Pick a perfume from the catalogue.')}</p>}
        {cart.map((l) => (l.kind === 'set' ? (
          <div className="stavka uSet" key={l.id}>
            <div className="mini" aria-hidden="true">{l.parts.slice(0, 3).map((d) => <Vijala key={d.variant._id} product={d.product} ml={d.variant.volumeMl} />)}</div>
            <div>
              <b>{setOd(l.parts.length)}</b>
              <span>{l.parts.map((d) => `${d.product.name} ${d.variant.volumeMl} ml`).join(', ')}</span>
              <span>{l.total < l.full && <><s>{rsd(l.full)}</s> </>}{rsd(l.total)}</span>
            </div>
            <button type="button" className="obrub" onClick={() => removeLine(l.id)}>{tr('Ukloni', 'Remove')}</button>
          </div>
        ) : (
          <div className="stavka" key={l.id}>
            <Foto product={l.product} sirina={72} visina={92} />
            <div><b>{l.product.name}</b><span>{velicina(l.variant)}</span><span>{rsd(l.total)}</span></div>
            <div className="kol">
              <button type="button" aria-label={`${tr('Manje', 'Less')}, ${l.product.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
              <output>{l.qty}</output>
              <button type="button" aria-label={`${tr('Više', 'More')}, ${l.product.name}`} disabled={available(l.variant) < 1 || l.qty >= 10} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
            </div>
          </div>
        )))}
        {dostava && cart.length > 0 && (
          <form id="forma" noValidate onSubmit={(e) => { e.preventDefault(); void dalje(); }}>
            {POLJA.map((p, i) => (
              <label key={p.k} className={'pola' in p ? 'pola' : undefined}>{p.naziv}
                <input id={`k-${p.k}`} autoFocus={i === 0} autoComplete={p.auto} type={p.k === 'phone' ? 'tel' : 'text'} maxLength={100} value={f[p.k]} onChange={(e) => setF({ ...f, [p.k]: e.target.value })} />
              </label>
            ))}
            <label>{tr('Napomena, ako je imaš', 'Note, if you have one')}<input maxLength={1000} value={napomena} onChange={(e) => setNapomena(e.target.value)} /></label>
            <button hidden />
          </form>
        )}
        <p className="pogresno" id="poruka" role="alert">{pogresno}</p>
      </div>
      {cart.length > 0 && (
        <div className="zbir" id="zbir">
          <div className="malo"><span>{tr('Plaćanje', 'Payment')}</span><span>{tr('Pouzećem', 'Cash on delivery')}</span></div>
          <div className="malo"><span>{tr('Dostava', 'Delivery')}</span><span>{cijenaDostave ? rsd(cijenaDostave) : tr('Besplatna', 'Free')}</span></div>
          <div><span>{tr('Ukupno', 'Total')}</span><b>{rsd(cartTotal + cijenaDostave)}</b></div>
          {dostava && <p className="sitno">{tr(
            <>Slanjem narudžbe obavezuješ se da platiš ukupan iznos i prihvataš <Link to="/uslovi" onClick={zatvori}>Uslove korišćenja</Link>. Od kupovine možeš odustati u roku od 14 dana, uz <Link to="/povrat#odustanak" onClick={zatvori}>izuzetak za otvorenu zapečaćenu robu</Link>. <Link to="/privatnost" onClick={zatvori}>Politika privatnosti</Link></>,
            <>By placing the order you agree to pay the total and accept the <Link to="/uslovi" onClick={zatvori}>Terms of use</Link>. You can withdraw from the purchase within 14 days, with an <Link to="/povrat#odustanak" onClick={zatvori}>exception for sealed goods that were opened</Link>. <Link to="/privatnost" onClick={zatvori}>Privacy policy</Link></>,
          )}</p>}
          <button className="dugme" type="button" disabled={salje} onClick={() => void dalje()}>
            {salje ? tr('Šaljem', 'Sending') : dostava ? tr('Pošalji narudžbu', 'Place order') : tr('Nastavi na narudžbu', 'Continue to order')}
          </button>
        </div>
      )}
    </>
  );
}

export function CartDrawer() {
  const { isCartOpen, setIsCartOpen, jeAdmin } = useStore();
  const zatvori = () => setIsCartOpen(false);
  if (jeAdmin) return null;
  return <Dijalog id="korpa" naslov={tr('Korpa', 'Cart')} otvoren={isCartOpen} naZatvori={zatvori}><Korpa zatvori={zatvori} /></Dijalog>;
}
