import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatPrice, minPrice } from '../lib/format';
import { Modal } from './Modal';

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, setSelectedProduct } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter((p) => [p.name, p.brand, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' ').toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, products]);

  useEffect(() => { if (isSearchOpen) setQuery(''); }, [isSearchOpen]);

  return (
    <Modal open={isSearchOpen} onClose={() => setIsSearchOpen(false)} title="Pretraga" hideTitle variant="top" className="search-panel">
      <label className="search-field">
        <Search size={20} aria-hidden="true" />
        <span className="sr-only">Pretraži parfeme</span>
        <input
          data-autofocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Naziv, brend ili nota, npr. oud"
          aria-controls="search-results"
        />
      </label>
      <p className="search-caption" aria-live="polite">
        {query.trim() ? `${results.length} rezultata` : 'Iz kataloga'}
      </p>
      <ul id="search-results" className="search-results">
        {results.map((p) => (
          <li key={p._id}>
            <button type="button" onClick={() => { setIsSearchOpen(false); setSelectedProduct(p); }}>
              {p.images?.[0]
                ? <img src={p.images[0]} alt="" width={48} height={60} loading="lazy" />
                : <span className="image-fallback sm" aria-hidden="true">{p.name.slice(0, 1)}</span>}
              <span className="search-name">
                <span className="card-brand">{p.brand}</span>
                <strong>{p.name}</strong>
              </span>
              <span className="search-price">od {formatPrice(minPrice(p))}</span>
            </button>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className="empty-note">Ništa za „{query}”. Probajte notu, npr. ruža ili vanilija.</p>}
    </Modal>
  );
}
