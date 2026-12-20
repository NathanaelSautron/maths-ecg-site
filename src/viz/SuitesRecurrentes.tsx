import { useState } from 'react';

type Famille = 'ag' | 'racine' | 'heron';

export function SuitesRecurrentes() {
  const [famille, setFamille] = useState<Famille>('ag');
  const [a, setA] = useState(0.6);
  const [u0, setU0] = useState(0.5);

  const b = 2;
  const f = (x: number) =>
    famille === 'ag' ? a * x + b : famille === 'racine' ? Math.sqrt(Math.max(0, 2 + x)) : 0.5 * (x + 2 / Math.max(0.15, x));

  const termes: number[] = [u0];
  for (let i = 0; i < 10; i++) termes.push(f(termes[termes.length - 1]));

  const xmin = famille === 'heron' ? 0.2 : -1;
  const xmax = famille === 'ag' ? Math.max(6, u0 + 1, b / Math.max(0.15, 1 - a) + 1.5) : 4.5;
  const ymin = xmin;
  const ymax = xmax;

  const W = 620;
  const H = 260;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) => padL + ((x - xmin) / (xmax - xmin)) * plotW;
  const toY = (y: number) => padT + ((ymax - y) / (ymax - ymin)) * plotH;

  const xs = Array.from({ length: 120 }, (_, i) => xmin + ((xmax - xmin) * i) / 119);
  const curve = xs
    .map((x, i) => {
      const y = Math.min(ymax, Math.max(ymin, f(x)));
      return `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
    })
    .join(' ');

  // Escalier / toile d'araignée : (u0, ymin) -> (u0, u1) -> (u1, u1) -> (u1, u2) -> ...
  const pts: string[] = [];
  if (termes[0] >= xmin && termes[0] <= xmax) {
    pts.push(`M${toX(termes[0]).toFixed(1)},${toY(Math.max(ymin, 0)).toFixed(1)}`);
    for (let i = 0; i < 8; i++) {
      const ux = Math.min(xmax, Math.max(xmin, termes[i]));
      const uy = Math.min(ymax, Math.max(ymin, termes[i + 1]));
      pts.push(`L${toX(ux).toFixed(1)},${toY(uy).toFixed(1)}`);
      pts.push(`L${toX(uy).toFixed(1)},${toY(uy).toFixed(1)}`);
    }
  }

  const pointFixe = famille === 'ag' ? (a !== 1 ? b / (1 - a) : null) : famille === 'racine' ? 2 : Math.SQRT2;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Suite uₙ₊₁ = f(uₙ)
          <select value={famille} onChange={(e) => setFamille(e.target.value as Famille)}>
            <option value="ag">Arithmético-géométrique : a·uₙ + 2</option>
            <option value="racine">Croissante majorée : √(2 + uₙ)</option>
            <option value="heron">Héron (point fixe √2) : ½(uₙ + 2/uₙ)</option>
          </select>
        </label>
        {famille === 'ag' && (
          <label>
            Pente a = {a.toLocaleString('fr-FR')}
            <input type="range" min={-0.8} max={0.85} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} />
          </label>
        )}
        <label>
          Terme initial u₀ = {u0.toLocaleString('fr-FR')}
          <input type="range" min={0.4} max={4} step={0.2} value={u0} onChange={(e) => setU0(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Représentation en escalier d'une suite récurrente">
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} className="axis" />
        <line x1={toX(0)} y1={padT} x2={toX(0)} y2={padT + plotH} className="axis" />
        <line x1={toX(xmin)} y1={toY(xmin)} x2={toX(xmax)} y2={toY(xmax)} className="mean" />
        <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        <path d={pts.join(' ')} fill="none" stroke="var(--gold)" strokeWidth={1.8} />
        {pointFixe !== null && pointFixe >= xmin && pointFixe <= xmax && (
          <circle cx={toX(pointFixe)} cy={toY(pointFixe)} r={4.5} fill="var(--error)" />
        )}
        <text x={toX(xmax) - 4} y={toY(xmax) + 14} textAnchor="end" className="tick">
          y = x
        </text>
      </svg>

      <div className="legend">
        <span>
          <strong>Point fixe ℓ :</strong> {pointFixe !== null ? pointFixe.toLocaleString('fr-FR', { maximumFractionDigits: 4 }) : 'aucun'}
        </span>
        <span>
          <strong>Premiers termes :</strong> {termes.slice(0, 5).map((v) => v.toFixed(2)).join(' → ')} → … → u₁₀ ≈ {termes[10].toFixed(4)}
        </span>
      </div>
    </div>
  );
}
