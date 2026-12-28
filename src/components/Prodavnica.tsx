import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Product, ProductVariant } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { KUCA, MIRISI, POL, parfema, rsd, sadrzi, velicine } from '../lib/format';
import { ProductCard } from './ProductCard';

type Velicina = number | 'boca';
const SORT = { tip: 'Po vrsti kuće', naziv: 'Naziv, A do Ž', jeftino: 'Cijena, od najniže', skupo: 'Cijena, od najviše', kuca: 'Kuća, A do Ž' };
const PRAZNO = { kuce: [] as string[], miris: '', min: '', max: '', stanje: false, q: '' };
const uVelicini = (p: Product, v: Velicina): ProductVariant | undefined =>
  velicine(p).find((x) => (v === 'boca' ? x.type === 'original' : x.type === 'dekant' && x.volumeMl === v));

/** Svi parfemi sa filterima. Ista strana prikazuje i omiljene. */
export function Prodavnica({ samoOmiljeni = false }: { samoOmiljeni?: boolean }) {
  const { products, loadingProducts, productsError, refreshProducts, wishlistIds, setDiscounts, jeAdmin } = useStore();
  const [adresa, setAdresa] = useSearchParams();
  const [f, setF] = useState(PRAZNO);
  const [ml, setMl] = useState<Velicina>(5);
  const [sort, setSort] = useState<keyof typeof SORT>('tip');
  const [otvoreno, setOtvoreno] = useState(false);

  // pol i tip su u adresi, pa na njih mogu voditi veze sa početne
  const izAdrese = (k: 'pol' | 'tip', dozvoljeno: object) => { const v = adresa.get(k) ?? ''; return v in dozvoljeno ? v : ''; };
  const pol = izAdrese('pol', POL), tip = izAdrese('tip', KUCA);
  const uAdresu = (k: 'pol' | 'tip', v: string) => setAdresa((a) => { if (v) a.set(k, v); else a.delete(k); return a; }, { replace: true });
  const ocisti = () => { setF(PRAZNO); setAdresa({}, { replace: true }); };

  const osnova = useMemo(() => products.filter((p) => !samoOmiljeni || wishlistIds.includes(p._id)), [products, samoOmiljeni, wishlistIds]);
  const cijena = (p: Product) => uVelicini(p, ml)?.price ?? 0;
  const uslovi: Record<string, (p: Product) => boolean> = {
    pol: (p) => !pol || p.gender === pol,
    tip: (p) => !tip || p.houseType === tip,
    kuce: (p) => !f.kuce.length || f.kuce.includes(p.brand),
    miris: (p) => !f.miris || p.scentFamily === f.miris,
    cijena: (p) => (f.min === '' || cijena(p) >= Number(f.min)) && (f.max === '' || cijena(p) <= Number(f.max)),
    stanje: (p) => !f.stanje || (uVelicini(p, ml)?.stock ?? 0) > 0,
    q: (p) => !f.q || sadrzi(p, f.q),
  };
  const prolazi = (p: Product, bez?: string) => Object.entries(uslovi).every(([k, u]) => k === bez || u(p));
  const broj = (k: string, u: (p: Product) => boolean) => osnova.filter((p) => prolazi(p, k) && u(p)).length;

  const poNazivu = (a: Product, b: Product) => a.name.localeCompare(b.name, 'bs');
  const lista = osnova.filter((p) => prolazi(p));
  if (sort === 'naziv') lista.sort(poNazivu);
  if (sort === 'kuca') lista.sort((a, b) => a.brand.localeCompare(b.brand, 'bs') || poNazivu(a, b));
  if (sort === 'jeftino' || sort === 'skupo') {
    // parfemi bez izabrane veličine uvijek idu na kraj
    const smjer = sort === 'jeftino' ? 1 : -1;
    lista.sort((a, b) => Number(!cijena(a)) - Number(!cijena(b)) || smjer * (cijena(a) - cijena(b)) || poNazivu(a, b));
  }

  const cijene = osnova.map(cijena).filter(Boolean);
  const dekanti = [...new Set(osnova.flatMap((p) => velicine(p).filter((v) => v.type === 'dekant').map((v) => v.volumeMl)))].sort((a, b) => a - b);
  const opcije: [Velicina, string][] = [...(dekanti.length ? dekanti : [5, 10]).map((v): [Velicina, string] => [v, `${v} ml`]), ['boca', 'Cijela boca']];
  const aktivni: [string, () => void][] = [
    ...(pol ? [[POL[pol as keyof typeof POL], () => uAdresu('pol', '')] as [string, () => void]] : []),
    ...(tip ? [[KUCA[tip as keyof typeof KUCA], () => uAdresu('tip', '')] as [string, () => void]] : []),
    ...(f.miris ? [[f.miris, () => setF({ ...f, miris: '' })] as [string, () => void]] : []),
    ...f.kuce.map((k): [string, () => void] => [k, () => setF({ ...f, kuce: f.kuce.filter((x) => x !== k) })]),
    ...(f.min !== '' ? [[`Od ${rsd(Number(f.min))}`, () => setF({ ...f, min: '' })] as [string, () => void]] : []),
    ...(f.max !== '' ? [[`Do ${rsd(Number(f.max))}`, () => setF({ ...f, max: '' })] as [string, () => void]] : []),
    ...(f.stanje ? [['Na stanju', () => setF({ ...f, stanje: false })] as [string, () => void]] : []),
    ...(f.q ? [[`„${f.q}”`, () => setF({ ...f, q: '' })] as [string, () => void]] : []),
  ];

  const jedan = (ime: string, naslov: string, o: Record<string, string>, izabrano: string, polje: (p: Product) => string, postavi: (v: string) => void): ReactNode => (
    <fieldset>
      <legend>{naslov}</legend>
      {Object.entries({ '': 'Svi', ...o }).map(([v, t]) => (
        <label className="red" key={v}><input type="radio" name={ime} checked={izabrano === v} onChange={() => postavi(v)} />{t}<span>{broj(ime, (p) => !v || polje(p) === v)}</span></label>
      ))}
    </fieldset>
  );
  const kartice = (l: Product[]) => <div className="police">{l.map((p) => <ProductCard key={p._id} product={p} variant={uVelicini(p, ml)} />)}</div>;

  let sadrzaj: ReactNode;
  if (loadingProducts) sadrzaj = <p className="nema" role="status">Učitavam parfeme.</p>;
  else if (productsError && !products.length) sadrzaj = <div className="nema" role="alert"><p>Parfemi se ne učitavaju. {productsError}</p><button type="button" className="obrub" onClick={() => void refreshProducts()}>Pokušaj ponovo</button></div>;
  else if (samoOmiljeni && !osnova.length) sadrzaj = <div className="nema"><p>Još nemaš omiljenih. Klikni srce na parfemu da ga sačuvaš ovdje.</p><Link className="obrub" to="/katalog">Vidi sve parfeme</Link></div>;
  else if (!lista.length) sadrzaj = <div className="nema"><p>Nijedan parfem ne odgovara svim filterima.</p><button type="button" className="obrub" onClick={ocisti}>Ukloni filtere</button></div>;
  else if (sort === 'tip') {
    sadrzaj = Object.entries(KUCA).map(([k, t]) => {
      const g = lista.filter((p) => p.houseType === k);
      return g.length > 0 && <section className="skupina" key={k}><h2>{t} <small>{g.length}</small></h2>{kartice(g)}</section>;
    });
  } else sadrzaj = kartice(lista);

  return (
    <main id="main" className="strana">
      <div className="vrhListe">
        <div><h1>{samoOmiljeni ? 'Omiljeni parfemi' : 'Svi parfemi'}</h1><p aria-live="polite">{!loadingProducts && parfema(lista.length)}</p></div>
        <div className="alatke">
          <label className="polje">Pretraga<input type="search" placeholder="Naziv ili nota" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
          <label className="polje">Poredaj<select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORT)}>{Object.entries(SORT).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <div className="cipovi" role="group" aria-label="Veličina za cijene">{opcije.map(([v, t]) => <button key={v} type="button" aria-pressed={ml === v} onClick={() => setMl(v)}>{t}</button>)}</div>
          <button type="button" className="obrub" id="otvoriFiltere" onClick={() => setOtvoreno(true)}>Filteri{aktivni.length > 0 && ` (${aktivni.length})`}</button>
        </div>
      </div>
      {!samoOmiljeni && !jeAdmin && setDiscounts.length > 0 && <Link className="trakaSet" to="/#set"><b>Složi set dekanata po nižoj cijeni</b><span>Izaberi parfeme i popust se sam obračuna</span></Link>}
      <div className="raspored">
        <form id="filteri" className={otvoreno ? 'otvoreno' : undefined} aria-label="Filteri" onSubmit={(e) => { e.preventDefault(); setOtvoreno(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setOtvoreno(false); }}>
          {jedan('pol', 'Za koga', POL, pol, (p) => p.gender, (v) => uAdresu('pol', v))}
          {jedan('tip', 'Vrsta kuće', KUCA, tip, (p) => p.houseType, (v) => uAdresu('tip', v))}
          <fieldset>
            <legend>Cijena za {ml === 'boca' ? 'cijelu bocu' : `${ml} ml`}, RSD</legend>
            <div className="dvoje">
              <label className="polje">Od<input type="number" min="0" step="50" inputMode="numeric" value={f.min} placeholder={String(cijene.length ? Math.min(...cijene) : 0)} onChange={(e) => setF({ ...f, min: e.target.value })} /></label>
              <label className="polje">Do<input type="number" min="0" step="50" inputMode="numeric" value={f.max} placeholder={String(Math.max(...cijene, 0))} onChange={(e) => setF({ ...f, max: e.target.value })} /></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Kuća</legend>
            {[...new Set(osnova.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'bs')).map((k) => (
              <label className="red" key={k}><input type="checkbox" checked={f.kuce.includes(k)} onChange={(e) => setF({ ...f, kuce: e.target.checked ? [...f.kuce, k] : f.kuce.filter((x) => x !== k) })} />{k}<span>{broj('kuce', (p) => p.brand === k)}</span></label>
            ))}
          </fieldset>
          {jedan('miris', 'Miris', Object.fromEntries(MIRISI.filter((m) => osnova.some((p) => p.scentFamily === m)).map((m) => [m, m])), f.miris, (p) => p.scentFamily, (v) => setF({ ...f, miris: v }))}
          <label className="red"><input type="checkbox" checked={f.stanje} onChange={(e) => setF({ ...f, stanje: e.target.checked })} />Samo na stanju</label>
          <button className="dugme" id="zatvoriFiltere">Prikaži parfeme</button>
        </form>
        <div>
          <div id="aktivni">
            {aktivni.map(([t, skini]) => <button key={t} type="button" aria-label={`Ukloni filter ${t}`} onClick={skini}>{t}</button>)}
            {aktivni.length > 1 && <button type="button" className="sve" onClick={ocisti}>Ukloni sve</button>}
          </div>
          {sadrzaj}
        </div>
      </div>
    </main>
  );
}
