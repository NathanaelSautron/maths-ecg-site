import { useMemo, useState } from 'react';

type ConfLevel = '90' | '95' | '99';

const Z_CRIT: Record<ConfLevel, number> = {
  '90': 1.6449,
  '95': 1.96,
  '99': 2.5758,
};

/** Générateur pseudo-aléatoire déterministe (Mulberry32) + Box-Muller pour N(0,1). */
function sampleNormals(seed: number, count: number): number[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: number[] = [];
  for (let i = 0; i < count; i += 2) {
    const u1 = Math.max(1e-12, rand());
    const u2 = rand();
    const r = Math.sqrt(-2 * Math.log(u1));
    const th = 2 * Math.PI * u2;
    out.push(r * Math.cos(th));
    if (i + 1 < count) out.push(r * Math.sin(th));
  }
  return out;
}

export function IntervalleConfiance() {
  const [n, setN] = useState(40);
  const [level, setLevel] = useState<ConfLevel>('95');
  const [seed, setSeed] = useState(7);

  const mu = 10;
  const sigma = 2;
  const K = 20;
  const u = Z_CRIT[level];
  const halfWidth = u * (sigma / Math.sqrt(n));

  const intervals = useMemo(() => {
    // On tire K moyennes empiriques directement selon N(mu, sigma^2 / n)
    const zs = sampleNormals(seed * 997 + n * 13, K);
    const se = sigma / Math.sqrt(n);
    return zs.map((z) => {
      const mean = mu + se * z;
      const lo = mean - halfWidth;
      const hi = mean + halfWidth;
      const covers = lo <= mu && mu <= hi;
      return { mean, lo, hi, covers };
    });
  }, [n, seed, halfWidth]);

  const coveredCount = intervals.filter((it) => it.covers).length;

  const W = 380;
  const H = 235;
  const padL = 30;
  const padR = 16;
  const padT = 24;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xMin = 6.0;
  const xMax = 14.0;

  const toX = (x: number) => padL + ((Math.max(xMin, Math.min(xMax, x)) - xMin) / (xMax - xMin)) * plotW;

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>20 intervalles de confiance à {level} % autour de μ = 10 (σ = 2)</strong>
        <div className="row" style={{ gap: '0.35rem' }}>
          {(['90', '95', '99'] as ConfLevel[]).map((lv) => (
            <button
              key={lv}
              type="button"
              className={level === lv ? 'btn primary' : 'btn'}
              onClick={() => setLevel(lv)}
            >
              {lv} %
            </button>
          ))}
          <button type="button" className="btn" onClick={() => setSeed((s) => s + 1)}>
            Nouveau tirage
          </button>
        </div>
      </div>

      <label className="viz-slider">
        <span>Taille d’échantillon n = {n} (demi-largeur ±{halfWidth.toFixed(2)})</span>
        <input
          type="range"
          min={10}
          max={200}
          step={5}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="20 intervalles de confiance aléatoires autour de la vraie moyenne mu">
        {/* Axe horizontal */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="currentColor" strokeOpacity={0.35} />
        {[6, 8, 10, 12, 14].map((x) => (
          <g key={x}>
            <line x1={toX(x)} y1={H - padB} x2={toX(x)} y2={H - padB + 4} stroke="currentColor" strokeOpacity={0.4} />
            <text x={toX(x)} y={H - padB + 16} fontSize={10} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
              {x}
            </text>
          </g>
        ))}

        {/* Ligne verticale mu = 10 */}
        <line x1={toX(mu)} y1={padT - 6} x2={toX(mu)} y2={H - padB} stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="4 3" />
        <text x={toX(mu)} y={13} fontSize={10} textAnchor="middle" fill="var(--accent)" fontWeight={600}>
          μ = 10
        </text>

        {/* 20 intervalles */}
        {intervals.map((it, idx) => {
          const y = padT + ((idx + 0.5) / K) * plotH;
          const color = it.covers ? 'var(--ok, #16a34a)' : 'var(--err, #dc2626)';
          return (
            <g key={idx}>
              <line x1={toX(it.lo)} y1={y} x2={toX(it.hi)} y2={y} stroke={color} strokeWidth={2} />
              <circle cx={toX(it.mean)} cy={y} r={2.4} fill={color} />
            </g>
          );
        })}
      </svg>

      <div className="viz-meta">
        <span>Couverture observée : {coveredCount} / {K} ({Math.round((100 * coveredCount) / K)} %)</span>
        <span>Le vrai paramètre μ est fixe ; c’est l’intervalle qui est aléatoire.</span>
      </div>
    </div>
  );
}
