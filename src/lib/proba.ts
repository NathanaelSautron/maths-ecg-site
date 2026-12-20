/** Lois discrètes usuelles : probabilités ponctuelles, espérance, variance, quantiles. */
export function logFact(n: number): number {
  let s = 0;
  for (let k = 2; k <= n; k++) s += Math.log(k);
  return s;
}
export function binomPmf(n: number, p: number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= n; k++) {
    if (p === 0) out.push(k === 0 ? 1 : 0);
    else if (p === 1) out.push(k === n ? 1 : 0);
    else out.push(Math.exp(logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  }
  return out;
}
/** Loi de Poisson tronquée à kmax (la masse restante est ignorée). */
export function poissonPmf(lambda: number, kmax: number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= kmax; k++) {
    if (lambda <= 0) out.push(k === 0 ? 1 : 0);
    else out.push(Math.exp(-lambda + k * Math.log(lambda) - logFact(k)));
  }
  return out;
}
/** Loi géométrique sur N* : indice i ↔ valeur i+1, tronquée à kmax. */
export function geomPmf(p: number, kmax: number): number[] {
  const out: number[] = [];
  for (let k = 1; k <= kmax; k++) out.push(p * Math.pow(1 - p, k - 1));
  return out;
}
export function uniformPmf(a: number, b: number): number[] {
  const n = b - a + 1;
  return Array.from({ length: n }, () => 1 / n);
}
/** Plus petit indice k tel que la somme des pmf[0..k] atteint alpha (alpha dans ]0,1[). */
export function quantile(pmf: number[], alpha: number): number {
  let c = 0;
  for (let k = 0; k < pmf.length; k++) {
    c += pmf[k];
    if (c >= alpha - 1e-12) return k;
  }
  return pmf.length - 1;
}
export function moments(values: number[], pmf: number[]): { e: number; v: number } {
  let e = 0;
  let e2 = 0;
  values.forEach((x, i) => {
    e += x * pmf[i];
    e2 += x * x * pmf[i];
  });
  return { e, v: e2 - e * e };
}
