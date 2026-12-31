import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../context/StoreContext';
import { rsd, setOd, velicina } from '../lib/format';
import { Foto } from './Foto';
import { tr } from '../lib/jezik';

const TRAJE = 5000;

/** Potvrda da je parfem ili set u korpi. Sama nestaje, osim dok je miš ili fokus na njoj. */
function Kartica() {
  const { dodato, zatvoriDodato, premjestiDodato, cart, setIsCartOpen, setSelectedProduct } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const vidi = !!dodato?.vidi, mjesto = dodato?.mjesto;

  useEffect(() => {
    const el = ref.current;
    if (el?.showPopover && vidi !== el.matches(':popover-open')) el.togglePopover(vidi);
  }, [vidi, mjesto]);

  useEffect(() => {
    if (!vidi) return;
    let t = 0;
    const kraj = () => {
      // na dodir :hover ostaje zalijepljen, pa se gleda samo gdje postoji pravi miš
      const zauzeta = ref.current?.matches(':has(:focus-visible)') || (matchMedia('(hover:hover)').matches && ref.current?.matches(':hover'));
      if (zauzeta) t = window.setTimeout(kraj, 1000); else zatvoriDodato();
    };
    t = window.setTimeout(kraj, TRAJE);
    return () => clearTimeout(t);
  }, [vidi, zatvoriDodato]);

  // kad se zatvori dijalog u kojem je kartica, ona prelazi na stranicu da ne nestane s njim
  useEffect(() => {
    if (!mjesto || mjesto === document.body) return;
    mjesto.addEventListener('close', premjestiDodato);
    return () => mjesto.removeEventListener('close', premjestiDodato);
  }, [mjesto, premjestiDodato]);

  const l = cart.find((x) => x.id === dodato?.id);
  if (!l || !mjesto) return null;
  const set = l.kind === 'set';
  return createPortal(
    <div id="dodano" ref={ref} popover="manual">
      <div className="sta" role="status">
        <Foto product={set ? l.parts[0].product : l.product} sirina={60} visina={76} />
        <div>
          <span className="uKorpi"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>{tr('Dodano u korpu', 'Added to cart')}</span>
          <b>{set ? setOd(l.parts.length) : l.product.name}</b>
          <span>{set ? rsd(l.total) : `${velicina(l.variant)}, ${rsd(l.variant.price)}`}</span>
          {!set && l.qty > 1 && <span>{tr(`U korpi ih je sada ${l.qty}.`, `You now have ${l.qty} in the cart.`)}</span>}
        </div>
      </div>
      <div className="radnje">
        <button type="button" className="obrub" onClick={zatvoriDodato}>{tr('Zatvori', 'Close')}</button>
        <button type="button" className="dugme" onClick={() => { setSelectedProduct(null); setIsCartOpen(true); }}>{tr('Pogledaj korpu', 'View cart')}</button>
      </div>
    </div>,
    mjesto,
  );
}

/** Svako dodavanje dobija novu karticu, pa se i ponovljeno dodavanje istog parfema jasno vidi. */
export function Dodano() {
  const { dodato } = useStore();
  return dodato && <Kartica key={dodato.put} />;
}
