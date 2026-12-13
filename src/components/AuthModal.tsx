import { X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';

export function AuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen, login, register } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  if (!isAuthModalOpen) return null;

  const submit = async () => {
    setError('');
    if (mode === 'register' && (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password) || form.password.length < 10)) {
      setError('Lozinka mora imati min. 10 znakova, veliko/malo slovo i broj.');
      return;
    }
    try {
      setBusy(true);
      if (mode === 'login') await login(form.email, form.password);
      else await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      setIsAuthModalOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Prijava nije uspjela.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="modal-backdrop" onMouseDown={() => setIsAuthModalOpen(false)}>
      <div className="auth-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setIsAuthModalOpen(false)}><X size={19} /></button>
        <span className="auth-diamond">D</span>
        <h2>{mode === 'login' ? 'Dobrodošli nazad' : 'Postanite dio DEKANTCE'}</h2>
        <p>{mode === 'login' ? 'Prijavite se za pregled narudžbi i liste želja.' : 'Otvorite račun i sačuvajte svoju omiljenu kolekciju.'}</p>
        {mode === 'register' && <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ime i prezime" />}
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email adresa" />
        {mode === 'register' && <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Telefon" />}
        <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Lozinka" />
        {error && <p className="form-error">{error}</p>}
        <button className="primary" disabled={busy} onClick={() => void submit()}>{busy ? 'Učitavanje...' : mode === 'login' ? 'Prijavi se' : 'Registruj se'}</button>
        <button className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? 'Nemate račun? Registrujte se' : 'Već imate račun? Prijavite se'}
        </button>
      </div>
    </div>
  );
}
