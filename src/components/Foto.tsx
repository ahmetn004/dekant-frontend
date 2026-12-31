import { useRef, useState } from 'react';
import type { Product } from '../types/perfume';
import { useBlizu } from '../lib/blizu';
import { foto, izrez } from '../lib/modeli';

// čuva mjesto u istom omjeru dok slika ne zatreba
const PRAZNA = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22864%22 height=%221152%22/%3E';

interface Props { product: Product; alt?: string; sirina?: number; visina?: number; odmah?: boolean }

/** Fotografija parfema. Ako je nema ili se ne učita, prikazuje izrezanu bočicu, pa početno slovo. */
export function Foto({ product, alt = '', sirina = 864, visina = 1152, odmah }: Props) {
  const [losi, setLosi] = useState<string[]>([]);
  const ref = useRef<HTMLImageElement>(null);
  const blizu = useBlizu(ref, odmah);
  const src = [foto(product), izrez(product)].find((s) => s && !losi.includes(s));
  if (!src) return <span className="bezSlike" role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>{product.name.slice(0, 1)}</span>;
  return (
    <img
      ref={ref} src={blizu ? src : PRAZNA} alt={alt} width={sirina} height={visina} decoding="async"
      className={src === foto(product) ? undefined : 'izrezana'}
      onError={() => { if (blizu) setLosi((l) => [...l, src]); }}
    />
  );
}
