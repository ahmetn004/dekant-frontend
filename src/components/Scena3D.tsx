import { useEffect, useRef } from 'react';
import type { Kadar, Scena, ScenaParfem } from '../scena/scena';
import { postaviSnimac } from '../scena/snimac';
import { miran } from '../lib/pokret';

interface Props {
  svi: ScenaParfem[];
  lista: ScenaParfem[];
  /** Kadar za trenutni skrol. null znači da se scena ne vidi, pa se ne crta. */
  kadar: () => Kadar | null;
  napredak: (udio: number) => void;
  naSpremnu: (scena: Scena | null) => void;
  naGresku: () => void;
}

/** Paket sa 3D-om je najveći na sajtu, pa kreće odmah, uporedo sa listom parfema i sa slikama prvog kadra. */
export function pripremiScenu() {
  for (const src of ['/img/mermer.jpg', '/img/angels.webp']) {
    const slika = new Image();
    slika.crossOrigin = 'anonymous'; // isto kao u three.js, da se slika ne preuzme dva puta
    slika.src = src;
  }
  return import('../scena/scena.js');
}

/** Jedina veza Reacta i 3D scene. Pri izlasku sa strane zaustavlja petlju i oslobađa memoriju. */
export function Scena3D(props: Props) {
  const drzac = useRef<HTMLDivElement>(null);
  const scena = useRef<Scena | null>(null);
  const p = useRef(props);
  useEffect(() => { p.current = props; });

  useEffect(() => {
    const prekid = new AbortController();
    // Platno se pravi svaki put iznova: jednom ugašen WebGL kontekst se na istom platnu ne može vratiti.
    const platno = document.createElement('canvas');
    platno.id = 'scena';
    drzac.current!.append(platno);

    let okvir = requestAnimationFrame(function petlja(ms) {
      okvir = requestAnimationFrame(petlja);
      const kadar = p.current.kadar();
      if (kadar) scena.current?.crtaj(ms, kadar);
    });

    const pocetna = p.current.lista;
    import('../scena/scena.js')
      .then(({ napraviScenu }) => {
        prekid.signal.throwIfAborted();
        return napraviScenu({ platno, svi: p.current.svi, lista: pocetna, miran, signal: prekid.signal, napredak: (v) => p.current.napredak(v) });
      })
      .then((nova) => {
        if (prekid.signal.aborted) { nova.dispose(); return; }
        scena.current = nova;
        if (p.current.lista !== pocetna) void nova.postavi(p.current.lista);
        postaviSnimac(nova.snimi);
        platno.classList.add('spremna');
        p.current.naSpremnu(nova);
      })
      .catch((err) => {
        if (prekid.signal.aborted) return;
        console.warn('3D nije dostupan, prikazujem fotografije.', err);
        p.current.naGresku();
      });

    return () => {
      prekid.abort();
      cancelAnimationFrame(okvir);
      postaviSnimac(null);
      scena.current?.dispose();
      scena.current = null;
      platno.remove();
      p.current.naSpremnu(null);
    };
  }, []);

  useEffect(() => { void scena.current?.postavi(props.lista); }, [props.lista]);

  return <div ref={drzac} aria-hidden="true" />;
}
