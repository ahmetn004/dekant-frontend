import { Heart, Star } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/perfume';
import { getDecantVariants, getOriginalVariant, isBottleAvailable } from '../types/perfume';
import { useStore } from '../context/StoreContext';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist, setSelectedProduct } = useStore();
  const variants = getDecantVariants(product);
  const [selected, setSelected] = useState<ProductVariant>(variants[0] ?? getOriginalVariant(product)!);
  const available = isBottleAvailable(product);
  const wished = wishlistIds.includes(product._id);

  return (
    <article className="product-card">
      <button className="product-image" onClick={() => setSelectedProduct(product)}>
        {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="image-placeholder">DEKANTCE</div>}
        {!available && <span className="sold-out">Rasprodato</span>}
        <span className="concentration">{product.concentration}</span>
      </button>
      <button className={`wish-button ${wished ? 'active' : ''}`} onClick={() => void toggleWishlist(product._id)} aria-label="Lista želja">
        <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
      </button>
      <div className="product-info">
        <button className="product-name" onClick={() => setSelectedProduct(product)}>
          <span>{product.brand}</span>
          <h3>{product.name}</h3>
        </button>
        <div className="rating"><Star size={13} fill="currentColor" /> {product.ratingAverage?.toFixed(1) ?? '5.0'} <small>({product.ratingCount ?? 0})</small></div>
        <div className="variant-row">
          {variants.map((variant) => (
            <button
              key={variant._id ?? `${variant.volumeMl}`}
              className={selected._id === variant._id ? 'active' : ''}
              onClick={() => setSelected(variant)}
              disabled={!available}
            >
              {variant.volumeMl}ml
            </button>
          ))}
          {getOriginalVariant(product) && (
            <button className={selected.type === 'original' ? 'active' : ''} onClick={() => setSelected(getOriginalVariant(product)!)} disabled={!available}>
              Bočica
            </button>
          )}
        </div>
        <div className="product-buy">
          <strong>€ {selected?.price?.toFixed(2)}</strong>
          <button disabled={!available} onClick={() => addToCart(product, selected)}>Dodaj u korpu</button>
        </div>
      </div>
    </article>
  );
}
