import { memo, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { tr } from '../lib/jezik';

interface Props {
  otvoren: boolean;
  naZatvori: () => void;
  id: string;
  naslov: string;
  dugme?: boolean;
  children: ReactNode;
}

/** Dok traje animacija zatvaranja ostaje na zadnjem sadržaju, iako je roditelj podatke već ispraznio. */
const Sadrzaj = memo(
  function Sadrzaj({ children }: { zivo: boolean; children: ReactNode }) { return <>{children}</>; },
  (_, novo) => !novo.zivo,
);

/** Ugrađeni <dialog>: pregledač sam drži fokus unutra i vraća ga pri zatvaranju. Animacije su u styles/dodatno.css. */
export function Dijalog({ otvoren, naZatvori, id, naslov, dugme = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [prikazan, setPrikazan] = useState(otvoren);
  if (otvoren && !prikazan) setPrikazan(true);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (otvoren) { if (!d.open) d.showModal(); return; }
    if (!d.open) return;
    let vazi = true;
    d.dataset.zatvara = '';
    d.inert = true; // drugi klik u toku zatvaranja ne smije ponoviti radnju
    const kraj = () => { delete d.dataset.zatvara; d.inert = false; };
    // bez animacije (npr. uključeno „smanji pokrete”) lista je prazna i zatvara se odmah
    void Promise.allSettled(d.getAnimations().map((a) => a.finished)).then(() => {
      if (!vazi) return;
      d.close();
      kraj();
    });
    return () => { vazi = false; kraj(); };
  }, [otvoren]);

  return (
    <dialog
      ref={ref} id={id} aria-label={naslov}
      onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); if (otvoren) naZatvori(); }}
      onClose={(e) => {
        if (e.target !== ref.current || ref.current.open) return;
        setPrikazan(false);
        if (otvoren) naZatvori();
      }}
      onMouseDown={(e) => {
        if (!otvoren || e.target !== ref.current) return;
        // traka za skrolovanje i ivica pripadaju dijalogu, pa se gleda da li je klik stvarno pored njega
        const r = ref.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) naZatvori();
      }}
    >
      {prikazan && (
        <Sadrzaj zivo={otvoren}>
          {dugme && <button className="zatvori" type="button" onClick={naZatvori}>{tr('Zatvori', 'Close')}</button>}
          {children}
        </Sadrzaj>
      )}
    </dialog>
  );
}
