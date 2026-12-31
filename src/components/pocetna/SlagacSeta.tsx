import { useState } from 'react';
import type { Gender, HouseType, Product } from '../../types/perfume';
import { useStore } from '../../context/StoreContext';
import type { Dekant } from '../../context/StoreContext';
import { KUCA, POL, parfema, rsd, sadrzi } from '../../lib/format';
import { cijenaUSetu, popustZa } from '../../lib/set';
import { leti } from '../../lib/pokret';
import { Foto } from '../Foto';
import { Vijala } from '../Vijala';
import { tr } from '../../lib/jezik';

const PO = 6;
const VELICINE = [5, 10];
const dekant = (p: Product, ml: number) => p.variants.find((v) => v.type === 'dekant' && v.isActive && v.volumeMl === ml);

/** Kupac bira dekante, a popust raste sa brojem parfema. Pragove određuje admin. */
export function SlagacSeta() {
  const { products, setDiscounts, available, addSet, notify, jeAdmin } = useStore();
  const [izbor, setIzbor] = useState<{ id: string; ml: number }[]>([]);
  const [novi, setNovi] = useState('');
  const [upit, setUpit] = useState('');
  const [pol, setPol] = useState<Gender | ''>('');
  const [tip, setTip] = useState<HouseType | ''>('');
  const [koliko, setKoliko] = useState(PO);
  if (jeAdmin || !setDiscounts.length) return null;

  const najvise = Math.max(3, ...setDiscounts.map((a) => a.minItems)), najmanje = Math.min(...setDiscounts.map((a) => a.minItems));
  const stavke = izbor.flatMap(({ id, ml }): Dekant[] => {
    const product = products.find((p) => p._id === id), variant = product && dekant(product, ml);
    return product && variant && available(variant) > 0 ? [{ product, variant }] : [];
  }).slice(0, najvise);
  const n = stavke.length, popust = popustZa(setDiscounts, n);
  const puna = stavke.reduce((a, d) => a + d.variant.price, 0), cijena = stavke.reduce((a, d) => a + cijenaUSetu(d.variant.price, popust), 0);
  const sljedeci = setDiscounts.find((a) => a.minItems > n);
  const lista = products.filter((p) => VELICINE.some((ml) => dekant(p, ml)) && (!pol || p.gender === pol) && (!tip || p.houseType === tip) && sadrzi(p, upit));
  const jos = lista.length - koliko;
  const suzi = (f: () => void) => { f(); setKoliko(PO); };

  const biraj = (p: Product, ml: number) => {
    const ima = stavke.find((d) => d.product._id === p._id);
    const trenutni = stavke.map((d) => ({ id: d.product._id, ml: d.variant.volumeMl }));
    if (!ima && n >= najvise) { notify(tr(`U set staje najviše ${parfema(najvise)}.`, `A set can have at most ${parfema(najvise)}.`)); return; }
    const isti = ima?.variant.volumeMl === ml;
    setNovi(isti ? '' : p._id);
    // druga veličina istog parfema zamjenjuje prvu, isti klik je izbacuje
    setIzbor(!ima ? [...trenutni, { id: p._id, ml }] : isti ? trenutni.filter((s) => s.id !== p._id) : trenutni.map((s) => (s.id === p._id ? { id: p._id, ml } : s)));
  };

  return (
    <section id="set">
      <div className="setGore">
        <div><h2>{tr('Složi svoj set', 'Build your set')}</h2><p>{tr('Kod svakog parfema izaberi 5 ili 10 ml. Što ih je više, cijena je niža.', 'Choose 5 or 10 ml for each perfume. The more you add, the lower the price.')}</p></div>
        <ul id="setPragovi" aria-label={tr('Popusti', 'Discounts')}>{setDiscounts.map((a) => <li key={a.minItems} className={n >= a.minItems ? 'da' : ''}><b>−{a.percent}%</b>{parfema(a.minItems)}</li>)}</ul>
      </div>
      <div className="setRad">
        <div>
          <div className="setTraka">
            <label className="lupa">
              <span className="skri">{tr('Traži parfem za set', 'Search for a perfume for the set')}</span>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.500 15.500 21 21" /></svg>
              <input type="search" placeholder={tr('Nađi parfem ili notu', 'Find a perfume or note')} value={upit} onChange={(e) => suzi(() => setUpit(e.target.value))} />
            </label>
            <select aria-label={tr('Za koga', 'For whom')} value={pol} onChange={(e) => suzi(() => setPol(e.target.value as Gender | ''))}><option value="">{tr('Svi', 'All')}</option>{Object.entries(POL).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
            <select aria-label={tr('Vrsta kuće', 'House type')} value={tip} onChange={(e) => suzi(() => setTip(e.target.value as HouseType | ''))}><option value="">{tr('Sve', 'All')}</option>{Object.entries(KUCA).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </div>
          <p id="setNadjeno" role="status">{upit || pol || tip ? parfema(lista.length) : ''}</p>
          <div id="setBiraj" role="group" aria-label={tr('Parfemi za set', 'Perfumes for the set')}>
            {lista.slice(0, koliko).map((p) => {
              const uSetu = stavke.find((d) => d.product._id === p._id);
              return (
                <article key={p._id} className={uSetu ? 'da' : ''}>
                  <Foto product={p} />
                  <h3>{p.name}</h3>
                  {VELICINE.map((ml) => {
                    const v = dekant(p, ml);
                    if (!v) return null;
                    const ima = available(v) > 0;
                    return (
                      <button key={ml} type="button" aria-pressed={uSetu?.variant.volumeMl === ml} aria-label={`${p.name}, ${ml} ml`} disabled={!ima} onClick={() => biraj(p, ml)}>
                        <b>{ml} ml</b><span>{ima ? rsd(v.price) : tr('Nema', 'None')}</span>
                      </button>
                    );
                  })}
                </article>
              );
            })}
            {lista.length === 0 && <p>{tr('Nema parfema za taj izbor. Probaj drugi naziv ili drugi filter.', 'No perfumes for that choice. Try another name or filter.')}</p>}
          </div>
          {(jos > 0 || koliko > PO) && (
            <button type="button" className="obrub" id="setJos" onClick={() => setKoliko(jos > 0 ? koliko + PO : PO)}>{jos > 0 ? `${tr('Prikaži još', 'Show more:')} ${Math.min(jos, PO)}` : tr('Prikaži manje', 'Show fewer')}</button>
          )}
        </div>
        <div className="setDesno">
          <div id="setKutija">
            {Array.from({ length: najvise }, (_, i) => {
              const d = stavke[i];
              return d ? (
                <button key={d.product._id} type="button" className="mjesto" aria-label={tr(`Izbaci ${d.product.name} ${d.variant.volumeMl} ml iz seta`, `Remove ${d.product.name} ${d.variant.volumeMl} ml from the set`)} onClick={() => biraj(d.product, d.variant.volumeMl)}>
                  <Vijala key={d.variant.volumeMl} product={d.product} ml={d.variant.volumeMl} klasa={d.product._id === novi ? 'pada' : ''} />
                </button>
              ) : <span key={`prazno-${i}`} className="mjesto prazno" />;
            })}
          </div>
          <div className="setDno">
            <div id="setCijena" aria-live="polite">{popust > 0 && <s>{rsd(puna)}</s>}<b>{rsd(cijena)}</b></div>
            <p id="setSavjet">
              {popust > 0 && tr(`Popust ${popust}%, štediš ${rsd(puna - cijena)}. `, `${popust}% off, you save ${rsd(puna - cijena)}. `)}
              {sljedeci ? tr(`Dodaj još ${sljedeci.minItems - n} za ${sljedeci.percent}% popusta.`, `Add ${sljedeci.minItems - n} more for ${sljedeci.percent}% off.`) : tr('Ovo je najveći popust.', 'This is the biggest discount.')}
            </p>
            <button
              type="button" className="dugme" id="setDodaj" disabled={n < najmanje}
              onClick={(e) => { if (!addSet(stavke)) return; leti(e.currentTarget); setIzbor([]); }}
            >
              {tr('Dodaj set u korpu', 'Add set to cart')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
