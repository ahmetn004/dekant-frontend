import { useState } from 'react';
import type { Product, ProductVariant } from '../../types/perfume';
import { productApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { KUCA, POL, bezKvacica, greska, maloZaliha } from '../../lib/format';
import { Dijalog } from '../Dijalog';
import { Foto } from '../Foto';
import { FormaParfema } from './FormaParfema';

/** Broj u tabeli. Čuva se kad izađeš iz polja ili pritisneš Enter. */
function Broj({ v, polje, opis, sacuvaj }: { v: ProductVariant; polje: 'price' | 'stock'; opis: string; sacuvaj: (n: number) => Promise<boolean> }) {
  const [unos, setUnos] = useState<string | null>(null);
  const kraj = async () => {
    if (unos === null) return;
    const n = Math.round(Number(unos));
    if (unos.trim() !== '' && n !== v[polje]) await sacuvaj(n);
    setUnos(null);
  };
  return (
    <input
      type="number" min={0} aria-label={opis} value={unos ?? v[polje]}
      className={polje === 'stock' ? `kom${maloZaliha(v) ? ' malo' : ''}` : undefined}
      onChange={(e) => setUnos(e.target.value)} onBlur={() => void kraj()}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setUnos(null); }}
    />
  );
}

export function Parfemi({ lista, osvjezi }: { lista: Product[]; osvjezi: () => Promise<void> }) {
  const { notify } = useStore();
  const [q, setQ] = useState('');
  const [uredjuje, setUredjuje] = useState<Product | null>();
  const [brise, setBrise] = useState<Product | null>(null);

  const radi = async (posao: () => Promise<unknown>, poruka: string) => {
    try { await posao(); await osvjezi(); notify(poruka); return true; } catch (err) { notify(greska(err)); return false; }
  };
  const polja = (p: Product, nadji: (v: ProductVariant) => boolean, naziv: string) => {
    const v = p.variants.find(nadji);
    return (['price', 'stock'] as const).map((polje) => (
      <td key={naziv + polje} data-l={polje === 'price' ? `${naziv}, RSD` : 'Komada'}>
        {v ? (
          <Broj
            v={v} polje={polje} opis={`${p.name}, ${naziv}, ${polje === 'price' ? 'cijena' : 'komada'}`}
            sacuvaj={async (n) => {
              if (!(n >= (polje === 'price' ? 1 : 0))) { notify(polje === 'price' ? 'Cijena mora biti veća od 0.' : 'Upiši broj 0 ili veći.'); return false; }
              return radi(() => productApi.updateVariant(p._id, v._id!, { [polje]: n }), `${p.name}: sačuvano.`);
            }}
          />
        ) : <span className="podaci">nema</span>}
      </td>
    ));
  };

  return (
    <>
      <div className="trakaA">
        <label className="polje">Traži<input type="search" placeholder="Parfem ili kuća" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <button type="button" className="dugme" onClick={() => setUredjuje(null)}>Dodaj parfem</button>
      </div>
      <div className="tabela"><table>
        <thead><tr>{['Parfem', 'Vrsta', '5 ml, RSD', 'Komada', '10 ml, RSD', 'Komada', 'Boca, RSD', 'Komada', 'Vidljiv', ''].map((t, i) => <th key={i}>{t}</th>)}</tr></thead>
        <tbody>
          {lista.filter((p) => bezKvacica(`${p.name} ${p.brand}`).includes(bezKvacica(q.trim()))).map((p) => (
            <tr key={p._id}>
              <td><div className="prvi"><Foto product={p} sirina={54} visina={68} /><div><b>{p.name}</b><span>{p.brand}</span></div></div></td>
              <td>{POL[p.gender]}<br /><span className="podaci">{KUCA[p.houseType]}</span></td>
              {polja(p, (v) => v.type === 'dekant' && v.volumeMl === 5, '5 ml')}
              {polja(p, (v) => v.type === 'dekant' && v.volumeMl === 10, '10 ml')}
              {polja(p, (v) => v.type === 'original', 'Boca')}
              <td data-l="Vidljiv"><input type="checkbox" checked={p.isActive} aria-label={`${p.name} je vidljiv`} onChange={(e) => void radi(() => productApi.update(p._id, { isActive: e.target.checked }), `${p.name}: sačuvano.`)} /></td>
              <td><div className="dug"><button type="button" className="obrub" onClick={() => setUredjuje(p)}>Uredi</button><button type="button" className="obrub brisi" onClick={() => setBrise(p)}>Obriši</button></div></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <FormaParfema product={uredjuje} kuce={[...new Set(lista.map((p) => p.brand))]} zatvori={() => setUredjuje(undefined)} naSacuvano={osvjezi} />
      <Dijalog id="potvrda" naslov="Potvrda brisanja" dugme={false} otvoren={!!brise} naZatvori={() => setBrise(null)}>
        <h2>Obrisati {brise?.name}?</h2>
        <p>Parfem i njegova slika se trajno brišu. Stare porudžbine ostaju. Ako ga samo želiš sakriti, isključi „Vidljiv”.</p>
        <div>
          <button type="button" className="obrub" onClick={() => setBrise(null)}>Odustani</button>
          <button type="button" className="dugme" onClick={() => { const p = brise!; setBrise(null); void radi(() => productApi.remove(p._id), `${p.name} je obrisan.`); }}>Obriši</button>
        </div>
      </Dijalog>
    </>
  );
}
