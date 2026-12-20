/** Identifiants des visualisations disponibles (le composant correspondant est dans src/viz/registry.tsx). */
export const VIZ_IDS = ['lois-discretes', 'pertes-credit'] as const;
export type VizId = (typeof VIZ_IDS)[number];
