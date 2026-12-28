import type { Product } from '../types/perfume';
import type { ScenaParfem } from '../scena/scena';
import { API_ORIGIN } from '../services/api';
import { bezKvacica } from './format';

// Parfemi koji imaju izrezanu bočicu (img/<ključ>.webp) i gotove slike dekanata (img/dekant/<ključ>-5.webp).
// Prepoznaju se po nazivu, pa rade i kad ih admin obriše i doda ponovo.
const MODELI: Record<string, { naziv: string; boja: string; tecnost: string }> = {
  angels: { naziv: 'Angels’ Share', boja: '#d98a34', tecnost: '#c4680f' },
  baccarat: { naziv: 'Baccarat Rouge 540', boja: '#c22c3c', tecnost: '#d99a4a' },
  asad: { naziv: 'Asad', boja: '#d6a04a', tecnost: '#c4781c' },
  jadore: { naziv: 'J’adore', boja: '#e8a83e', tecnost: '#e0922a' },
  naxos: { naziv: 'Naxos', boja: '#d9b23c', tecnost: '#c9971c' },
  aventus: { naziv: 'Aventus', boja: '#8fa39a', tecnost: '#cfc88a' },
  sauvage: { naziv: 'Sauvage', boja: '#3a78bd', tecnost: '#5f93bd' },
  phantom: { naziv: 'Black Phantom', boja: '#b08a4e', tecnost: '#b79a3a' },
  khamrah: { naziv: 'Khamrah', boja: '#dc7424', tecnost: '#c25a0c' },
  silver: { naziv: 'Silver Mountain Water', boja: '#b9cbdc', tecnost: '#d3dccb' },
  padrino: { naziv: 'Il Padrino', boja: '#a8482c', tecnost: '#a4481a' },
  aqua: { naziv: 'Aqua Universalis', boja: '#a9bcc8', tecnost: '#dcdcc4' },
  bois: { naziv: 'Bois Doré', boja: '#b8743f', tecnost: '#c4822c' },
};
const kljuc = (naziv: string) => bezKvacica(naziv).replace(/[^a-z0-9]/g, '');
const PO_NAZIVU = new Map(Object.entries(MODELI).map(([slug, m]) => [kljuc(m.naziv), slug]));

const model = (p: Pick<Product, 'name'>) => PO_NAZIVU.get(kljuc(p.name));

/** Fotografija parfema: iz baze, ili stari URL. */
export const foto = (p: Product) => (p.imageUrl?.startsWith('/api/') ? API_ORIGIN + p.imageUrl : p.imageUrl) || undefined;

/** Izrezana bočica, ako postoji */
export const izrez = (p: Pick<Product, 'name'>) => { const m = model(p); return m && `/img/${m}.webp`; };

/** Oblik koji koristi 3D scena */
export const zaScenu = (p: Product): ScenaParfem => ({
  slug: model(p) ?? p.slug, naziv: p.name, boja: p.accentColor, tecnost: p.liquidColor, slika: foto(p),
});

/** Gotova slika dekanta. Vrijedi samo dok su naziv i boje isti kao na njoj. */
export function gotovDekant(p: Product, ml: number): string | null {
  const slug = model(p), m = slug && MODELI[slug];
  if (!m || (ml !== 5 && ml !== 10)) return null;
  return m.naziv === p.name && m.boja === p.accentColor && m.tecnost === p.liquidColor ? `/img/dekant/${slug}-${ml}.webp` : null;
}
