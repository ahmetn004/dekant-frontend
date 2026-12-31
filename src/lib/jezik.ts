// Jezik sajta. Oba teksta stoje jedan pored drugog, tamo gdje se prikazuju: tr('Korpa', 'Cart').
// Pri promjeni se strana ponovo učita, pa su i stalni tekstovi (npr. u lib/format) na pravom jeziku.
const KLJUC = 'dekantce_jezik';
const BEZ_UVODA = 'dekantce_bez_uvoda';

function izabranEngleski() {
  try { return localStorage.getItem(KLJUC) === 'en'; } catch { return false; }
}

/** Zastave su u public/zastave, pod istim oznakama. */
export const JEZICI = { bs: 'Bosanski', en: 'English' };
export type Jezik = keyof typeof JEZICI;

export const engleski = izabranEngleski();
export const jezik: Jezik = engleski ? 'en' : 'bs';

export const tr = <T,>(bosanski: T, naEngleskom: T): T => (engleski ? naEngleskom : bosanski);

/** Naslov i opis u index.html su na bosanskom, pa se za engleski mijenjaju prije prvog crtanja. */
export function postaviJezikStrane() {
  if (!engleski) return;
  document.documentElement.lang = 'en';
  document.title = 'DEKANTCE, decants and original perfumes';
  document.querySelector('meta[name="description"]')?.setAttribute('content', '5 and 10 ml decants and full bottles of original designer, niche and Arabian perfumes.');
}

export function postaviJezik(novi: Jezik) {
  if (novi === jezik) return;
  try {
    localStorage.setItem(KLJUC, novi);
    sessionStorage.setItem(BEZ_UVODA, '1');
  } catch { return; /* bez čuvanja u pregledaču izbor se ne može zapamtiti */ }
  location.reload();
}

/** Poslije promjene jezika uvod se ne ponavlja. */
export function bezUvoda() {
  try {
    const bez = sessionStorage.getItem(BEZ_UVODA) !== null;
    sessionStorage.removeItem(BEZ_UVODA);
    return bez;
  } catch { return false; }
}
