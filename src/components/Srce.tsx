import type { Product } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { tr } from '../lib/jezik';

export const SRCE = 'M12 20.300s-7.600-4.700-9.200-9.500C1.700 7.200 4 4.300 7.100 4.300c2.100 0 3.800 1.100 4.900 3 1.100-1.900 2.800-3 4.900-3 3.100 0 5.400 2.900 4.300 6.500-1.600 4.800-9.200 9.500-9.200 9.500z';

export function Srce({ product }: { product: Product }) {
  const { wishlistIds, toggleWishlist, jeKupac } = useStore();
  if (!jeKupac) return null;
  return (
    <button
      type="button" className="srce" aria-pressed={wishlistIds.includes(product._id)}
      aria-label={`${tr('Omiljeni', 'Favourite')}, ${product.name}`} onClick={() => void toggleWishlist(product._id)}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={SRCE} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
    </button>
  );
}
