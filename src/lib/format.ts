import axios from 'axios';
import type { Gender, HouseType, Order, Product, ProductVariant, ScentFamily } from '../types/perfume';
import { engleski, tr } from './jezik';
import { obaNaziva } from './note';

export const rsd = (iznos: number) => `${Math.round(iznos).toLocaleString(tr('de-DE', 'en-GB'))} RSD`;

export const datum = (vrijeme: string) => {
  const d = new Date(vrijeme);
  if (engleski) return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
};

export const POL: Record<Gender, string> = { muski: tr('Muški', 'Men’s'), zenski: tr('Ženski', 'Women’s'), unisex: tr('Uniseks', 'Unisex') };
export const KUCA: Record<HouseType, string> = { niche: 'Niche', dizajnerski: tr('Dizajnerski', 'Designer'), arapski: tr('Arapski', 'Arabian') };
/** Ključ je vrijednost iz baze, a tekst je ono što se prikazuje. */
export const MIRIS: Record<ScentFamily, string> = {
  Topli: tr('Topli', 'Warm'), Svježi: tr('Svježi', 'Fresh'), Cvjetni: tr('Cvjetni', 'Floral'), Voćni: tr('Voćni', 'Fruity'), Drvenasti: tr('Drvenasti', 'Woody'),
};
export const KONCENTRACIJA: Record<Product['concentration'], string> = {
  EDP: 'eau de parfum', EDT: 'eau de toilette', EDC: 'eau de cologne', Parfem: tr('parfem', 'parfum'), Ostalo: '',
};
export const STATUS: Record<Order['status'], string> = {
  'na cekanju': tr('Na čekanju', 'Pending'), potvrdjeno: tr('Potvrđena', 'Confirmed'), poslato: tr('Poslana', 'Shipped'), isporuceno: tr('Isporučena', 'Delivered'), otkazano: tr('Otkazana', 'Cancelled'),
};
/** Redovan put narudžbe, bez otkazivanja */
export const KORACI: Order['status'][] = ['na cekanju', 'potvrdjeno', 'poslato', 'isporuceno'];

// Iste vrijednosti računa server u orderController.js
export const BESPLATNA_DOSTAVA_OD = 10000;
export const DOSTAVA = 500;

export const kratkaVelicina = (v: ProductVariant) => (v.type === 'original' ? tr(`Boca ${v.volumeMl} ml`, `Bottle ${v.volumeMl} ml`) : `${v.volumeMl} ml`);
export const velicina = (v: Pick<ProductVariant, 'type' | 'volumeMl'>) =>
  v.type === 'original' ? tr(`cijela boca ${v.volumeMl} ml`, `full bottle ${v.volumeMl} ml`) : tr(`dekant ${v.volumeMl} ml`, `${v.volumeMl} ml decant`);
export const brojNarudzbe = (o: Order) => o._id.slice(-6).toUpperCase();
export const komada = (o: Order) => o.items.reduce((a, s) => a + s.quantity, 0);
export const parfema = (n: number) => (n === 1 ? tr('1 parfem', '1 perfume') : tr(`${n} parfema`, `${n} perfumes`));
export const setOd = (n: number) => tr(`Set, ${n} ${n < 5 ? 'dekanta' : 'dekanata'}`, `Set of ${n} decants`);

export const bezKvacica = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/đ/g, 'dj');

export const sadrzi = (p: Product, upit: string) =>
  bezKvacica([p.name, p.brand, ...[...p.notes.top, ...p.notes.heart, ...p.notes.base].map(obaNaziva)].join(' ')).includes(bezKvacica(upit.trim()));

/** Vidljive veličine: dekanti od najmanjeg, pa cijela boca */
export const velicine = (p: Product) =>
  p.variants.filter((v) => v.isActive).sort((a, b) => Number(a.type === 'original') - Number(b.type === 'original') || a.volumeMl - b.volumeMl);

export const LOSA_PRIJAVA = tr('Email ili lozinka nisu tačni.', 'Wrong email or password.');
export const VEC_POSTOJI = tr('Takav zapis već postoji.', 'That record already exists.');

/** Poruke servera. Neke su na engleskom, a neke na bosanskom, pa se prevode u oba smjera. */
const PREVOD: Record<string, string> = {
  'Invalid email or password': LOSA_PRIJAVA,
  'Authentication required': tr('Prijavi se ponovo.', 'Sign in again.'),
  'Current password is incorrect': tr('Trenutna lozinka nije tačna.', 'The current password is wrong.'),
  'Password is too common': tr('Lozinka je previše česta. Izaberi drugu.', 'That password is too common. Choose another one.'),
  'Validation failed': tr('Neki podaci nisu ispravni. Provjeri polja pa pokušaj ponovo.', 'Some details are not valid. Check the fields and try again.'),
  'A record with that value already exists': VEC_POSTOJI,
  'Product not found': tr('Parfem više nije u ponudi.', 'This perfume is no longer available.'),
  'Product variant not found': tr('Ova veličina više nije u ponudi.', 'This size is no longer available.'),
  'Invalid status transition': tr('Narudžba ne može preći u to stanje.', 'The order can’t move to that status.'),
  'You cannot change your own role': tr('Ne možeš promijeniti svoju ulogu.', 'You can’t change your own role.'),
  Forbidden: tr('Za ovo treba admin nalog.', 'This needs an admin account.'),
  ...(engleski && {
    'Isti parfem ne može dva puta u isti set.': 'The same perfume can’t be in one set twice.',
    'Akcija za set se promijenila. Složi set ponovo.': 'The set discount has changed. Build your set again.',
    'Admin nalog ne može da naručuje.': 'An admin account can’t place orders.',
    'Korpa je prazna.': 'Your cart is empty.',
    'Set se slaže samo od dekanata.': 'A set can only contain decants.',
    'Dva praga imaju isti broj parfema.': 'Two tiers have the same number of perfumes.',
    'Za više parfema popust mora biti veći nego za manje.': 'More perfumes must give a bigger discount than fewer.',
    'Slika može imati najviše 2 MB.': 'The image can be at most 2 MB.',
    'Pošalji jednu sliku u polju "image".': 'Send one image.',
    'Slika nije ispravno poslana.': 'The image was not sent correctly.',
    'Slika nije poslana.': 'No image was sent.',
    'Dozvoljene su samo JPEG, PNG i WebP slike.': 'Only JPEG, PNG and WebP images are allowed.',
  }),
};
const prevedi = (poruka: string) => PREVOD[poruka] ?? (engleski ? poruka.replace('Nema dovoljno na stanju:', 'Not enough in stock:') : poruka);

/** Poruka za korisnika: ono što je server odgovorio, a ne tehnički opis zahtjeva. */
export function greska(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return tr('Server ne odgovara. Provjeri vezu pa pokušaj ponovo.', 'The server is not responding. Check your connection and try again.');
    if (err.response.status === 429) return tr('Previše pokušaja. Sačekaj nekoliko minuta.', 'Too many attempts. Wait a few minutes.');
    const poruka = (err.response.data as { message?: string } | undefined)?.message;
    return (poruka && prevedi(poruka)) || tr('Server je vratio grešku. Pokušaj ponovo.', 'The server returned an error. Try again.');
  }
  return err instanceof Error ? err.message : tr('Nešto nije u redu. Pokušaj ponovo.', 'Something went wrong. Try again.');
}

export const maloZaliha = (v: ProductVariant) => v.stock < (v.type === 'original' ? 1 : 5);
