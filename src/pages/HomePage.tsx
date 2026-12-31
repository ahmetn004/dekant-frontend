import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Gender, HouseType, Product } from '../types/perfume';
import type { Scena } from '../scena/scena';
import { napraviVoznju } from '../scena/voznja';
import type { Voznja } from '../scena/voznja';
import { pokreniUvod, uvod } from '../scena/uvod';
import type { Uvod } from '../scena/uvod';
import { useStore } from '../context/StoreContext';
import { KUCA, parfema, velicine } from '../lib/format';
import { foto, izrez, zaScenu } from '../lib/modeli';
import { miran } from '../lib/pokret';
import { Foto } from '../components/Foto';
import { ProductCard } from '../components/ProductCard';
import { Scena3D, pripremiScenu } from '../components/Scena3D';
import { Izbor, Stanice } from '../components/pocetna/Katalog3D';
import { SlagacSeta } from '../components/pocetna/SlagacSeta';
import { Studio } from '../components/pocetna/Studio';
import { tr } from '../lib/jezik';

const PITANJA = [
  [tr('Šta je dekant?', 'What is a decant?'), tr('Originalni parfem pretočen iz velike bočice u manju. Isti miris, manja količina i manja cijena.', 'Original perfume transferred from a large bottle into a smaller one. The same scent, less of it and a lower price.')],
  [tr('Da uzmem 5 ili 10 ml?', 'Should I get 5 or 10 ml?'), tr('Jedno prskanje je oko 0,1 ml. Sa četiri prskanja dnevno, 5 ml traje oko 12 dana, a 10 ml oko 25 dana.', 'One spray is about 0.1 ml. With four sprays a day, 5 ml lasts about 12 days and 10 ml about 25 days.')],
  [tr('Mogu li kupiti cijelu bocu?', 'Can I buy a full bottle?'), tr('Da. Kod svakog parfema koji je imamo stoji i cijela boca, pored dekanata od 5 i 10 ml. Set sa popustom se slaže samo od dekanata.', 'Yes. Where we have one, the full bottle is listed next to the 5 and 10 ml decants. A discounted set can only contain decants.')],
  [tr('Kako da ga čuvam?', 'How should I store it?'), tr('Zatvorenog, uspravno, dalje od sunca i topline. Kupatilo je loše mjesto zbog vlage i promjena temperature.', 'Closed, upright, away from sun and heat. A bathroom is a bad place because of the damp and temperature changes.')],
  [tr('Da li je DEKANTCE povezan sa kućama parfema?', 'Is DEKANTCE connected with the perfume houses?'), tr('Nije. Nazivi i žigovi pripadaju svojim vlasnicima i ovdje samo označavaju koji je parfem u bočici.', 'No. Names and trademarks belong to their owners and are used here only to say which perfume is in the bottle.')],
];

function Polica({ lista }: { lista: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const pomjeri = (smjer: number) => ref.current?.scrollBy({ left: smjer * ref.current.clientWidth * .8, behavior: miran ? 'auto' : 'smooth' });
  return (
    <section id="polica">
      <div className="glava">
        <h2>{tr('Parfemi', 'Perfumes')}</h2>
        <div className="strelice">
          <button type="button" className="obrub" aria-label={tr('Prethodni parfemi', 'Previous perfumes')} onClick={() => pomjeri(-1)}>‹</button>
          <button type="button" className="obrub" aria-label={tr('Sljedeći parfemi', 'Next perfumes')} onClick={() => pomjeri(1)}>›</button>
          <Link className="dugme" to="/katalog">{tr('Svi parfemi', 'All perfumes')}</Link>
        </div>
      </div>
      <div id="policaL" ref={ref} tabIndex={0} role="region" aria-label={tr('Parfemi, polica', 'Perfumes, shelf')}>
        {lista.slice(0, 10).map((p) => <ProductCard key={p._id} product={p} variant={velicine(p)[0]} />)}
      </div>
    </section>
  );
}

function Tipovi({ svi }: { svi: Product[] }) {
  // na slici je prvi izdvojeni parfem te vrste, a ako ga nema onda najstariji
  const kartice = (Object.keys(KUCA) as HouseType[]).flatMap((tip) => {
    const l = svi.filter((p) => p.houseType === tip);
    const p = l.find((x) => x.isFeatured) ?? l.at(tip === 'niche' ? 0 : -1);
    return p ? [{ tip, p, n: l.length }] : [];
  });
  return (
    <section id="ponuda">
      <div className="glava"><h2>{tr('Cijela ponuda', 'The full range')}</h2><Link className="dugme" to="/katalog">{tr('Svi parfemi', 'All perfumes')}</Link></div>
      <div id="tipovi">
        {kartice.map(({ tip, p, n }) => <Link key={tip} to={`/katalog?tip=${tip}`}><Foto product={p} /><span><b>{KUCA[tip]}</b>{parfema(n)}</span></Link>)}
      </div>
    </section>
  );
}

export function HomePage() {
  const { products, loadingProducts, productsError, refreshProducts } = useStore();
  const { hash, key } = useLocation();
  const navigate = useNavigate();
  const [pol, setPol] = useState<Gender | ''>('');
  const [tip, setTip] = useState<HouseType | ''>('');
  const [scena, setScena] = useState<Scena | null>(null);
  const [bez3d, setBez3d] = useState(false);
  const [saUvodom, setSaUvodom] = useState(!uvod.gotov);
  const strana = useRef<HTMLElement>(null), platnoUvoda = useRef<HTMLCanvasElement>(null);
  const voznja = useRef<Voznja | null>(null), uvodna = useRef<Uvod | null>(null), ceka3D = useRef(false);

  // 3D katalog ide po vrsti kuće: niche, dizajnerski, arapski. Unutar vrste ostaje redoslijed iz ponude.
  const lista = useMemo(() => {
    const red = Object.keys(KUCA);
    return products.filter((p) => (!pol || p.gender === pol) && (!tip || p.houseType === tip)).sort((a, b) => red.indexOf(a.houseType) - red.indexOf(b.houseType));
  }, [products, pol, tip]);
  const svi3d = useMemo(() => products.map(zaScenu), [products]);
  const lista3d = useMemo(() => lista.map(zaScenu), [lista]);
  const kadar = useCallback(() => voznja.current?.kadar() ?? null, []);

  useEffect(() => { pripremiScenu().catch(() => { /* grešku obrađuje Scena3D */ }); }, []);
  useEffect(() => {
    const v = napraviVoznju(strana.current!, miran);
    voznja.current = v;
    return () => { v.ugasi(); voznja.current = null; };
  }, []);
  useEffect(() => { voznja.current?.osvjezi(); }, [lista]);

  useEffect(() => {
    if (!saUvodom) return;
    const u = pokreniUvod(platnoUvoda.current!, miran, () => setSaUvodom(false));
    uvodna.current = u;
    return () => { u.ugasi(); uvodna.current = null; };
  }, [saUvodom]);

  // bez parfema ili bez 3D-a nema šta da se čeka
  const nema3D = bez3d || (!loadingProducts && products.length === 0);
  useEffect(() => { if (scena || nema3D) uvodna.current?.otvori(); }, [scena, nema3D, saUvodom]);
  useEffect(() => {
    document.body.classList.toggle('bez3d', nema3D);
    return () => document.body.classList.remove('bez3d');
  }, [nema3D]);

  const udji = useCallback(() => {
    if (nema3D) void navigate('/katalog');
    else if (scena) { scena.pripremi(); voznja.current?.udji(); }
    else ceka3D.current = true;
  }, [nema3D, scena, navigate]);
  useEffect(() => {
    if (!ceka3D.current || (!scena && !nema3D)) return;
    ceka3D.current = false;
    udji();
  }, [scena, nema3D, udji]);

  // veze iz zaglavlja: /#set, /#pitanja, /#izbor, /#hero
  const udjiRef = useRef(udji);
  useEffect(() => { udjiRef.current = udji; });
  useEffect(() => {
    if (!hash) return;
    if (hash === '#izbor') udjiRef.current();
    else voznja.current?.idiNa(hash.slice(1));
  }, [hash, key]);

  const prvi = products[0];
  const heroFoto = prvi && (foto(prvi) ?? izrez(prvi));

  return (
    <>
      {saUvodom && <canvas id="ulaz" ref={platnoUvoda} role="img" aria-label={tr('DEKANTCE, učitavanje', 'DEKANTCE, loading')} />}
      {products.length > 0 && !bez3d && (
        <Scena3D
          svi={svi3d} lista={lista3d} kadar={kadar} naSpremnu={setScena}
          napredak={(v) => uvodna.current?.napredak(v)} naGresku={() => setBez3d(true)}
        />
      )}
      <main id="main" ref={strana} style={{ '--hero-foto': heroFoto ? `url("${heroFoto}")` : 'none' } as CSSProperties}>
        <section id="hero"><div>
          <h1>{tr('Veliki parfemi u maloj bočici', 'Great perfumes in a small bottle')}</h1>
          <p>{tr('Dekanti od 5 i 10 ml i cijele boce originalnih parfema.', '5 and 10 ml decants and full bottles of original perfumes.')}</p>
          <div className="heroAkcije">
            <button className="dugme" type="button" onClick={udji} onPointerEnter={() => scena?.pripremi()} onFocus={() => scena?.pripremi()}>{tr('Uđi u 3D katalog', 'Enter the 3D catalogue')}</button>
            <Link className="tiho" to="/katalog">{tr('Svi parfemi', 'All perfumes')}</Link>
          </div>
          {productsError && products.length === 0 && (
            <p className="pogresno" role="alert">{tr('Parfemi se ne učitavaju.', 'The perfumes are not loading.')} {productsError} <button type="button" className="tiho" onClick={() => void refreshProducts()}>{tr('Pokušaj ponovo', 'Try again')}</button></p>
          )}
        </div></section>
        <div id="ron" aria-hidden="true" />
        <Izbor svi={products} pol={pol} tip={tip} setPol={setPol} setTip={setTip} naKreni={() => voznja.current?.doKataloga()} />
        <Stanice lista={lista} naVelicinu={(i, ml) => scena?.skoci(i, ml)} />
        <nav id="redni" aria-label={tr('Parfemi u katalogu', 'Perfumes in the catalogue')} style={{ '--n': Math.max(9, lista.length) } as CSSProperties}>
          {lista.map((p, i) => <button key={p._id} type="button" aria-label={p.name} title={p.name} onClick={() => voznja.current?.doParfema(i)}><i /></button>)}
        </nav>
        <button type="button" className="obrub" id="izadji" onClick={() => voznja.current?.izadji()}>{tr('Izađi iz 3D kataloga', 'Leave the 3D catalogue')}</button>
        <Polica lista={products} />
        <SlagacSeta />
        <Studio scena={scena} svi={products} />
        <Tipovi svi={products} />
        <section id="pitanja">
          <h2>{tr('Prije nego naručiš', 'Before you order')}</h2>
          <div>{PITANJA.map(([p, o], i) => <details key={p} open={i === 0}><summary>{p}</summary><p>{o}</p></details>)}</div>
        </section>
      </main>
    </>
  );
}
