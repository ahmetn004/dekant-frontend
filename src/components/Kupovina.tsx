import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../types/perfume';
import { kratkaVelicina, rsd, velicine } from '../lib/format';
import { nota } from '../lib/note';
import { useStore } from '../context/StoreContext';
import { DodajDugme } from './DodajDugme';
import { Srce } from './Srce';
import { tr } from '../lib/jezik';

const NOTE = [[tr('Prvo', 'First'), 'top'], [tr('Zatim', 'Then'), 'heart'], [tr('Na kraju', 'Finally'), 'base']] as const;

/** Note, izbor veličine i dugme za korpu. Isti blok je u 3D katalogu i u detaljima. */
export function Kupovina({ product, naVelicinu, children }: { product: Product; naVelicinu?: (ml: number) => void; children?: ReactNode }) {
  const { jeAdmin } = useStore();
  const sve = velicine(product);
  const naStanju = sve.filter((v) => v.stock > 0);
  const [izabrana, setIzabrana] = useState<string>();
  // najveći dekant na stanju, a ako ga nema onda bilo šta na stanju
  const v = naStanju.find((x) => x._id === izabrana) ?? naStanju.filter((x) => x.type === 'dekant').at(-1) ?? naStanju[0];

  return (
    <>
      <dl className="note">
        {NOTE.filter(([, k]) => product.notes[k].length > 0).map(([naslov, k]) => (
          <div key={k}><dt>{naslov}</dt><dd>{product.notes[k].map(nota).join(', ')}</dd></div>
        ))}
      </dl>
      <div className="vel" role="group" aria-label={tr('Veličina', 'Size')}>
        {sve.map((x) => (
          <button
            key={x._id} type="button" disabled={x.stock < 1} aria-pressed={x === v}
            onClick={() => { setIzabrana(x._id); naVelicinu?.(x.volumeMl); }}
          >
            <b>{kratkaVelicina(x)}</b>{x.stock > 0 ? rsd(x.price) : tr('Nema na stanju', 'Out of stock')}
          </button>
        ))}
      </div>
      {(!jeAdmin || children) && (
        <div className="akcije">
          {!jeAdmin && (v
            ? <DodajDugme product={product} variant={v} klasa="dugme" tekst={tr('Dodaj u korpu', 'Add to cart')} naDodano={() => naVelicinu?.(v.volumeMl)} />
            : <button type="button" className="dugme" disabled>{tr('Nema na stanju', 'Out of stock')}</button>)}
          <Srce product={product} />
          {children}
        </div>
      )}
    </>
  );
}
