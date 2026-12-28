import { Heart, Star } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/perfume';
import { getDecantVariants, getOriginalVariant, isBottleAvailable } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { formatPrice, pricePerMl } from '../lib/format';
import { SizePicker } from './SizePicker';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, wishlistIds, toggleWishlist, setSelectedProduct } = useStore();
  const original = getOriginalVariant(product);
  const variants: ProductVariant[] = [...getDecantVariants(product), ...(original ? [original] : [])];
  const [selected, setSelected] = useState<ProductVariant | null>(variants[0] ?? null);
  const [added, setAdded] = useState(false);
  const available = isBottleAvailable(product);
  const wished = wishlistIds.includes(product._id);

  const add = () => {
    if (!selected) return;
    addToCart(product, selected);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className={`product-card ${available ? '' : 'is-out'}`}>
      <div className="card-media">
        <button type="button" className="card-image" onClick={() => setSelectedProduct(product)} aria-label={`Detalji: ${product.name}`}>
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt=""
              width={600}
              height={750}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <span className="image-fallback" aria-hidden="true">{product.name.slice(0, 1)}</span>
          )}
        </button>
        {!available && <span className="tag tag-out">Nema na stanju</span>}
        <button
          type="button"
          className={`icon-btn wish-btn ${wished ? 'on' : ''}`}
          onClick={() => void toggleWishlist(product._id)}
          aria-pressed={wished}
          aria-label={wished ? `Ukloni ${product.name} sa liste želja` : `Sačuvaj ${product.name} na listu želja`}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className="card-body">
        <p className="card-brand">{product.brand}</p>
        <h3 className="card-name">
          <button type="button" onClick={() => setSelectedProduct(product)}>{product.name}</button>
        </h3>
        <p className="card-meta">
          <span>{product.concentration}</span>
          {product.ratingCount > 0 && (
            <span className="rating" aria-label={`Ocjena ${product.ratingAverage.toFixed(1)} od 5, ${product.ratingCount} recenzija`}>
              <Star size={13} fill="currentColor" aria-hidden="true" />
              {product.ratingAverage.toFixed(1)}
              <span className="muted">({product.ratingCount})</span>
            </span>
          )}
        </p>

        {variants.length > 0 && (
          <SizePicker
            name={`card-${product._id}`}
            variants={variants}
            value={selected}
            onChange={setSelected}
            disabled={!available}
            compact
          />
        )}

        <div className="card-buy">
          <p className="card-price">
            <strong>{selected ? formatPrice(selected.price) : '—'}</strong>
            {selected && <span>{formatPrice(pricePerMl(selected))} / ml</span>}
          </p>
          <button type="button" className="btn btn-dark btn-sm" disabled={!available || !selected} onClick={add}>
            {!available ? 'Rasprodato' : added ? 'Dodano' : 'U korpu'}
          </button>
        </div>
        <span className="sr-only" aria-live="polite">{added ? `${product.name} dodan u korpu` : ''}</span>
      </div>
    </article>
  );
}
