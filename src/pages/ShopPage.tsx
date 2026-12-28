import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { productApi } from '../services/api';
import { minPrice } from '../lib/format';

const GENDERS = [
  { value: '', label: 'Svi' },
  { value: 'zenski', label: 'Ženski' },
  { value: 'muski', label: 'Muški' },
  { value: 'unisex', label: 'Unisex' },
];
const CONCENTRATIONS = ['EDP', 'EDT', 'Parfem', 'EDC', 'Ostalo'];
const PRICE_MAX = 250;

export function ShopPage() {
  const { products, loadingProducts } = useStore();
  const [brands, setBrands] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [gender, setGender] = useState('');
  const [concentration, setConcentration] = useState('');
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [sort, setSort] = useState('rating');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    void productApi.getBrands().then(setBrands).catch(() => setBrands([...new Set(products.map((p) => p.brand))]));
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const hay = [p.name, p.brand, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' ').toLowerCase();
      const original = p.variants.find((v) => v.type === 'original');
      return (!q || hay.includes(q)) &&
        (!brand || p.brand === brand) &&
        (!gender || p.gender === gender) &&
        (!concentration || p.concentration === concentration) &&
        (!inStock || Boolean(original && original.stock > 0)) &&
        p.variants.some((v) => v.price <= maxPrice);
    });
    if (sort === 'price-low') list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === 'price-high') list = [...list].sort((a, b) => Math.max(...b.variants.map((v) => v.price)) - Math.max(...a.variants.map((v) => v.price)));
    if (sort === 'rating') list = [...list].sort((a, b) => b.ratingAverage - a.ratingAverage);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'bs'));
    return list;
  }, [products, search, brand, gender, concentration, inStock, maxPrice, sort]);

  const active = [
    brand && { label: brand, clear: () => setBrand('') },
    gender && { label: GENDERS.find((g) => g.value === gender)?.label ?? gender, clear: () => setGender('') },
    concentration && { label: concentration, clear: () => setConcentration('') },
    inStock && { label: 'Na stanju', clear: () => setInStock(false) },
    maxPrice < PRICE_MAX && { label: `Do ${maxPrice} €`, clear: () => setMaxPrice(PRICE_MAX) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const clearAll = () => { setSearch(''); setBrand(''); setGender(''); setConcentration(''); setInStock(false); setMaxPrice(PRICE_MAX); };

  return (
    <main id="main" className="shop">
      <header className="page-head">
        <h1 className="ts-title">Katalog</h1>
        <p className="muted">Svaki parfem u dekantu od 2, 5 ili 10 ml, i kao originalna bočica.</p>
      </header>

      <div className="shop-bar">
        <label className="field search-inline">
          <span className="sr-only">Pretraga kataloga</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Naziv, brend ili nota" />
        </label>
        <button
          type="button"
          className="btn btn-line filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filters"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" /> Filteri{active.length ? ` (${active.length})` : ''}
        </button>
        <label className="field sort">
          <span className="sr-only">Redoslijed</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rating">Redoslijed: najbolje ocijenjeno</option>
            <option value="price-low">Najniža cijena</option>
            <option value="price-high">Najviša cijena</option>
            <option value="name">Po nazivu</option>
          </select>
        </label>
      </div>

      <div className="shop-layout">
        <aside id="filters" className={`filters ${filtersOpen ? 'open' : ''}`} aria-label="Filteri">
          <fieldset className="filter-group">
            <legend>Za koga</legend>
            <div className="chips">
              {GENDERS.map((g) => (
                <label key={g.value} className={`chip ${gender === g.value ? 'checked' : ''}`}>
                  <input type="radio" name="gender" checked={gender === g.value} onChange={() => setGender(g.value)} />
                  {g.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span>Brend</span>
            <select value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">Svi brendovi</option>
              {brands.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>

          <label className="field">
            <span>Koncentracija</span>
            <select value={concentration} onChange={(e) => setConcentration(e.target.value)}>
              <option value="">Sve</option>
              {CONCENTRATIONS.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>

          <label className="field">
            <span className="range-label">Cijena do <output>{maxPrice} €</output></span>
            <input aria-label="Najviša cijena u eurima" type="range" min={5} max={PRICE_MAX} step={5} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
          </label>

          <label className="check">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            <span>Samo ono što je na stanju</span>
          </label>

          <button type="button" className="link-btn" onClick={clearAll}>Poništi filtere</button>
        </aside>

        <section className="shop-results" aria-labelledby="results-count">
          <div className="results-head">
            <p id="results-count" aria-live="polite"><strong>{filtered.length}</strong> {filtered.length === 1 ? 'parfem' : 'parfema'}</p>
            {active.length > 0 && (
              <ul className="active-filters" aria-label="Aktivni filteri">
                {active.map((a) => (
                  <li key={a.label}>
                    <button type="button" className="chip checked" onClick={a.clear} aria-label={`Ukloni filter ${a.label}`}>
                      {a.label} <X size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {loadingProducts && !products.length ? (
            <div className="grid-products" aria-busy="true">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : filtered.length ? (
            <div className="grid-products">
              {filtered.map((p, i) => <ProductCard key={p._id} product={p} priority={i < 3} />)}
            </div>
          ) : (
            <div className="empty-block">
              <p className="ts-title big">Nijedan parfem ne odgovara filterima.</p>
              <button type="button" className="btn btn-line" onClick={clearAll}>Poništi filtere</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
