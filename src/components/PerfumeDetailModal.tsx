import { Heart, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProductVariant, Review } from '../types/perfume';
import { getDecantVariants, getOriginalVariant, isBottleAvailable } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { reviewApi } from '../services/api';

export function PerfumeDetailModal() {
  const { selectedProduct: product, setSelectedProduct, addToCart, wishlistIds, toggleWishlist, user, setIsAuthModalOpen } = useStore();
  const [selected, setSelected] = useState<ProductVariant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelected(getDecantVariants(product)[0] ?? getOriginalVariant(product) ?? null);
    void reviewApi.list(product._id).then(setReviews).catch(() => setReviews([]));
  }, [product]);

  if (!product) return null;
  const available = isBottleAvailable(product);
  const wished = wishlistIds.includes(product._id);

  const submitReview = async () => {
    if (!user) { setIsAuthModalOpen(true); return; }
    if (!comment.trim()) return;
    const review = await reviewApi.create(product._id, rating, comment);
    setReviews((prev) => [review, ...prev]);
    setComment('');
  };

  return (
    <div className="modal-backdrop" onMouseDown={() => setSelectedProduct(null)}>
      <div className="detail-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelectedProduct(null)}><X size={20} /></button>
        <div className="detail-image">
          {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="image-placeholder">DEKANTCE</div>}
          {!available && <span className="sold-out">Rasprodato</span>}
        </div>
        <div className="detail-content">
          <small>{product.brand} · {product.concentration}</small>
          <h2>{product.name}</h2>
          <div className="rating"><Star size={15} fill="currentColor" /> {product.ratingAverage?.toFixed(1) ?? '5.0'} <small>{product.ratingCount ?? 0} recenzija</small></div>
          <p className="description">{product.description}</p>
          <div className="notes-grid">
            {(['top', 'heart', 'base'] as const).map((key) => (
              <div key={key}><b>{key === 'top' ? 'Početne' : key === 'heart' ? 'Srcane' : 'Osnovne'}</b><span>{product.notes[key].join(', ')}</span></div>
            ))}
          </div>
          <div className="detail-variants">
            {getDecantVariants(product).map((variant) => (
              <button key={variant._id ?? variant.volumeMl} className={selected?._id === variant._id ? 'active' : ''} onClick={() => setSelected(variant)} disabled={!available}>
                <span>{variant.label}</span><strong>€ {variant.price.toFixed(2)}</strong>
              </button>
            ))}
            {getOriginalVariant(product) && (
              <button className={selected?.type === 'original' ? 'active' : ''} onClick={() => setSelected(getOriginalVariant(product)!)} disabled={!available}>
                <span>{getOriginalVariant(product)!.label}</span><strong>€ {getOriginalVariant(product)!.price.toFixed(2)}</strong>
              </button>
            )}
          </div>
          <div className="detail-actions">
            <button className="primary" disabled={!available || !selected} onClick={() => selected && addToCart(product, selected)}>
              {available ? 'Dodaj u korpu' : 'Rasprodato'}
            </button>
            <button className={`wish-large ${wished ? 'active' : ''}`} onClick={() => void toggleWishlist(product._id)}><Heart size={20} fill={wished ? 'currentColor' : 'none'} /></button>
          </div>
          <section className="reviews">
            <h3>Recenzije</h3>
            {user && (
              <div className="review-form">
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))}><option value={5}>5 zvjezdica</option><option value={4}>4 zvjezdice</option><option value={3}>3 zvjezdice</option><option value={2}>2 zvjezdice</option><option value={1}>1 zvjezdica</option></select>
                <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Vaš doživljaj..." />
                <button onClick={() => void submitReview()}>Pošalji</button>
              </div>
            )}
            {reviews.slice(0, 3).map((review) => <div className="review" key={review._id}><strong>{review.user.name}</strong><span>{'★'.repeat(review.rating)}</span><p>{review.comment}</p></div>)}
            {reviews.length === 0 && <p className="muted">Budite prvi koji će ostaviti recenziju.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
