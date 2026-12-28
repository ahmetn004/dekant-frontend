import axios from 'axios';
import type { Gender, HouseType, Order, OrderItem, Product, ProductVariant, ScentFamily } from '../types/perfume';

export const rsd = (iznos: number) => `${Math.round(iznos).toLocaleString('de-DE')} RSD`;

export const datum = (vrijeme: string) => {
  const d = new Date(vrijeme);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
};

export const POL: Record<Gender, string> = { muski: 'Muški', zenski: 'Ženski', unisex: 'Uniseks' };
export const KUCA: Record<HouseType, string> = { niche: 'Niche', dizajnerski: 'Dizajnerski', arapski: 'Arapski' };
export const MIRISI: ScentFamily[] = ['Topli', 'Svježi', 'Cvjetni', 'Voćni', 'Drvenasti'];
export const KONCENTRACIJA: Record<Product['concentration'], string> = {
  EDP: 'eau de parfum', EDT: 'eau de toilette', EDC: 'eau de cologne', Parfem: 'parfem', Ostalo: '',
};
export const STATUS: Record<Order['status'], string> = {
  'na cekanju': 'Na čekanju', potvrdjeno: 'Potvrđena', poslato: 'Poslana', isporuceno: 'Isporučena', otkazano: 'Otkazana',
};
/** Redovan put narudžbe, bez otkazivanja */
export const KORACI: Order['status'][] = ['na cekanju', 'potvrdjeno', 'poslato', 'isporuceno'];

// Iste vrijednosti računa server u orderController.js
export const BESPLATNA_DOSTAVA_OD = 10000;
export const DOSTAVA = 500;

export const kratkaVelicina = (v: ProductVariant) => (v.type === 'original' ? `Boca ${v.volumeMl} ml` : `${v.volumeMl} ml`);
export const velicina = (v: Pick<ProductVariant, 'type' | 'volumeMl'>) =>
  v.type === 'original' ? `cijela boca ${v.volumeMl} ml` : `dekant ${v.volumeMl} ml`;
export const stavkaTekst = (s: OrderItem) => `${s.name}, ${s.type === 'original' ? 'boca ' : ''}${s.volumeMl} ml × ${s.quantity}${s.setId ? ' (set)' : ''}`;
export const brojNarudzbe = (o: Order) => o._id.slice(-6).toUpperCase();
export const parfema = (n: number) => (n === 1 ? '1 parfem' : `${n} parfema`);

export const bezKvacica = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/đ/g, 'dj');

export const sadrzi = (p: Product, upit: string) =>
  bezKvacica([p.name, p.brand, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' ')).includes(bezKvacica(upit.trim()));

/** Vidljive veličine: dekanti od najmanjeg, pa cijela boca */
export const velicine = (p: Product) =>
  p.variants.filter((v) => v.isActive).sort((a, b) => Number(a.type === 'original') - Number(b.type === 'original') || a.volumeMl - b.volumeMl);

const PREVOD: Record<string, string> = {
  'Invalid email or password': 'Email ili lozinka nisu tačni.',
  'Authentication required': 'Prijavi se ponovo.',
  'Current password is incorrect': 'Trenutna lozinka nije tačna.',
  'Password is too common': 'Lozinka je previše česta. Izaberi drugu.',
  'Validation failed': 'Neki podaci nisu ispravni. Provjeri polja pa pokušaj ponovo.',
  'A record with that value already exists': 'Takav zapis već postoji.',
  'Product not found': 'Parfem više nije u ponudi.',
  'Product variant not found': 'Ova veličina više nije u ponudi.',
  'Invalid status transition': 'Narudžba ne može preći u to stanje.',
  'You cannot change your own role': 'Ne možeš promijeniti svoju ulogu.',
  Forbidden: 'Za ovo treba admin nalog.',
};

/** Poruka za korisnika: ono što je server odgovorio, a ne tehnički opis zahtjeva. */
export function greska(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Server ne odgovara. Provjeri vezu pa pokušaj ponovo.';
    if (err.response.status === 429) return 'Previše pokušaja. Sačekaj nekoliko minuta.';
    const poruka = (err.response.data as { message?: string } | undefined)?.message;
    return (poruka && (PREVOD[poruka] ?? poruka)) || 'Server je vratio grešku. Pokušaj ponovo.';
  }
  return err instanceof Error ? err.message : 'Nešto nije u redu. Pokušaj ponovo.';
}

export const maloZaliha = (v: ProductVariant) => v.stock < (v.type === 'original' ? 1 : 5);
