import type { Product, ProductVariant } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { POL, rsd, velicina } from '../lib/format';
import { DodajDugme } from './DodajDugme';
import { Foto } from './Foto';
import { Srce } from './Srce';

export function ProductCard({ product, variant: v }: { product: Product; variant?: ProductVariant }) {
  const { setSelectedProduct } = useStore();
  return (
    <article className="artikal">
      <div className="slika">
        <Foto product={product} />
        <button type="button" className="otvori" aria-label={`${product.name}, detalji`} onClick={() => setSelectedProduct(product)} />
        <Srce product={product} />
      </div>
      <h3>{product.name}</h3>
      <p>{product.brand}</p>
      <p>{POL[product.gender]}, {product.scentFamily.toLowerCase()}</p>
      <div className="dno">
        {v && <b>{rsd(v.price)}{v.type === 'original' && <small>{v.volumeMl} ml</small>}</b>}
        {v && v.stock > 0
          ? <DodajDugme product={product} variant={v} klasa="obrub" tekst="Dodaj" opis={`Dodaj ${product.name}, ${velicina(v)}, u korpu`} />
          : <span className="podaci">{v ? 'Nema na stanju' : 'Nema te veličine'}</span>}
      </div>
    </article>
  );
}
