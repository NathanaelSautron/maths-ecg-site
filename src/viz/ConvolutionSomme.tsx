import { useState } from 'react';

type Mode = 'somme-unif' | 'minmax-exp';

/**
 * Visualisation interactive :
 * 1) Somme de n = 1, 2, 3 variables i.i.d. U([0, 1]) (rectangle -> triangle -> cloche parabolique) ;
 * 2) Densités du minimum (E(n)) et du maximum de n variables i.i.d. E(1) (premier vs dernier défaut).
 */
export function ConvolutionSomme() {
  const [mode, setMode] = useState<Mode>('somme-unif');
  const [nUnif, setNUnif] = useState(2);
  const [nExp, setNExp] = useState(4);

  const W = 380;
  const H = 220;
  const padL = 32;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const pdfUnifSum = (x: number, n: number): number => {
    if (n === 1) return x >= 0 && x <= 1 ? 1 : 0;
    if (n === 2) {
      if (x < 0 || x > 2) return 0;
      return x <= 1 ? x : 2 - x;
    }
    // n === 3 : Irwin-Hall(3) sur [0, 3]
    if (x < 0 || x > 3) return 0;
    if (x <= 1) return 0.5 * x * x;
    if (x <= 2) return 0.75 - (x - 1.5) * (x - 1.5);
    return 0.5 * (3 - x) * (3 - x);
  };

  if (mode === 'somme-unif') {
    const xMin = 0;
    const xMax = 3;
    const yMax = 1.15;
    const xOf = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const yOf = (y: number) => padT + (1 - Math.min(y, yMax) / yMax) * plotH;

    const pts: string[] = [];
    const area: string[] = [`M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)}`];
    const N = 150;
    for (let i = 0; i <= N; i++) {
      const x = (xMax * i) / N;
      const y = pdfUnifSum(x, nUnif);
      pts.push(`${i === 0 ? 'M' : 'L'} ${xOf(x).toFixed(1)} ${yOf(y).toFixed(1)}`);
      area.push(`L ${xOf(x).toFixed(1)} ${yOf(y).toFixed(1)}`);
    }
    area.push(`L ${xOf(xMax).toFixed(1)} ${yOf(0).toFixed(1)} Z`);

    const mean = nUnif * 0.5;
    const variance = nUnif / 12;

    return (
      <div className="viz">
        <div className="viz-controls">
          <label>
            Mode :
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="somme-unif">Convolution : somme de n lois U([0, 1])</option>
              <option value="minmax-exp">Min et Max de n lois E(1) indépendantes</option>
            </select>
          </label>
          <label>
            Nombre de variables n : {nUnif}
            <input type="range" min={1} max={3} step={1} value={nUnif} onChange={(e) => setNUnif(Number(e.target.value))} />
          </label>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 420, margin: '0 auto' }} role="img" aria-label="Densité de la somme de n lois uniformes indépendantes">
          <line x1={padL} y1={yOf(0)} x2={W - padR} y2={yOf(0)} className="axis" />
          <line x1={padL} y1={padT} x2={padL} y2={yOf(0)} className="axis" />
          <path d={area.join(' ')} fill="var(--accent)" fillOpacity="0.2" />
          <path d={pts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.4" />
          {[0, 1, 2, 3].map((k) => (
            <text key={k} x={xOf(k)} y={H - 8} textAnchor="middle" className="tick">{k}</text>
          ))}
        </svg>

        <div className="legend">
          <span>S_{nUnif} = U₁ + … + U_{nUnif} · E(S_n) = <strong>{mean.toFixed(2)}</strong> · V(S_n) = <strong>{variance.toFixed(3)}</strong></span>
          <span>{nUnif === 1 ? 'Rectangle uniforme' : nUnif === 2 ? 'Loi triangulaire (convolution U * U)' : 'Déjà une cloche lisse (prélude au TLC !)'}</span>
        </div>
      </div>
    );
  }

  // Mode Min / Max de n lois E(1) indépendantes
  const xMin = 0;
  const xMax = 6;
  const yMax = Math.max(1.2, nExp * 0.65);
  const xOf = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const yOf = (y: number) => padT + (1 - Math.min(y, yMax) / yMax) * plotH;

  const minPts: string[] = [];
  const maxPts: string[] = [];
  const N = 140;
  for (let i = 0; i <= N; i++) {
    const x = (xMax * i) / N;
    const fMin = nExp * Math.exp(-nExp * x);
    const fMax = nExp * Math.exp(-x) * Math.pow(1 - Math.exp(-x), nExp - 1);
    minPts.push(`${i === 0 ? 'M' : 'L'} ${xOf(x).toFixed(1)} ${yOf(fMin).toFixed(1)}`);
    maxPts.push(`${i === 0 ? 'M' : 'L'} ${xOf(x).toFixed(1)} ${yOf(fMax).toFixed(1)}`);
  }

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Mode :
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="somme-unif">Convolution : somme de n lois U([0, 1])</option>
            <option value="minmax-exp">Min et Max de n lois E(1) indépendantes</option>
          </select>
        </label>
        <label>
          Nombre d'émetteurs n : {nExp}
          <input type="range" min={1} max={8} step={1} value={nExp} onChange={(e) => setNExp(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 420, margin: '0 auto' }} role="img" aria-label="Densités du minimum et du maximum de n lois exponentielles indépendantes">
        <line x1={padL} y1={yOf(0)} x2={W - padR} y2={yOf(0)} className="axis" />
        <line x1={padL} y1={padT} x2={padL} y2={yOf(0)} className="axis" />
        <path d={minPts.join(' ')} fill="none" stroke="var(--error)" strokeWidth="2.4" />
        <path d={maxPts.join(' ')} fill="none" stroke="var(--link)" strokeWidth="2.4" />
        {[0, 2, 4, 6].map((k) => (
          <text key={k} x={xOf(k)} y={H - 8} textAnchor="middle" className="tick">{k}</text>
        ))}
      </svg>

      <div className="legend">
        <span>Rouge : min(T₁,…,T_n) ~ E({nExp}) · E(min) = <strong>{(1 / nExp).toFixed(2)}</strong></span>
        <span>Bleu : max(T₁,…,T_n) (dernier défaut, décalé vers la droite)</span>
      </div>
    </div>
  );
}
