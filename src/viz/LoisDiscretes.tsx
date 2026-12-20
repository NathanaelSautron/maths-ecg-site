import { useState } from 'react';
import { BarChart } from './BarChart';
import { binomPmf, geomPmf, poissonPmf, uniformPmf } from '../lib/proba';

type Loi = 'binomiale' | 'geometrique' | 'poisson' | 'uniforme';
const fmt = (x: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: 4 });

/** Explorateur des lois discrètes usuelles : bâtons, espérance, intervalle E ± σ (formules du cours). */
export function LoisDiscretes() {
  const [loi, setLoi] = useState<Loi>('binomiale');
  const [n, setN] = useState(20);
  const [p, setP] = useState(0.3);
  const [lambda, setLambda] = useState(4);
  const [b, setB] = useState(6);
  const [poissonApprox, setPoissonApprox] = useState(false);

  let barres: { x: number; p: number }[] = [];
  let e = 0;
  let v = 0;
  let tronque = false;
  let superpose: { x: number; p: number }[] | undefined;
  if (loi === 'binomiale') {
    barres = binomPmf(n, p).map((q, k) => ({ x: k, p: q }));
    e = n * p;
    v = n * p * (1 - p);
    if (poissonApprox) superpose = poissonPmf(n * p, n).map((q, k) => ({ x: k, p: q }));
  } else if (loi === 'geometrique') {
    const kmax = Math.max(10, Math.ceil(Math.log(0.001) / Math.log(1 - p)));
    barres = geomPmf(p, Math.min(kmax, 80)).map((q, i) => ({ x: i + 1, p: q }));
    e = 1 / p;
    v = (1 - p) / (p * p);
    tronque = true;
  } else if (loi === 'poisson') {
    const kmax = Math.ceil(lambda + 6 * Math.sqrt(lambda) + 5);
    barres = poissonPmf(lambda, kmax).map((q, k) => ({ x: k, p: q }));
    e = lambda;
    v = lambda;
    tronque = true;
  } else {
    barres = uniformPmf(1, b).map((q, i) => ({ x: i + 1, p: q }));
    e = (b + 1) / 2;
    v = (b * b - 1) / 12;
  }
  const sigma = Math.sqrt(v);
  const masse = barres.reduce((a, x) => a + x.p, 0);

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Loi
          <select value={loi} onChange={(ev) => setLoi(ev.target.value as Loi)}>
            <option value="binomiale">Binomiale B(n, p)</option>
            <option value="geometrique">Géométrique G(p)</option>
            <option value="poisson">Poisson P(λ)</option>
            <option value="uniforme">Uniforme U(⟦1, n⟧)</option>
          </select>
        </label>
        {loi === 'binomiale' && (
          <label>
            n = {n}
            <input type="range" min={1} max={100} value={n} onChange={(ev) => setN(Number(ev.target.value))} />
          </label>
        )}
        {(loi === 'binomiale' || loi === 'geometrique') && (
          <label>
            p = {fmt(p)}
            <input type="range" min={0.01} max={0.99} step={0.01} value={p} onChange={(ev) => setP(Number(ev.target.value))} />
          </label>
        )}
        {loi === 'poisson' && (
          <label>
            λ = {fmt(lambda)}
            <input type="range" min={0.1} max={30} step={0.1} value={lambda} onChange={(ev) => setLambda(Number(ev.target.value))} />
          </label>
        )}
        {loi === 'uniforme' && (
          <label>
            n = {b}
            <input type="range" min={1} max={30} value={b} onChange={(ev) => setB(Number(ev.target.value))} />
          </label>
        )}
        {loi === 'binomiale' && (
          <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={poissonApprox} onChange={(ev) => setPoissonApprox(ev.target.checked)} />
            Superposer P(np)
          </label>
        )}
      </div>
      <BarChart barres={barres} superpose={superpose} moyenne={e} sigma={sigma} titre={`Diagramme en bâtons de la loi ${loi}`} />
      <div className="legend">
        <span>E(X) = {fmt(e)} (trait pointillé)</span>
        <span>V(X) = {fmt(v)}</span>
        <span>σ(X) = {fmt(sigma)} (bande : E ± σ)</span>
        {tronque && <span>Affichage tronqué : masse représentée {fmt(masse)}</span>}
        {superpose && <span>Contour doré : loi de Poisson de paramètre np = {fmt(n * p)}</span>}
      </div>
      {loi === 'binomiale' && poissonApprox && (
        <p className="small muted" style={{ marginTop: 8 }}>
          Observe : l’approximation est bonne quand n est grand et p petit (np modéré), mauvaise sinon. Le cadre précis est vu en 2e année (convergence en loi).
        </p>
      )}
    </div>
  );
}
