import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TAGS, TAG_LABELS, carte, chapitreById, chapitres, modules } from '../data';
import {
  ajouterMinutes,
  ERREUR_LIBELLES,
  ERREUR_TYPES,
  exportEnRetard,
  useProgress,
  type ErreurType,
} from '../store/progress';
import { carnetDuJour, toutesLesCartes } from '../lib/session';
import { chapitreValide, statutChapitre } from '../lib/statut';

function cleJour(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function TableauPage() {
  const p = useProgress();
  const maintenant = new Date();
  const cartes = useMemo(() => toutesLesCartes(p, chapitres, maintenant), [p]);
  const carnetActif = p.carnet.filter((e) => !e.resolu);
  const carnetDus = carnetDuJour(p, maintenant);

  // Saisie manuelle de temps travaillé (brouillon / papier)
  const [dateSaisie, setDateSaisie] = useState(() => cleJour(new Date()));
  const [minutesSaisie, setMinutesSaisie] = useState('30');
  const [msgTemps, setMsgTemps] = useState<string | null>(null);

  const minutesTotal = Object.values(p.journal).reduce((a, b) => a + b, 0);
  const jours14 = useMemo(() => {
    const out: { jour: string; label: string; minutes: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(maintenant.getTime() - i * 86400000);
      const k = cleJour(d);
      out.push({
        jour: k,
        label: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        minutes: p.journal[k] ?? 0,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.journal]);
  const minutes7j = jours14.slice(-7).reduce((a, x) => a + x.minutes, 0);
  const maxMin = Math.max(30, ...jours14.map((j) => j.minutes));

  // Avancement par module
  const statsModules = modules.map((m) => {
    const liste = carte.chapitres.filter((c) => c.module === m.id);
    const rediges = liste.filter((c) => !!chapitreById(c.id)).length;
    const valides = liste.filter((c) => chapitreValide(p, c.id)).length;
    const enCours = liste.filter((c) => statutChapitre(p, c.id) === 'en-cours').length;
    return { mod: m, total: liste.length, rediges, valides, enCours };
  });

  // Avancement par étiquette
  const statsTags = ALL_TAGS.map((tag) => {
    const liste = carte.chapitres.filter((c) => c.tags.includes(tag));
    const valides = liste.filter((c) => chapitreValide(p, c.id)).length;
    return { tag, total: liste.length, valides };
  });

  // Taux de réussite exercices et tests
  const essaisEx = Object.values(p.chapitres).flatMap((c) => Object.values(c.exercices));
  const tauxEx = essaisEx.length
    ? Math.round((100 * essaisEx.reduce((a, x) => a + x.points, 0)) / Math.max(1, essaisEx.reduce((a, x) => a + x.max, 0)))
    : null;
  const sorties = Object.values(p.chapitres)
    .map((c) => c.sortie)
    .filter((s): s is NonNullable<typeof s> => !!s);
  const tauxSortie = sorties.length
    ? Math.round((100 * sorties.reduce((a, s) => a + s.score, 0)) / Math.max(1, sorties.reduce((a, s) => a + s.total, 0)))
    : null;

  const erreursParType: Record<ErreurType, number> = { calcul: 0, methode: 0, cours: 0, redaction: 0 };
  for (const e of carnetActif) for (const t of e.types) erreursParType[t]++;

  const validesTotal = carte.chapitres.filter((c) => chapitreValide(p, c.id)).length;
  const cartesDues = cartes.filter((c) => c.estDue).length;

  const enregistrerTemps = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Number(minutesSaisie);
    if (!Number.isFinite(m) || m <= 0 || m > 600) {
      setMsgTemps('Indique un nombre de minutes entre 1 et 600.');
      return;
    }
    ajouterMinutes(m, dateSaisie);
    setMsgTemps(`${Math.round(m)} min ajoutées au ${new Date(dateSaisie + 'T12:00:00').toLocaleDateString('fr-FR')}.`);
  };

  return (
    <div className="page">
      <div className="eyebrow">Suivi de progression · sans calendrier</div>
      <h1>Tableau de bord</h1>
      <p className="muted">Suivi du volume de travail, de l’avancement par module et de la maîtrise des exercices et flashcards.</p>

      {exportEnRetard(p) && (
        <div className="callout warn">
          <p>
            Pense à <Link to="/sauvegarde">exporter ta sauvegarde JSON</Link> (dernier export de plus de 7 jours).
          </p>
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <div className="label">Temps total</div>
          <div className="value">{(minutesTotal / 60).toFixed(1)} h</div>
          <div className="small muted">{(minutes7j / 60).toFixed(1)} h sur 7 jours</div>
        </div>
        <div className="stat">
          <div className="label">Chapitres validés</div>
          <div className="value">
            {validesTotal} / {chapitres.length}
          </div>
          <div className="small muted">{carte.chapitres.length} au programme</div>
        </div>
        <div className="stat">
          <div className="label">Révisions dues</div>
          <div className="value">{cartesDues + carnetDus.length}</div>
          <div className="small muted">
            {cartesDues} cartes · {carnetDus.length} carnet
          </div>
        </div>
        <div className="stat">
          <div className="label">Diagnostic</div>
          <div className="value">{p.diagnostic ? `${p.diagnostic.score}/${p.diagnostic.total}` : '—'}</div>
          <div className="small muted">
            <Link to="/diagnostic">{p.diagnostic ? 'Voir le bilan' : 'Passer le diagnostic'}</Link>
          </div>
        </div>
      </div>

      {/* Temps de travail : graphique 14 jours + saisie manuelle */}
      <section className="card" style={{ marginTop: 14 }}>
        <h2>Temps de travail (14 derniers jours)</h2>
        <p className="small muted">
          Enregistré automatiquement sur les pages de chapitre, complétable ci-dessous pour ton travail sur papier.
        </p>
        <div className="viz" style={{ marginTop: 10 }}>
          <svg viewBox="0 0 640 170" role="img" aria-label="Minutes travaillées sur les 14 derniers jours">
            <line x1="34" y1="135" x2="630" y2="135" className="axis" />
            <text x="28" y="138" textAnchor="end" className="tick">
              0
            </text>
            <text x="28" y="24" textAnchor="end" className="tick">
              {maxMin}m
            </text>
            {jours14.map((j, idx) => {
              const step = 590 / 14;
              const x = 38 + idx * step + 4;
              const w = step - 8;
              const h = Math.round((j.minutes / maxMin) * 112);
              const y = 135 - h;
              return (
                <g key={j.jour}>
                  <rect x={x} y={y} width={w} height={h} rx="3" className="bar">
                    <title>
                      {j.label} : {j.minutes} min
                    </title>
                  </rect>
                  {j.minutes > 0 && (
                    <text x={x + w / 2} y={Math.max(14, y - 4)} textAnchor="middle" className="tick">
                      {j.minutes}
                    </text>
                  )}
                  {idx % 2 === 0 && (
                    <text x={x + w / 2} y="152" textAnchor="middle" className="tick">
                      {j.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <form onSubmit={enregistrerTemps} className="inline-form" aria-label="Ajouter une séance sur papier">
          <label>
            Date
            <input type="date" value={dateSaisie} onChange={(e) => setDateSaisie(e.target.value)} />
          </label>
          <label>
            Durée (minutes)
            <input
              type="number"
              min={1}
              max={600}
              value={minutesSaisie}
              onChange={(e) => setMinutesSaisie(e.target.value)}
              style={{ width: 110 }}
            />
          </label>
          <button type="submit" className="btn primary">
            Ajouter au journal
          </button>
          {msgTemps && (
            <span className="small muted" role="status">
              {msgTemps}
            </span>
          )}
        </form>
      </section>

      {/* Avancement par module & Qualité */}
      <div className="grid" style={{ marginTop: 14 }}>
        <section className="card">
          <h2>Avancement par module</h2>
          {statsModules.map((m) => (
            <div key={m.mod.id} style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className="small">
                  <strong>M{m.mod.numero}</strong> · {m.mod.titre}{' '}
                  {m.enCours > 0 && <span className="muted">({m.enCours} en cours)</span>}
                </span>
                <span className="mono small">
                  {m.valides} / {m.total}
                </span>
              </div>
              <div className="progress">
                <span style={{ width: `${Math.round((100 * m.valides) / Math.max(1, m.total))}%` }} />
              </div>
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Qualité, étiquettes et erreurs</h2>
          <ul className="small" style={{ paddingLeft: '1.2em', margin: '8px 0 12px' }}>
            <li>
              <strong>Diagnostic initial :</strong>{' '}
              {p.diagnostic
                ? `${p.diagnostic.score}/${p.diagnostic.total} (${Math.round((100 * p.diagnostic.score) / p.diagnostic.total)} %)`
                : 'pas encore passé'}
            </li>
            <li>
              <strong>Tests de sortie :</strong>{' '}
              {tauxSortie !== null ? `${tauxSortie} % en moyenne (${sorties.length} passage${sorties.length > 1 ? 's' : ''})` : 'aucun passage'}
            </li>
            <li>
              <strong>Barèmes d’exercices :</strong>{' '}
              {tauxEx !== null ? `${tauxEx} % (${essaisEx.length} exercice${essaisEx.length > 1 ? 's' : ''})` : 'aucun exercice noté'}
            </li>
            <li>
              <strong>Flashcards FSRS :</strong> {cartes.length - cartesDues} à jour, {cartesDues} dues
            </li>
          </ul>
          <div className="label-block">Chapitres validés par étiquette</div>
          <div className="chip-list">
            {statsTags.map((t) => (
              <span key={t.tag} className="tag">
                {TAG_LABELS[t.tag]} : {t.valides}/{t.total}
              </span>
            ))}
          </div>
          <div className="label-block">Erreurs actives dans le carnet</div>
          <div className="chip-list">
            {ERREUR_TYPES.map((t) => (
              <span key={t} className="tag">
                {ERREUR_LIBELLES[t]} : {erreursParType[t]}
              </span>
            ))}
          </div>
          <div className="btn-row">
            <Link className="btn" to="/carnet">
              Ouvrir le carnet →
            </Link>
            <Link className="btn" to="/flashcards">
              Réviser les flashcards →
            </Link>
            <Link className="btn" to="/programme">
              Programme →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
