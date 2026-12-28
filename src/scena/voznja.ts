// Skrol početne strane: pretvara položaj strane u kadar kamere i pokazuje tekst uz bočicu ispred kamere.
// Stilovi se mijenjaju direktno na elementima, jer se ovo izvršava u svakom kadru.
import type { Kadar } from './scena';
import { uvod } from './uvod';

const usp = (a: number, b: number, x: number) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const stegni = (x: number) => Math.min(1, Math.max(0, x));
const nadji = (id: string) => document.getElementById(id)!;

export interface Voznja {
  /** Poslije promjene liste parfema. */
  osvjezi: () => void;
  /** Kadar za scenu, ili null kad se scena ne vidi. */
  kadar: () => Kadar | null;
  udji: () => void;
  izadji: () => void;
  doKataloga: () => void;
  doParfema: (redni: number) => void;
  idiNa: (id: string) => void;
  ugasi: () => void;
}

export function napraviVoznju(strana: HTMLElement, miran: boolean): Voznja {
  const izbor = nadji('izbor'), katalog = nadji('katalog'), dekant = nadji('dekant'), polica = nadji('polica');
  const redni = nadji('redni'), izadjiDugme = nadji('izadji'), tekstIzbora = izbor.firstElementChild as HTMLElement;
  const prekid = new AbortController();
  let clanci: HTMLElement[] = [], tacke: Element[] = [], trenutni = -2, voz = 0;
  let M = { izb: 0, izbH: 1, kat: 0, sH: 1, dek: 0, dekH: 0, kraj: 0 };

  const u3d = () => document.body.classList.contains('u3d');
  const mjeri = () => {
    const vrh = (e: Element) => e.getBoundingClientRect().top + scrollY;
    M = {
      izb: vrh(izbor), izbH: izbor.offsetHeight || 1, kat: vrh(katalog),
      sH: katalog.querySelector<HTMLElement>('.stanica')?.offsetHeight || innerHeight,
      dek: vrh(dekant), dekH: dekant.offsetHeight, kraj: vrh(polica),
    };
  };
  const osvjezi = () => {
    clanci = [...katalog.querySelectorAll<HTMLElement>('.stanica article')];
    tacke = [...redni.children];
    trenutni = -2;
    mjeri();
  };
  osvjezi();
  // visina strane se mijenja i bez promjene prozora: slagač seta, slike, pitanja
  const posmatrac = new ResizeObserver(mjeri);
  posmatrac.observe(strana);
  addEventListener('resize', mjeri, { signal: prekid.signal });
  for (const d of ['wheel', 'touchstart', 'keydown']) addEventListener(d, () => cancelAnimationFrame(voz), { passive: true, signal: prekid.signal });

  function idi(cilj: number, trajanje: number) {
    cancelAnimationFrame(voz);
    if (miran || !trajanje) { scrollTo(0, cilj); return; }
    const a = scrollY, t0 = performance.now();
    const korak = (t: number) => {
      const u = Math.min(1, (t - t0) / trajanje), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
      scrollTo(0, a + (cilj - a) * e);
      if (u < 1) voz = requestAnimationFrame(korak);
    };
    voz = requestAnimationFrame(korak);
  }

  function kadar(): Kadar | null {
    const y = scrollY, n = clanci.length, V = innerHeight;
    document.body.classList.toggle('vrhPun', y > M.kraj - 120 && y > 40);
    const osnovno = { sirovo: y / V, uvod: uvod.v === 1 ? 1 : usp(0, 1, uvod.v) };
    let k: Kadar;
    if (!u3d()) {
      trenutni = -1;
      redni.classList.remove('vidi');
      izadjiDugme.classList.remove('vidi');
      k = { ron: 0, izb: 0, stan: y > M.dek - V ? n : -1, ...osnovno };
    } else {
      const u = (y - M.kat) / M.sH;
      izadjiDugme.classList.toggle('vidi', y > V * .2 && y < M.kraj - V * .5);
      const z = usp(M.izb - V * .3, M.izb - 4, y) * (1 - usp(M.izb + M.izbH * .16, M.izb + M.izbH * .34, y));
      tekstIzbora.style.opacity = String(z);
      tekstIzbora.style.visibility = z < .02 ? 'hidden' : 'visible';
      clanci.forEach((c, i) => {
        const f = u - i, a = miran ? +(f > -.4 && f < .6) : usp(-.22, -.02, f) * (1 - usp(.36, .52, f));
        c.style.opacity = String(a);
        c.style.visibility = a < .02 ? 'hidden' : 'visible';
      });
      const sad = u > -.25 && y < M.kraj - V * .95 ? Math.min(n - 1, Math.max(0, Math.floor(u + .4))) : -1;
      if (sad !== trenutni) {
        trenutni = sad;
        redni.classList.toggle('vidi', sad >= 0 && n > 1);
        tacke.forEach((t, i) => t.setAttribute('aria-current', String(i === sad)));
      }
      k = { ron: stegni(y / M.izb), izb: stegni((y - M.izb) / M.izbH), stan: y < M.kat ? -1 : y < M.kraj ? u : n, ...osnovno };
    }
    const vidiSe = y < M.kraj || (y > M.dek - V && y < M.dek + M.dekH);
    return vidiSe && !document.hidden ? k : null;
  }

  return {
    osvjezi, kadar,
    udji() {
      if (!u3d()) { document.body.classList.add('u3d'); scrollTo(0, 0); }
      mjeri();
      idi(M.izb + 2, scrollY < M.izb ? 4600 : 1200);
    },
    izadji() { cancelAnimationFrame(voz); document.body.classList.remove('u3d'); mjeri(); scrollTo(0, M.kraj - 70); },
    doKataloga: () => idi(M.kat + M.sH * .1, 2400),
    doParfema(i) { const c = M.kat + M.sH * (i + .1); idi(c, Math.min(2600, 700 + Math.abs(c - scrollY) / innerHeight * 330)); },
    idiNa(id) {
      cancelAnimationFrame(voz);
      if (id === 'hero') { document.body.classList.remove('u3d'); mjeri(); scrollTo(0, 0); return; }
      const e = document.getElementById(id);
      if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 60);
    },
    ugasi() {
      cancelAnimationFrame(voz);
      posmatrac.disconnect();
      prekid.abort();
      document.body.classList.remove('u3d', 'vrhPun');
    },
  };
}
