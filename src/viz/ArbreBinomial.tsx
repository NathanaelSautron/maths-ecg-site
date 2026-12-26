import { useMemo, useState } from 'react';

const S0 = 100;
const R = 0.02; // taux continu annuel
const T = 1;
const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

type Noeud = { S: number; V: number; exerce: boolean };

/** Arbre CRR : colonnes k = 0..n, j = nombre de hausses. */
function arbre(K: number, sigma: number, n: number, call: boolean, americaine: boolean) {
  const delta = T / n;
  const u = Math.exp(sigma * Math.sqrt(delta));
  const q = (Math.exp(R * delta) - 1 / u) / (u - 1 / u);
  const actu = Math.exp(-R * delta);
  const gain = (s: number) => Math.max(call ? s - K : K - s, 0);
  const cours = (k: number, j: number) => S0 * Math.pow(u, 2 * j - k);
  const col: Noeud[][] = [];
  col[n] = Array.from({ length: n + 1 }, (_, j) => ({ S: cours(n, j), V: gain(cours(n, j)), exerce: false }));
  for (let k = n - 1; k >= 0; k--) {
    col[k] = Array.from({ length: k + 1 }, (_, j) => {
      const attente = actu * (q * col[k + 1][j + 1].V + (1 - q) * col[k + 1][j].V);
      const g = gain(cours(k, j));
      const exerce = americaine && g > attente + 1e-9;
      return { S: cours(k, j), V: exerce ? g : attente, exerce };
    });
  }
  const delta0 = (col[1][1].V - col[1][0].V) / (col[1][1].S - col[1][0].S);
  return { col, q, u, delta0 };
}

export function ArbreBinomial() {
  const [call, setCall] = useState(false);
  const [americaine, setAmericaine] = useState(true);
  const [n, setN] = useState(3);
  const [K, setK] = useState(105);
  const [vol, setVol] = useState(20);
  const { col, q, u, delta0 } = useMemo(() => arbre(K, vol / 100, n, call, americaine), [K, vol, n, call, americaine]);

  const W = 400;
  const H = 250;
  const X = (k: number) => 32 + (k * (W - 64)) / n;
  const Y = (k: number, j: number) => H / 2 - ((2 * j - k) * (H - 46)) / (2 * n);

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <button type="button" className={call ? 'btn primary' : 'btn'} aria-pressed={call} onClick={() => setCall(true)}>
          Call
        </button>
        <button type="button" className={!call ? 'btn primary' : 'btn'} aria-pressed={!call} onClick={() => setCall(false)}>
          Put
        </button>
        <button type="button" className={!americaine ? 'btn primary' : 'btn'} aria-pressed={!americaine} onClick={() => setAmericaine(false)}>
          Européenne
        </button>
        <button type="button" className={americaine ? 'btn primary' : 'btn'} aria-pressed={americaine} onClick={() => setAmericaine(true)}>
          Américaine
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Arbre binomial des cours de l'action et des valeurs de l'option">
        {col.slice(0, n).map((c, k) =>
          c.map((_, j) =>
            [0, 1].map((h) => (
              <line key={`${k}-${j}-${h}`} x1={X(k)} y1={Y(k, j)} x2={X(k + 1)} y2={Y(k + 1, j + h)} stroke="var(--border)" strokeWidth={1.2} />
            )),
          ),
        )}
        {col.map((c, k) =>
          c.map((nd, j) => (
            <g key={`${k}-${j}`}>
              <rect
                x={X(k) - 25}
                y={Y(k, j) - 15}
                width={50}
                height={30}
                rx={6}
                fill="var(--card)"
                stroke={nd.exerce ? 'var(--error)' : 'var(--border)'}
                strokeWidth={nd.exerce ? 2 : 1}
              />
              <text x={X(k)} y={Y(k, j) - 3} fontSize="9" textAnchor="middle" fill="var(--muted)">
                {fr(nd.S)}
              </text>
              <text x={X(k)} y={Y(k, j) + 10} fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--accent)">
                {fr(nd.V, 2)}
              </text>
            </g>
          )),
        )}
      </svg>
      <div className="viz-ctrl">
        <label>
          Nombre de périodes n = {n}
          <input type="range" min="1" max="5" step="1" value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        <label>
          Prix d&apos;exercice K = {K} EUR
          <input type="range" min="80" max="120" step="1" value={K} onChange={(e) => setK(Number(e.target.value))} />
        </label>
        <label>
          Volatilité σ = {vol} %
          <input type="range" min="10" max="50" step="1" value={vol} onChange={(e) => setVol(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Prix : <strong>{fr(col[0][0].V, 3)} EUR</strong> · à détenir pour répliquer : <strong>{fr(delta0, 3)}</strong> action · u = {fr(u, 4)}, q ={' '}
        {fr(q, 4)}. Échéance 1 an, taux continu 2 %, S₀ = 100 EUR.
        {col[0][0].exerce ? ' L’exercice immédiat est optimal : la réplication ne sert plus.' : ''}
      </p>
    </div>
  );
}
