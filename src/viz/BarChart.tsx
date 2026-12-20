/** Diagramme en bâtons SVG accessible, sans dépendance. */
export type Barre = { x: number; p: number; tail?: boolean };

export function BarChart({
  barres,
  superpose,
  moyenne,
  sigma,
  ligneVerticale,
  titre,
}: {
  barres: Barre[];
  /** Seconde loi tracée en contour (comparaison). */
  superpose?: Barre[];
  moyenne?: number;
  sigma?: number;
  ligneVerticale?: { x: number; label: string };
  titre: string;
}) {
  const W = 640;
  const H = 260;
  const m = { l: 44, r: 12, t: 12, b: 30 };
  const xs = barres.map((b) => b.x);
  const xmin = Math.min(...xs);
  const xmax = Math.max(...xs);
  const n = xmax - xmin + 1;
  const pmax = Math.max(...barres.map((b) => b.p), ...(superpose ?? []).map((b) => b.p), 1e-9);
  const bw = (W - m.l - m.r) / n;
  const X = (x: number) => m.l + (x - xmin) * bw + bw / 2;
  const Y = (p: number) => m.t + (H - m.t - m.b) * (1 - p / pmax);
  const pas = Math.max(1, Math.ceil(n / 16));
  const ticksY = [0, pmax / 2, pmax];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titre}>
      <title>{titre}</title>
      {moyenne !== undefined && sigma !== undefined && (
        <rect className="band" x={X(moyenne - sigma)} y={m.t} width={Math.max(0, 2 * sigma * bw)} height={H - m.t - m.b} />
      )}
      <line className="axis" x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} />
      {ticksY.map((t, i) => (
        <text key={i} className="tick" x={m.l - 6} y={Y(t) + 4} textAnchor="end">
          {t.toFixed(t < 0.1 ? 3 : 2)}
        </text>
      ))}
      {barres.map((b) => (
        <rect key={b.x} className={`bar ${b.tail ? 'tail' : ''}`} x={X(b.x) - bw * 0.36} width={bw * 0.72} y={Y(b.p)} height={Math.max(0, H - m.b - Y(b.p))}>
          <title>{`P(X = ${b.x}) = ${b.p.toFixed(4)}`}</title>
        </rect>
      ))}
      {superpose && (
        <polyline className="bar2" points={superpose.filter((b) => b.x >= xmin && b.x <= xmax).map((b) => `${X(b.x)},${Y(b.p)}`).join(' ')} />
      )}
      {moyenne !== undefined && <line className="mean" x1={X(moyenne)} x2={X(moyenne)} y1={m.t} y2={H - m.b} />}
      {ligneVerticale && (
        <g>
          <line x1={X(ligneVerticale.x) + bw / 2} x2={X(ligneVerticale.x) + bw / 2} y1={m.t} y2={H - m.b} stroke="var(--error)" strokeWidth={2} />
          <text className="tick" x={X(ligneVerticale.x) + bw / 2 + 4} y={m.t + 12}>
            {ligneVerticale.label}
          </text>
        </g>
      )}
      {barres
        .filter((b) => (b.x - xmin) % pas === 0)
        .map((b) => (
          <text key={b.x} className="tick" x={X(b.x)} y={H - m.b + 16} textAnchor="middle">
            {b.x}
          </text>
        ))}
    </svg>
  );
}
