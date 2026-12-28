import { useState } from 'react';
import { setDiscountApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { greska } from '../../lib/format';

export function Akcija() {
  const { setDiscounts, refreshSetDiscounts, notify } = useStore();
  const [redovi, setRedovi] = useState(() => setDiscounts.map((a, id) => ({ id, kom: String(a.minItems), popust: String(a.percent) })));
  const [pogresno, setPogresno] = useState('');
  const mijenjaj = (id: number, izmjena: object) => setRedovi(redovi.map((r) => (r.id === id ? { ...r, ...izmjena } : r)));

  const sacuvaj = async () => {
    const l = redovi.map((r) => ({ minItems: Math.round(Number(r.kom)), percent: Math.round(Number(r.popust)) })).sort((a, b) => a.minItems - b.minItems);
    if (l.some((a) => !(a.minItems >= 2 && a.minItems <= 10) || !(a.percent >= 1 && a.percent <= 90))) { setPogresno('Broj parfema ide od 2 do 10, a popust od 1 do 90%.'); return; }
    if (new Set(l.map((a) => a.minItems)).size < l.length) { setPogresno('Dva praga imaju isti broj parfema.'); return; }
    if (l.some((a, i) => i > 0 && a.percent <= l[i - 1].percent)) { setPogresno('Za više parfema popust mora biti veći nego za manje.'); return; }
    try { await setDiscountApi.save(l); await refreshSetDiscounts(); setPogresno(''); notify('Akcija je sačuvana.'); } catch (err) { setPogresno(greska(err)); }
  };

  return (
    <form id="fAkcija" noValidate onSubmit={(e) => { e.preventDefault(); void sacuvaj(); }}>
      <p className="podaci">Kupac slaže set na početnoj strani. Popust važi za sve dekante u setu, a cijena svakog se zaokružuje na 10 RSD. Bez ijednog praga slagač seta se ne prikazuje.</p>
      <div>
        {redovi.map((r) => (
          <div className="prag" key={r.id}>
            <label className="polje">Od koliko parfema<input type="number" min={2} max={10} value={r.kom} onChange={(e) => mijenjaj(r.id, { kom: e.target.value })} /></label>
            <label className="polje">Popust, %<input type="number" min={1} max={90} value={r.popust} onChange={(e) => mijenjaj(r.id, { popust: e.target.value })} /></label>
            <button type="button" className="obrub brisi" onClick={() => setRedovi(redovi.filter((x) => x.id !== r.id))}>Ukloni</button>
          </div>
        ))}
      </div>
      <p className="pogresno" role="alert">{pogresno}</p>
      <div className="heroAkcije">
        <button className="dugme">Sačuvaj akciju</button>
        {redovi.length < 5 && (
          <button type="button" className="obrub" onClick={() => {
            const z = redovi.at(-1);
            setRedovi([...redovi, { id: Math.max(-1, ...redovi.map((r) => r.id)) + 1, kom: String(z ? Number(z.kom) + 2 : 3), popust: String(z ? Number(z.popust) + 5 : 10) }]);
          }}>Dodaj prag</button>
        )}
      </div>
    </form>
  );
}
