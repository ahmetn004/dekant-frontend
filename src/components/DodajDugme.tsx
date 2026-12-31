import { useEffect, useRef, useState } from 'react';
import type { Product, ProductVariant } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { leti } from '../lib/pokret';
import { tr } from '../lib/jezik';

interface Props { product: Product; variant: ProductVariant; klasa: string; tekst: string; opis?: string; naDodano?: () => void }

export function DodajDugme({ product, variant, klasa, tekst, opis, naDodano }: Props) {
  const { addToCart, jeAdmin, jeKupac } = useStore();
  const [dodano, setDodano] = useState(false);
  const tajmer = useRef(0);
  useEffect(() => () => clearTimeout(tajmer.current), []);
  if (jeAdmin) return null;
  return (
    <button
      type="button" className={klasa} style={{ visibility: jeKupac ? undefined : 'hidden' }} aria-label={opis}
      onClick={(e) => {
        naDodano?.();
        if (!addToCart(product, variant)) return;
        leti(e.currentTarget);
        setDodano(true);
        clearTimeout(tajmer.current);
        tajmer.current = window.setTimeout(() => setDodano(false), 1400);
      }}
    >
      {dodano ? tr('Dodano', 'Added') : tekst}
    </button>
  );
}
