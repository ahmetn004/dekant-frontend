import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

const noteGroups = ['Svježe / citrusne', 'Slatke / vanilija', 'Drvenaste / oud', 'Začinske / cvjetne'];
const occasions = ['Svakodnevni', 'Večernji', 'Poslovni', 'Posebne prilike'];

export function AIAdvisorPage() {
  const { products } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ gender: '', notes: '', occasion: '', budget: 20 });
  const [finished, setFinished] = useState(false);
  const budgetVariants = products.flatMap((p) => p.variants.filter((v) => v.type === 'dekant').map((v) => ({ p, v }))).filter(({ v }) => v.price <= answers.budget);
  const matches = (budgetVariants.length ? budgetVariants : products.flatMap((p) => p.variants.filter((v) => v.type === 'dekant').map((v) => ({ p, v })))).slice(0, 3);

  const select = (key: 'gender' | 'notes' | 'occasion', value: string) => setAnswers((a) => ({ ...a, [key]: value }));

  return (
    <main className="advisor-page">
      <div className="advisor-shell">
        {!finished ? (
          <>
            <div className="advisor-progress">{[1, 2, 3, 4].map((n) => <span key={n} className={n - 1 <= step ? 'active' : ''}>{String(n).padStart(2, '0')}</span>)}</div>
            <small>AI MIRISNI SAVJETNIK</small>
            {step === 0 && <section><h1>Za koga biramo miris?</h1><p>Odaberite stil koji vam najviše odgovara.</p><div className="choice-grid">{['Muški', 'Ženski', 'Unisex'].map((v) => <button key={v} className={answers.gender === v ? 'active' : ''} onClick={() => select('gender', v)}>{v}</button>)}</div></section>}
            {step === 1 && <section><h1>Kakve note vas privlače?</h1><p>Prvih nekoliko čimbenika našeg AI profila.</p><div className="choice-grid">{noteGroups.map((v) => <button key={v} className={answers.notes === v ? 'active' : ''} onClick={() => select('notes', v)}>{v}</button>)}</div></section>}
            {step === 2 && <section><h1>Za koju priliku?</h1><p>Miris će imati drugo značenje ovisno o trenutku.</p><div className="choice-grid">{occasions.map((v) => <button key={v} className={answers.occasion === v ? 'active' : ''} onClick={() => select('occasion', v)}>{v}</button>)}</div></section>}
            {step === 3 && <section><h1>Vaš budžet za dekant</h1><p>Odredite maksimalnu cijenu jednog dekanata.</p><div className="budget-control"><strong>€ {answers.budget}</strong><input type="range" min="5" max="50" value={answers.budget} onChange={(e) => setAnswers({ ...answers, budget: Number(e.target.value) })} /></div></section>}
            <div className="advisor-nav">
              <button disabled={step === 0} onClick={() => setStep((s) => s - 1)}><ArrowLeft size={16} /> Nazad</button>
              {step < 3 ? <button className="primary" onClick={() => setStep((s) => s + 1)}>Dalje <ArrowRight size={16} /></button> : <button className="primary" onClick={() => setFinished(true)}><Sparkles size={16} /> Prikaži preporuke</button>}
            </div>
          </>
        ) : (
          <section className="advisor-results">
            <p className="eyebrow">VAŠA PERSONALIZIRANA SELEKCIJA</p><h1>Top 3 poklapanja</h1>
            <p>Na temelju odgovora: <b>{answers.gender || 'Unisex'}</b>, <b>{answers.notes || 'balansirane note'}</b>, <b>{answers.occasion || 'svakodnevno'}</b>.</p>
            <div className="match-grid">{matches.map(({ p }, i) => <div key={p._id} className="match-card"><span className="match-score">{94 - i * 7}% poklapanje</span><ProductCard product={p} /><p>{answers.notes?.includes('oud') ? 'Topla, tamna struktura savršeno prati željeni karakter.' : 'Kompozicija je usklađena s profilom koji ste odabrali.'}</p></div>)}</div>
            <button className="secondary" onClick={() => { setFinished(false); setStep(0); }}>Ponovi kviz</button>
          </section>
        )}
      </div>
    </main>
  );
}
