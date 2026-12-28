import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Product } from '../types/perfume';
import { gotovDekant, zaScenu } from '../lib/modeli';
import { pratiSnimac, snimak } from '../scena/snimac';

/** Slika dekanta: gotov snimak, snimak uživo iz 3D scene za nov parfem, ili nacrtana bočica. */
export function Vijala({ product, ml, klasa = '' }: { product: Product; ml: number; klasa?: string }) {
  const gotov = gotovDekant(product, ml);
  const [uzivo, setUzivo] = useState<string | null>(null);
  useEffect(() => {
    if (gotov) return;
    const osvjezi = () => setUzivo(snimak(zaScenu(product), ml));
    osvjezi();
    return pratiSnimac(osvjezi);
  }, [gotov, product, ml]);

  const src = gotov ?? uzivo;
  if (src) return <img className={`dek ${klasa}`} src={src} alt="" width="100" height="500" />;
  return (
    <span className={`vijala v${ml} ${klasa}`} style={{ '--t': product.liquidColor, '--b': product.accentColor } as CSSProperties}>
      <i /><u><b>DEKANTCE</b>{product.name}</u>
    </span>
  );
}
