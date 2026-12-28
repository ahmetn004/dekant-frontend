import { Minus, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_FROM, SHIPPING_PRICE, formatPrice } from '../lib/format';
import { Modal } from './Modal';

const FIELDS = [
  { key: 'fullName', label: 'Ime i prezime', auto: 'name', wide: true },
  { key: 'phone', label: 'Telefon', auto: 'tel', type: 'tel' },
  { key: 'street', label: 'Ulica i broj', auto: 'street-address', wide: true },
  { key: 'city', label: 'Grad', auto: 'address-level2' },
  { key: 'postalCode', label: 'Poštanski broj', auto: 'postal-code', inputMode: 'numeric' },
  { key: 'country', label: 'Država', auto: 'country-name', wide: true },
] as const;

type FormKey = (typeof FIELDS)[number]['key'];

export function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cart, updateCartQty, removeFromCart, submitOrder, user, setIsAuthModalOpen } = useStore();
  const [payment, setPayment] = useState<'pouzecem' | 'kartica'>('pouzecem');
  const [note, setNote] = useState('');
  const [form, setForm] = useState<Record<FormKey, string>>({
    fullName: user?.name ?? '', phone: user?.phone ?? '', street: user?.address?.street ?? '',
    city: user?.address?.city ?? '', postalCode: user?.address?.postalCode ?? '', country: user?.address?.country ?? 'Bosna i Hercegovina',
  });
  const [missing, setMissing] = useState<FormKey[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
      street: prev.street || user.address?.street || '',
      city: prev.city || user.address?.city || '',
      postalCode: prev.postalCode || user.address?.postalCode || '',
      country: prev.country || user.address?.country || 'Bosna i Hercegovina',
    }));
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING_PRICE;
  const toFree = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  const close = () => { setIsCartOpen(false); setDone(false); };

  const checkout = async () => {
    setError('');
    if (!user) { setIsCartOpen(false); setIsAuthModalOpen(true); return; }
    const empty = FIELDS.filter((f) => !form[f.key].trim()).map((f) => f.key);
    setMissing(empty);
    if (empty.length) { setError('Popunite označena polja za dostavu.'); return; }
    try {
      setBusy(true);
      await submitOrder({ shippingAddress: form, paymentMethod: payment, note });
      setNote('');
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Narudžba nije poslana. Pokušajte ponovo.');
    } finally { setBusy(false); }
  };

  return (
    <Modal open={isCartOpen} onClose={close} title="Korpa" variant="drawer" className="cart-panel">
      {done ? (
        <div className="cart-empty">
          <p className="ts-title big">Narudžba je poslana.</p>
          <p>Status narudžbe možete pratiti na svom profilu.</p>
          <Link to="/profil" className="btn btn-dark" onClick={close}>Moje narudžbe</Link>
        </div>
      ) : cart.length === 0 ? (
        <div className="cart-empty">
          <p className="ts-title big">Korpa je prazna.</p>
          <p>Dekant od 2 ml je najjeftiniji način da upoznate novi miris.</p>
          <Link to="/katalog" className="btn btn-dark" onClick={close}>Otvori katalog</Link>
        </div>
      ) : (
        <form className="cart-scroll" onSubmit={(e) => { e.preventDefault(); void checkout(); }} noValidate>
          <ul className="cart-items">
            {cart.map((item) => (
              <li className="cart-item" key={item.variant._id}>
                {item.product.images?.[0]
                  ? <img src={item.product.images[0]} alt="" width={72} height={90} loading="lazy" />
                  : <span className="image-fallback sm" aria-hidden="true">{item.product.name.slice(0, 1)}</span>}
                <div className="cart-item-info">
                  <span className="card-brand">{item.product.brand}</span>
                  <strong>{item.product.name}</strong>
                  <span className="muted">{item.variant.type === 'original' ? `Bočica ${item.variant.volumeMl} ml` : `Dekant ${item.variant.volumeMl} ml`}</span>
                  <div className="qty" role="group" aria-label={`Količina za ${item.product.name}`}>
                    <button type="button" onClick={() => updateCartQty(item.variant._id!, item.quantity - 1)} aria-label="Smanji količinu"><Minus size={14} aria-hidden="true" /></button>
                    <output aria-live="polite">{item.quantity}</output>
                    <button type="button" onClick={() => updateCartQty(item.variant._id!, item.quantity + 1)} aria-label="Povećaj količinu"><Plus size={14} aria-hidden="true" /></button>
                  </div>
                </div>
                <div className="cart-item-side">
                  <strong>{formatPrice(item.variant.price * item.quantity)}</strong>
                  <button type="button" className="icon-btn sm" onClick={() => removeFromCart(item.variant._id!)} aria-label={`Ukloni ${item.product.name}`}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <p className="ship-progress">
            {toFree > 0
              ? <>Još <strong>{formatPrice(toFree)}</strong> do besplatne dostave.</>
              : <>Dostava je besplatna.</>}
            <span className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)}%` }} /></span>
          </p>

          {user ? (
            <fieldset className="checkout">
              <legend>Dostava</legend>
              <div className="form-grid">
                {FIELDS.map((f) => (
                  <label key={f.key} className={`field ${'wide' in f && f.wide ? 'wide' : ''} ${missing.includes(f.key) ? 'invalid' : ''}`}>
                    <span>{f.label}</span>
                    <input
                      value={form[f.key]}
                      autoComplete={f.auto}
                      type={'type' in f ? f.type : 'text'}
                      inputMode={'inputMode' in f ? f.inputMode : undefined}
                      aria-invalid={missing.includes(f.key)}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              <div className="pay" role="radiogroup" aria-label="Način plaćanja">
                {(['pouzecem', 'kartica'] as const).map((m) => (
                  <label key={m} className={`pay-option ${payment === m ? 'checked' : ''}`}>
                    <input type="radio" name="payment" checked={payment === m} onChange={() => setPayment(m)} />
                    <span>{m === 'pouzecem' ? 'Pouzećem' : 'Karticom'}</span>
                  </label>
                ))}
              </div>
              <label className="field">
                <span>Napomena <span className="muted">(nije obavezno)</span></span>
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
            </fieldset>
          ) : (
            <p className="notice">Za narudžbu je potrebna prijava. Korpa ostaje sačuvana.</p>
          )}

          <div className="cart-foot">
            <dl className="totals">
              <div><dt>Međuzbir</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div><dt>Dostava</dt><dd>{shipping === 0 ? 'Besplatna' : formatPrice(shipping)}</dd></div>
              <div className="grand"><dt>Ukupno</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
            </dl>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-dark btn-lg block" disabled={busy}>
              {busy ? 'Šaljemo narudžbu…' : user ? 'Naruči' : 'Prijavi se i naruči'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
