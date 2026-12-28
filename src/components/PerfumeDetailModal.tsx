import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Review } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { reviewApi } from '../services/api';
import { KONCENTRACIJA, KUCA, POL, greska } from '../lib/format';
import { Dijalog } from './Dijalog';
import { Foto } from './Foto';
import { Kupovina } from './Kupovina';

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
    if (!tekst.trim()) { setPogresno('Napiši nekoliko riječi o mirisu.'); return; }
    try {
      await reviewApi.create(product._id, ocjena, tekst.trim());
      setLista(await reviewApi.list(product._id));
      setTekst(''); setPogresno('');
      void refreshProducts(); // nova prosječna ocjena
    } catch (err) {
      const t = greska(err);
      setPogresno(t === 'Takav zapis već postoji.' ? 'Već si ocijenio ovaj parfem.' : t);
    }
  };

  const obrisi = async (r: Review) => {
    setBrise(null);
    try {
      await reviewApi.remove(r._id);
      setLista((l) => l.filter((x) => x._id !== r._id));
      notify('Recenzija je obrisana.');
      void refreshProducts();
    } catch (err) { notify(greska(err)); }
  };

  return (
    <section className="recenzije" aria-label="Recenzije">
      <h3>Recenzije</h3>
      {lista.map((r) => (
        <article key={r._id}>
          <div><b>{r.user?.name ?? 'Kupac'}</b> <span className="podaci">{r.rating} od 5</span><p>{r.comment}</p></div>
          {user?.role === 'admin' && <button type="button" className="obrub" aria-label={`Obriši recenziju, ${r.user?.name ?? 'Kupac'}`} onClick={() => setBrise(r)}>Obriši</button>}
        </article>
      ))}
      {lista.length === 0 && <p className="podaci">Još nema recenzija.</p>}
      {user ? (
        <form onSubmit={(e) => { e.preventDefault(); void posalji(); }}>
          <label className="polje">Ocjena
            <select value={ocjena} onChange={(e) => setOcjena(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} od 5</option>)}</select>
          </label>
          <label className="polje">Tvoj utisak<input value={tekst} maxLength={1000} onChange={(e) => setTekst(e.target.value)} /></label>
          <button className="obrub">Pošalji</button>
          <p className="pogresno" role="alert">{pogresno}</p>
        </form>
      ) : <p><Link to="/profil" onClick={zatvori}>Prijavi se</Link> da ostaviš recenziju.</p>}
      <Dijalog id="potvrda" naslov="Potvrda brisanja" dugme={false} otvoren={!!brise} naZatvori={() => setBrise(null)}>
        {brise && (
          <>
            <h2>Obrisati recenziju?</h2>
            <p>{brise.user?.name ?? 'Kupac'}: „{brise.comment}”</p>
            <div><button type="button" className="obrub" onClick={() => setBrise(null)}>Odustani</button><button type="button" className="dugme" onClick={() => void obrisi(brise)}>Obriši</button></div>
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
    <Dijalog id="detalj" naslov={p?.name ?? 'Parfem'} otvoren={!!p} naZatvori={zatvori}>
      {p && (
        <>
          <Foto key={p._id} product={p} alt={`${p.name}, ${p.brand}`} odmah />
          <div className="tijelo" id="dTijelo">
            <h2>{p.name}</h2>
            <p className="kuca">
              {[p.brand, KONCENTRACIJA[p.concentration]].filter(Boolean).join(', ')}<br />
              {POL[p.gender]}, {KUCA[p.houseType].toLowerCase()}, {p.scentFamily.toLowerCase()}
              {p.ratingCount > 0 && <><br />Ocjena {p.ratingAverage.toFixed(1)} od 5 ({p.ratingCount})</>}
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
