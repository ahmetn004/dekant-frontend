import { useEffect, useRef, useState } from 'react';
import type { Product } from '../../types/perfume';
import type { Scena } from '../../scena/scena';
import { zaScenu } from '../../lib/modeli';
import { tr } from '../../lib/jezik';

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
      <h2>{tr('Dekant izbliza', 'The decant up close')}</h2>
      <p>{tr('Staklena bočica sa crnim čepom. Povuci je da je okreneš i izaberi parfem za etiketu.', 'A glass vial with a black cap. Drag it to turn it and choose a perfume for the label.')}</p>
      <div className="vel" id="studioVel" role="group" aria-label={tr('Veličina dekanta', 'Decant size')}>
        {[[5, tr('oko 50 prskanja', 'about 50 sprays')], [10, tr('oko 100 prskanja', 'about 100 sprays')]].map(([v, t]) => (
          <button key={v} type="button" aria-pressed={ml === v} onClick={() => setMl(Number(v))}><b>{v} ml</b>{t}</button>
        ))}
      </div>
      <label className="polje naEtiketi">{tr('Parfem na etiketi', 'Perfume on the label')}
        <select value={parfem?._id ?? ''} onChange={(e) => setIzabran(e.target.value)}>{svi.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select>
      </label>
      <button className="tiho" id="cep" type="button" aria-pressed={otvoren} onClick={() => setOtvoren(!otvoren)}>{otvoren ? tr('Vrati čep', 'Put the cap back') : tr('Skini čep', 'Take the cap off')}</button>
    </div></section>
  );
}
