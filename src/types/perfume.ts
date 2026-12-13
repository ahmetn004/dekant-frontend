export interface ProductVariant {
  _id?: string;
  label: string;          // npr. "Dekant 5ml" ili "Original 100ml"
  type: 'dekant' | 'original';
  volumeMl: number;
  price: number;          // u EUR
  stock: number;
  isActive: boolean;
}

export interface Product {
  _id: string;
  name: string;
  brand: string;
  slug: string;
  description: string;
  gender: 'muski' | 'zenski' | 'unisex';
  concentration: 'EDP' | 'EDT' | 'Parfem' | 'EDC' | 'Ostalo';
  images: string[];
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  isFeatured: boolean;
  isActive: boolean;
  ratingAverage: number;
  ratingCount: number;
  variants: ProductVariant[];
  minPrice?: number;
  inStock?: boolean;
  createdAt?: string;
}

export interface UserProfile {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  isActive?: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface OrderItem {
  product: string;
  variantId: string;
  name: string;
  label: string;
  type: 'dekant' | 'original';
  volumeMl: number;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  items: OrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: 'pouzecem' | 'kartica';
  itemsPrice: number;
  shippingPrice: number;
  totalPrice: number;
  status: 'na cekanju' | 'potvrdjeno' | 'poslato' | 'isporuceno' | 'otkazano';
  note?: string;
  createdAt: string;
}

export interface AdminStats {
  totalOrders: number;
  revenue: number;
  ordersByStatus: Record<string, number>;
  numberOfUsers: number;
  numberOfProducts: number;
  latestOrders: Order[];
  lowStockProducts: { _id: string; name: string; slug: string; totalStock: number }[];
}

export interface Review {
  _id: string;
  product: string;
  user: { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

// Helper: provjerava da li ima cijele bočice na stanju
export const getOriginalVariant = (p: Product): ProductVariant | undefined =>
  p.variants.find((v) => v.type === 'original' && v.isActive);

export const getDecantVariants = (p: Product): ProductVariant[] =>
  p.variants
    .filter((v) => v.type === 'dekant' && v.isActive)
    .sort((a, b) => a.volumeMl - b.volumeMl);

export const isBottleAvailable = (p: Product): boolean => {
  const orig = getOriginalVariant(p);
  return Boolean(orig && orig.stock > 0);
};