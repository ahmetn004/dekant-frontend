import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Modal } from './Modal';

const passwordRules = [
  { test: (p: string) => p.length >= 10, label: 'najmanje 10 znakova' },
  { test: (p: string) => /[A-Z]/.test(p), label: 'veliko slovo' },
  { test: (p: string) => /[a-z]/.test(p), label: 'malo slovo' },
  { test: (p: string) => /\d/.test(p), label: 'broj' },
];

export function AuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen, login, register } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });

  const submit = async () => {
    setError('');
    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      setError('Popunite obavezna polja.');
      return;
    }
    if (mode === 'register' && passwordRules.some((r) => !r.test(form.password))) {
      setError('Lozinka još ne ispunjava sve uslove ispod polja.');
      return;
    }
    try {
      setBusy(true);
      if (mode === 'login') await login(form.email, form.password);
      else await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      setIsAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prijava nije uspjela.');
    } finally { setBusy(false); }
  };

  const isLogin = mode === 'login';

  return (
    <Modal open={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} title={isLogin ? 'Prijava' : 'Novi račun'} className="auth-panel">
      <p className="muted auth-lead">
        {isLogin ? 'Prijavite se da naručite i vidite svoje narudžbe.' : 'Račun čuva vaše adrese, narudžbe i listu želja.'}
      </p>
      <form className="auth-form" onSubmit={(e) => { e.preventDefault(); void submit(); }} noValidate>
        {!isLogin && (
          <label className="field">
            <span>Ime i prezime</span>
            <input value={form.name} autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} autoComplete="email" inputMode="email" onChange={(e) => setForm({ ...form, email: e.target.value })} required data-autofocus />
        </label>
        {!isLogin && (
          <label className="field">
            <span>Telefon <span className="muted">(nije obavezno)</span></span>
            <input type="tel" value={form.phone} autoComplete="tel" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
        )}
        <label className="field">
          <span>Lozinka</span>
          <span className="input-wrap">
            <input
              type={show ? 'text' : 'password'}
              value={form.password}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              aria-describedby={!isLogin ? 'pw-rules' : undefined}
              required
            />
            <button type="button" className="icon-btn sm" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sakrij lozinku' : 'Prikaži lozinku'}>
              {show ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </span>
        </label>
        {!isLogin && (
          <ul id="pw-rules" className="pw-rules">
            {passwordRules.map((r) => (
              <li key={r.label} className={r.test(form.password) ? 'ok' : ''}>{r.label}</li>
            ))}
          </ul>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-dark btn-lg block" disabled={busy}>
          {busy ? 'Sačekajte…' : isLogin ? 'Prijavi se' : 'Otvori račun'}
        </button>
      </form>
      <p className="auth-switch">
        {isLogin ? 'Nemate račun?' : 'Već imate račun?'}{' '}
        <button type="button" className="link-btn" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }}>
          {isLogin ? 'Registrujte se' : 'Prijavite se'}
        </button>
      </p>
    </Modal>
  );
}
