import type { Gender, HouseType, Product } from '../../types/perfume';
import { useStore } from '../../context/StoreContext';
import { KUCA, POL, parfema } from '../../lib/format';
import { Kupovina } from '../Kupovina';
import { Link } from 'react-router-dom';
import { tr } from '../../lib/jezik';

interface IzborProps {
  svi: Product[];
  pol: Gender | '';
  tip: HouseType | '';
  setPol: (v: Gender | '') => void;
  setTip: (v: HouseType | '') => void;
  naKreni: () => void;
}

/** Izbor pri ulasku u 3D katalog */
export function Izbor({ svi, pol, tip, setPol, setTip, naKreni }: IzborProps) {
  const broj = (p: string, t: string) => svi.filter((x) => (!p || x.gender === p) && (!t || x.houseType === t)).length;
  const n = broj(pol, tip);
  const red = <K extends string>(opcije: Record<K, string>, izabrano: K | '', postavi: (v: K | '') => void, koliko: (v: string) => number) =>
    ([['', tr('Svi', 'All')], ...Object.entries(opcije)] as [K | '', string][]).map(([v, t]) => (
      <button key={v} type="button" aria-pressed={izabrano === v} disabled={!koliko(v) && izabrano !== v} onClick={() => postavi(v)}>{t} <small>{koliko(v)}</small></button>
    ));
  const upit = new URLSearchParams(Object.entries({ pol, tip }).filter(([, v]) => v)).toString();
  return (
    <section id="izbor"><div>
      <h2>{tr('Kakav parfem tražiš?', 'What perfume are you looking for?')}</h2>
      <div className="grupa"><span id="lPol">{tr('Za koga', 'For whom')}</span><div className="cipovi" role="group" aria-labelledby="lPol">{red(POL, pol, setPol, (v) => broj(v, tip))}</div></div>
      <div className="grupa"><span id="lTip">{tr('Vrsta kuće', 'House type')}</span><div className="cipovi" role="group" aria-labelledby="lTip">{red(KUCA, tip, setTip, (v) => broj(pol, v))}</div></div>
      <div className="heroAkcije">
        <button className="dugme" type="button" disabled={!n} onClick={naKreni}>{tr('Pogledaj', 'View')} {parfema(n)}</button>
        <Link className="tiho" to={`/katalog${upit && `?${upit}`}`}>{tr('Vidi kao listu', 'See as a list')}</Link>
      </div>
    </div></section>
  );
}

export function Stanice({ lista, naVelicinu }: { lista: Product[]; naVelicinu: (redni: number, ml: number) => void }) {
  const { setSelectedProduct } = useStore();
  return (
    <div id="katalog" aria-label={tr('Katalog parfema', 'Perfume catalogue')}>
      {lista.map((p, i) => (
        <section key={p._id} className={`stanica${i % 2 ? ' desno' : ''}`}>
          <article>
            <h2>{p.name}</h2>
            <p className="kuca">{p.brand}<br />{POL[p.gender]}, {KUCA[p.houseType].toLowerCase()}</p>
            <Kupovina product={p} naVelicinu={(ml) => naVelicinu(i, ml)}>
              <button type="button" className="tiho" onClick={() => setSelectedProduct(p)}>{tr('Detalji', 'Details')}</button>
            </Kupovina>
          </article>
        </section>
      ))}
    </div>
  );
}
