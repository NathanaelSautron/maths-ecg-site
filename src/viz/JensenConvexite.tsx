import { useState } from 'react';

type Cle = 'ln' | 'racine' | 'inverse' | 'neutre';
const U: Record<Cle, { nom: string; u: (x: number) => number; inv: (y: number) => number }> = {
  neutre: { nom: 'u(x) = x (neutre au risque)', u: (x) => x, inv: (y) => y },
  racine: { nom: 'u(x) = √x', u: Math.sqrt, inv: (y) => y * y },
  ln: { nom: 'u(x) = ln x', u: Math.log, inv: Math.exp },
  inverse: { nom: 'u(x) = −1/x', u: (x) => -1 / x, inv: (y) => -1 / y },
};

const XMIN = 20;
const XMAX = 220;
const fr = (x: number, d = 2) => x.toFixed(d).replace('.', ',');

export function JensenConvexite() {
  const [cle, setCle] = useState<Cle>('ln');
  const [a, setA] = useState(50);
  const [b, setB] = useState(150);
  const [p, setP] = useState(50); // probabilité de la valeur basse, en %
  const { u, inv } = U[cle];

  const q = p / 100;
  const m = q * a + (1 - q) * b;
  const eu = q * u(a) + (1 - q) * u(b);
  const ce = inv(eu);

  const W = 400;
  const H = 230;
  const L = 16;
  const D = W - 16;
  const T = 24;
  const B = H - 34;
  const lo = u(XMIN);
  const hi = u(XMAX);
  const X = (x: number) => L + ((x - XMIN) / (XMAX - XMIN)) * (D - L);
  const Y = (y: number) => B - ((y - lo) / (hi - lo)) * (B - T);
  const courbe = Array.from({ length: 121 }, (_, i) => {
    const x = XMIN + (i * (XMAX - XMIN)) / 120;
    return `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(u(x)).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <select className="btn" value={cle} onChange={(e) => setCle(e.target.value as Cle)} aria-label="Fonction d'utilité">
          {(Object.keys(U) as Cle[]).map((k) => (
            <option key={k} value={k}>
              {U[k].nom}
            </option>
          ))}
        </select>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe d'utilité, corde, utilité espérée et équivalent certain">
        <line x1={L} x2={D} y1={B} y2={B} stroke="var(--border)" />
        {[50, 100, 150, 200].map((x) => (
          <text key={x} x={X(x)} y={B + 13} fontSize="9" textAnchor="middle" fill="var(--muted)">
            {x}
          </text>
        ))}
        <text x={(L + D) / 2} y={H - 6} fontSize="9" textAnchor="middle" fill="var(--muted)">
          Richesse x (EUR)
        </text>
        {/* Équivalent certain : horizontale depuis la corde jusqu'à la courbe */}
        <line x1={X(m)} x2={X(ce)} y1={Y(eu)} y2={Y(eu)} stroke="var(--error)" strokeWidth={1.6} />
        <line x1={X(ce)} x2={X(ce)} y1={Y(eu)} y2={B} stroke="var(--error)" strokeWidth={1.2} strokeDasharray="4 3" />
        <line x1={X(m)} x2={X(m)} y1={Y(u(m))} y2={B} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        <path d={courbe} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        <line x1={X(a)} y1={Y(u(a))} x2={X(b)} y2={Y(u(b))} stroke="var(--fg)" strokeWidth={1.4} />
        {[a, b].map((x, i) => (
          <circle key={i} cx={X(x)} cy={Y(u(x))} r={3.5} fill="var(--fg)" />
        ))}
        <circle cx={X(m)} cy={Y(u(m))} r={4} fill="var(--accent)" />
        <circle cx={X(m)} cy={Y(eu)} r={4} fill="var(--error)" />
        <text x={L} y={13} fontSize="9.5" fill="var(--accent)">
          ● u(E(X))
        </text>
        <text x={L + 62} y={13} fontSize="9.5" fill="var(--error)">
          ● E(u(X)), sur la corde
        </text>
        <text x={L + 190} y={13} fontSize="9.5" fill="var(--muted)">
          trait rouge : prime de risque
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Valeur basse a = {a} EUR
          <input type="range" min="20" max="95" step="5" value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          Valeur haute b = {b} EUR
          <input type="range" min="105" max="220" step="5" value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label>
          Probabilité de a = {p} %
          <input type="range" min="5" max="95" step="5" value={p} onChange={(e) => setP(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Espérance <strong>{fr(m)} EUR</strong> · équivalent certain <strong>{fr(ce)} EUR</strong> · prime de risque <strong>{fr(Math.max(0, m - ce))} EUR</strong>.
      </p>
    </div>
  );
}
