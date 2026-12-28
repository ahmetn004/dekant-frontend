import { useEffect, useState } from 'react';
import type { UserProfile } from '../../types/perfume';
import { adminApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { greska } from '../../lib/format';

export function Korisnici() {
  const { user, notify } = useStore();
  const [q, setQ] = useState('');
  const [lista, setLista] = useState<UserProfile[] | null>(null);
  useEffect(() => {
    let vazi = true;
    const t = setTimeout(() => {
      adminApi.listUsers(q.trim() || undefined).then((l) => { if (vazi) setLista(l); }).catch((err) => { if (vazi) notify(greska(err)); });
    }, q ? 250 : 0);
    return () => { vazi = false; clearTimeout(t); };
  }, [q, notify]);
  const mijenjaj = async (posao: Promise<UserProfile>) => {
    try { const novi = await posao; setLista((l) => l && l.map((u) => (u._id === novi._id ? novi : u))); notify(`${novi.name}: sačuvano.`); } catch (err) { notify(greska(err)); }
  };
  return (
    <>
      <div className="trakaA"><label className="polje">Traži<input type="search" placeholder="Ime ili email" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
      {lista?.length === 0 && <p className="nema">Nema korisnika za tu pretragu.</p>}
      <ul className="korisnici">
        {lista?.map((u) => {
          const ja = u._id === user?._id;
          return (
            <li key={u._id}>
              <div><b>{u.name}</b><span className="podaci">{u.email}</span></div>
              <select aria-label={`Uloga, ${u.name}`} value={u.role} disabled={ja} onChange={(e) => void mijenjaj(adminApi.updateUserRole(u._id, e.target.value as UserProfile['role']))}><option value="user">Kupac</option><option value="admin">Admin</option></select>
              <button type="button" className="obrub" disabled={ja} onClick={() => void mijenjaj(adminApi.updateUserActive(u._id, u.isActive === false))}>{u.isActive === false ? 'Aktiviraj' : 'Deaktiviraj'}</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
