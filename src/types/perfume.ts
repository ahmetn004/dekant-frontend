export interface ProductVariant {
  _id?: string;
  label: string;          // npr. "Dekant 5ml" ili "Original 100ml"
  type: 'dekant' | 'original';
  volumeMl: number;
  price: number;          // u RSD
  stock: number;
  isActive: boolean;
}

export type Gender = 'muski' | 'zenski' | 'unisex';
export type HouseType = 'niche' | 'dizajnerski' | 'arapski';
export type ScentFamily = 'Topli' | 'Svježi' | 'Cvjetni' | 'Voćni' | 'Drvenasti';

export interface Product {
  _id: string;
  name: string;
  brand: string;
  slug: string;
  description: string;
  gender: Gender;
  concentration: 'EDP' | 'EDT' | 'Parfem' | 'EDC' | 'Ostalo';
  houseType: HouseType;
  scentFamily: ScentFamily;
  accentColor: string;
  liquidColor: string;
  /** Adresa slike: iz baze (/api/images/:id) ili stari URL */
  imageUrl?: string | null;
  images?: string[];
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

export interface OrderItem {
  product: string;
  variantId: string;
  name: string;
  label: string;
  type: 'dekant' | 'original';
  volumeMl: number;
  price: number;
  quantity: number;
  /** Stavke istog seta imaju istu oznaku */
  setId?: string;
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
  isPaid?: boolean;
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

export interface SetDiscount {
  minItems: number;
  percent: number;
}
