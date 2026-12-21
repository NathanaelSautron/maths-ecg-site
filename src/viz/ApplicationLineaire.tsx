import { useState } from 'react';

/**
 * Visualisation interactive d'une application linéaire f : R^2 -> R^2 de matrice [[a, b], [c, d]] :
 * image du carré unité, déterminant (aire orientée), rang et dimension du noyau (théorème du rang).
 */
export function ApplicationLineaire() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0);
  const [d, setD] = useState(1);

  const det = a * d - b * c;
  const rg = Math.abs(det) > 1e-9 ? 2 : a === 0 && b === 0 && c === 0 && d === 0 ? 0 : 1;
  const dimKer = 2 - rg;

  const W = 420;
  const H = 300;
  const pad = 32;
  const minC = -3;
  const maxC = 5;
  const xOf = (x: number) => pad + ((x - minC) / (maxC - minC)) * (W - 2 * pad);
  const yOf = (y: number) => H - pad - ((y - minC) / (maxC - minC)) * (H - 2 * pad);

  // Carré unité et son image
  const sq = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const img = [
    [0, 0],
    [a, c],
    [a + b, c + d],
    [b, d],
  ];
  const toPts = (arr: number[][]) => arr.map(([x, y]) => `${xOf(x).toFixed(1)},${yOf(y).toFixed(1)}`).join(' ');

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          a = {a} (f(e₁)ₓ)
          <input type="range" min={-2} max={3} step={1} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          b = {b} (f(e₂)ₓ)
          <input type="range" min={-2} max={3} step={1} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label>
          c = {c} (f(e₁)ᵧ)
          <input type="range" min={-2} max={3} step={1} value={c} onChange={(e) => setC(Number(e.target.value))} />
        </label>
        <label>
          d = {d} (f(e₂)ᵧ)
          <input type="range" min={-2} max={3} step={1} value={d} onChange={(e) => setD(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Image du carré unité par une application linéaire de R^2">
        <defs>
          <clipPath id="clip-al">
            <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
          </clipPath>
        </defs>
        <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="none" className="axis" />
        <line x1={xOf(0)} y1={pad} x2={xOf(0)} y2={H - pad} className="axis" />
        <line x1={pad} y1={yOf(0)} x2={W - pad} y2={yOf(0)} className="axis" />
        <g clipPath="url(#clip-al)">
          {/* Carré unité initial */}
          <polygon points={toPts(sq)} fill="var(--muted)" fillOpacity="0.14" stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="1.5" />
          {/* Parallélogramme image */}
          <polygon
            points={toPts(img)}
            fill={rg === 2 ? 'var(--accent)' : 'var(--error)'}
            fillOpacity="0.22"
            stroke={rg === 2 ? 'var(--accent)' : 'var(--error)'}
            strokeWidth="2"
          />
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(a)} y2={yOf(c)} stroke="var(--accent)" strokeWidth="2.6" />
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(b)} y2={yOf(d)} stroke="var(--link)" strokeWidth="2.6" />
          <circle cx={xOf(a)} cy={yOf(c)} r={4} fill="var(--accent)" />
          <circle cx={xOf(b)} cy={yOf(d)} r={4} fill="var(--link)" />
        </g>
        <text x={xOf(a) + 6} y={yOf(c) - 6} className="tick">f(e₁)=({a},{c})</text>
        <text x={xOf(b) + 6} y={yOf(d) + 12} className="tick">f(e₂)=({b},{d})</text>
      </svg>

      <div className="legend">
        <span>det(A) = <strong>{det}</strong></span>
        <span>rg(f) = <strong>{rg}</strong> · dim ker(f) = <strong>{dimKer}</strong> (rg + dim ker = 2)</span>
        <span>
          <strong>
            {rg === 2 ? 'Automorphisme (bijectif)' : rg === 1 ? 'Non injectif (image = droite)' : 'Application nulle'}
          </strong>
        </span>
      </div>
    </div>
  );
}
