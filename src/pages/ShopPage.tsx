import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { productApi } from '../services/api';

export function ShopPage() {
  const { products } = useStore();
  const [brands, setBrands] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [gender, setGender] = useState('');
  const [concentration, setConcentration] = useState('');
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState(250);
  const [sort, setSort] = useState('rating');
  useEffect(() => { void productApi.getBrands().then(setBrands).catch(() => setBrands([...new Set(products.map((p) => p.brand))])); }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.notes.top.join(' ')}`.toLowerCase();
      const original = p.variants.find((v) => v.type === 'original');
      return (!search || hay.includes(search.toLowerCase())) &&
        (!brand || p.brand === brand) &&
        (!gender || p.gender === gender) &&
        (!concentration || p.concentration === concentration) &&
        (!inStock || Boolean(original && original.stock > 0)) &&
        p.variants.some((v) => v.price <= maxPrice);
    });
    if (sort === 'price-low') list = [...list].sort((a, b) => Math.min(...a.variants.map((v) => v.price)) - Math.min(...b.variants.map((v) => v.price)));
    if (sort === 'price-high') list = [...list].sort((a, b) => Math.max(...b.variants.map((v) => v.price)) - Math.max(...a.variants.map((v) => v.price)));
    if (sort === 'rating') list = [...list].sort((a, b) => b.ratingAverage - a.ratingAverage);
    return list;
  }, [products, search, brand, gender, concentration, inStock, maxPrice, sort]);

  return (
    <main className="shop-page">
      <aside className="filters">
        <div className="filter-title"><h2>Filteri</h2><SlidersHorizontal size={18} /></div>
        <label>Pretraga<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Naziv ili nota" /></label>
        <label>Brend<select value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">Svi brendovi</option>{brands.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label>Pol<select value={gender} onChange={(e) => setGender(e.target.value)}><option value="">Sve</option><option value="muski">Muški</option><option value="zenski">Ženski</option><option value="unisex">Unisex</option></select></label>
        <label>Koncentracija<select value={concentration} onChange={(e) => setConcentration(e.target.value)}><option value="">Sve</option>{['EDP', 'EDT', 'Parfem', 'EDC', 'Ostalo'].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> Samo na stanju</label>
        <label>Cijena do <strong>€ {maxPrice}</strong><input type="range" min="5" max="250" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /></label>
        <button className="clear-filters" onClick={() => { setSearch(''); setBrand(''); setGender(''); setConcentration(''); setInStock(false); setMaxPrice(250); }}>Očisti filtere</button>
      </aside>
      <section className="shop-results">
        <div className="shop-toolbar"><div><p className="eyebrow">KOLEKCIJA</p><h1>Katalog parfema</h1></div><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="rating">Najbolje ocijenjeno</option><option value="price-low">Cijena: niska → visoka</option><option value="price-high">Cijena: visoka → niska</option></select></div>
        <p className="result-count">{filtered.length} proizvoda</p>
        <div className="product-grid shop-grid">{filtered.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        {filtered.length === 0 && <div className="empty-state">Nema parfema koji odgovaraju odabranim filterima.</div>}
      </section>
    </main>
  );
}
