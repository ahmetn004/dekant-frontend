import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { authApi, orderApi } from '../services/api';
import type { Order } from '../types/perfume';

export function ProfilePage() {
  const { user, refreshUser, logout, setIsAuthModalOpen } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', street: user?.address?.street ?? '', city: user?.address?.city ?? '', postalCode: user?.address?.postalCode ?? '', country: user?.address?.country ?? 'Bosna i Hercegovina' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      void orderApi.myOrders().then(setOrders).catch(() => setOrders([]));
      setForm({ name: user.name, phone: user.phone ?? '', street: user.address?.street ?? '', city: user.address?.city ?? '', postalCode: user.address?.postalCode ?? '', country: user.address?.country ?? 'Bosna i Hercegovina' });
    }
  }, [user]);

  if (!user) return <main className="profile-page"><div className="empty-page"><h1>Prijavite se</h1><p>Pregled profila i narudžbi dostupan je prijavljenim korisnicima.</p><button className="primary" onClick={() => setIsAuthModalOpen(true)}>Prijava / Registracija</button></div></main>;

  const saveProfile = async () => {
    await authApi.updateMe({ name: form.name, phone: form.phone, address: { street: form.street, city: form.city, postalCode: form.postalCode, country: form.country } });
    await refreshUser();
    setMessage('Podaci su uspješno ažurirani.');
  };

  const changePassword = async () => {
    await authApi.changePassword(passwords.currentPassword, passwords.newPassword);
    setPasswords({ currentPassword: '', newPassword: '' });
    setMessage('Lozinka je uspješno promijenjena.');
  };

  return (
    <main className="profile-page">
      <div className="page-heading"><p className="eyebrow">KORISNIČKI RAČUN</p><h1>Zdravo, {user.name}</h1></div>
      <div className="profile-layout">
        <section className="profile-column">
          <h2>Lični podaci i adresa</h2>
          <div className="form-grid">
            {(['name', 'phone', 'street', 'city', 'postalCode', 'country'] as const).map((key) => <input key={key} className={key === 'street' ? 'wide' : ''} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={{ name: 'Ime i prezime', phone: 'Telefon', street: 'Ulica i broj', city: 'Grad', postalCode: 'Poštanski broj', country: 'Država' }[key]} />)}
          </div>
          <button className="primary" onClick={() => void saveProfile()}>Sačuvaj podatke</button>
          <h2>Promjena lozinke</h2>
          <div className="form-grid"><input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} placeholder="Trenutna lozinka" /><input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="Nova lozinka" /></div>
          <button className="secondary" onClick={() => void changePassword()}>Promijeni lozinku</button>
          {message && <p className="form-success">{message}</p>}
          <button className="logout-button" onClick={() => void logout()}>Odjavi se</button>
        </section>
        <section className="orders-column">
          <h2>Historija narudžbi</h2>
          {orders.map((order) => <article className="order-card" key={order._id}><div><b>#{order._id.slice(-8).toUpperCase()}</b><span className={`status status-${order.status.replace(' ', '-')}`}>{order.status}</span></div><p>{order.items.map((i) => `${i.name} · ${i.label} × ${i.quantity}`).join(', ')}</p><strong>€ {order.totalPrice.toFixed(2)}</strong></article>)}
          {orders.length === 0 && <p className="muted">Još nema narudžbi.</p>}
        </section>
      </div>
    </main>
  );
}
