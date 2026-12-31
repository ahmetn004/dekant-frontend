import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Order, Product } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { adminApi, orderApi } from '../services/api';
import { greska, maloZaliha, rsd } from '../lib/format';
import { Akcija } from '../components/admin/Akcija';
import { Korisnici } from '../components/admin/Korisnici';
import { Parfemi } from '../components/admin/Parfemi';
import { Porudzbine } from '../components/admin/Porudzbine';
import { tr } from '../lib/jezik';

const JEZICCI = { porudzbine: tr('Porudžbine', 'Orders'), parfemi: tr('Parfemi', 'Perfumes'), akcija: tr('Akcija za set', 'Set offer'), korisnici: tr('Korisnici', 'Users') };

function Panel() {
  const { refreshProducts, logout, notify } = useStore();
  // dio panela je u adresi, da veze sa strane Moj nalog i osvježavanje otvore pravi jezičak
  const [adresa, setAdresa] = useSearchParams();
  const dio = adresa.get('dio') ?? '', jezicak = (dio in JEZICCI ? dio : 'porudzbine') as keyof typeof JEZICCI;
  const [narudzbe, setNarudzbe] = useState<Order[]>([]);
  const [parfemi, setParfemi] = useState<Product[]>([]);

  const ucitaj = useCallback(async () => {
    try {
      const [n, p] = await Promise.all([orderApi.listAll(), adminApi.listProducts()]);
      setNarudzbe(n); setParfemi(p);
    } catch (err) { notify(greska(err)); }
  }, [notify]);
  useEffect(() => { void ucitaj(); }, [ucitaj]);
  // poslije izmjene osvježi i admin listu i prodavnicu
  const osvjeziParfeme = async () => { const [p] = await Promise.all([adminApi.listProducts(), refreshProducts()]); setParfemi(p); };

  const brojke: [string | number, string][] = [
    [narudzbe.filter((n) => n.status === 'na cekanju').length, tr('čeka potvrdu', 'awaiting confirmation')],
    [narudzbe.filter((n) => n.status === 'potvrdjeno' || n.status === 'poslato').length, tr('u toku', 'in progress')],
    [rsd(narudzbe.filter((n) => n.isPaid && n.status !== 'otkazano').reduce((a, n) => a + n.totalPrice, 0)), tr('naplaćeno', 'collected')],
    [parfemi.filter((p) => p.variants.some(maloZaliha)).length, tr('parfema sa malo zaliha', 'perfumes low in stock')],
  ];

  return (
    <>
      <div className="vrhListe">
        <h1>Admin panel</h1>
        <div className="alatke">
          <Link className="obrub" to="/profil">{tr('Moj nalog', 'My account')}</Link>
          <button type="button" className="obrub" onClick={() => void logout().then(() => notify(tr('Odjavljen si.', 'You have been signed out.')))}>{tr('Odjavi se', 'Sign out')}</button>
        </div>
      </div>
      <div className="brojke">{brojke.map(([b, t]) => <div key={t}><b>{b}</b>{t}</div>)}</div>
      <div className="jezicci" role="group" aria-label={tr('Dio panela', 'Panel section')}>
        {(Object.entries(JEZICCI) as [keyof typeof JEZICCI, string][]).map(([k, t]) => <button key={k} type="button" aria-pressed={jezicak === k} onClick={() => setAdresa({ dio: k }, { replace: true })}>{t}</button>)}
      </div>
      {jezicak === 'porudzbine' && <Porudzbine lista={narudzbe} parfemi={parfemi} naIzmjenu={(id, izmjena) => setNarudzbe((l) => l.map((n) => (n._id === id ? { ...n, ...izmjena } : n)))} />}
      {jezicak === 'parfemi' && <Parfemi lista={parfemi} osvjezi={osvjeziParfeme} />}
      {jezicak === 'akcija' && <Akcija />}
      {jezicak === 'korisnici' && <Korisnici />}
    </>
  );
}

export function AdminPage() {
  const { user, authLoading } = useStore();
  if (authLoading) return <main id="main" className="strana" />;
  return (
    <main id="main" className="strana">
      {user?.role === 'admin' ? <Panel /> : (
        <>
          <h1>Admin panel</h1>
          <p className="nema">{user ? tr('Tvoj nalog nema admin pristup.', 'Your account has no admin access.') : tr('Prijavi se admin nalogom da upravljaš porudžbinama i parfemima.', 'Sign in with an admin account to manage orders and perfumes.')}</p>
          <Link className="dugme" to="/profil">{user ? tr('Moj nalog', 'My account') : tr('Prijava', 'Sign in')}</Link>
        </>
      )}
    </main>
  );
}
