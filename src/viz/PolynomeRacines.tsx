import { useState } from 'react';

type Mode = 'trinome' | 'obligation';

export function PolynomeRacines() {
  const [mode, setMode] = useState<Mode>('trinome');
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(2);
  // Obligation 2 ans : nominal 100, coupon C, prix P0
  const [coupon, setCoupon] = useState(5);
  const [prix, setPrix] = useState(98);

  const W = 620;
  const H = 220;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  if (mode === 'trinome') {
    const delta = b * b - 4 * a * c;
    const racines =
      a === 0
        ? b !== 0
          ? [-c / b]
          : []
        : delta > 0
          ? [(-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a)].sort((x, y) => x - y)
          : delta === 0
            ? [-b / (2 * a)]
            : [];

    const xmin = -4;
    const xmax = 6;
    const xs = Array.from({ length: 121 }, (_, i) => xmin + ((xmax - xmin) * i) / 120);
    const f = (x: number) => a * x * x + b * x + c;
    const ys = xs.map(f);
    const ymin = Math.min(-2, ...ys);
    const ymax = Math.max(2, ...ys);
    const toX = (x: number) => padL + ((x - xmin) / (xmax - xmin)) * plotW;
    const toY = (y: number) => padT + ((ymax - y) / (ymax - ymin)) * plotH;
    const path = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(ys[i]).toFixed(1)}`).join(' ');

    return (
      <div className="viz">
        <div className="viz-controls">
          <label>
            Mode
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="trinome">Trinôme ax² + bx + c</option>
              <option value="obligation">Taux actuariel d’une obligation (2 ans)</option>
            </select>
          </label>
          <label>
            a = {a}
            <input type="range" min={-3} max={3} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value) || 0.5)} />
          </label>
          <label>
            b = {b}
            <input type="range" min={-6} max={6} step={0.5} value={b} onChange={(e) => setB(Number(e.target.value))} />
          </label>
          <label>
            c = {c}
            <input type="range" min={-6} max={6} step={0.5} value={c} onChange={(e) => setC(Number(e.target.value))} />
          </label>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe du trinôme et ses racines">
          <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} className="axis" />
          <line x1={toX(0)} y1={padT} x2={toX(0)} y2={padT + plotH} className="axis" />
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
          {racines
            .filter((r) => r >= xmin && r <= xmax)
            .map((r, i) => (
              <g key={i}>
                <circle cx={toX(r)} cy={toY(0)} r={5} fill="var(--gold)" />
                <text x={toX(r)} y={toY(0) - 10} textAnchor="middle" className="tick">
                  {r.toFixed(2)}
                </text>
              </g>
            ))}
          <text x={padL - 6} y={toY(0) + 4} textAnchor="end" className="tick">
            0
          </text>
          <text x={toX(xmin)} y={H - 6} textAnchor="start" className="tick">
            {xmin}
          </text>
          <text x={toX(xmax)} y={H - 6} textAnchor="end" className="tick">
            {xmax}
          </text>
        </svg>

        <div className="legend">
          <span>
            <strong>Δ =</strong> {delta.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
          </span>
          <span>
            <strong>Racines :</strong>{' '}
            {racines.length === 0 ? 'aucune racine réelle' : racines.map((r) => r.toLocaleString('fr-FR', { maximumFractionDigits: 3 })).join(' ; ')}
          </span>
          {racines.length === 2 && (
            <span>
              S = {(-b / a).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} · P = {(c / a).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Mode obligation : P0 * u^2 - coupon * u - (100 + coupon) = 0 avec u = 1 + r
  const disc = coupon * coupon + 4 * prix * (100 + coupon);
  const uPos = (coupon + Math.sqrt(disc)) / (2 * prix);
  const rStar = uPos - 1;
  const rmin = -0.02;
  const rmax = 0.16;
  const rs = Array.from({ length: 100 }, (_, i) => rmin + ((rmax - rmin) * i) / 99);
  const van = (r: number) => coupon / (1 + r) + (100 + coupon) / Math.pow(1 + r, 2) - prix;
  const vs = rs.map(van);
  const ymin = Math.min(-5, ...vs);
  const ymax = Math.max(5, ...vs);
  const toX = (r: number) => padL + ((r - rmin) / (rmax - rmin)) * plotW;
  const toY = (y: number) => padT + ((ymax - y) / (ymax - ymin)) * plotH;
  const path = rs.map((r, i) => `${i === 0 ? 'M' : 'L'}${toX(r).toFixed(1)},${toY(vs[i]).toFixed(1)}`).join(' ');

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Mode
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="trinome">Trinôme ax² + bx + c</option>
            <option value="obligation">Taux actuariel d’une obligation (2 ans)</option>
          </select>
        </label>
        <label>
          Coupon annuel = {coupon} €
          <input type="range" min={1} max={10} step={0.5} value={coupon} onChange={(e) => setCoupon(Number(e.target.value))} />
        </label>
        <label>
          Prix de marché P₀ = {prix} €
          <input type="range" min={85} max={112} step={1} value={prix} onChange={(e) => setPrix(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Valeur actuelle nette de l'obligation selon le taux">
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} className="axis" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        {rStar >= rmin && rStar <= rmax && (
          <g>
            <circle cx={toX(rStar)} cy={toY(0)} r={5} fill="var(--gold)" />
            <text x={toX(rStar)} y={toY(0) - 10} textAnchor="middle" className="tick">
              r* = {(rStar * 100).toFixed(2)} %
            </text>
          </g>
        )}
        <text x={padL - 6} y={toY(0) + 4} textAnchor="end" className="tick">
          0 €
        </text>
        <text x={toX(0)} y={H - 6} textAnchor="middle" className="tick">
          0 %
        </text>
        <text x={toX(0.08)} y={H - 6} textAnchor="middle" className="tick">
          8 %
        </text>
        <text x={toX(0.15)} y={H - 6} textAnchor="middle" className="tick">
          15 %
        </text>
      </svg>

      <div className="legend">
        <span>
          <strong>Taux actuariel r* :</strong> {(rStar * 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %
        </span>
        <span>
          Équation : {prix}(1+r)² − {coupon}(1+r) − {100 + coupon} = 0
        </span>
      </div>
    </div>
  );
}
