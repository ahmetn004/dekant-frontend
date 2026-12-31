import { JEZICI, jezik, postaviJezik } from '../lib/jezik';
import type { Jezik } from '../lib/jezik';

export const Zastava = ({ j }: { j: Jezik }) => <img className="zastava" src={`/zastave/${j}.svg`} alt="" width="24" height="16" />;

/** Oba jezika sa zastavama. Svaki je napisan na svom jeziku, da ga prepozna i onaj ko ne razumije trenutni. */
export function IzborJezika() {
  return (
    <div className="jezici" role="group" aria-label="Jezik / Language">
      {(Object.entries(JEZICI) as [Jezik, string][]).map(([j, naziv]) => (
        <button key={j} type="button" lang={j} aria-pressed={j === jezik} onClick={() => postaviJezik(j)}><Zastava j={j} />{naziv}</button>
      ))}
    </div>
  );
}
