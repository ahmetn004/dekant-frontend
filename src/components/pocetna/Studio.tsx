import { useEffect, useRef, useState } from 'react';
import type { Product } from '../../types/perfume';
import type { Scena } from '../../scena/scena';
import { zaScenu } from '../../lib/modeli';

/** Dekant izbliza: kupac okreće bočicu, skida čep i bira parfem na etiketi. */
export function Studio({ scena, svi }: { scena: Scena | null; svi: Product[] }) {
  const [ml, setMl] = useState(10);
  const [otvoren, setOtvoren] = useState(false);
  const [izabran, setIzabran] = useState('');
  const povlaci = useRef<{ x: number; brzina: number } | null>(null);
  const parfem = svi.find((p) => p._id === izabran) ?? svi[0];

  useEffect(() => { scena?.studio.velicina(ml); }, [scena, ml]);
  useEffect(() => { scena?.studio.otvori(otvoren); }, [scena, otvoren]);
  useEffect(() => { if (parfem) scena?.studio.parfem(zaScenu(parfem)); }, [scena, parfem]);

  const pusti = () => {
    if (!povlaci.current) return;
    scena?.studio.drzi(false);
    scena?.studio.okreni(0, Math.max(-9, Math.min(9, povlaci.current.brzina)));
    povlaci.current = null;
  };

  return (
    <section id="dekant"><div>
      <span
        id="hvat"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); povlaci.current = { x: e.clientX, brzina: 0 }; scena?.studio.drzi(true); }}
        onPointerMove={(e) => {
          if (!povlaci.current) return;
          const d = (e.clientX - povlaci.current.x) * .011;
          povlaci.current = { x: e.clientX, brzina: d * 60 };
          scena?.studio.okreni(d, 0);
        }}
        onPointerUp={pusti} onPointerCancel={pusti}
      />
      <h2>Dekant izbliza</h2>
      <p>Staklena bočica sa crnim čepom. Povuci je da je okreneš i izaberi parfem za etiketu.</p>
      <div className="vel" id="studioVel" role="group" aria-label="Veličina dekanta">
        {[[5, 'oko 50 prskanja'], [10, 'oko 100 prskanja']].map(([v, t]) => (
          <button key={v} type="button" aria-pressed={ml === v} onClick={() => setMl(Number(v))}><b>{v} ml</b>{t}</button>
        ))}
      </div>
      <label className="polje naEtiketi">Parfem na etiketi
        <select value={parfem?._id ?? ''} onChange={(e) => setIzabran(e.target.value)}>{svi.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select>
      </label>
      <button className="tiho" id="cep" type="button" aria-pressed={otvoren} onClick={() => setOtvoren(!otvoren)}>{otvoren ? 'Vrati čep' : 'Skini čep'}</button>
    </div></section>
  );
}
