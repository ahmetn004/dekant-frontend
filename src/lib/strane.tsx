import { lazy } from 'react';
import type { ComponentType } from 'react';
import { tr } from './jezik';

type Modul = { default: ComponentType };

/** Svaka strana je zaseban paket. Početna nije ovdje, jer se na nju najčešće prvo dođe. */
const UVOZI: Record<string, () => Promise<Modul>> = {
  '/katalog': () => import('../pages/ShopPage').then((m) => ({ default: m.ShopPage })),
  '/savjetnik': () => import('../pages/AIAdvisorPage').then((m) => ({ default: m.AIAdvisorPage })),
  '/lista-zelja': () => import('../pages/WishlistPage').then((m) => ({ default: m.WishlistPage })),
  '/profil': () => import('../pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
  '/admin': () => import('../pages/AdminPage').then((m) => ({ default: m.AdminPage })),
  '/uslovi': () => import('../pages/UsloviPage').then((m) => ({ default: m.UsloviPage })),
  '/povrat': () => import('../pages/PovratPage').then((m) => ({ default: m.PovratPage })),
  '/privatnost': () => import('../pages/PrivatnostPage').then((m) => ({ default: m.PrivatnostPage })),
  '/licenca': () => import('../pages/LicencaPage').then((m) => ({ default: m.LicencaPage })),
};

function NijeUcitana() {
  return (
    <main id="main" className="strana">
      <div className="nema" role="alert">
        <p>{tr('Stranica se ne učitava. Provjeri vezu i pokušaj ponovo.', 'The page is not loading. Check your connection and try again.')}</p>
        <button type="button" className="obrub" onClick={() => location.reload()}>{tr('Pokušaj ponovo', 'Try again')}</button>
      </div>
    </main>
  );
}

const OSVJEZENO = 'dekantce_osvjezeno';

/** Poslije objave nove verzije stari paketi više ne postoje, pa se strana jednom sama osvježi. */
function nijeUspjelo(): Modul | Promise<Modul> {
  try {
    if (navigator.onLine && Date.now() - Number(sessionStorage.getItem(OSVJEZENO)) > 60000) {
      sessionStorage.setItem(OSVJEZENO, String(Date.now()));
      location.reload();
      return new Promise(() => { /* strana se upravo osvježava */ });
    }
  } catch { /* bez sessionStorage se ne zna da li je već osvježena */ }
  return { default: NijeUcitana };
}

export const STRANE = Object.entries(UVOZI).map(([put, uvezi]) => ({ put, Strana: lazy(() => uvezi().catch(nijeUspjelo)) }));

/** Učita paket strane unaprijed, dok je kupac tek krenuo ka vezi. */
export const pripremiStranu = (put: string) => { UVOZI[put]?.().catch(() => { /* pokušaće ponovo kad se strana otvori */ }); };
