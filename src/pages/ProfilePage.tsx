import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Order, UserProfile } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { authApi, orderApi } from '../services/api';
import { KORACI, LOSA_PRIJAVA, STATUS, brojNarudzbe, datum, greska, komada, parfema, rsd } from '../lib/format';
import { Slicice, StavkeNarudzbe } from '../components/StavkeNarudzbe';
import { tr } from '../lib/jezik';

const slabaLozinka = (l: string) => l.length < 10 || !/[A-Z]/.test(l) || !/[a-z]/.test(l) || !/\d/.test(l);
const PRAVILO = tr('Bar 10 znakova, sa velikim i malim slovom i brojem.', 'At least 10 characters, with an upper-case letter, a lower-case letter and a number.');

function Prijava() {
  const { login, register, setIsCartOpen } = useStore();
  const izKorpe = (useLocation().state as { korpa?: boolean } | null)?.korpa;
  const [nova, setNova] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [pogresno, setPogresno] = useState('');
  const [radi, setRadi] = useState(false);

  const posalji = async () => {
    if (nova && f.name.trim().length < 2) { setPogresno(tr('Upiši ime i prezime.', 'Enter your full name.')); return; }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) { setPogresno(tr('Upiši ispravan email, npr. ime@primjer.com.', 'Enter a valid email, e.g. name@example.com.')); return; }
    if (!f.password) { setPogresno(tr('Upiši lozinku.', 'Enter your password.')); return; }
    if (nova && slabaLozinka(f.password)) { setPogresno(`${tr('Lozinka je preslaba.', 'The password is too weak.')} ${PRAVILO}`); return; }
    setPogresno(''); setRadi(true);
    try {
      if (nova) await register({ name: f.name.trim(), email: f.email.trim(), password: f.password });
      else if (await login(f.email.trim(), f.password) === 'admin') return; // admin nema korpu
      if (izKorpe) setIsCartOpen(true);
    } catch (err) {
      const poruka = greska(err);
      setPogresno(nova && poruka === LOSA_PRIJAVA ? tr('Nalog sa ovim emailom već postoji. Prijavi se.', 'An account with this email already exists. Sign in.') : poruka);
      setRadi(false);
    }
  };

  return (
    <div className="kutija">
      <h1>{nova ? tr('Napravi nalog', 'Create account') : tr('Prijavi se', 'Sign in')}</h1>
      <div className="prekidac" role="group" aria-label={tr('Prijava ili registracija', 'Sign in or register')}>
        <button type="button" aria-pressed={!nova} onClick={() => { setNova(false); setPogresno(''); }}>{tr('Prijava', 'Sign in')}</button>
        <button type="button" aria-pressed={nova} onClick={() => { setNova(true); setPogresno(''); }}>{tr('Registracija', 'Register')}</button>
      </div>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void posalji(); }}>
        {nova && <label className="polje">{tr('Ime i prezime', 'Full name')}<input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>}
        <label className="polje">Email<input type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="polje">{tr('Lozinka', 'Password')}<input type="password" autoComplete={nova ? 'new-password' : 'current-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {nova && <p className="podaci">{PRAVILO}</p>}
        <p className="pogresno" role="alert">{pogresno}</p>
        <button className="dugme" disabled={radi}>{nova ? tr('Napravi nalog', 'Create account') : tr('Prijavi se', 'Sign in')}</button>
        {nova && <p className="sitno">{tr(
          <>Pravljenjem naloga prihvataš <Link to="/uslovi">Uslove korišćenja</Link> i <Link to="/licenca">Licencu</Link>. Šta radimo sa podacima piše u <Link to="/privatnost">Politici privatnosti</Link>.</>,
          <>By creating an account you accept the <Link to="/uslovi">Terms of use</Link> and the <Link to="/licenca">Licence</Link>. The <Link to="/privatnost">Privacy policy</Link> explains what we do with your data.</>,
        )}</p>}
      </form>
    </div>
  );
}

const ADRESA = [
  ['name', tr('Ime i prezime', 'Full name'), 'name'], ['phone', tr('Telefon', 'Phone'), 'tel'], ['street', tr('Ulica i broj', 'Street and number'), 'street-address'],
  ['city', tr('Grad', 'City'), 'address-level2'], ['postalCode', tr('Poštanski broj', 'Postal code'), 'postal-code'], ['country', tr('Država', 'Country'), 'country-name'],
] as const;

function Podaci({ user }: { user: UserProfile }) {
  const { refreshUser, notify } = useStore();
  const [f, setF] = useState({
    name: user.name, phone: user.phone ?? '', street: user.address?.street ?? '', city: user.address?.city ?? '',
    postalCode: user.address?.postalCode ?? '', country: user.address?.country || tr('Srbija', 'Serbia'),
  });

  const sacuvaj = async () => {
    try {
      const { name, phone, ...address } = f;
      await authApi.updateMe({ name, phone, address });
      await refreshUser();
      notify(tr('Podaci su sačuvani.', 'Your details have been saved.'));
    } catch (err) { notify(greska(err)); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void sacuvaj(); }}>
      <h2>{tr('Podaci za dostavu', 'Delivery details')}</h2>
      {ADRESA.map(([k, t, auto]) => <label className="polje" key={k}>{t}<input autoComplete={auto} maxLength={100} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
      <button className="dugme">{tr('Sačuvaj', 'Save')}</button>
    </form>
  );
}

function Lozinka({ user }: { user: UserProfile }) {
  const { notify } = useStore();
  const [l, setL] = useState({ stara: '', nova: '' });
  const [pogresno, setPogresno] = useState('');

  const promijeni = async () => {
    if (slabaLozinka(l.nova)) { setPogresno(PRAVILO); return; }
    try {
      await authApi.changePassword(l.stara, l.nova);
      // server poslije promjene lozinke odjavljuje sve uređaje, pa se ovdje odmah prijavljujemo novom
      await authApi.login(user.email, l.nova);
      setL({ stara: '', nova: '' }); setPogresno('');
      notify(tr('Lozinka je promijenjena.', 'Your password has been changed.'));
    } catch (err) { setPogresno(greska(err)); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void promijeni(); }}>
      <h2>{tr('Lozinka', 'Password')}</h2>
      <label className="polje">{tr('Trenutna lozinka', 'Current password')}<input type="password" autoComplete="current-password" value={l.stara} onChange={(e) => setL({ ...l, stara: e.target.value })} /></label>
      <label className="polje">{tr('Nova lozinka', 'New password')}<input type="password" autoComplete="new-password" value={l.nova} onChange={(e) => setL({ ...l, nova: e.target.value })} /></label>
      <p className="pogresno" role="alert">{pogresno}</p>
      <button className="obrub" disabled={!l.stara || !l.nova}>{tr('Promijeni lozinku', 'Change password')}</button>
    </form>
  );
}

function MojeNarudzbe({ user }: { user: UserProfile }) {
  const { products, lastOrderId } = useStore();
  const [narudzbe, setNarudzbe] = useState<Order[] | null>(null);
  const [pogresno, setPogresno] = useState('');

  useEffect(() => {
    let vazi = true;
    orderApi.myOrders().then((l) => { if (vazi) setNarudzbe(l); }).catch((err) => { if (vazi) setPogresno(greska(err)); });
    return () => { vazi = false; setNarudzbe(null); setPogresno(''); };
  }, [user, lastOrderId]); // lastOrderId: narudžba poslana iz korpe dok je ova strana otvorena

  return (
    <>
      <h2>{tr('Moje narudžbe', 'My orders')}</h2>
      {pogresno && <p className="pogresno" role="alert">{tr('Narudžbe se ne učitavaju.', 'Your orders are not loading.')} {pogresno}</p>}
      {narudzbe?.length === 0 && <p className="podaci">{tr('Još nemaš narudžbi. Kad naručiš, ovdje pratiš stanje.', 'You have no orders yet. Once you order, you can follow the status here.')}</p>}
      {narudzbe?.map((n, redni) => {
        const i = KORACI.indexOf(n.status);
        return (
          // najnovija je otvorena, starije se otvaraju na klik
          <details className="mojaN sklopi" key={n._id} open={redni === 0}>
            <summary>
              <div><h3>{tr('Narudžba', 'Order')} {brojNarudzbe(n)}</h3><span>{datum(n.createdAt)}, {parfema(komada(n))}</span></div>
              <div className="kratkoN"><b>{rsd(n.totalPrice)}</b><span>{STATUS[n.status]}</span></div>
              <Slicice stavke={n.items} parfemi={products} />
            </summary>
            <div className="tijeloN">
              {i < 0
                ? <p className="pogresno">{STATUS[n.status]}</p>
                : <ol className="koraci" aria-label={tr('Stanje narudžbe', 'Order status')}>{KORACI.map((k, j) => <li key={k} className={j <= i ? 'da' : undefined} aria-current={j === i ? 'step' : undefined}>{STATUS[k]}</li>)}</ol>}
              <StavkeNarudzbe stavke={n.items} parfemi={products} />
              <dl className="zbirN">
                <div><dt>{tr('Dostava', 'Delivery')}</dt><dd>{n.shippingPrice ? rsd(n.shippingPrice) : tr('Besplatna', 'Free')}</dd></div>
                <div><dt>{tr('Plaćanje', 'Payment')}</dt><dd>{n.paymentMethod === 'kartica' ? tr('Karticom', 'By card') : tr('Pouzećem', 'Cash on delivery')}</dd></div>
                <div className="ukupno"><dt>{tr('Ukupno', 'Total')}</dt><dd>{rsd(n.totalPrice)}</dd></div>
              </dl>
            </div>
          </details>
        );
      })}
    </>
  );
}

const PRECICE = [
  ['porudzbine', tr('Porudžbine', 'Orders'), tr('Potvrdi, pošalji i označi šta je plaćeno', 'Confirm, ship and mark what has been paid')],
  ['parfemi', tr('Parfemi', 'Perfumes'), tr('Dodaj parfem, promijeni cijenu ili zalihu', 'Add a perfume, change a price or stock')],
  ['akcija', tr('Akcija za set', 'Set offer'), tr('Popust po broju parfema u setu', 'Discount by number of perfumes in a set')],
  ['korisnici', tr('Korisnici', 'Users'), tr('Nalozi i njihove uloge', 'Accounts and their roles')],
] as const;

export function ProfilePage() {
  const { user, jeAdmin: admin, authLoading, logout, notify } = useStore();
  if (authLoading) return <main id="main" className="strana uska" />;
  if (!user) return <main id="main" className="strana uska"><Prijava /></main>;
  return (
    <main id="main" className="strana uska"><div className="nalog">
      <div className="vrhListe">
        <div><h1>{user.name}</h1><p>{user.email}{admin && tr(', admin nalog', ', admin account')}</p></div>
        <div className="alatke">
          {!admin && <Link className="obrub" to="/lista-zelja">{tr('Omiljeni', 'Favourites')}</Link>}
          <button type="button" className="obrub" onClick={() => void logout().then(() => notify(tr('Odjavljen si.', 'You have been signed out.')))}>{tr('Odjavi se', 'Sign out')}</button>
        </div>
      </div>
      {!admin && <MojeNarudzbe user={user} />}
      <div className="podesavanja" key={user._id}>
        {admin ? (
          <section>
            <h2>{tr('Upravljanje', 'Management')}</h2>
            <ul className="precice">{PRECICE.map(([dio, naziv, opis]) => <li key={dio}><Link to={`/admin?dio=${dio}`}><b>{naziv}</b><span>{opis}</span></Link></li>)}</ul>
          </section>
        ) : <Podaci user={user} />}
        <Lozinka user={user} />
      </div>
    </div></main>
  );
}
