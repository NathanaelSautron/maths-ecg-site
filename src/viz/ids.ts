/** Identifiants des visualisations disponibles (le composant correspondant est dans src/viz/registry.tsx). */
export const VIZ_IDS = [
  'lois-discretes',
  'pertes-credit',
  'sommes-recurrence',
  'polynome-racines',
  'suites-recurrentes',
  'replication-matrice',
  'courbe-rendements',
  'lignes-niveau',
  'base-plan',
  'application-lineaire',
  'projecteur-plan',
  'directions-propres',
  'cauchy-schwarz',
  'projection-orthogonale',
  'theoreme-spectral',
  'gradient-niveau',
  'hessienne-extrema',
  'lagrange-contrainte',
  'densite-quantile',
  'covariance-correlation',
] as const;
export type VizId = (typeof VIZ_IDS)[number];
