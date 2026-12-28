import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Order, Product, ProductVariant, SetDiscount, UserProfile } from '../types/perfume';
import { authApi, getAccessToken, orderApi, productApi, setDiscountApi, wishlistApi } from '../services/api';
import { cijenaUSetu, popustZa } from '../lib/set';
import { greska } from '../lib/format';

type RegisterData = Parameters<typeof authApi.register>[0];
type OrderData = Omit<Parameters<typeof orderApi.create>[0], 'items' | 'sets'>;

/** U pregledaču se čuvaju samo ID-evi. Naziv, cijena i zaliha se uvijek uzimaju iz svježe liste parfema. */
interface Part { productId: string; variantId: string }
type StoredLine = (Part & { id: string; qty: number }) | { id: string; parts: Part[] };

export interface Dekant { product: Product; variant: ProductVariant }
export type CartLine =
  | (Dekant & { kind: 'item'; id: string; qty: number; total: number })
  | { kind: 'set'; id: string; parts: Dekant[]; full: number; total: number };

/** Posljednje dodavanje u korpu, za karticu s potvrdom (components/Dodano) */
interface Dodato { id: string; put: number; vidi: boolean; mjesto: HTMLElement }

const CART_KEY = 'dekantce_korpa';
const WISHLIST_KEY = 'dekantce_wishlist';
const MAX_QTY = 10;
const MAX_ITEMS = 20;
const MAX_SETS = 5;

function read<T>(key: string, empty: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? '') as T; } catch { return empty; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* pregledač ne dozvoljava čuvanje */ }
}

function useStoreValue() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [setDiscounts, setSetDiscounts] = useState<SetDiscount[]>([]);
  const [stored, setStored] = useState<StoredLine[]>(() => read(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => read(WISHLIST_KEY, []));
  const [isCartOpen, setCartOpen] = useState(false);
  const [dodato, setDodato] = useState<Dodato | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState({ text: '', visible: false });
  const [lastOrderId, setLastOrderId] = useState('');
  const timer = useRef(0);

  const zatvoriDodato = useCallback(() => setDodato((d) => d && { ...d, vidi: false }), []);
  const premjestiDodato = useCallback(() => setDodato((d) => d && { ...d, mjesto: document.body }), []);
  const potvrdiDodato = (id: string) => {
    setMessage((m) => ({ ...m, visible: false }));
    // sve van otvorenog dijaloga je neaktivno, pa kartica mora biti u njemu da bi se dugme moglo kliknuti
    const mjesto = document.querySelector<HTMLElement>('dialog[open]') ?? document.body;
    setDodato((d) => ({ id, put: (d?.put ?? 0) + 1, vidi: true, mjesto }));
  };
  const setIsCartOpen = (open: boolean) => {
    if (open) zatvoriDodato();
    setCartOpen(open);
  };

  const notify = useCallback((text: string) => {
    zatvoriDodato();
    setMessage({ text, visible: true });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage((m) => ({ ...m, visible: false })), 3200);
  }, [zatvoriDodato]);

  const refreshProducts = useCallback(async () => {
    try {
      setProducts(await productApi.listAll());
      setProductsError('');
    } catch (err) {
      setProductsError(greska(err));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const refreshSetDiscounts = useCallback(async () => {
    try { setSetDiscounts(await setDiscountApi.list()); } catch { /* bez popusta se slagač seta ne prikazuje */ }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      if (!getAccessToken()) return;
      const me = await authApi.getMe();
      setUser(me);
      setWishlistIds(me.role === 'admin' ? [] : (await wishlistApi.get()).map((p) => p._id));
    } catch {
      if (!getAccessToken()) setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
    void refreshSetDiscounts();
    void refreshUser();
  }, [refreshProducts, refreshSetDiscounts, refreshUser]);

  useEffect(() => write(CART_KEY, stored), [stored]);
  useEffect(() => write(WISHLIST_KEY, wishlistIds), [wishlistIds]);

  // Ctrl+K otvara pretragu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Stavka čiji je parfem ili veličina uklonjena iz ponude ispada iz korpe.
  const cart = useMemo<CartLine[]>(() => {
    const find = ({ productId, variantId }: Part): Dekant | null => {
      const product = products.find((p) => p._id === productId);
      const variant = product?.variants.find((v) => v._id === variantId && v.isActive);
      return product && variant ? { product, variant } : null;
    };
    return stored.flatMap((line): CartLine[] => {
      if ('parts' in line) {
        const parts = line.parts.map(find).filter((d) => d !== null);
        if (parts.length !== line.parts.length) return [];
        const percent = popustZa(setDiscounts, parts.length);
        return [{
          kind: 'set', id: line.id, parts,
          full: parts.reduce((a, d) => a + d.variant.price, 0),
          total: parts.reduce((a, d) => a + cijenaUSetu(d.variant.price, percent), 0),
        }];
      }
      const found = find(line);
      return found ? [{ kind: 'item', id: line.id, ...found, qty: line.qty, total: found.variant.price * line.qty }] : [];
    });
  }, [stored, products, setDiscounts]);

  const cartTotal = cart.reduce((a, l) => a + l.total, 0);
  const cartCount = cart.reduce((a, l) => a + (l.kind === 'set' ? l.parts.length : l.qty), 0);

  /** Koliko se još komada može dodati, kad se odbije ono što je već u korpi */
  const available = (variant: ProductVariant) =>
    variant.stock - cart.reduce((a, l) => a + (l.kind === 'set'
      ? l.parts.filter((d) => d.variant._id === variant._id).length
      : l.variant._id === variant._id ? l.qty : 0), 0);

  const addToCart = (product: Product, variant: ProductVariant): boolean => {
    const line = cart.find((l) => l.kind === 'item' && l.variant._id === variant._id);
    if (available(variant) < 1) {
      notify(variant.stock ? `Na stanju je još ${variant.stock} kom.` : 'Ova veličina nije na stanju.');
      return false;
    }
    if (line?.kind === 'item') {
      if (line.qty >= MAX_QTY) { notify(`Najviše ${MAX_QTY} komada iste veličine po narudžbi.`); return false; }
      setStored((prev) => prev.map((l) => (l.id === line.id && 'qty' in l ? { ...l, qty: l.qty + 1 } : l)));
    } else {
      if (cart.filter((l) => l.kind === 'item').length >= MAX_ITEMS) { notify(`U jednu narudžbu staje najviše ${MAX_ITEMS} različitih stavki.`); return false; }
      setStored((prev) => [...prev, { id: variant._id!, productId: product._id, variantId: variant._id!, qty: 1 }]);
    }
    potvrdiDodato(variant._id!);
    return true;
  };

  const addSet = (parts: Dekant[]): boolean => {
    if (cart.filter((l) => l.kind === 'set').length >= MAX_SETS) { notify(`U jednu narudžbu staje najviše ${MAX_SETS} setova.`); return false; }
    const id = `set-${Date.now().toString(36)}`;
    setStored((prev) => [...prev, {
      id,
      parts: parts.map((d) => ({ productId: d.product._id, variantId: d.variant._id! })),
    }]);
    potvrdiDodato(id);
    return true;
  };

  const removeLine = (id: string) => setStored((prev) => prev.filter((l) => l.id !== id));
  const setQty = (id: string, qty: number) =>
    qty < 1 ? removeLine(id) : setStored((prev) => prev.map((l) => (l.id === id && 'qty' in l ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));

  /** Vraća ulogu prijavljenog. */
  const login = async (email: string, password: string) => {
    const { role } = await authApi.login(email, password);
    // ono što je gost označio prije prijave prelazi na nalog, osim kod admina koji nema omiljene
    if (role !== 'admin') await Promise.allSettled(wishlistIds.map((id) => wishlistApi.add(id)));
    await refreshUser();
    return role;
  };
  const register = async (payload: RegisterData) => {
    await authApi.register(payload);
    await login(payload.email, payload.password);
  };
  const logout = async () => {
    try { await authApi.logout(); } catch { /* token je svakako obrisan iz pregledača */ }
    setUser(null);
    setWishlistIds([]);
  };

  const toggleWishlist = async (productId: string) => {
    const had = wishlistIds.includes(productId);
    const change = (add: boolean) => setWishlistIds((prev) => (add ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)));
    change(!had);
    if (!user) return;
    try {
      await (had ? wishlistApi.remove(productId) : wishlistApi.add(productId));
    } catch (err) {
      change(had);
      notify(greska(err));
    }
  };

  const submitOrder = async (payload: OrderData): Promise<Order> => {
    const order = await orderApi.create({
      ...payload,
      items: cart.flatMap((l) => (l.kind === 'item' ? [{ product: l.product._id, variantId: l.variant._id!, quantity: l.qty }] : [])),
      sets: cart.flatMap((l) => (l.kind === 'set' ? [l.parts.map((d) => ({ product: d.product._id, variantId: d.variant._id! }))] : [])),
    });
    setStored([]);
    setLastOrderId(order._id);
    void refreshProducts();
    return order;
  };

  return {
    user, authLoading, login, register, logout, refreshUser,
    products, loadingProducts, productsError, refreshProducts,
    setDiscounts, refreshSetDiscounts,
    cart, cartTotal, cartCount, available, addToCart, addSet, removeLine, setQty, submitOrder, lastOrderId,
    wishlistIds, toggleWishlist,
    // Admin ne kupuje: nema korpu, set ni omiljene. Dok se ne zna ko je prijavljen nije ni jedno ni drugo,
    // pa se ta dugmad još ne vide i adminu ne bljesnu pri učitavanju.
    jeAdmin: user?.role === 'admin',
    jeKupac: user ? user.role !== 'admin' : !authLoading,
    isCartOpen, setIsCartOpen, isSearchOpen, setIsSearchOpen,
    selectedProduct: products.find((p) => p._id === selectedId) ?? null,
    setSelectedProduct: (p: Product | null) => setSelectedId(p?._id ?? null),
    message, notify, dodato, zatvoriDodato, premjestiDodato,
  };
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => (
  <StoreContext.Provider value={useStoreValue()}>{children}</StoreContext.Provider>
);

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore mora biti unutar StoreProvider-a');
  return ctx;
};
