import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Review } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { reviewApi } from '../services/api';
import { KONCENTRACIJA, KUCA, MIRIS, POL, VEC_POSTOJI, greska } from '../lib/format';
import { Dijalog } from './Dijalog';
import { Foto } from './Foto';
import { Kupovina } from './Kupovina';
import { tr } from '../lib/jezik';

function Recenzije({ product, zatvori }: { product: Product; zatvori: () => void }) {
  const { user, notify, refreshProducts } = useStore();
  const [lista, setLista] = useState<Review[]>([]);
  const [ocjena, setOcjena] = useState(5);
  const [tekst, setTekst] = useState('');
  const [pogresno, setPogresno] = useState('');
  const [brise, setBrise] = useState<Review | null>(null);

  useEffect(() => {
    let vazi = true;
    reviewApi.list(product._id).then((r) => { if (vazi) setLista(r); }).catch(() => { /* recenzije nisu presudne za kupovinu */ });
    return () => { vazi = false; };
  }, [product._id]);

  const posalji = async () => {
    if (!tekst.trim()) { setPogresno(tr('Napiši nekoliko riječi o mirisu.', 'Write a few words about the scent.')); return; }
    try {
      await reviewApi.create(product._id, ocjena, tekst.trim());
      setLista(await reviewApi.list(product._id));
      setTekst(''); setPogresno('');
      void refreshProducts(); // nova prosječna ocjena
    } catch (err) {
      const poruka = greska(err);
      setPogresno(poruka === VEC_POSTOJI ? tr('Već si ocijenio ovaj parfem.', 'You have already reviewed this perfume.') : poruka);
    }
  };

  const obrisi = async (r: Review) => {
    setBrise(null);
    try {
      await reviewApi.remove(r._id);
      setLista((l) => l.filter((x) => x._id !== r._id));
      notify(tr('Recenzija je obrisana.', 'The review has been deleted.'));
      void refreshProducts();
    } catch (err) { notify(greska(err)); }
  };

  return (
    <section className="recenzije" aria-label={tr('Recenzije', 'Reviews')}>
      <h3>{tr('Recenzije', 'Reviews')}</h3>
      {lista.map((r) => (
        <article key={r._id}>
          <div><b>{r.user?.name ?? tr('Kupac', 'Customer')}</b> <span className="podaci">{r.rating} {tr('od', 'out of')} 5</span><p>{r.comment}</p></div>
          {user?.role === 'admin' && <button type="button" className="obrub" aria-label={`${tr('Obriši recenziju', 'Delete review')}, ${r.user?.name ?? tr('Kupac', 'Customer')}`} onClick={() => setBrise(r)}>{tr('Obriši', 'Delete')}</button>}
        </article>
      ))}
      {lista.length === 0 && <p className="podaci">{tr('Još nema recenzija.', 'No reviews yet.')}</p>}
      {user ? (
        <form onSubmit={(e) => { e.preventDefault(); void posalji(); }}>
          <label className="polje">{tr('Ocjena', 'Rating')}
            <select value={ocjena} onChange={(e) => setOcjena(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {tr('od', 'out of')} 5</option>)}</select>
          </label>
          <label className="polje">{tr('Tvoj utisak', 'Your impression')}<input value={tekst} maxLength={1000} onChange={(e) => setTekst(e.target.value)} /></label>
          <button className="obrub">{tr('Pošalji', 'Send')}</button>
          <p className="pogresno" role="alert">{pogresno}</p>
        </form>
      ) : <p><Link to="/profil" onClick={zatvori}>{tr('Prijavi se', 'Sign in')}</Link> {tr('da ostaviš recenziju.', 'to leave a review.')}</p>}
      <Dijalog id="potvrda" naslov={tr('Potvrda brisanja', 'Confirm deletion')} dugme={false} otvoren={!!brise} naZatvori={() => setBrise(null)}>
        {brise && (
          <>
            <h2>{tr('Obrisati recenziju?', 'Delete this review?')}</h2>
            <p>{brise.user?.name ?? tr('Kupac', 'Customer')}: „{brise.comment}”</p>
            <div><button type="button" className="obrub" onClick={() => setBrise(null)}>{tr('Odustani', 'Cancel')}</button><button type="button" className="dugme" onClick={() => void obrisi(brise)}>{tr('Obriši', 'Delete')}</button></div>
          </>
        )}
      </Dijalog>
    </section>
  );
}

export function PerfumeDetailModal() {
  const { selectedProduct: p, setSelectedProduct } = useStore();
  const zatvori = () => setSelectedProduct(null);
  return (
    <Dijalog id="detalj" naslov={p?.name ?? tr('Parfem', 'Perfume')} otvoren={!!p} naZatvori={zatvori}>
      {p && (
        <>
          <Foto key={p._id} product={p} alt={`${p.name}, ${p.brand}`} odmah />
          <div className="tijelo" id="dTijelo">
            <h2>{p.name}</h2>
            <p className="kuca">
              {[p.brand, KONCENTRACIJA[p.concentration]].filter(Boolean).join(', ')}<br />
              {POL[p.gender]}, {KUCA[p.houseType].toLowerCase()}, {MIRIS[p.scentFamily].toLowerCase()}
              {p.ratingCount > 0 && <><br />{tr('Ocjena', 'Rating')} {p.ratingAverage.toFixed(1)} {tr('od', 'out of')} 5 ({p.ratingCount})</>}
            </p>
            {p.description && <p className="opis">{p.description}</p>}
            <Kupovina key={p._id} product={p} />
            <Recenzije key={`r${p._id}`} product={p} zatvori={zatvori} />
          </div>
        </>
      )}
    </Dijalog>
  );
}
