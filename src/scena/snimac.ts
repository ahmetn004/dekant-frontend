// Slika dekanta za slagač seta i korpu. Snima je 3D scena dok radi, a snimci ostaju i kad se scena ugasi.
import type { Scena, ScenaParfem } from './scena';

const snimci = new Map<string, string>();
const slusaci = new Set<() => void>();
let snimi: Scena['snimi'] | null = null;

export function postaviSnimac(f: Scena['snimi'] | null) {
  snimi = f;
  if (f) slusaci.forEach((s) => s());
}

export function pratiSnimac(f: () => void) {
  slusaci.add(f);
  return () => { slusaci.delete(f); };
}

export function snimak(p: ScenaParfem, ml: number): string | null {
  const kljuc = [p.naziv, p.boja, p.tecnost, ml].join('|');
  const ima = snimci.get(kljuc);
  if (ima || !snimi || (ml !== 5 && ml !== 10)) return ima ?? null;
  try {
    const slika = snimi(p, ml);
    snimci.set(kljuc, slika);
    return slika;
  } catch {
    return null;
  }
}
