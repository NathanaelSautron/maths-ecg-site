import type { Question } from '../content/schema';

export type Reponse = { choix?: number[]; valeur?: string; bool?: boolean };

/** Lit un nombre écrit à la française ou à l'anglaise, ou une fraction simple « a/b ». */
export function parseNombre(s: string): number | null {
  const t = s.trim().replace(/\s/g, '').replace(',', '.');
  if (t === '') return null;
  const frac = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  return /^-?\d*\.?\d+(e-?\d+)?$/i.test(t) ? Number(t) : null;
}

export function corriger(q: Question, r: Reponse): boolean {
  switch (q.type) {
    case 'qcm': {
      const a = [...(r.choix ?? [])].sort((x, y) => x - y);
      const b = [...q.reponses].sort((x, y) => x - y);
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    case 'numerique': {
      const v = parseNombre(r.valeur ?? '');
      if (v === null) return false;
      // tolérance absolue déclarée, plus une marge d'arrondi relative minime
      return Math.abs(v - q.reponse) <= q.tolerance + 1e-9 * Math.max(1, Math.abs(q.reponse));
    }
    case 'vraifaux':
      return r.bool === q.reponse;
  }
}

export const SEUIL_SORTIE = 0.8;
