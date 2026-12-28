import { Heart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProductVariant, Review } from '../types/perfume';
import { getDecantVariants, getOriginalVariant, isBottleAvailable } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { reviewApi } from '../services/api';
import { formatPrice, genderLabel, noteLabel, pricePerMl } from '../lib/format';
import { Modal } from './Modal';
import { SizePicker } from './SizePicker';
import { Vessel } from './Vessel';

export function PerfumeDetailModal() {
  const { selectedProduct: product, setSelectedProduct, addToCart, wishlistIds, toggleWishlist, user, setIsAuthModalOpen } = useStore();
  const [selected, setSelected] = useState<ProductVariant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelected(getDecantVariants(product)[0] ?? getOriginalVariant(product) ?? null);
    setReviewError('');
    void reviewApi.list(product._id).then(setReviews).catch(() => setReviews([]));
  }, [product]);

  if (!product) return null;
  const original = getOriginalVariant(product);
  const variants = [...getDecantVariants(product), ...(original ? [original] : [])];
  const available = isBottleAvailable(product);
  const wished = wishlistIds.includes(product._id);

  const submitReview = async () => {
    if (!user) { setIsAuthModalOpen(true); return; }
    if (!comment.trim()) { setReviewError('Napišite nekoliko riječi o mirisu.'); return; }
    try {
      const review = await reviewApi.create(product._id, rating, comment);
      setReviews((prev) => [review, ...prev]);
      setComment('');
      setReviewError('');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Recenzija nije poslana.');
    }
  };

  return (
    <Modal open onClose={() => setSelectedProduct(null)} title={product.name} hideTitle className="detail-panel">
      <div className="detail">
        <div className="detail-media">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={`${product.brand} ${product.name}`} width={900} height={1125} />
          ) : (
            <span className="image-fallback" aria-hidden="true">{product.name.slice(0, 1)}</span>
          )}
          {!available && <span className="tag tag-out">Nema na stanju</span>}
        </div>

        <div className="detail-body">
          <p className="card-brand">{product.brand}</p>
          <p className="detail-name ts-title" aria-hidden="true">{product.name}</p>
          <p className="card-meta">
            <span>{product.concentration}</span>
            <span>{genderLabel[product.gender]}</span>
            {product.ratingCount > 0 && (
              <span className="rating">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                {product.ratingAverage.toFixed(1)} <span className="muted">· {product.ratingCount} recenzija</span>
              </span>
            )}
          </p>

          <p className="detail-desc">{product.description}</p>

          <dl className="notes">
            {(['top', 'heart', 'base'] as const).map((key) => (
              <div key={key}>
                <dt>{noteLabel[key]}</dt>
                <dd>{product.notes[key].join(', ') || '—'}</dd>
              </div>
            ))}
          </dl>

          <div className="detail-buy">
            <div className="detail-vessel" aria-hidden="true">
              {selected && <Vessel ml={selected.volumeMl} type={selected.type} />}
            </div>
            <div className="detail-choose">
              <SizePicker name={`detail-${product._id}`} variants={variants} value={selected} onChange={setSelected} disabled={!available} showPrice />
              {selected && (
                <p className="per-ml">
                  {formatPrice(pricePerMl(selected))} po ml
                  {selected.type === 'original' && selected.stock > 0 && selected.stock <= 5 && <> · još {selected.stock} kom.</>}
                </p>
              )}
            </div>
          </div>

          {!available && (
            <p className="notice">Dekanti se pune iz originalne bočice, pa ih nema dok bočica ponovo ne stigne. Sačuvajte parfem na listu želja.</p>
          )}

          <div className="detail-actions">
            <button type="button" className="btn btn-dark btn-lg" disabled={!available || !selected} onClick={() => selected && addToCart(product, selected)}>
              {available && selected ? `Dodaj u korpu · ${formatPrice(selected.price)}` : 'Nema na stanju'}
            </button>
            <button
              type="button"
              className={`icon-btn wish-lg ${wished ? 'on' : ''}`}
              onClick={() => void toggleWishlist(product._id)}
              aria-pressed={wished}
              aria-label={wished ? 'Ukloni sa liste želja' : 'Sačuvaj na listu želja'}
            >
              <Heart size={20} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>

          <section className="reviews" aria-labelledby="reviews-title">
            <h3 id="reviews-title">Recenzije</h3>
            {user ? (
              <form className="review-form" onSubmit={(e) => { e.preventDefault(); void submitReview(); }}>
                <label className="field">
                  <span>Ocjena</span>
                  <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} od 5</option>)}
                  </select>
                </label>
                <label className="field grow">
                  <span>Vaš utisak</span>
                  <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Kako se miris razvija na koži?" />
                </label>
                <button type="submit" className="btn btn-line">Pošalji</button>
                {reviewError && <p className="form-error" role="alert">{reviewError}</p>}
              </form>
            ) : (
              <p className="muted">
                <button type="button" className="link-btn" onClick={() => setIsAuthModalOpen(true)}>Prijavite se</button> da ostavite recenziju.
              </p>
            )}
            {reviews.slice(0, 4).map((review) => (
              <article className="review" key={review._id}>
                <header>
                  <strong>{review.user.name}</strong>
                  <span className="rating" aria-label={`${review.rating} od 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={13} fill={i < review.rating ? 'currentColor' : 'none'} aria-hidden="true" />
                    ))}
                  </span>
                </header>
                <p>{review.comment}</p>
              </article>
            ))}
            {reviews.length === 0 && <p className="muted">Još nema recenzija za ovaj miris.</p>}
          </section>
        </div>
      </div>
    </Modal>
  );
}
