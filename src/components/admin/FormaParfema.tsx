import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Gender, HouseType, Product, ProductVariant, ScentFamily } from '../../types/perfume';
import { productApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { KONCENTRACIJA, KUCA, MIRIS, POL, greska } from '../../lib/format';
import { izrez } from '../../lib/modeli';
import { pripremiSliku } from '../../lib/slika';
import { Dijalog } from '../Dijalog';
import { Foto } from '../Foto';
import { tr } from '../../lib/jezik';

const nasumicno = (od: number, doBroja: number) => String(od + Math.floor(Math.random() * (doBroja - od + 1)));
const uNiz = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

const BOJA_DIMA = '#b08a4e';

/** Preovlađujuća boja boce, za dim oko nje. null za crne, bijele i providne boce. */
function bojaBoce(platno: HTMLCanvasElement): string | null {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d')!;
  g.drawImage(platno, 0, 0, 48, 48);
  const d = g.getImageData(0, 0, 48, 48).data, zbir = [0, 0, 0];
  let ukupno = 0, boca = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue;
    const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
    const jacina = (max - min) / 255; // jače obojeni dijelovi odlučuju
    boca++; ukupno += jacina;
    for (let k = 0; k < 3; k++) zbir[k] += d[i + k] * jacina;
  }
  if (!boca || ukupno / boca < .06) return null;
  const boja = zbir.map((v) => v / ukupno), svjetlina = 205 / Math.max(...boja);
  return '#' + boja.map((v) => Math.round(Math.min(255, v * svjetlina)).toString(16).padStart(2, '0')).join('');
}

/** Kako će boca izgledati u 3D katalogu, da se vidi prije čuvanja */
function Pregled3D({ blob, boja, naBoju }: { blob: Blob; boja: string; naBoju: (boja: string) => void }) {
  const [slika, setSlika] = useState<string | null>();
  const javi = useRef(naBoju);
  useEffect(() => { javi.current = naBoju; });
  useEffect(() => {
    let vazi = true;
    void (async () => {
      const [{ izrezi }, b] = await Promise.all([import('../../scena/izrez.js'), createImageBitmap(blob)]);
      const z = await izrezi(b);
      b.close();
      if (!vazi) return;
      setSlika(z && z.platno.toDataURL('image/webp', .85));
      const nadjena = z && bojaBoce(z.platno);
      if (nadjena) javi.current(nadjena);
    })().catch(() => { if (vazi) setSlika(null); });
    return () => { vazi = false; };
  }, [blob]);
  if (slika === undefined) return null;
  if (!slika) return <p className="podaci" role="status">{tr('Boca se ne može izdvojiti iz ove slike, pa će se u 3D katalogu vidjeti cijela slika. Najbolje je da boca stoji uspravno, sama i na sredini.', 'The bottle can’t be cut out of this image, so the 3D catalogue will show the whole image. It works best when the bottle stands upright, alone and in the centre.')}</p>;
  return <figure className="pregled3d"><div style={{ background: `radial-gradient(circle at 60% 45%, ${boja}66, #0a0b0d 75%)` }}><img src={slika} alt={tr('Izrezana boca', 'Cut-out bottle')} /></div><figcaption>{tr('Ovako se uklapa u 3D katalogu', 'This is how it fits in the 3D catalogue')}</figcaption></figure>;
}

function Forma({ product: x, kuce, izmjenaRef, naKraj }: { product: Product | null; kuce: string[]; izmjenaRef: RefObject<boolean>; naKraj: (poruka?: string) => Promise<void> }) {
  const dekant = (ml: number) => x?.variants.find((v) => v.type === 'dekant' && v.volumeMl === ml);
  const boca = x?.variants.find((v) => v.type === 'original');
  // Novi parfem dobija nasumičnu zalihu, koja se može promijeniti prije čuvanja.
  const zaliha = (v: ProductVariant | undefined, od: number, doBroja: number) => (v ? String(v.stock) : x ? '0' : nasumicno(od, doBroja));
  const [f, setF] = useState(() => ({
    name: x?.name ?? '', brand: x?.brand ?? '', gender: x?.gender ?? 'unisex' as Gender, houseType: x?.houseType ?? 'niche' as HouseType,
    concentration: x?.concentration ?? 'EDP' as Product['concentration'], scentFamily: x?.scentFamily ?? 'Topli' as ScentFamily,
    accentColor: x?.accentColor ?? BOJA_DIMA, liquidColor: x?.liquidColor ?? '#b9812f', description: x?.description ?? '',
    top: x?.notes.top.join(', ') ?? '', heart: x?.notes.heart.join(', ') ?? '', base: x?.notes.base.join(', ') ?? '', isActive: x?.isActive ?? true,
    c5: String(dekant(5)?.price ?? ''), k5: zaliha(dekant(5), 10, 40), c10: String(dekant(10)?.price ?? ''), k10: zaliha(dekant(10), 5, 25),
    bml: String(boca?.volumeMl ?? 100), cb: String(boca?.price ?? ''), kb: zaliha(boca, 1, 8),
  }));
  const [pocetno] = useState(f);
  const [slika, setSlika] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => {
    izmjenaRef.current = !!slika || JSON.stringify(f) !== JSON.stringify(pocetno);
    return () => { izmjenaRef.current = false; };
  }, [izmjenaRef, slika, f, pocetno]);
  // boju dima predlaže slika, dok je admin sam ne izabere
  const [predlozena, setPredlozena] = useState(x ? null : BOJA_DIMA);
  const [prevuci, setPrevuci] = useState(false);
  const [pogresno, setPogresno] = useState('');
  const [cuva, setCuva] = useState(false);
  // Ako se parfem sačuva a slika ne, sljedeći pokušaj mora ažurirati isti parfem, ne praviti novi.
  const [sacuvan, setSacuvan] = useState(x);
  useEffect(() => () => { if (slika) URL.revokeObjectURL(slika.url); }, [slika]);

  const uzmi = async (fajl?: File) => {
    if (!fajl) return;
    try { const blob = await pripremiSliku(fajl); setSlika({ blob, url: URL.createObjectURL(blob) }); setPogresno(''); }
    catch (err) { setPogresno(greska(err)); }
  };

  const sacuvaj = async () => {
    if (!f.name.trim()) { setPogresno(tr('Upiši naziv parfema.', 'Enter the perfume name.')); return; }
    if (!f.brand.trim()) { setPogresno(tr('Upiši kuću.', 'Enter the house.')); return; }
    if (!x && !slika) { setPogresno(tr('Dodaj sliku parfema.', 'Add a perfume image.')); return; }
    const izvor = sacuvan?.variants ?? [];
    const red = (staro: ProductVariant | undefined, type: ProductVariant['type'], volumeMl: number, cijena: string, komada: string): ProductVariant[] => {
      if (!cijena.trim()) return []; // bez cijene se ta veličina ne prodaje
      return [{ ...(staro?._id && { _id: staro._id }), label: type === 'original' ? `Original ${volumeMl}ml` : `Dekant ${volumeMl}ml`, type, volumeMl, price: Math.round(Number(cijena)), stock: Math.round(Number(komada)), isActive: staro?.isActive ?? true }];
    };
    const d5 = izvor.find((v) => v.type === 'dekant' && v.volumeMl === 5), d10 = izvor.find((v) => v.type === 'dekant' && v.volumeMl === 10), b = izvor.find((v) => v.type === 'original');
    const nove = [...red(d5, 'dekant', 5, f.c5, f.k5), ...red(d10, 'dekant', 10, f.c10, f.k10), ...red(b, 'original', Number(f.bml), f.cb, f.kb)];
    if (!nove.length) { setPogresno(tr('Upiši cijenu bar za jednu veličinu.', 'Enter a price for at least one size.')); return; }
    if (nove.some((v) => !(v.price > 0) || !(v.stock >= 0) || !(v.volumeMl > 0))) { setPogresno(tr('Cijena mora biti veća od 0, a broj komada 0 ili više.', 'The price must be more than 0 and the quantity 0 or more.')); return; }
    // ostale veličine, npr. dekant od 2 ml, ostaju kakve jesu
    const ostale = izvor.filter((v) => v !== d5 && v !== d10 && v !== b).map(({ _id, label, type, volumeMl, price, stock, isActive }) => ({ _id, label, type, volumeMl, price, stock, isActive }));
    const { name, brand, gender, houseType, concentration, scentFamily, accentColor, liquidColor, description, isActive } = f;
    const podaci: Partial<Product> = {
      name: name.trim(), brand: brand.trim(), gender, houseType, concentration, scentFamily, accentColor, liquidColor, description: description.trim(), isActive,
      notes: { top: uNiz(f.top), heart: uNiz(f.heart), base: uNiz(f.base) }, variants: [...ostale, ...nove],
    };
    setCuva(true); setPogresno('');
    try {
      const p = sacuvan ? await productApi.update(sacuvan._id, podaci) : await productApi.create(podaci);
      setSacuvan(p);
      if (slika) await productApi.setImage(p._id, slika.blob);
      await naKraj(`${p.name}${x ? tr(': sačuvano.', ': saved.') : tr(' je dodan.', ' has been added.')}`);
    } catch (err) { setPogresno(greska(err)); setCuva(false); }
  };

  const tekst = (k: keyof typeof f, naziv: string, klasa = '', tip = 'text', jos: object = {}) => (
    <label className={`polje ${klasa}`}>{naziv}<input type={tip} {...(tip === 'number' && { min: 0, inputMode: 'numeric' as const })} value={String(f[k])} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...jos} /></label>
  );
  const izbor = (k: keyof typeof f, naziv: string, o: [string, string][]) => (
    <label className="polje pola">{naziv}<select value={String(f[k])} onChange={(e) => setF({ ...f, [k]: e.target.value })}>{o.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void sacuvaj(); }}>
      <h2>{x ? tr('Uredi parfem', 'Edit perfume') : tr('Novi parfem', 'New perfume')}</h2>
      <div
        className={`fotka${prevuci ? ' prevuci' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setPrevuci(true); }} onDragLeave={() => setPrevuci(false)}
        onDrop={(e) => { e.preventDefault(); setPrevuci(false); void uzmi(e.dataTransfer.files[0]); }}
      >
        {slika ? <img src={slika.url} alt={tr('Izabrana slika', 'Selected image')} /> : x ? <Foto product={x} alt={x.name} odmah /> : <span className="bezSlike">{tr('Prevuci sliku ovdje', 'Drag an image here')}</span>}
        <label className="obrub"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { void uzmi(e.target.files?.[0]); e.target.value = ''; }} /><span>{x || slika ? tr('Zamijeni sliku', 'Replace image') : tr('Dodaj sliku', 'Add image')}</span></label>
        {slika && !izrez({ name: f.name }) && <Pregled3D key={slika.url} blob={slika.blob} boja={f.accentColor} naBoju={(b) => { if (f.accentColor !== predlozena) return; setPredlozena(b); setF({ ...f, accentColor: b }); }} />}
      </div>
      <div className="polja">
        {tekst('name', tr('Naziv', 'Name'), '', 'text', { maxLength: 150 })}
        {tekst('brand', tr('Kuća', 'House'), '', 'text', { list: 'kuceL', maxLength: 100 })}
        <datalist id="kuceL">{kuce.map((k) => <option key={k} value={k} />)}</datalist>
        {izbor('gender', tr('Za koga', 'For whom'), Object.entries(POL))}
        {izbor('houseType', tr('Vrsta kuće', 'House type'), Object.entries(KUCA))}
        {tekst('c5', '5 ml, RSD', 'cetvrt', 'number')}{tekst('k5', tr('Komada', 'Quantity'), 'cetvrt', 'number')}
        {tekst('c10', '10 ml, RSD', 'cetvrt', 'number')}{tekst('k10', tr('Komada', 'Quantity'), 'cetvrt', 'number')}
        {tekst('bml', tr('Cijela boca, ml', 'Full bottle, ml'), 'pola', 'number')}{tekst('cb', tr('Boca, RSD', 'Bottle, RSD'), 'cetvrt', 'number')}{tekst('kb', tr('Komada', 'Quantity'), 'cetvrt', 'number')}
        <p className="podaci">{tr('Veličina bez cijene se ne prodaje.', 'A size without a price is not sold.')}</p>
        {izbor('scentFamily', tr('Miris', 'Scent'), Object.entries(MIRIS))}
        {tekst('accentColor', tr('Boja dima', 'Smoke colour'), 'cetvrt', 'color')}{tekst('liquidColor', tr('Tečnost', 'Liquid'), 'cetvrt', 'color')}
        {izbor('concentration', tr('Koncentracija', 'Concentration'), Object.entries(KONCENTRACIJA).map(([k, t]) => [k, t || tr('ostalo', 'other')]))}
        {tekst('top', tr('Prve note, odvojene zarezom', 'Top notes, separated by commas (in Bosnian)'))}{tekst('heart', tr('Srednje note', 'Heart notes'))}{tekst('base', tr('Bazne note', 'Base notes'))}
        <label className="polje">{tr('Opis, ako ga imaš', 'Description, if you have one')}<textarea rows={3} maxLength={5000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <label className="red"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} />{tr('Vidljiv u prodavnici', 'Visible in the shop')}</label>
        <p className="pogresno" role="alert">{pogresno}</p>
        <div className="kraj"><button className="dugme" disabled={cuva}>{cuva ? tr('Čuvam', 'Saving') : x ? tr('Sačuvaj', 'Save') : tr('Dodaj parfem', 'Add perfume')}</button></div>
      </div>
    </form>
  );
}

/** product: null znači novi parfem, undefined da je forma zatvorena */
export function FormaParfema({ product, kuce, zatvori, naSacuvano }: { product: Product | null | undefined; kuce: string[]; zatvori: () => void; naSacuvano: () => Promise<void> }) {
  const { notify } = useStore();
  const izmjenaRef = useRef(false);
  const [pita, setPita] = useState(false);
  const odustani = () => { setPita(false); zatvori(); void naSacuvano(); };
  return (
    <>
      <Dijalog id="uredi" naslov={product ? tr('Uredi parfem', 'Edit perfume') : tr('Novi parfem', 'New perfume')} otvoren={product !== undefined} naZatvori={() => { if (izmjenaRef.current) setPita(true); else odustani(); }}>
        <Forma product={product ?? null} kuce={kuce} izmjenaRef={izmjenaRef} naKraj={async (t) => { await naSacuvano(); setPita(false); zatvori(); if (t) notify(t); }} />
      </Dijalog>
      <Dijalog id="odbaci" naslov={tr('Nesačuvane izmjene', 'Unsaved changes')} dugme={false} otvoren={pita} naZatvori={() => setPita(false)}>
        <h2>{tr('Izmjene nisu sačuvane', 'Your changes are not saved')}</h2>
        <p>{tr('Ako sada zatvoriš, ono što je upisano se gubi.', 'If you close now, what you entered will be lost.')}</p>
        <div>
          <button type="button" className="obrub" onClick={odustani}>{tr('Odbaci', 'Discard')}</button>
          <button type="button" className="dugme" onClick={() => setPita(false)}>{tr('Nastavi', 'Keep editing')}</button>
        </div>
      </Dijalog>
    </>
  );
}

