import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Vessel } from '../components/Vessel';
import type { Product, ProductVariant } from '../types/perfume';
import { getDecantVariants, getOriginalVariant, isBottleAvailable } from '../types/perfume';
import { FREE_SHIPPING_FROM, SHIPPING_PRICE, formatPrice, noteLabel, pricePerMl } from '../lib/format';

const SIZE_USE: Record<number, string> = {
  2: 'Prvi susret. Dovoljno za nekoliko nanošenja i jedan pošten dan na koži.',
  5: 'Probni period. Nosite ga nekoliko dana, u različitim prilikama.',
  10: 'Za torbu i put. Kad ste sigurni, a puna bočica još čeka.',
};

export function HomePage() {
  const { products, loadingProducts, addToCart, setSelectedProduct } = useStore();
  const featured = useMemo(() => {
    const f = products.filter((p) => p.isFeatured);
    return (f.length ? f : products).slice(0, 4);
  }, [products]);
  const lead = featured[0];
  const outOfStock = products.find((p) => !isBottleAvailable(p));
  const newest = useMemo(
    () => [...products].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).slice(0, 4),
    [products],
  );

  return (
    <main id="main">
      {/* 1. Otvaranje: dekant uz punu bočicu, na istom podu */}
      <section className="opening" aria-labelledby="opening-title">
        <h1 id="opening-title" className="opening-title ts-title">
          <span>Probaj 5 ml</span> <span>prije nego</span> <span>kupiš 100.</span>
        </h1>
        <p className="opening-context">
          Dekanti dizajnerskih, niche i arapskih parfema od 2, 5 i 10 ml, pretočeni iz originalnih bočica. Kad se odlučiš, cijela bočica je ovdje.
        </p>
        <figure className="opening-pair" aria-label="Dekant od 5 ml pored bočice od 100 ml, u stvarnoj veličini jedno prema drugom">
          <div className="pair-item">
            <Vessel ml={5} type="dekant" />
            <figcaption>Dekant 5 ml</figcaption>
          </div>
          <div className="pair-item">
            <Vessel ml={100} type="original" />
            <figcaption>Bočica 100 ml</figcaption>
          </div>
          <span className="pair-floor" aria-hidden="true" />
        </figure>
        <div className="opening-action">
          <Link to="/katalog" className="ts-button"><span>Pogledaj katalog</span></Link>
          <Link to="/savjetnik" className="text-link">Ne znam šta tražim</Link>
        </div>
      </section>

      {/* 2. Izbor veličine: ista skala, mijenja se samo dekant */}
      {lead && <SizeSection products={featured} addToCart={addToCart} />}

      {/* 3. Ponuda: jedan cijeli parfem, pa ostatak */}
      <section className="section range" aria-labelledby="range-title">
        <div className="section-head">
          <h2 id="range-title" className="ts-title">Izdvojeni parfemi</h2>
          <Link to="/katalog" className="text-link">Cijeli katalog</Link>
        </div>
        {loadingProducts && !products.length ? (
          <div className="grid-products" aria-busy="true">
            {Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <div className="grid-products">
            {featured.map((p, i) => <ProductCard key={p._id} product={p} priority={i < 2} />)}
          </div>
        )}
      </section>

      {/* 4. Materijal: note izbliza */}
      {lead && (
        <section className="section notes-section" aria-labelledby="notes-title">
          <div className="notes-media">
            {lead.images?.[0] && <img src={lead.images[0]} alt={`${lead.brand} ${lead.name}`} width={900} height={1125} loading="lazy" />}
          </div>
          <div className="notes-copy">
            <h2 id="notes-title" className="ts-title">Kako se {lead.name} mijenja na koži</h2>
            <p className="lede">{lead.description}</p>
            <ol className="note-timeline">
              {(['top', 'heart', 'base'] as const).map((key, i) => (
                <li key={key}>
                  <span className="note-when">{['Prvih 15 minuta', 'Narednih par sati', 'Ostatak dana'][i]}</span>
                  <span className="note-what">{lead.notes[key].join(', ')}</span>
                  <span className="note-kind">{noteLabel[key]}</span>
                </li>
              ))}
            </ol>
            <button type="button" className="btn btn-line" onClick={() => setSelectedProduct(lead)}>Detalji i recenzije</button>
          </div>
        </section>
      )}

      {/* 5. Poređenje: cijena po ml */}
      {featured.length > 0 && <CompareSection products={featured} />}

      {/* 6. Kako narudžba ide */}
      <section className="section steps-section" aria-labelledby="steps-title">
        <h2 id="steps-title" className="ts-title">Od korpe do vrata</h2>
        <ol className="steps">
          <li>
            <h3>Birate veličinu</h3>
            <p>Dekant od 2, 5 ili 10 ml, ili originalna bočica kad je imamo na lageru.</p>
          </li>
          <li>
            <h3>Plaćate kako vam odgovara</h3>
            <p>Pouzećem pri preuzimanju ili karticom. Status narudžbe vidite na profilu.</p>
          </li>
          <li>
            <h3>Paket stiže za 2 do 4 radna dana</h3>
            <p>Dostava je {formatPrice(SHIPPING_PRICE)}, a besplatna za narudžbe od {formatPrice(FREE_SHIPPING_FROM)}.</p>
          </li>
        </ol>
      </section>

      {/* 7. Ograničenje: rasprodata bočica */}
      <section className="section limits" aria-labelledby="limits-title">
        <div className="limits-copy">
          <h2 id="limits-title" className="ts-title">Kad bočice nema, nema ni dekanta</h2>
          <p>
            Svaki dekant punimo iz originalne bočice koju imamo na lageru. Kad se ona rasproda, parfem ostaje u katalogu, ali ga privremeno ne možete naručiti ni u jednoj veličini.
          </p>
          <p className="muted">Sačuvajte ga na listu želja da ga brzo nađete kad stigne nova bočica.</p>
        </div>
        {outOfStock && (
          <button type="button" className="limits-example" onClick={() => setSelectedProduct(outOfStock)}>
            {outOfStock.images?.[0] && <img src={outOfStock.images[0]} alt="" width={240} height={300} loading="lazy" />}
            <span>
              <span className="card-brand">{outOfStock.brand}</span>
              <strong>{outOfStock.name}</strong>
              <span className="tag tag-out inline">Trenutno nema na stanju</span>
            </span>
          </button>
        )}
      </section>

      {/* 8. Savjetnik */}
      <section className="section advisor-teaser" aria-labelledby="advisor-title">
        <h2 id="advisor-title" className="ts-title">Ne znate odakle početi?</h2>
        <p>Tri kratka pitanja: za koga je miris, koje note volite i koliko želite potrošiti po dekantu. Dobijete parfeme iz kataloga koji se poklapaju.</p>
        <div className="teaser-choices" aria-label="Prvo pitanje: koje note vas privlače">
          {['Svježe i citrusne', 'Slatke i vanilija', 'Drvenaste i oud', 'Cvjetne i začinske'].map((n) => (
            <Link key={n} to="/savjetnik" className="chip-link">{n}</Link>
          ))}
        </div>
      </section>

      {/* 9. Najnovije */}
      {newest.length > 0 && (
        <section className="section" aria-labelledby="new-title">
          <div className="section-head">
            <h2 id="new-title" className="ts-title">Novo u katalogu</h2>
            <Link to="/katalog" className="text-link">Sve novo</Link>
          </div>
          <div className="grid-products">
            {newest.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}

/* ---------- Sekcija: izbor veličine ---------- */

function SizeSection({ products, addToCart }: { products: Product[]; addToCart: (p: Product, v: ProductVariant) => void }) {
  const [productId, setProductId] = useState(products[0]._id);
  const product = products.find((p) => p._id === productId) ?? products[0];
  const decants = getDecantVariants(product);
  const original = getOriginalVariant(product);
  const [ml, setMl] = useState<number>(5);
  const variant = decants.find((v) => v.volumeMl === ml) ?? decants[0] ?? original;
  const available = isBottleAvailable(product);

  return (
    <section className="section size-section" aria-labelledby="size-title">
      <div className="section-head">
        <h2 id="size-title" className="ts-title">Koliko vam treba?</h2>
        <p className="muted">Ilustracija u stvarnim proporcijama. Bočica od 100 ml stoji kao mjera.</p>
      </div>

      <div className="product-tabs" role="radiogroup" aria-label="Parfem">
        {products.map((p) => (
          <label key={p._id} className={`chip ${p._id === product._id ? 'checked' : ''}`}>
            <input type="radio" name="size-product" checked={p._id === product._id} onChange={() => setProductId(p._id)} />
            {p.name}
          </label>
        ))}
      </div>

      <div className="ruler">
        <div className="ruler-stage" aria-hidden="true">
          {decants.map((v) => (
            <div key={v._id} className={`ruler-item ${v.volumeMl === variant?.volumeMl ? 'on' : ''}`}>
              <Vessel ml={v.volumeMl} type="dekant" />
            </div>
          ))}
          {original && (
            <div className="ruler-item ruler-ref">
              <Vessel ml={original.volumeMl} type="original" />
            </div>
          )}
          <span className="pair-floor" />
        </div>

        <fieldset className="ruler-controls" disabled={!available}>
          <legend className="sr-only">Veličina dekanta</legend>
          {decants.map((v) => (
            <label key={v._id} className={`ruler-option ${v.volumeMl === variant?.volumeMl ? 'checked' : ''}`}>
              <input type="radio" name="size-ml" checked={v.volumeMl === variant?.volumeMl} onChange={() => setMl(v.volumeMl)} />
              <span className="ro-ml">{v.volumeMl} ml</span>
              <span className="ro-price">{formatPrice(v.price)}</span>
              <span className="ro-use">{SIZE_USE[v.volumeMl] ?? 'Dekant iz originalne bočice.'}</span>
            </label>
          ))}
          {original && (
            <div className="ruler-option ref">
              <span className="ro-ml">{original.volumeMl} ml</span>
              <span className="ro-price">{formatPrice(original.price)}</span>
              <span className="ro-use">Originalna bočica, za mjeru.</span>
            </div>
          )}
        </fieldset>
      </div>

      {variant && (
        <div className="ruler-result">
          <p aria-live="polite">
            <strong>{product.name}</strong>, dekant {variant.volumeMl} ml · {formatPrice(variant.price)}
            <span className="muted"> · {formatPrice(pricePerMl(variant))} po ml</span>
          </p>
          <button type="button" className="btn btn-dark" disabled={!available} onClick={() => addToCart(product, variant)}>
            {available ? 'Dodaj u korpu' : 'Nema na stanju'}
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Sekcija: dekant ili bočica ---------- */

function CompareSection({ products }: { products: Product[] }) {
  const rows = products
    .map((p) => {
      const d5 = getDecantVariants(p).find((v) => v.volumeMl === 5) ?? getDecantVariants(p)[0];
      const orig = getOriginalVariant(p);
      return d5 && orig ? { p, d5, orig } : null;
    })
    .filter((r): r is { p: Product; d5: ProductVariant; orig: ProductVariant } => r !== null);

  if (!rows.length) return null;

  return (
    <section className="section compare night" aria-labelledby="compare-title">
      <div className="compare-copy">
        <h2 id="compare-title" className="ts-title">Dekant ili cijela bočica?</h2>
        <p>
          Po mililitru je bočica uvijek jeftinija. Dekant plaćate da ne kupite 100 ml mirisa koji vam se na koži ne svidi.
        </p>
      </div>
      <div className="table-wrap">
        <table className="compare-table">
          <caption className="sr-only">Cijena po mililitru: dekant u odnosu na originalnu bočicu</caption>
          <thead>
            <tr>
              <th scope="col">Parfem</th>
              <th scope="col">Dekant {rows[0].d5.volumeMl} ml</th>
              <th scope="col">Bočica</th>
              <th scope="col">Po ml: dekant / bočica</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, d5, orig }) => (
              <tr key={p._id}>
                <th scope="row">{p.name}<span>{p.brand}</span></th>
                <td>{formatPrice(d5.price)}</td>
                <td>{formatPrice(orig.price)} <span className="muted">/ {orig.volumeMl} ml</span></td>
                <td>{formatPrice(pricePerMl(d5))} / {formatPrice(pricePerMl(orig))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
