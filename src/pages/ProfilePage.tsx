import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { authApi, orderApi } from '../services/api';
import type { Order } from '../types/perfume';
import { formatPrice, statusLabel } from '../lib/format';

const FIELDS = [
  { key: 'name', label: 'Ime i prezime', auto: 'name', wide: true },
  { key: 'phone', label: 'Telefon', auto: 'tel' },
  { key: 'country', label: 'Država', auto: 'country-name' },
  { key: 'street', label: 'Ulica i broj', auto: 'street-address', wide: true },
  { key: 'city', label: 'Grad', auto: 'address-level2' },
  { key: 'postalCode', label: 'Poštanski broj', auto: 'postal-code' },
] as const;

const dateFmt = new Intl.DateTimeFormat('bs-BA', { day: 'numeric', month: 'long', year: 'numeric' });

export function ProfilePage() {
  const { user, refreshUser, logout, setIsAuthModalOpen } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({ name: '', phone: '', street: '', city: '', postalCode: '', country: 'Bosna i Hercegovina' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    void orderApi.myOrders().then(setOrders).catch(() => setOrders([]));
    setForm({ name: user.name, phone: user.phone ?? '', street: user.address?.street ?? '', city: user.address?.city ?? '', postalCode: user.address?.postalCode ?? '', country: user.address?.country ?? 'Bosna i Hercegovina' });
  }, [user]);

  if (!user) {
    return (
      <main id="main" className="page">
        <div className="empty-block">
          <h1 className="ts-title big">Prijavite se</h1>
          <p className="muted">Profil, adrese i narudžbe vidljivi su nakon prijave.</p>
          <button type="button" className="btn btn-dark" onClick={() => setIsAuthModalOpen(true)}>Prijava ili registracija</button>
        </div>
      </main>
    );
  }

  const run = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); setMessage({ kind: 'ok', text: ok }); }
    catch (err) { setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Nešto nije u redu. Pokušajte ponovo.' }); }
  };

  const saveProfile = () => run(async () => {
    await authApi.updateMe({ name: form.name, phone: form.phone, address: { street: form.street, city: form.city, postalCode: form.postalCode, country: form.country } });
    await refreshUser();
  }, 'Podaci su sačuvani.');

  const changePassword = () => run(async () => {
    await authApi.changePassword(passwords.currentPassword, passwords.newPassword);
    setPasswords({ currentPassword: '', newPassword: '' });
  }, 'Lozinka je promijenjena.');

  return (
    <main id="main" className="page profile">
      <header className="page-head split">
        <div>
          <h1 className="ts-title">Zdravo, {user.name.split(' ')[0]}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <button type="button" className="btn btn-line" onClick={() => void logout()}>Odjavi se</button>
      </header>

      {message && <p className={message.kind === 'ok' ? 'form-success' : 'form-error'} role="status">{message.text}</p>}

      <div className="profile-layout">
        <section className="orders" aria-labelledby="orders-title">
          <h2 id="orders-title" className="h-section">Narudžbe</h2>
          {orders.length === 0 && <p className="muted">Još nema narudžbi.</p>}
          <ul className="order-list">
            {orders.map((order) => (
              <li className="order" key={order._id}>
                <div className="order-top">
                  <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                  <span className={`status status-${order.status.replace(' ', '-')}`}>{statusLabel[order.status] ?? order.status}</span>
                </div>
                <p className="muted">{dateFmt.format(new Date(order.createdAt))}</p>
                <ul className="order-items">
                  {order.items.map((i) => <li key={`${i.variantId}`}>{i.name} · {i.type === 'original' ? `bočica ${i.volumeMl} ml` : `dekant ${i.volumeMl} ml`} × {i.quantity}</li>)}
                </ul>
                <p className="order-total">{formatPrice(order.totalPrice)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="profile-forms">
          <form className="card-block" onSubmit={(e) => { e.preventDefault(); void saveProfile(); }}>
            <h2 className="h-section">Podaci za dostavu</h2>
            <div className="form-grid">
              {FIELDS.map((f) => (
                <label key={f.key} className={`field ${'wide' in f && f.wide ? 'wide' : ''}`}>
                  <span>{f.label}</span>
                  <input value={form[f.key]} autoComplete={f.auto} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                </label>
              ))}
            </div>
            <button type="submit" className="btn btn-dark">Sačuvaj</button>
          </form>

          <form className="card-block" onSubmit={(e) => { e.preventDefault(); void changePassword(); }}>
            <h2 className="h-section">Lozinka</h2>
            <div className="form-grid">
              <label className="field">
                <span>Trenutna lozinka</span>
                <input type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
              </label>
              <label className="field">
                <span>Nova lozinka</span>
                <input type="password" autoComplete="new-password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
              </label>
            </div>
            <button type="submit" className="btn btn-line" disabled={!passwords.currentPassword || !passwords.newPassword}>Promijeni lozinku</button>
          </form>
        </div>
      </div>
    </main>
  );
}
