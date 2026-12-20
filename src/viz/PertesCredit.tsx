import { useState } from 'react';
import { BarChart } from './BarChart';
import { binomPmf, poissonPmf, quantile } from '../lib/proba';

const fmt = (x: number, d = 2) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });

/** Portefeuille de prêts indépendants : N ~ B(n, p), perte = N × montant × LGD ; quantile (VaR) au niveau choisi. */
export function PertesCredit() {
  const [n, setN] = useState(100);
  const [pPct, setPPct] = useState(2);
  const [lgd, setLgd] = useState(100);
  const [niveau, setNiveau] = useState(99);
  const p = pPct / 100;
  const pmf = binomPmf(n, p);
  const kAff = Math.min(n, Math.max(10, Math.ceil(n * p + 6 * Math.sqrt(n * p * (1 - p)) + 3)));
  const k = quantile(pmf, niveau / 100);
  const cumK = pmf.slice(0, k + 1).reduce((a, b) => a + b, 0);
  const cumKm1 = cumK - pmf[k];
  const perte = (j: number) => j * 1 * (lgd / 100);
  const kPoisson = quantile(poissonPmf(n * p, n), niveau / 100);
  const barres = pmf.slice(0, kAff + 1).map((q, j) => ({ x: j, p: q, tail: j > k }));
  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Nombre de prêts (1 M€ chacun) : {n}
          <input type="range" min={10} max={500} step={10} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        <label>
          Probabilité de défaut : {fmt(pPct, 1)} %
          <input type="range" min={0.5} max={15} step={0.5} value={pPct} onChange={(e) => setPPct(Number(e.target.value))} />
        </label>
        <label>
          Perte en cas de défaut : {lgd} %
          <input type="range" min={10} max={100} step={5} value={lgd} onChange={(e) => setLgd(Number(e.target.value))} />
        </label>
        <label>
          Niveau de confiance
          <select value={niveau} onChange={(e) => setNiveau(Number(e.target.value))}>
            <option value={90}>90 %</option>
            <option value={95}>95 %</option>
            <option value={99}>99 %</option>
            <option value={99.9}>99,9 %</option>
          </select>
        </label>
      </div>
      <BarChart barres={barres} moyenne={n * p} ligneVerticale={{ x: k, label: `quantile ${fmt(niveau, 1)} %` }} titre="Loi du nombre de défauts" />
      <div className="legend">
        <span>N ↪ B({n} ; {fmt(p, 3)})</span>
        <span>Défauts moyens E(N) = {fmt(n * p)}</span>
        <span>Perte moyenne = {fmt(perte(n * p))} M€</span>
        <span>σ(N) = {fmt(Math.sqrt(n * p * (1 - p)))}</span>
      </div>
      <div className="callout" style={{ marginTop: 12 }}>
        <p>
          Plus petit k tel que P(N ≤ k) ≥ {fmt(niveau, 1)} % : <strong>k = {k}</strong> défauts, soit une perte de <strong>{fmt(perte(k))} M€</strong>{' '}
          (P(N ≤ {k}) ≈ {fmt(cumK, 4)}, P(N ≤ {k - 1}) ≈ {fmt(Math.max(0, cumKm1), 4)}). En rouge : les pertes au-delà de ce seuil.
        </p>
        <p className="small">
          Avec l’approximation de Poisson P({fmt(n * p)}), on obtiendrait k = {kPoisson}. <span className="hp-label">Hors programme ECG</span> Ce quantile est la VaR du portefeuille.
        </p>
      </div>
      <p className="small muted">
        Limite : ce calcul suppose les défauts indépendants. En crise, ils sont corrélés et la queue de la vraie loi est bien plus épaisse.
      </p>
    </div>
  );
}
