import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Order } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, brojNarudzbe, greska, rsd, velicina } from '../lib/format';
import { Dijalog } from './Dijalog';
import { Foto } from './Foto';
import { Vijala } from './Vijala';

const POLJA = [
  { k: 'fullName', naziv: 'Ime i prezime', auto: 'name', min: 2 },
  { k: 'street', naziv: 'Ulica i broj', auto: 'street-address', min: 3 },
  { k: 'city', naziv: 'Grad', auto: 'address-level2', min: 2, pola: true },
  { k: 'postalCode', naziv: 'Poštanski broj', auto: 'postal-code', min: 2, pola: true },
  { k: 'country', naziv: 'Država', auto: 'country-name', min: 2, pola: true },
  { k: 'phone', naziv: 'Telefon', auto: 'tel', min: 5, pola: true },
] as const;

function Korpa({ zatvori }: { zatvori: () => void }) {
  const { user, cart, cartTotal, available, removeLine, setQty, submitOrder, notify } = useStore();
  const navigate = useNavigate();
  const [dostava, setDostava] = useState(false);
  const [salje, setSalje] = useState(false);
  const [pogresno, setPogresno] = useState('');
  const [gotova, setGotova] = useState<Order | null>(null);
  const [nacin, setNacin] = useState<'pouzecem' | 'kartica'>('pouzecem');
  const [napomena, setNapomena] = useState('');
  const [f, setF] = useState({
    fullName: user?.name ?? '', phone: user?.phone ?? '', street: user?.address?.street ?? '',
    city: user?.address?.city ?? '', postalCode: user?.address?.postalCode ?? '', country: user?.address?.country || 'Srbija',
  });
  const cijenaDostave = cartTotal >= BESPLATNA_DOSTAVA_OD ? 0 : DOSTAVA;

  const dalje = async () => {
    if (!user) { zatvori(); notify('Prijavi se da završiš narudžbu.'); void navigate('/profil', { state: { korpa: true } }); return; }
    if (!dostava) { setDostava(true); return; }
    const prazno = POLJA.find((p) => f[p.k].trim().length < p.min);
    if (prazno) { setPogresno(`Provjeri polje „${prazno.naziv}”.`); document.getElementById(`k-${prazno.k}`)?.focus(); return; }
    setSalje(true); setPogresno('');
    try { setGotova(await submitOrder({ shippingAddress: f, paymentMethod: nacin, note: napomena.trim() })); }
    catch (err) { setPogresno(`Narudžba nije poslana. ${greska(err)}`); }
    finally { setSalje(false); }
  };

  if (gotova) {
    return (
      <>
        <h2>Korpa</h2>
        <div id="stavke"><p id="poruka" role="status"><b>Narudžba {brojNarudzbe(gotova)} je zabilježena.</b><br />Ukupno {rsd(gotova.totalPrice)}. Stanje pratiš na strani Moj nalog.</p></div>
        <div className="zbir"><Link className="dugme" to="/profil" onClick={zatvori}>Moje narudžbe</Link></div>
      </>
    );
  }

  return (
    <>
      <h2>Korpa</h2>
      <div id="stavke">
        {cart.length === 0 && <p>Korpa je prazna. Izaberi parfem iz kataloga.</p>}
        {cart.map((l) => (l.kind === 'set' ? (
          <div className="stavka uSet" key={l.id}>
            <div className="mini" aria-hidden="true">{l.parts.slice(0, 3).map((d) => <Vijala key={d.variant._id} product={d.product} ml={d.variant.volumeMl} />)}</div>
            <div>
              <b>Set, {l.parts.length} {l.parts.length < 5 ? 'dekanta' : 'dekanata'}</b>
              <span>{l.parts.map((d) => `${d.product.name} ${d.variant.volumeMl} ml`).join(', ')}</span>
              <span>{l.total < l.full && <><s>{rsd(l.full)}</s> </>}{rsd(l.total)}</span>
            </div>
            <button type="button" className="obrub" onClick={() => removeLine(l.id)}>Ukloni</button>
          </div>
        ) : (
          <div className="stavka" key={l.id}>
            <Foto product={l.product} sirina={72} visina={92} />
            <div><b>{l.product.name}</b><span>{velicina(l.variant)}</span><span>{rsd(l.total)}</span></div>
            <div className="kol">
              <button type="button" aria-label={`Manje, ${l.product.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
              <output>{l.qty}</output>
              <button type="button" aria-label={`Više, ${l.product.name}`} disabled={available(l.variant) < 1 || l.qty >= 10} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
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
            <label className="polje">Plaćanje
              <select value={nacin} onChange={(e) => setNacin(e.target.value as typeof nacin)}><option value="pouzecem">Pouzećem</option><option value="kartica">Karticom</option></select>
            </label>
            <label>Napomena, ako je imaš<input maxLength={1000} value={napomena} onChange={(e) => setNapomena(e.target.value)} /></label>
            <button hidden />
          </form>
        )}
        <p className="pogresno" id="poruka" role="alert">{pogresno}</p>
      </div>
      {cart.length > 0 && (
        <div className="zbir" id="zbir">
          <div className="malo"><span>Dostava</span><span>{cijenaDostave ? rsd(cijenaDostave) : 'Besplatna'}</span></div>
          <div><span>Ukupno</span><b>{rsd(cartTotal + cijenaDostave)}</b></div>
          {dostava && <p className="sitno">Slanjem narudžbe obavezuješ se da platiš ukupan iznos i prihvataš <Link to="/uslovi" onClick={zatvori}>Uslove korišćenja</Link>. Od kupovine možeš odustati u roku od 14 dana, uz <Link to="/povrat#odustanak" onClick={zatvori}>izuzetak za otvorenu zapečaćenu robu</Link>. <Link to="/privatnost" onClick={zatvori}>Politika privatnosti</Link></p>}
          <button className="dugme" type="button" disabled={salje} onClick={() => void dalje()}>
            {salje ? 'Šaljem' : dostava ? 'Pošalji narudžbu' : 'Nastavi na narudžbu'}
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
  return <Dijalog id="korpa" naslov="Korpa" otvoren={isCartOpen} naZatvori={zatvori}><Korpa zatvori={zatvori} /></Dijalog>;
}
