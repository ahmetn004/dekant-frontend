import type { Product, ProductVariant } from '../types/perfume';

const num = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1234.5 -> "1.234,50 €" (bosanski zapis) */
export const formatPrice = (value: number) => `${num.format(value)} €`;

export const pricePerMl = (v: ProductVariant) => (v.volumeMl > 0 ? v.price / v.volumeMl : 0);

export const minPrice = (p: Product) => {
  const prices = p.variants.filter((v) => v.isActive).map((v) => v.price);
  return prices.length ? Math.min(...prices) : 0;
};

export const genderLabel: Record<Product['gender'], string> = {
  muski: 'Muški',
  zenski: 'Ženski',
  unisex: 'Unisex',
};

export const noteLabel = { top: 'Početne note', heart: 'Srce', base: 'Baza' } as const;

export const sizeLabel = (v: ProductVariant) => (v.type === 'original' ? `Bočica ${v.volumeMl} ml` : `${v.volumeMl} ml`);

export const statusLabel: Record<string, string> = {
  'na cekanju': 'Na čekanju',
  potvrdjeno: 'Potvrđeno',
  poslato: 'Poslato',
  isporuceno: 'Isporučeno',
  otkazano: 'Otkazano',
};

export const FREE_SHIPPING_FROM = 100;
export const SHIPPING_PRICE = 5;
