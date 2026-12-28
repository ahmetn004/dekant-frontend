import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types/perfume';
import { getDecantVariants } from '../types/perfume';
import { formatPrice } from '../lib/format';

const GENDERS = [
  { value: 'zenski', label: 'Za nju' },
  { value: 'muski', label: 'Za njega' },
  { value: 'unisex', label: 'Svejedno' },
] as const;

const FAMILIES = [
  { value: 'svjeze', label: 'Svježe i citrusne', keys: ['bergamot', 'limun', 'citrus', 'mandarin', 'grejp', 'neroli', 'čaj', 'menta', 'morsk', 'zelen'] },
  { value: 'slatke', label: 'Slatke i vanilija', keys: ['vanilij', 'tonka', 'karamel', 'med', 'amber', 'ambra', 'praline', 'kakao'] },
  { value: 'drvo', label: 'Drvenaste i oud', keys: ['oud', 'drvo', 'sandal', 'cedar', 'cedr', 'vetiver', 'pačuli', 'tamjan', 'koža'] },
  { value: 'cvjetne', label: 'Cvjetne i začinske', keys: ['ruža', 'iris', 'jasmin', 'ljiljan', 'šafran', 'kardamom', 'piment', 'biber', 'ribizl'] },
] as const;

const STEPS = ['Za koga', 'Note', 'Budžet'];

type Match = { product: Product; hits: string[]; price: number };

export function AIAdvisorPage() {
  const { products } = useStore();
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<string>('');
  const [family, setFamily] = useState<string>('');
  const [budget, setBudget] = useState(20);
  const [finished, setFinished] = useState(false);

  const canNext = (step === 0 && gender) || (step === 1 && family) || step === 2;

  const matches = useMemo<Match[]>(() => {
    const fam = FAMILIES.find((f) => f.value === family);
    return products
      .map((product) => {
        const cheapest = getDecantVariants(product).filter((v) => v.price <= budget).sort((a, b) => a.price - b.price)[0];
        if (!cheapest) return null;
        if (gender && gender !== 'unisex' && product.gender !== gender && product.gender !== 'unisex') return null;
        const notes = [...product.notes.top, ...product.notes.heart, ...product.notes.base];
        const hits = fam ? notes.filter((n) => fam.keys.some((k) => n.toLowerCase().includes(k))) : [];
        return { product, hits, price: cheapest.price };
      })
      .filter((m): m is Match => m !== null)
      .sort((a, b) => b.hits.length - a.hits.length || b.product.ratingAverage - a.product.ratingAverage)
      .slice(0, 3);
  }, [products, gender, family, budget]);

  const restart = () => { setFinished(false); setStep(0); };

  return (
    <main id="main" className="advisor">
      {!finished ? (
        <div className="advisor-shell">
          <ol className="advisor-steps" aria-label="Koraci">
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
                {s}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <fieldset className="advisor-q">
              <legend className="ts-title">Za koga biramo miris?</legend>
              <div className="choice-grid">
                {GENDERS.map((g) => (
                  <label key={g.value} className={`choice ${gender === g.value ? 'checked' : ''}`}>
                    <input type="radio" name="gender" checked={gender === g.value} onChange={() => setGender(g.value)} />
                    {g.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset className="advisor-q">
              <legend className="ts-title">Koje note vas privlače?</legend>
              <div className="choice-grid">
                {FAMILIES.map((f) => (
                  <label key={f.value} className={`choice ${family === f.value ? 'checked' : ''}`}>
                    <input type="radio" name="family" checked={family === f.value} onChange={() => setFamily(f.value)} />
                    {f.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <div className="advisor-q">
              <label htmlFor="budget" className="ts-title legend-like">Koliko najviše za jedan dekant?</label>
              <p className="budget-value"><output htmlFor="budget">{formatPrice(budget)}</output></p>
              <input id="budget" type="range" min={5} max={50} step={1} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
              <p className="muted">Gledamo najjeftiniji dekant svakog parfema.</p>
            </div>
          )}

          <div className="advisor-nav">
            <button type="button" className="btn btn-line" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft size={16} aria-hidden="true" /> Nazad
            </button>
            {step < STEPS.length - 1 ? (
              <button type="button" className="btn btn-dark" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
                Dalje <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn-dark" onClick={() => setFinished(true)}>Prikaži parfeme</button>
            )}
          </div>
        </div>
      ) : (
        <section className="advisor-results" aria-labelledby="results-title">
          <header className="page-head">
            <h1 id="results-title" className="ts-title">
              {matches.length ? 'Ovo biste trebali probati' : 'Nema parfema za ove odgovore'}
            </h1>
            <p className="muted">
              {GENDERS.find((g) => g.value === gender)?.label}, {FAMILIES.find((f) => f.value === family)?.label.toLowerCase()}, dekant do {formatPrice(budget)}.{' '}
              <button type="button" className="link-btn" onClick={restart}>Promijeni odgovore</button>
            </p>
          </header>

          {matches.length ? (
            <div className="grid-products">
              {matches.map((m) => (
                <div key={m.product._id} className="match">
                  <p className="match-why">
                    {m.hits.length
                      ? <>Poklapa se: <strong>{m.hits.join(', ')}</strong></>
                      : <>Nema tražene note, ali je u budžetu od {formatPrice(m.price)}.</>}
                  </p>
                  <ProductCard product={m.product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-block">
              <p>Povećajte budžet ili izaberite drugi stil.</p>
              <div className="advisor-nav">
                <button type="button" className="btn btn-dark" onClick={() => { setFinished(false); setStep(2); }}>Promijeni budžet</button>
                <Link to="/katalog" className="btn btn-line">Otvori katalog</Link>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
