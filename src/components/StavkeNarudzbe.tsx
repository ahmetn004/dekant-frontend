import type { OrderItem, Product } from '../types/perfume';
import { rsd, velicina } from '../lib/format';
import { Foto } from './Foto';

interface Props { stavke: OrderItem[]; parfemi: Product[] }

/** Parfem koji više nije u ponudi nema fotografiju, pa stoji početno slovo. */
const Slicica = ({ s, p }: { s: OrderItem; p?: Product }) =>
  (p ? <Foto product={p} sirina={54} visina={68} /> : <span className="bezSlike" aria-hidden="true">{s.name.slice(0, 1)}</span>);

const NAJVISE = 5;

/** Male slike za sklopljenu narudžbu */
export function Slicice({ stavke, parfemi }: Props) {
  return (
    <span className="slicice" aria-hidden="true">
      {stavke.slice(0, NAJVISE).map((s, i) => <Slicica key={i} s={s} p={parfemi.find((x) => x._id === s.product)} />)}
      {stavke.length > NAJVISE && <i>+{stavke.length - NAJVISE}</i>}
    </span>
  );
}

function Stavka({ s, p }: { s: OrderItem; p?: Product }) {
  return (
    <li>
      <Slicica s={s} p={p} />
      <div><b>{s.name}</b><span>{p && `${p.brand}, `}{velicina(s)}</span></div>
      <div className="cijenaS"><b>{rsd(s.price * s.quantity)}</b>{s.quantity > 1 && <span>{s.quantity} × {rsd(s.price)}</span>}</div>
    </li>
  );
}

/** Šta je naručeno, jedno ispod drugog sa fotografijama. Dekanti iz istog seta stoje zajedno. */
export function StavkeNarudzbe({ stavke, parfemi }: Props) {
  const setovi = [...new Set(stavke.flatMap((s) => s.setId || []))];
  const red = (s: OrderItem, i: number) => <Stavka key={`${s.variantId}${i}`} s={s} p={parfemi.find((x) => x._id === s.product)} />;
  const pojedinacne = stavke.filter((s) => !s.setId);
  return (
    <div className="naruceno">
      {pojedinacne.length > 0 && <ul>{pojedinacne.map(red)}</ul>}
      {setovi.map((id) => {
        const dio = stavke.filter((s) => s.setId === id);
        return (
          <div key={id}>
            <p className="naslovSeta"><b>Set, {dio.length} {dio.length < 5 ? 'dekanta' : 'dekanata'}</b><b>{rsd(dio.reduce((a, s) => a + s.price * s.quantity, 0))}</b></p>
            <ul>{dio.map(red)}</ul>
          </div>
        );
      })}
    </div>
  );
}
