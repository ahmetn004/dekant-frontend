import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

// Pregledač „lijene” slike učitava i dva ekrana unaprijed. Ovdje se do prvog skrola učita samo ono što je na ekranu,
// a kad kupac krene da gleda dalje, ili kad početno učitavanje prođe, slike idu ispred njega da ih ne čeka.
const cekaju = new Map<Element, () => void>();
const napravi = (unaprijed: string) => {
  const p = new IntersectionObserver((unosi) => {
    for (const u of unosi) if (u.isIntersecting) { p.unobserve(u.target); cekaju.get(u.target)?.(); }
  }, { rootMargin: unaprijed, scrollMargin: unaprijed } as IntersectionObserverInit);
  return p;
};
let posmatrac = napravi('0px');

const POCETAK = 5000;
const KRETANJE = ['wheel', 'touchmove', 'scroll', 'keydown'];
function krenuo() {
  clearTimeout(cekanje);
  for (const d of KRETANJE) removeEventListener(d, krenuo, true);
  posmatrac.disconnect();
  posmatrac = napravi('900px');
  for (const el of cekaju.keys()) posmatrac.observe(el);
}
const cekanje = setTimeout(krenuo, POCETAK);
for (const d of KRETANJE) addEventListener(d, krenuo, { passive: true, capture: true });

/** true od trenutka kad element prvi put dođe blizu ekrana */
export function useBlizu(ref: RefObject<Element | null>, odmah = false) {
  const [blizu, setBlizu] = useState(odmah);
  useEffect(() => {
    const el = ref.current;
    if (blizu || !el) return;
    cekaju.set(el, () => setBlizu(true));
    posmatrac.observe(el);
    return () => { cekaju.delete(el); posmatrac.unobserve(el); };
  }, [ref, blizu]);
  return blizu;
}
