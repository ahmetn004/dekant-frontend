import type { Product, ProductVariant } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { MIRIS, POL, rsd, velicina } from '../lib/format';
import { DodajDugme } from './DodajDugme';
import { Foto } from './Foto';
import { Srce } from './Srce';
import { tr } from '../lib/jezik';

export function ProductCard({ product, variant: v }: { product: Product; variant?: ProductVariant }) {
  const { setSelectedProduct } = useStore();
  return (
    <article className="artikal">
      <div className="slika">
        <Foto product={product} />
        <button type="button" className="otvori" aria-label={`${product.name}, ${tr('detalji', 'details')}`} onClick={() => setSelectedProduct(product)} />
        <Srce product={product} />
      </div>
      <h3>{product.name}</h3>
      <p>{product.brand}</p>
      <p>{POL[product.gender]}, {MIRIS[product.scentFamily].toLowerCase()}</p>
      <div className="dno">
        {v && <b>{rsd(v.price)}{v.type === 'original' && <small>{v.volumeMl} ml</small>}</b>}
        {v && v.stock > 0
          ? <DodajDugme product={product} variant={v} klasa="obrub" tekst={tr('Dodaj', 'Add')} opis={tr(`Dodaj ${product.name}, ${velicina(v)}, u korpu`, `Add ${product.name}, ${velicina(v)}, to cart`)} />
          : <span className="podaci">{v ? tr('Nema na stanju', 'Out of stock') : tr('Nema te veličine', 'Size not available')}</span>}
      </div>
    </article>
  );
}
