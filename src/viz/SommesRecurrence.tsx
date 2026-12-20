import { useState } from 'react';

type Mode = 'entiers' | 'carres' | 'geometrique';

export function SommesRecurrence() {
  const [mode, setMode] = useState<Mode>('entiers');
  const [n, setN] = useState(8);
  const [q, setQ] = useState(0.5);

  const termes =
    mode === 'entiers'
      ? Array.from({ length: n }, (_, i) => ({ k: i + 1, v: i + 1 }))
      : mode === 'carres'
        ? Array.from({ length: n }, (_, i) => ({ k: i + 1, v: (i + 1) * (i + 1) }))
        : Array.from({ length: n + 1 }, (_, i) => ({ k: i, v: Math.pow(q, i) }));

  const somme = termes.reduce((a, t) => a + t.v, 0);
  const formule =
    mode === 'entiers'
      ? (n * (n + 1)) / 2
      : mode === 'carres'
        ? (n * (n + 1) * (2 * n + 1)) / 6
        : q === 1
          ? n + 1
          : (1 - Math.pow(q, n + 1)) / (1 - q);

  const maxV = Math.max(1e-9, ...termes.map((t) => t.v));
  const W = 620;
  const H = 200;
  const padL = 44;
  const padB = 28;
  const padT = 18;
  const plotW = W - padL - 14;
  const plotH = H - padT - padB;
  const step = plotW / termes.length;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Somme étudiée
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="entiers">Somme des entiers ∑ k</option>
            <option value="carres">Somme des carrés ∑ k²</option>
            <option value="geometrique">Somme géométrique ∑ qᵏ</option>
          </select>
        </label>
        <label>
          Rang n = {n}
          <input type="range" min={1} max={15} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        {mode === 'geometrique' && (
          <label>
            Raison q = {q.toLocaleString('fr-FR')}
            <input type="range" min={0.2} max={1.3} step={0.1} value={q} onChange={(e) => setQ(Number(e.target.value))} />
          </label>
        )}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Termes de la somme">
        <line x1={padL} y1={padT + plotH} x2={W - 10} y2={padT + plotH} className="axis" />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className="axis" />
        <text x={padL - 6} y={padT + 4} textAnchor="end" className="tick">
          {maxV >= 10 ? Math.round(maxV) : maxV.toFixed(2)}
        </text>
        <text x={padL - 6} y={padT + plotH + 4} textAnchor="end" className="tick">
          0
        </text>
        {termes.map((t, i) => {
          const h = (t.v / maxV) * plotH;
          const x = padL + i * step + Math.max(2, step * 0.14);
          const w = Math.max(4, step * 0.72);
          return (
            <g key={t.k}>
              <rect x={x} y={padT + plotH - h} width={w} height={h} rx={2} className="bar">
                <title>
                  k = {t.k} : {t.v.toFixed(3)}
                </title>
              </rect>
              <text x={x + w / 2} y={H - 8} textAnchor="middle" className="tick">
                {t.k}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="legend">
        <span>
          <strong>Somme directe :</strong> {somme.toLocaleString('fr-FR', { maximumFractionDigits: 4 })}
        </span>
        <span>
          <strong>Formule fermée :</strong> {formule.toLocaleString('fr-FR', { maximumFractionDigits: 4 })}
        </span>
        <span>
          {mode === 'entiers'
            ? 'n(n+1)/2'
            : mode === 'carres'
              ? 'n(n+1)(2n+1)/6'
              : q === 1
                ? 'n + 1'
                : '(1 − qⁿ⁺¹) / (1 − q)'}
        </span>
      </div>
    </div>
  );
}
