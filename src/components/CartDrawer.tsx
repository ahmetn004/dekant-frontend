import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cart, updateCartQty, removeFromCart, submitOrder, user, setIsAuthModalOpen } = useStore();
  const [payment, setPayment] = useState<'pouzecem' | 'kartica'>('pouzecem');
  const [note, setNote] = useState('');
  const [form, setForm] = useState({ fullName: '', phone: '', street: '', city: '', postalCode: '', country: 'Bosna i Hercegovina' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const subtotal = cart.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 5;

  if (!isCartOpen) return null;

  const checkout = async () => {
    setError('');
    if (!user) { setIsCartOpen(false); setIsAuthModalOpen(true); return; }
    if (!form.fullName || !form.phone || !form.street || !form.city || !form.postalCode) {
      setError('Molimo popunite sva polja za dostavu.');
      return;
    }
    try { setBusy(true); await submitOrder({ shippingAddress: form, paymentMethod: payment, note }); setIsCartOpen(false); }
    catch (err) { setError(err instanceof Error ? err.message : 'Narudžba nije uspješna.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="drawer-backdrop" onMouseDown={() => setIsCartOpen(false)}>
      <aside className="cart-drawer" onMouseDown={(e) => e.stopPropagation()}>
        <header><div><small>Vaša selekcija</small><h2>Korpa</h2></div><button onClick={() => setIsCartOpen(false)}><X /></button></header>
        <div className="cart-content">
          {cart.length === 0 ? <div className="empty-cart"><span>0</span><h3>Korpa je prazna</h3><p>Dodajte miris koji želite otkriti.</p></div> : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.variant._id}>
                    {item.product.images?.[0] ? <img src={item.product.images[0]} alt="" /> : <div />}
                    <div className="cart-item-info"><small>{item.product.brand}</small><strong>{item.product.name}</strong><span>{item.variant.label}</span></div>
                    <div className="cart-item-side">
                      <b>€ {(item.variant.price * item.quantity).toFixed(2)}</b>
                      <div className="qty"><button onClick={() => updateCartQty(item.variant._id!, item.quantity - 1)}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => updateCartQty(item.variant._id!, item.quantity + 1)}><Plus size={13} /></button></div>
                      <button className="remove" onClick={() => removeFromCart(item.variant._id!)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="checkout-form">
                <h3>Podaci za dostavu</h3>
                <div className="form-grid">
                  {(['fullName', 'phone', 'street', 'city', 'postalCode', 'country'] as const).map((key) => (
                    <input key={key} className={key === 'street' ? 'wide' : ''} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      placeholder={{ fullName: 'Ime i prezime', phone: 'Telefon', street: 'Ulica i broj', city: 'Grad', postalCode: 'Poštanski broj', country: 'Država' }[key]} />
                  ))}
                </div>
                <div className="payment-choice">
                  <button className={payment === 'pouzecem' ? 'active' : ''} onClick={() => setPayment('pouzecem')}>Pouzeće</button>
                  <button className={payment === 'kartica' ? 'active' : ''} onClick={() => setPayment('kartica')}>Kartica</button>
                </div>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Napomena uz narudžbu (nije obavezno)" />
              </div>
              <div className="cart-total"><div><span>Međuzbir</span><b>€ {subtotal.toFixed(2)}</b></div><div><span>Dostava</span><b>{shipping === 0 ? 'Besplatna' : `€ ${shipping.toFixed(2)}`}</b></div><div className="grand"><span>Ukupno</span><b>€ {(subtotal + shipping).toFixed(2)}</b></div></div>
              {error && <p className="form-error">{error}</p>}
              <button className="checkout-button" disabled={busy} onClick={() => void checkout()}>{busy ? 'Obrađujemo...' : user ? 'Završi narudžbu' : 'Prijavi se i naruči'}</button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
