import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, setSelectedProduct } = useStore();
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((p) =>
      [p.name, p.brand, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' ').toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query, products]);

  useEffect(() => { if (isSearchOpen) setQuery(''); }, [isSearchOpen]);
  if (!isSearchOpen) return null;

  return (
    <div className="modal-backdrop search-backdrop" onMouseDown={() => setIsSearchOpen(false)}>
      <div className="search-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="search-input">
          <Search size={20} />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Naziv, brend ili mirisna nota..." />
          <button onClick={() => setIsSearchOpen(false)}><X size={18} /></button>
        </div>
        <div className="search-results">
          {results.map((p) => (
            <button key={p._id} onClick={() => { setIsSearchOpen(false); setSelectedProduct(p); }}>
              {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <span className="mini-placeholder">D</span>}
              <span><small>{p.brand}</small><strong>{p.name}</strong></span>
              <em>€ {Math.min(...p.variants.map((v) => v.price)).toFixed(2)}</em>
            </button>
          ))}
          {results.length === 0 && <p className="empty-state">Nema rezultata za „{query}”.</p>}
        </div>
      </div>
    </div>
  );
}
