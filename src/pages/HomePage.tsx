import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck, PackageOpen, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const { products } = useStore();
  const navigate = useNavigate();
  const featured = products.filter((p) => p.isFeatured).slice(0, 3);
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (featured.length < 2) return;
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % featured.length), 6000);
    return () => window.clearInterval(timer);
  }, [featured.length]);
  const current = featured[slide] ?? featured[0];

  return (
    <main>
      <section className="hero-section">
        {current?.images?.[0] && <img className="hero-image" src={current.images[0]} alt="" />}
        <div className="hero-overlay" />
        <div className="hero-index">{String(slide + 1).padStart(2, '0')} / {String(Math.max(featured.length, 3)).padStart(2, '0')}</div>
        <div className="hero-copy">
          <p className="eyebrow">UMJETNOST OTKRIVANJA</p>
          <h1>Otkrij svoj sljedeći<br /><em>prepoznatljivi miris.</em></h1>
          <p className="hero-lead">Autentični dizajnerski, niche i arapski parfemi — u militražama stvorenim za otkrivanje.</p>
          <div className="hero-buttons">
            <button className="primary" onClick={() => navigate('/savjetnik')}>Pronađi moj miris <span>✨</span></button>
            <button className="secondary" onClick={() => navigate('/katalog')}>Istraži katalog <ArrowRight size={16} /></button>
          </div>
        </div>
        {featured.length > 1 && <div className="hero-dots">{featured.map((p, i) => <button key={p._id} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} aria-label={`Slajd ${i + 1}`} />)}</div>}
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">PAŽLJIVO IZABRANO</p><h2>Istaknuti parfemi</h2></div><button onClick={() => navigate('/katalog')}>Pogledaj sve <ArrowRight size={16} /></button></div>
        <div className="product-grid">{featured.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      </section>
      <section className="content-section latest-section">
        <div className="section-heading"><div><p className="eyebrow">NOVO U KOLEKCIJI</p><h2>Najnoviji mirisi</h2></div></div>
        <div className="product-grid">{products.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}</div>
      </section>
      <section className="trust-section">
        <article><ShieldCheck /><div><h3>100% autentično</h3><p>Originalne bočice i pažljivo pripremljeni dekanti.</p></div></article>
        <article><PackageOpen /><div><h3>Pristupačno otkrivanje</h3><p>Probajte ekskluzivne mirise bez kupovine pune bočice.</p></div></article>
        <article><Truck /><div><h3>Brza dostava</h3><p>Pažljivo pakujemo i dostavljamo u roku 2–4 radna dana.</p></div></article>
      </section>
    </main>
  );
}
