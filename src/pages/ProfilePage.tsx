import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Order, UserProfile } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { authApi, orderApi } from '../services/api';
import { KORACI, STATUS, brojNarudzbe, datum, greska, rsd, stavkaTekst } from '../lib/format';

const slabaLozinka = (l: string) => l.length < 10 || !/[A-Z]/.test(l) || !/[a-z]/.test(l) || !/\d/.test(l);
const PRAVILO = 'Bar 10 znakova, sa velikim i malim slovom i brojem.';

function Prijava() {
  const { login, register, setIsCartOpen } = useStore();
  const izKorpe = (useLocation().state as { korpa?: boolean } | null)?.korpa;
  const [nova, setNova] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [pogresno, setPogresno] = useState('');
  const [radi, setRadi] = useState(false);

  const posalji = async () => {
    if (nova && f.name.trim().length < 2) { setPogresno('Upiši ime i prezime.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) { setPogresno('Upiši ispravan email, npr. ime@primjer.com.'); return; }
    if (!f.password) { setPogresno('Upiši lozinku.'); return; }
    if (nova && slabaLozinka(f.password)) { setPogresno(`Lozinka je preslaba. ${PRAVILO}`); return; }
    setPogresno(''); setRadi(true);
    try {
      if (nova) await register({ name: f.name.trim(), email: f.email.trim(), password: f.password });
      else await login(f.email.trim(), f.password);
      if (izKorpe) setIsCartOpen(true);
    } catch (err) {
      const t = greska(err);
      setPogresno(nova && t === 'Email ili lozinka nisu tačni.' ? 'Nalog sa ovim emailom već postoji. Prijavi se.' : t);
      setRadi(false);
    }
  };

  return (
    <div className="kutija">
      <h1>{nova ? 'Napravi nalog' : 'Prijavi se'}</h1>
      <div className="prekidac" role="group" aria-label="Prijava ili registracija">
        <button type="button" aria-pressed={!nova} onClick={() => { setNova(false); setPogresno(''); }}>Prijava</button>
        <button type="button" aria-pressed={nova} onClick={() => { setNova(true); setPogresno(''); }}>Registracija</button>
      </div>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void posalji(); }}>
        {nova && <label className="polje">Ime i prezime<input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>}
        <label className="polje">Email<input type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="polje">Lozinka<input type="password" autoComplete={nova ? 'new-password' : 'current-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {nova && <p className="podaci">{PRAVILO}</p>}
        <p className="pogresno" role="alert">{pogresno}</p>
        <button className="dugme" disabled={radi}>{nova ? 'Napravi nalog' : 'Prijavi se'}</button>
      </form>
    </div>
  );
}

const ADRESA = [
  ['name', 'Ime i prezime', 'name'], ['phone', 'Telefon', 'tel'], ['street', 'Ulica i broj', 'street-address'],
  ['city', 'Grad', 'address-level2'], ['postalCode', 'Poštanski broj', 'postal-code'], ['country', 'Država', 'country-name'],
] as const;

function Podaci({ user }: { user: UserProfile }) {
  const { refreshUser, notify } = useStore();
  const [f, setF] = useState({
    name: user.name, phone: user.phone ?? '', street: user.address?.street ?? '', city: user.address?.city ?? '',
    postalCode: user.address?.postalCode ?? '', country: user.address?.country || 'Srbija',
  });
  const [l, setL] = useState({ stara: '', nova: '' });
  const [pogresno, setPogresno] = useState('');

  const sacuvaj = async () => {
    try {
      const { name, phone, ...address } = f;
      await authApi.updateMe({ name, phone, address });
      await refreshUser();
      notify('Podaci su sačuvani.');
    } catch (err) { notify(greska(err)); }
  };
  const promijeni = async () => {
    if (slabaLozinka(l.nova)) { setPogresno(PRAVILO); return; }
    try {
      await authApi.changePassword(l.stara, l.nova);
      // server poslije promjene lozinke odjavljuje sve uređaje, pa se ovdje odmah prijavljujemo novom
      await authApi.login(user.email, l.nova);
      setL({ stara: '', nova: '' }); setPogresno('');
      notify('Lozinka je promijenjena.');
    } catch (err) { setPogresno(greska(err)); }
  };

  return (
    <div className="podesavanja">
      <form onSubmit={(e) => { e.preventDefault(); void sacuvaj(); }}>
        <h2>Podaci za dostavu</h2>
        {ADRESA.map(([k, t, auto]) => <label className="polje" key={k}>{t}<input autoComplete={auto} maxLength={100} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
        <button className="dugme">Sačuvaj</button>
      </form>
      <form onSubmit={(e) => { e.preventDefault(); void promijeni(); }}>
        <h2>Lozinka</h2>
        <label className="polje">Trenutna lozinka<input type="password" autoComplete="current-password" value={l.stara} onChange={(e) => setL({ ...l, stara: e.target.value })} /></label>
        <label className="polje">Nova lozinka<input type="password" autoComplete="new-password" value={l.nova} onChange={(e) => setL({ ...l, nova: e.target.value })} /></label>
        <p className="pogresno" role="alert">{pogresno}</p>
        <button className="obrub" disabled={!l.stara || !l.nova}>Promijeni lozinku</button>
      </form>
    </div>
  );
}

export function ProfilePage() {
  const { user, authLoading, logout, notify, lastOrderId } = useStore();
  const [narudzbe, setNarudzbe] = useState<Order[] | null>(null);
  const [pogresno, setPogresno] = useState('');

  useEffect(() => {
    if (!user) return;
    let vazi = true;
    orderApi.myOrders().then((l) => { if (vazi) setNarudzbe(l); }).catch((err) => { if (vazi) setPogresno(greska(err)); });
    return () => { vazi = false; setNarudzbe(null); setPogresno(''); };
  }, [user, lastOrderId]); // lastOrderId: narudžba poslana iz korpe dok je ova strana otvorena

  if (authLoading) return <main id="main" className="strana uska" />;
  if (!user) return <main id="main" className="strana uska"><Prijava /></main>;
  return (
    <main id="main" className="strana uska"><div className="nalog">
      <div className="vrhListe">
        <div><h1>{user.name}</h1><p>{user.email}</p></div>
        <div className="alatke">
          {user.role === 'admin' && <Link className="dugme" to="/admin">Admin panel</Link>}
          <Link className="obrub" to="/lista-zelja">Omiljeni</Link>
          <button type="button" className="obrub" onClick={() => void logout().then(() => notify('Odjavljen si.'))}>Odjavi se</button>
        </div>
      </div>
      <h2>Moje narudžbe</h2>
      {pogresno && <p className="pogresno" role="alert">Narudžbe se ne učitavaju. {pogresno}</p>}
      {narudzbe?.length === 0 && <p className="podaci">Još nemaš narudžbi. Kad naručiš, ovdje pratiš stanje.</p>}
      {narudzbe?.map((n) => {
        const i = KORACI.indexOf(n.status);
        return (
          <div className="mojaN" key={n._id}>
            <b>Narudžba {brojNarudzbe(n)}</b><b>{rsd(n.totalPrice)}</b>
            <p>{datum(n.createdAt)}, {n.items.map(stavkaTekst).join('; ')}</p><p>{STATUS[n.status]}</p>
            {i >= 0 && <div className="koraci" aria-hidden="true">{KORACI.map((k, j) => <i key={k} className={j <= i ? 'da' : ''} />)}</div>}
          </div>
        );
      })}
      <Podaci key={user._id} user={user} />
    </div></main>
  );
}
