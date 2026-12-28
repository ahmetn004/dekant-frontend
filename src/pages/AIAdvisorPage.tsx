import { useState } from 'react';
import type { Gender, Product, ProductVariant, ScentFamily } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { rsd, velicine } from '../lib/format';
import { ProductCard } from '../components/ProductCard';

const POLOVI: [Gender, string][] = [['zenski', 'Za nju'], ['muski', 'Za njega'], ['unisex', 'Svejedno']];
const MIRISI: [ScentFamily, string][] = [
  ['Svježi', 'Svježi, citrusi i čaj'], ['Topli', 'Topli, vanila i začini'], ['Drvenasti', 'Drvenasti'], ['Cvjetni', 'Cvjetni'], ['Voćni', 'Voćni'],
];

export function AIAdvisorPage() {
  const { products } = useStore();
  const [pol, setPol] = useState<Gender | ''>('');
  const [miris, setMiris] = useState<ScentFamily | ''>('');
  const [budzet, setBudzet] = useState(3000);

  const prijedlozi = products.flatMap((product): { product: Product; variant: ProductVariant; pogodak: boolean }[] => {
    if (pol && pol !== 'unisex' && product.gender !== pol && product.gender !== 'unisex') return [];
    // najveći dekant na stanju koji staje u budžet
    const variant = velicine(product).filter((v) => v.type === 'dekant' && v.stock > 0 && v.price <= budzet).at(-1);
    return variant ? [{ product, variant, pogodak: product.scentFamily === miris }] : [];
  }).sort((a, b) => Number(b.pogodak) - Number(a.pogodak) || b.product.ratingAverage - a.product.ratingAverage).slice(0, 3);

  return (
    <main id="main" className="strana">
      <div className="vrhListe"><div><h1>Savjetnik</h1><p>Odgovori na tri pitanja i vidi šta da probaš.</p></div></div>
      <div className="savjetnik">
        <div className="grupa"><span id="sPol">Za koga biraš?</span><div className="cipovi" role="group" aria-labelledby="sPol">{POLOVI.map(([v, t]) => <button key={v} type="button" aria-pressed={pol === v} onClick={() => setPol(v)}>{t}</button>)}</div></div>
        <div className="grupa"><span id="sMiris">Kakav miris voliš?</span><div className="cipovi" role="group" aria-labelledby="sMiris">{MIRISI.map(([v, t]) => <button key={v} type="button" aria-pressed={miris === v} onClick={() => setMiris(v)}>{t}</button>)}</div></div>
        <label className="grupa"><span>Koliko najviše za jedan dekant? <b>{rsd(budzet)}</b></span><input type="range" min={300} max={6000} step={100} value={budzet} onChange={(e) => setBudzet(Number(e.target.value))} /></label>
      </div>
      {pol && miris ? (
        <section className="skupina" aria-live="polite">
          <h2>{prijedlozi.length ? 'Probaj ove' : 'Nema parfema za te odgovore'}</h2>
          {prijedlozi.length ? (
            <div className="police">{prijedlozi.map(({ product, variant, pogodak }) => (
              <div key={product._id}><p className="podaci razlog">{pogodak ? `${product.scentFamily} miris, kako tražiš` : 'Drugačiji miris, ali staje u budžet'}, {variant.volumeMl} ml</p><ProductCard product={product} variant={variant} /></div>
            ))}</div>
          ) : <p className="podaci">Povećaj budžet ili izaberi „Svejedno”.</p>}
        </section>
      ) : <p className="podaci">Izaberi za koga je i kakav miris voliš.</p>}
    </main>
  );
}
