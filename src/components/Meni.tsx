import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Gender, HouseType, Product } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { BESPLATNA_DOSTAVA_OD, DOSTAVA, KUCA, MIRIS, POL, parfema, rsd, setOd, velicina } from '../lib/format';
import { tr } from '../lib/jezik';
import { gotovDekant, izrez } from '../lib/modeli';
import { Foto } from './Foto';
import { IzborJezika } from './Jezik';

/** Redoslijed je isti kao u zaglavlju: po njemu sadržaj klizi lijevo ili desno. */
export const DIJELOVI = ['katalog3d', 'parfemi', 'set', 'savjetnik', 'korpa', 'jezik', 'meni'] as const;
/** Koliko stavki staje u malu korpu */
const U_KORPI = 4;
export type Dio = (typeof DIJELOVI)[number];

const boca = (p: Product) => <img key={p._id} src={izrez(p)} alt="" />;
const dekant = (p: Product, ml: number) => <img key={p._id} src={gotovDekant(p, ml)!} alt="" width="100" height="500" />;

export function useMeni(): Record<Dio, ReactNode> {
  const { products, setDiscounts, jeAdmin, cart, cartTotal, setIsCartOpen } = useStore();
  const dostava = cartTotal >= BESPLATNA_DOSTAVA_OD ? 0 : DOSTAVA;
  const boce = products.filter((p) => izrez(p)).slice(0, 3);
  const dekanti = products.filter((p) => gotovDekant(p, 10) && gotovDekant(p, 5)).slice(0, 5);
  const vrste = (Object.keys(KUCA) as HouseType[]).flatMap((tip) => {
    const l = products.filter((p) => p.houseType === tip), p = l.find((x) => x.isFeatured) ?? l[0];
    return p ? [{ tip, p, n: l.length }] : [];
  });
  const mirisi = (Object.keys(MIRIS) as (keyof typeof MIRIS)[]).flatMap((m) => {
    const p = products.find((x) => x.scentFamily === m);
    return p ? [{ m, p }] : [];
  });

  const red = (put: string, naziv: string, opis: string, slika: ReactNode) => (
    <Link to={put}><span className="slicica" aria-hidden="true">{slika}</span><span><b>{naziv}</b>{opis}</span></Link>
  );

  return {
    katalog3d: (
      <Link className="mScena" to="/#izbor">
        <span className="boce" aria-hidden="true">{boce.map(boca)}</span>
        <span className="natpis"><b>{tr('Uđi u 3D katalog', 'Enter the 3D catalogue')}</b>{tr('Prođi pored svake boce i izaberi veličinu.', 'Move past every bottle and pick a size.')}</span>
      </Link>
    ),
    parfemi: (
      <div className="mParfemi">
        <ul>
          <li><Link to="/katalog"><b>{tr('Svi parfemi', 'All perfumes')}</b><small>{products.length}</small></Link></li>
          {(Object.keys(POL) as Gender[]).map((g) => <li key={g}><Link to={`/katalog?pol=${g}`}>{POL[g]}<small>{products.filter((p) => p.gender === g).length}</small></Link></li>)}
        </ul>
        {vrste.map(({ tip, p, n }) => <Link key={tip} className="mSlika" to={`/katalog?tip=${tip}`}><Foto product={p} /><span><b>{KUCA[tip]}</b>{parfema(n)}</span></Link>)}
      </div>
    ),
    set: (
      <Link className="mSet" to="/#set">
        <span>
          <b>{tr('Složi svoj set', 'Build your set')}</b>
          {tr('Što više dekanata izabereš, cijena je niža.', 'The more decants you pick, the lower the price.')}
          <span className="pragovi">{setDiscounts.map((a) => <i key={a.minItems}><b>−{a.percent}%</b>{parfema(a.minItems)}</i>)}</span>
        </span>
        <span className="bocice" aria-hidden="true">{dekanti.map((p, i) => dekant(p, i % 2 ? 5 : 10))}</span>
      </Link>
    ),
    savjetnik: (
      <div className="mMirisi">
        <p>{tr('Kakav miris voliš? Savjetnik ti predlaže tri parfema.', 'What kind of scent do you like? The advisor suggests three perfumes.')}</p>
        <div>{mirisi.map(({ m, p }) => <Link key={m} className="mSlika" to={`/savjetnik?miris=${encodeURIComponent(m)}`}><Foto product={p} /><span><b>{MIRIS[m]}</b></span></Link>)}</div>
      </div>
    ),
    korpa: cart.length ? (
      <div className="mKorpa">
        <ul>
          {cart.slice(0, U_KORPI).map((l) => (
            <li key={l.id}>
              <Foto product={l.kind === 'set' ? l.parts[0].product : l.product} sirina={44} visina={56} />
              <span><b>{l.kind === 'set' ? setOd(l.parts.length) : l.product.name}</b>{l.kind === 'set' ? l.parts.map((d) => d.product.name).join(', ') : `${velicina(l.variant)}${l.qty > 1 ? ` × ${l.qty}` : ''}`}</span>
              <span>{rsd(l.total)}</span>
            </li>
          ))}
        </ul>
        {cart.length > U_KORPI && <p>{tr(`U korpi je još ${cart.length - U_KORPI}.`, `${cart.length - U_KORPI} more in the cart.`)}</p>}
        <div><span>{dostava ? tr('Ukupno sa dostavom', 'Total with delivery') : tr('Ukupno, dostava besplatna', 'Total, free delivery')}</span><b>{rsd(cartTotal + dostava)}</b></div>
        <button type="button" className="dugme" onClick={() => setIsCartOpen(true)}>{tr('Otvori korpu', 'Open cart')}</button>
      </div>
    ) : (
      <div className="mKorpa"><p>{tr('Korpa je prazna.', 'Your cart is empty.')}</p><Link to="/katalog">{tr('Pogledaj parfeme', 'Browse perfumes')}</Link></div>
    ),
    jezik: <IzborJezika />,
    meni: (
      <div className="mSve">
        {red('/#izbor', tr('3D katalog', '3D catalogue'), tr('Boce izbliza', 'Bottles up close'), boce[0] && boca(boce[0]))}
        {red('/katalog', tr('Svi parfemi', 'All perfumes'), products.length ? parfema(products.length) : '', vrste[1] && <Foto product={vrste[1].p} />)}
        {!jeAdmin && red('/#set', tr('Složi set', 'Build a set'), tr('Više dekanata, niža cijena', 'More decants, lower price'), dekanti.slice(0, 3).map((p) => dekant(p, 10)))}
        {red('/savjetnik', tr('Savjetnik', 'Advisor'), tr('Tri pitanja do parfema', 'Three questions to a perfume'), mirisi.at(-1) && <Foto product={mirisi.at(-1)!.p} />)}
        <IzborJezika />
      </div>
    ),
  };
}
