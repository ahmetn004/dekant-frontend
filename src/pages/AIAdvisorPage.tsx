import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Gender, Product, ProductVariant, ScentFamily } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { MIRIS, rsd, velicine } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { tr } from '../lib/jezik';

const POLOVI: [Gender, string][] = [['zenski', tr('Za nju', 'For her')], ['muski', tr('Za njega', 'For him')], ['unisex', tr('Svejedno', 'Either')]];
const MIRISI: [ScentFamily, string][] = [
  ['Svježi', tr('Svježi, citrusi i čaj', 'Fresh, citrus and tea')], ['Topli', tr('Topli, vanila i začini', 'Warm, vanilla and spices')], ['Drvenasti', MIRIS.Drvenasti], ['Cvjetni', MIRIS.Cvjetni], ['Voćni', MIRIS.Voćni],
];

export function AIAdvisorPage() {
  const { products } = useStore();
  const [pol, setPol] = useState<Gender | ''>('');
  // miris je u adresi, pa ga može izabrati i veza iz menija
  const [adresa, setAdresa] = useSearchParams();
  const izAdrese = adresa.get('miris') ?? '', miris = izAdrese in MIRIS ? izAdrese as ScentFamily : '';
  const [budzet, setBudzet] = useState(3000);

  const prijedlozi = products.flatMap((product): { product: Product; variant: ProductVariant; pogodak: boolean }[] => {
    if (pol && pol !== 'unisex' && product.gender !== pol && product.gender !== 'unisex') return [];
    // najveći dekant na stanju koji staje u budžet
    const variant = velicine(product).filter((v) => v.type === 'dekant' && v.stock > 0 && v.price <= budzet).at(-1);
    return variant ? [{ product, variant, pogodak: product.scentFamily === miris }] : [];
  }).sort((a, b) => Number(b.pogodak) - Number(a.pogodak) || b.product.ratingAverage - a.product.ratingAverage).slice(0, 3);

  return (
    <main id="main" className="strana">
      <div className="vrhListe"><div><h1>{tr('Savjetnik', 'Advisor')}</h1><p>{tr('Odgovori na tri pitanja i vidi šta da probaš.', 'Answer three questions and see what to try.')}</p></div></div>
      <div className="savjetnik">
        <div className="grupa"><span id="sPol">{tr('Za koga biraš?', 'Who is it for?')}</span><div className="cipovi" role="group" aria-labelledby="sPol">{POLOVI.map(([v, t]) => <button key={v} type="button" aria-pressed={pol === v} onClick={() => setPol(v)}>{t}</button>)}</div></div>
        <div className="grupa"><span id="sMiris">{tr('Kakav miris voliš?', 'What kind of scent do you like?')}</span><div className="cipovi" role="group" aria-labelledby="sMiris">{MIRISI.map(([v, t]) => <button key={v} type="button" aria-pressed={miris === v} onClick={() => setAdresa({ miris: v }, { replace: true })}>{t}</button>)}</div></div>
        <label className="grupa"><span>{tr('Koliko najviše za jedan dekant?', 'What is the most you want to pay for one decant?')} <b>{rsd(budzet)}</b></span><input type="range" min={300} max={6000} step={100} value={budzet} onChange={(e) => setBudzet(Number(e.target.value))} /></label>
      </div>
      {pol && miris ? (
        <section className="skupina" aria-live="polite">
          <h2>{prijedlozi.length ? tr('Probaj ove', 'Try these') : tr('Nema parfema za te odgovore', 'No perfumes for those answers')}</h2>
          {prijedlozi.length ? (
            <div className="police">{prijedlozi.map(({ product, variant, pogodak }) => (
              <div key={product._id}><p className="podaci razlog">{pogodak ? tr(`${product.scentFamily} miris, kako tražiš`, `${MIRIS[product.scentFamily]} scent, as you asked`) : tr('Drugačiji miris, ali staje u budžet', 'A different scent, but within your budget')}, {variant.volumeMl} ml</p><ProductCard product={product} variant={variant} /></div>
            ))}</div>
          ) : <p className="podaci">{tr('Povećaj budžet ili izaberi „Svejedno”.', 'Raise the budget or choose “Either”.')}</p>}
        </section>
      ) : <p className="podaci">{tr('Izaberi za koga je i kakav miris voliš.', 'Choose who it is for and what kind of scent you like.')}</p>}
    </main>
  );
}
