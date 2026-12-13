import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  isBottleAvailable,
} from '../types/perfume';
import type { CartItem, Product, ProductVariant, UserProfile } from '../types/perfume';
import {
  authApi,
  getAccessToken,
  orderApi,
  productApi,
  wishlistApi,
} from '../services/api';
import { demoProducts } from '../data/products';

interface StoreContextType {
  user: UserProfile | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: { street?: string; city?: string; postalCode?: string; country?: string };
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;

  products: Product[];
  loadingProducts: boolean;
  refreshProducts: () => Promise<void>;

  cart: CartItem[];
  addToCart: (product: Product, variant: ProductVariant) => void;
  removeFromCart: (variantId: string) => void;
  updateCartQty: (variantId: string, qty: number) => void;
  clearCart: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;

  submitOrder: (payload: {
    shippingAddress: {
      fullName: string;
      phone: string;
      street: string;
      city: string;
      postalCode: string;
      country: string;
    };
    paymentMethod: 'pouzecem' | 'kartica';
    note?: string;
  }) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('dekantce_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('dekantce_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const refreshProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await productApi.list({ limit: 50 });
      setProducts(res.items);
    } catch (err) {
      console.error('Greška pri učitavanju parfema:', err);
      setProducts(demoProducts);
    } finally {
      setLoadingProducts(false);
    }
  };

  const refreshUser = async () => {
    try {
      if (!getAccessToken()) {
        setAuthLoading(false);
        return;
      }
      const me = await authApi.getMe();
      setUser(me);
      const wl = await wishlistApi.get();
      setWishlistIds(wl.map((p) => p._id));
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    refreshProducts();
    refreshUser();
  }, []);

  useEffect(() => {
    localStorage.setItem('dekantce_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('dekantce_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Globalni shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsCartOpen(false);
        setSelectedProduct(null);
        setIsAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const login = async (email: string, password: string) => {
    await authApi.login(email, password);
    await refreshUser();
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: { street?: string; city?: string; postalCode?: string; country?: string };
  }) => {
    await authApi.register(payload);
    await login(payload.email, payload.password);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    setWishlistIds([]);
  };

  const addToCart = (product: Product, variant: ProductVariant) => {
    if (!isBottleAvailable(product)) return;
    if (!variant._id) return;

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.variant._id === variant._id);
      if (idx > -1) {
        const updated = [...prev];
        const maxQty = variant.type === 'original' ? Math.min(10, variant.stock) : 10;
        updated[idx].quantity = Math.min(updated[idx].quantity + 1, maxQty);
        return updated;
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variant._id !== variantId));
  };

  const updateCartQty = (variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.variant._id === variantId ? { ...item, quantity: Math.min(10, qty) } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = async (productId: string) => {
    const exists = wishlistIds.includes(productId);
    if (user) {
      const updatedList = exists
        ? await wishlistApi.remove(productId)
        : await wishlistApi.add(productId);
      setWishlistIds(updatedList.map((p) => p._id));
    } else {
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
    }
  };

  const submitOrder = async (payload: {
    shippingAddress: {
      fullName: string;
      phone: string;
      street: string;
      city: string;
      postalCode: string;
      country: string;
    };
    paymentMethod: 'pouzecem' | 'kartica';
    note?: string;
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Potrebna je prijava za završetak narudžbe.');
    }

    await orderApi.create({
      items: cart.map((c) => ({
        product: c.product._id,
        variantId: c.variant._id!,
        quantity: c.quantity,
      })),
      shippingAddress: payload.shippingAddress,
      paymentMethod: payload.paymentMethod,
      note: payload.note,
    });

    clearCart();
    await refreshProducts();
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        login,
        register,
        logout,
        refreshUser,
        products,
        loadingProducts,
        refreshProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        wishlistIds,
        toggleWishlist,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        selectedProduct,
        setSelectedProduct,
        submitOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore mora biti unutar StoreProvider-a');
  return ctx;
};