import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { wishlistIds, products } = useStore();
  const wished = products.filter((p) => wishlistIds.includes(p._id));
  return (
    <main id="main" className="page">
      <header className="page-head">
        <h1 className="ts-title">Lista želja</h1>
        <p className="muted">{wished.length ? `${wished.length} sačuvanih parfema` : 'Parfemi koje želite probati kasnije.'}</p>
      </header>
      {wished.length ? (
        <div className="grid-products">{wished.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      ) : (
        <div className="empty-block">
          <p className="ts-title big">Još ništa niste sačuvali.</p>
          <p className="muted">Dodirnite srce na parfemu u katalogu i pojavit će se ovdje.</p>
          <Link to="/katalog" className="btn btn-dark">Otvori katalog</Link>
        </div>
      )}
    </main>
  );
}
