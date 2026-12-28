import { Navigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Prodavnica } from '../components/Prodavnica';

export function WishlistPage() {
  const { user } = useStore();
  if (user?.role === 'admin') return <Navigate to="/katalog" replace />;
  return <Prodavnica samoOmiljeni />;
}
