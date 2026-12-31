import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { bezKvacica, rsd, sadrzi, velicine } from '../lib/format';
import { Dijalog } from './Dijalog';
import { Foto } from './Foto';
import { tr } from '../lib/jezik';

function Rezultati({ zatvori }: { zatvori: () => void }) {
  const { products, setSelectedProduct } = useStore();
  const [upit, setUpit] = useState('');
  const lista = products.filter((p) => sadrzi(p, upit)).slice(0, bezKvacica(upit.trim()) ? 8 : 6);
  return (
    <>
      <label className="polje">{tr('Pretraga', 'Search')}<input type="search" autoFocus value={upit} onChange={(e) => setUpit(e.target.value)} placeholder={tr('Naziv, kuća ili nota', 'Name, house or note')} /></label>
      <ul aria-label={tr('Rezultati', 'Results')}>
        {lista.map((p) => {
          const najniza = Math.min(...velicine(p).map((v) => v.price));
          return (
            <li key={p._id}>
              <button type="button" onClick={() => { zatvori(); setSelectedProduct(p); }}>
                <Foto product={p} sirina={48} visina={64} />
                <span><b>{p.name}</b>{p.brand}</span>
                {Number.isFinite(najniza) && <span className="podaci">{tr('od', 'from')} {rsd(najniza)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {lista.length === 0 && <p className="podaci" role="status">{tr(`Nema parfema za „${upit}”. Probaj notu, npr. vanila.`, `No perfumes for “${upit}”. Try a note, e.g. vanilla.`)}</p>}
    </>
  );
}

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const zatvori = () => setIsSearchOpen(false);
  return <Dijalog id="pretraga" naslov={tr('Pretraga', 'Search')} otvoren={isSearchOpen} naZatvori={zatvori}><Rezultati zatvori={zatvori} /></Dijalog>;
}
