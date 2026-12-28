import { useState } from 'react';
import type { Product } from '../types/perfume';
import { foto, izrez } from '../lib/modeli';

interface Props { product: Product; alt?: string; sirina?: number; visina?: number; odmah?: boolean }

/** Fotografija parfema. Ako je nema ili se ne učita, prikazuje izrezanu bočicu, pa početno slovo. */
export function Foto({ product, alt = '', sirina = 864, visina = 1152, odmah }: Props) {
  const [losi, setLosi] = useState<string[]>([]);
  const src = [foto(product), izrez(product)].find((s) => s && !losi.includes(s));
  if (!src) return <span className="bezSlike" role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>{product.name.slice(0, 1)}</span>;
  return (
    <img
      src={src} alt={alt} width={sirina} height={visina} loading={odmah ? undefined : 'lazy'}
      className={src === foto(product) ? undefined : 'izrezana'}
      onError={() => setLosi((l) => [...l, src])}
    />
  );
}
