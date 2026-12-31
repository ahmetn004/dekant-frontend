import axios from 'axios';
import type { AdminStats, Order, Product, ProductVariant, Review, SetDiscount, UserProfile } from '../types/perfume';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/** Adresa servera bez /api, za slike iz baze */
export const API_ORIGIN = new URL(API_URL, window.location.href).origin;

let accessToken: string | null = localStorage.getItem('dekantce_access_token');

export const setAccessToken = (token: string | null) => {
  accessToken = token;
  if (token) {
    localStorage.setItem('dekantce_access_token', token);
  } else {
    localStorage.removeItem('dekantce_access_token');
  }
};

export const getAccessToken = () => accessToken;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Neophodno zbog httpOnly refreshToken cookie-ja na /api/auth
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Automatsko obnavljanje accessToken-a na 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else if (token) prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data.accessToken;
        setAccessToken(newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        setAccessToken(null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

// --- AUTH SERVIS ---
export const authApi = {
  async login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.data.accessToken);
    return data.data.user as UserProfile;
  },
  async register(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: { street?: string; city?: string; postalCode?: string; country?: string };
  }) {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
    }
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data as UserProfile;
  },
  async updateMe(payload: {
    name?: string;
    phone?: string;
    address?: { street?: string; city?: string; postalCode?: string; country?: string };
  }) {
    const { data } = await api.put('/auth/me', payload);
    return data.data as UserProfile;
  },
  async changePassword(currentPassword: string, newPassword: string) {
    const { data } = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return data.data;
  },
};

// --- PRODUCTS SERVIS ---
export const productApi = {
  async list(params?: Record<string, string | number | boolean>) {
    const { data, headers } = await api.get('/products', { params });
    return {
      /** Vercel je dao sačuvan odgovor, a svjež tek traži od servera. */
      stara: headers['x-vercel-cache'] === 'STALE',
      items: data.data as Product[],
      total: data.total as number,
      page: data.page as number,
      pages: data.pages as number,
    };
  },
  /** Svi vidljivi parfemi. Server šalje najviše 50 odjednom. */
  async listAll() {
    const first = await productApi.list({ limit: 50 });
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) => productApi.list({ limit: 50, page: i + 2 }))
    );
    const strane = [first, ...rest];
    return { items: strane.flatMap((page) => page.items), stara: strane.some((page) => page.stara) };
  },
  async getBrands() {
    const { data } = await api.get('/products/brands');
    return data.data as string[];
  },
  async getOne(idOrSlug: string) {
    const { data } = await api.get(`/products/${idOrSlug}`);
    return data.data as Product;
  },
  async create(payload: Partial<Product>) {
    const { data } = await api.post('/products', payload);
    return data.data as Product;
  },
  async update(id: string, payload: Partial<Product>) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data.data as Product;
  },
  async remove(id: string) {
    await api.delete(`/products/${id}`);
  },
  async updateVariant(id: string, variantId: string, patch: Partial<ProductVariant>) {
    const { data } = await api.put(`/products/${id}/variants/${variantId}`, patch);
    return data.data as Product;
  },
  async setImage(id: string, image: Blob) {
    const form = new FormData();
    form.append('image', image, 'slika');
    const { data } = await api.post(`/products/${id}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data as Product;
  },
};

// --- POPUST ZA SET ---
export const setDiscountApi = {
  async list() {
    const { data } = await api.get('/set-discounts');
    return data.data as SetDiscount[];
  },
  async save(tiers: SetDiscount[]) {
    const { data } = await api.put('/admin/set-discounts', { tiers });
    return data.data as SetDiscount[];
  },
};

// --- WISHLIST SERVIS ---
export const wishlistApi = {
  async get() {
    const { data } = await api.get('/wishlist');
    return data.data as Product[];
  },
  async add(productId: string) {
    const { data } = await api.post(`/wishlist/${productId}`);
    return data.data as Product[];
  },
  async remove(productId: string) {
    const { data } = await api.delete(`/wishlist/${productId}`);
    return data.data as Product[];
  },
};

// --- ORDERS SERVIS ---
export const orderApi = {
  async create(payload: {
    items: { product: string; variantId: string; quantity: number }[];
    sets?: { product: string; variantId: string }[][];
    shippingAddress: {
      fullName: string;
      phone: string;
      street: string;
      city: string;
      postalCode: string;
      country: string;
    };
    paymentMethod: 'pouzecem';
    note?: string;
  }) {
    const { data } = await api.post('/orders', payload);
    return data.data as Order;
  },
  async myOrders() {
    const { data } = await api.get('/orders/my');
    return data.data as Order[];
  },
  async listAll(status?: string) {
    const { data } = await api.get('/orders', { params: status ? { status } : {} });
    return data.data as Order[];
  },
  async setPaid(id: string, isPaid: boolean) {
    const { data } = await api.put(`/orders/${id}/payment`, { isPaid });
    return data.data as Order;
  },
  async updateStatus(id: string, status: Order['status']) {
    const { data } = await api.put(`/orders/${id}/status`, { status });
    return data.data as Order;
  },
};

// --- REVIEWS SERVIS ---
export const reviewApi = {
  async list(productId: string) {
    const { data } = await api.get(`/products/${productId}/reviews`);
    return data.data as Review[];
  },
  async create(productId: string, rating: number, comment: string) {
    const { data } = await api.post(`/products/${productId}/reviews`, { rating, comment });
    return data.data as Review;
  },
  async remove(reviewId: string) {
    await api.delete(`/reviews/${reviewId}`);
  },
};

// --- ADMIN SERVIS ---
export const adminApi = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data.data as AdminStats;
  },
  /** I sakriveni parfemi */
  async listProducts() {
    const { data } = await api.get('/admin/products');
    return data.data as Product[];
  },
  async listUsers(search?: string) {
    const { data } = await api.get('/users', { params: search ? { search } : {} });
    return data.data as UserProfile[];
  },
  async updateUserRole(id: string, role: 'user' | 'admin') {
    const { data } = await api.put(`/users/${id}/role`, { role });
    return data.data as UserProfile;
  },
  async updateUserActive(id: string, isActive: boolean) {
    const { data } = await api.put(`/users/${id}/active`, { isActive });
    return data.data as UserProfile;
  },
};