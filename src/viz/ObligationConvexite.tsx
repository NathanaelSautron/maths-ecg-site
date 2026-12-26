import { useMemo, useState } from 'react';

function bondMetrics(couponRate: number, maturity: number, y: number) {
  const N = 100;
  const c = couponRate * N;
  let price = 0;
  let dNum = 0;
  let cNum = 0;
  for (let t = 1; t <= maturity; t++) {
    const cf = t === maturity ? c + N : c;
    const df = Math.pow(1 + y, -t);
    const pv = cf * df;
    price += pv;
    dNum += t * pv;
    cNum += t * (t + 1) * pv;
  }
  const dMac = dNum / price;
  const dMod = dMac / (1 + y);
  const conv = cNum / (price * (1 + y) * (1 + y));
  return { price, dMac, dMod, conv };
}

export function ObligationConvexite() {
  const [couponPct, setCouponPct] = useState(4);
  const [maturity, setMaturity] = useState(10);
  const [y0Pct, setY0Pct] = useState(4);

  const c = couponPct / 100;
  const y0 = y0Pct / 100;

  const { exactPts, linPts, quadPts, metrics, shockExact, shockLin, shockQuad, pMin, pMax } = useMemo(() => {
    const m = bondMetrics(c, maturity, y0);
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) ys.push((i / 60) * 0.12);

    const ex = ys.map((y) => ({ y, p: bondMetrics(c, maturity, y).price }));
    const ln = ys.map((y) => ({ y, p: m.price * (1 - m.dMod * (y - y0)) }));
    const qd = ys.map((y) => ({
      y,
      p: m.price * (1 - m.dMod * (y - y0) + 0.5 * m.conv * (y - y0) * (y - y0)),
    }));

    const allEx = ex.map((pt) => pt.p);
    const lo = Math.max(0, Math.floor((Math.min(...allEx) - 10) / 10) * 10);
    const hi = Math.ceil((Math.max(...allEx) + 10) / 10) * 10;

    const dy = 0.02;
    const yShock = y0 + dy;
    const sEx = bondMetrics(c, maturity, yShock).price;
    const sLn = m.price * (1 - m.dMod * dy);
    const sQd = m.price * (1 - m.dMod * dy + 0.5 * m.conv * dy * dy);

    return {
      exactPts: ex,
      linPts: ln,
      quadPts: qd,
      metrics: m,
      shockExact: sEx,
      shockLin: sLn,
      shockQuad: sQd,
      pMin: lo,
      pMax: Math.max(lo + 40, hi),
    };
  }, [c, maturity, y0]);

  const W = 380;
  const H = 225;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const xS = (y: number) => padL + (y / 0.12) * (W - padL - padR);
  const yS = (p: number) => padT + (1 - (p - pMin) / (pMax - pMin)) * (H - padT - padB);

  const toPath = (arr: { y: number; p: number }[]) =>
    arr.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xS(pt.y).toFixed(1)},${yS(pt.p).toFixed(1)}`).join(' ');

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe prix-taux d'une obligation, tangente duration et approximation convexité">
        <defs>
          <clipPath id="bond-clip">
            <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--border)" strokeWidth={1} />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--border)" strokeWidth={1} />

        {/* Ticks Y */}
        {[0, 0.5, 1].map((frac) => {
          const val = pMin + frac * (pMax - pMin);
          const yy = yS(val);
          return (
            <g key={frac}>
              <line x1={padL - 3} y1={yy} x2={padL} y2={yy} stroke="var(--border)" strokeWidth={1} />
              <text x={padL - 6} y={yy + 3} fontSize="8.5" textAnchor="end" fill="var(--muted)">
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Ticks X */}
        {[0, 3, 6, 9, 12].map((pct) => (
          <text key={pct} x={xS(pct / 100)} y={H - 10} fontSize="8.5" textAnchor="middle" fill="var(--muted)">
            {pct}%
          </text>
        ))}

        {/* Courbes clippées */}
        <g clipPath="url(#bond-clip)">
          <path d={toPath(linPts)} fill="none" stroke="var(--error)" strokeWidth={1.4} strokeDasharray="4 3" />
          <path d={toPath(quadPts)} fill="none" stroke="var(--success)" strokeWidth={1.6} strokeDasharray="2 2" />
          <path d={toPath(exactPts)} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
          <circle cx={xS(y0)} cy={yS(metrics.price)} r={4} fill="var(--accent)" />
        </g>

        {/* Légende */}
        <text x={padL + 4} y={13} fontSize="8.5" fill="var(--accent)">
          — Prix exact P(y)
        </text>
        <text x={padL + 100} y={13} fontSize="8.5" fill="var(--error)">
          --- Tangente (Duration)
        </text>
        <text x={padL + 215} y={13} fontSize="8.5" fill="var(--success)">
          ··· Ordre 2 (+ Convexité)
        </text>
      </svg>

      <div className="viz-ctrl">
        <label>
          Coupon = {couponPct} %
          <input type="range" min="0" max="8" step="1" value={couponPct} onChange={(e) => setCouponPct(Number(e.target.value))} />
        </label>
        <label>
          Maturité T = {maturity} ans
          <input type="range" min="2" max="20" step="1" value={maturity} onChange={(e) => setMaturity(Number(e.target.value))} />
        </label>
        <label>
          Taux y₀ = {y0Pct} %
          <input type="range" min="1" max="9" step="1" value={y0Pct} onChange={(e) => setY0Pct(Number(e.target.value))} />
        </label>
      </div>

      <p className="meta">
        P(y₀) = <strong>{metrics.price.toFixed(2)}</strong> · D_Mac = <strong>{metrics.dMac.toFixed(2)} ans</strong> · D_mod ={' '}
        <strong>{metrics.dMod.toFixed(2)}</strong> · Convexité C = <strong>{metrics.conv.toFixed(1)}</strong>. Pour Δy = +2 % : exact{' '}
        <strong>{shockExact.toFixed(2)}</strong> vs tangente {shockLin.toFixed(2)} vs ordre 2 {shockQuad.toFixed(2)}.
      </p>
    </div>
  );
}
