import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { wishlistIds, products } = useStore();
  const wished = products.filter((p) => wishlistIds.includes(p._id));
  return (
    <main className="profile-page">
      <div className="page-heading"><p className="eyebrow">SAČUVANA LJEPOTICA</p><h1>Lista želja</h1></div>
      {wished.length ? <div className="product-grid wishlist-grid">{wished.map((p) => <ProductCard key={p._id} product={p} />)}</div> : <div className="empty-page"><Heart size={34} /><h2>Vaša lista želja je prazna</h2><p>Dodajte parfeme koje želite zapamtiti.</p></div>}
    </main>
  );
}
