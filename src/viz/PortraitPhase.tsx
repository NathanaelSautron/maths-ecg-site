import { useState } from 'react';

// Base propre fixe : seules les valeurs propres changent.
const V1 = [1, 0.35] as const;
const V2 = [-0.45, 1] as const;
const R = 3; // demi-largeur du plan affiché
const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−');

/** Trajectoires de X' = AX, avec A diagonalisable de valeurs propres l1 et l2. */
export function PortraitPhase() {
  const [l1, setL1] = useState(-0.4);
  const [l2, setL2] = useState(-1.2);
  const [angle, setAngle] = useState(40);

  const W = 400;
  const H = 300;
  const S = (H - 20) / (2 * R);
  const X = (x: number) => W / 2 + x * S;
  const Y = (y: number) => H / 2 - y * S;

  const point = (a: number, b: number, t: number) => {
    const u = a * Math.exp(l1 * t);
    const v = b * Math.exp(l2 * t);
    return [u * V1[0] + v * V2[0], u * V1[1] + v * V2[1]];
  };
  const dedans = (p: number[]) => Math.abs(p[0]) <= (R * W) / H && Math.abs(p[1]) <= R;
  /** Trajectoire partant de (a, b) dans la base propre, dans le sens du temps donné. */
  const chemin = (a: number, b: number, sens: 1 | -1) => {
    const pts: number[][] = [];
    for (let i = 0; i <= 400; i++) {
      const p = point(a, b, (sens * i) / 20);
      if (!dedans(p)) break;
      pts.push(p);
    }
    return pts;
  };
  const trace = (pts: number[][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');

  const fond = Array.from({ length: 16 }, (_, k) => {
    const th = (k * Math.PI) / 8 + Math.PI / 16;
    const a = 1.3 * Math.cos(th);
    const b = 1.3 * Math.sin(th);
    return [...chemin(a, b, -1).reverse(), ...chemin(a, b, 1)];
  });
  const th = (angle * Math.PI) / 180;
  // Départ choisi : loin si le système ramène vers l'équilibre, sinon tout près.
  const rayon = l1 < 0 && l2 < 0 ? 2 : l1 > 0 && l2 > 0 ? 0.4 : 1.8;
  const [x0, y0] = [rayon * Math.cos(th), rayon * Math.sin(th)];
  const det = V1[0] * V2[1] - V2[0] * V1[1];
  const a0 = (x0 * V2[1] - V2[0] * y0) / det;
  const b0 = (V1[0] * y0 - V1[1] * x0) / det;
  const choisie = chemin(a0, b0, 1);
  const fin = choisie[choisie.length - 1];

  const nature =
    l1 < 0 && l2 < 0
      ? 'équilibre stable : toutes les trajectoires tendent vers 0'
      : l1 > 0 && l2 > 0
        ? 'équilibre instable : toute trajectoire non nulle s’éloigne à l’infini'
        : l1 * l2 < 0
          ? 'point selle : l’équilibre est instable, même si certaines trajectoires s’en approchent d’abord'
          : 'une valeur propre nulle : les trajectoires ne tendent pas toutes vers 0';

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Portrait de phase d'un système différentiel linéaire à deux variables">
        <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke="var(--border)" />
        <line x1={X(0)} x2={X(0)} y1={0} y2={H} stroke="var(--border)" />
        {[V1, V2].map((v, i) => (
          <line key={i} x1={X(-9 * v[0])} y1={Y(-9 * v[1])} x2={X(9 * v[0])} y2={Y(9 * v[1])} stroke="var(--gold)" strokeWidth={1.2} strokeDasharray="5 4" />
        ))}
        {fond.map((pts, i) => (
          <path key={i} d={trace(pts)} fill="none" stroke="var(--muted)" strokeOpacity={0.45} strokeWidth={1} />
        ))}
        <path d={trace(choisie)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        <circle cx={X(x0)} cy={Y(y0)} r={4.5} fill="var(--accent)" />
        <circle cx={X(fin[0])} cy={Y(fin[1])} r={4} fill="var(--card)" stroke="var(--accent)" strokeWidth={2} />
        <circle cx={X(0)} cy={Y(0)} r={3} fill="var(--error)" />
        <text x={X(2.65)} y={Y(2.65 * V1[1]) + 16} fontSize="10" fill="var(--muted)">
          V₁
        </text>
        <text x={X(2.6 * V2[0]) + 8} y={Y(2.6)} fontSize="10" fill="var(--muted)">
          V₂
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Valeur propre λ₁ = {fr(l1)}
          <input type="range" min="-2" max="2" step="0.1" value={l1} onChange={(e) => setL1(Number(e.target.value))} />
        </label>
        <label>
          Valeur propre λ₂ = {fr(l2)}
          <input type="range" min="-2" max="2" step="0.1" value={l2} onChange={(e) => setL2(Number(e.target.value))} />
        </label>
        <label>
          Point de départ : {angle}°
          <input type="range" min="0" max="355" step="5" value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Disque plein : départ. Cercle vide : état après {fr((choisie.length - 1) / 20, 1)} unités de temps{choisie.length < 401 ? ', juste avant la sortie du cadre' : ''}. Ici, <strong>{nature}</strong>.
      </p>
    </div>
  );
}
