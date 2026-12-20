import { Link } from 'react-router-dom';
import { carte, chapitreById } from '../data';
import { exportEnRetard, useProgress } from '../store/progress';
import { statutChapitre, avancement, heures } from '../lib/statut';

const DEBUT = new Date('2026-12-21T00:00:00');
const FIN = new Date('2027-02-28T23:59:59');

export function semaineCourante(d = new Date()): number {
  const s = Math.floor((d.getTime() - DEBUT.getTime()) / (7 * 24 * 3600 * 1000)) + 1;
  return Math.min(10, Math.max(1, s));
}

export function Home() {
  const p = useProgress();
  const sem = semaineCourante();
  const aFaire = carte.chapitres.filter((c) => c.semaine === sem);
  const prochain = carte.chapitres.find((c) => chapitreById(c.id) && statutChapitre(p, c.id) !== 'valide');
  const minutes = Object.values(p.journal).reduce((a, b) => a + b, 0);
  const valides = carte.chapitres.filter((c) => statutChapitre(p, c.id) === 'valide').length;
  const joursRestants = Math.max(0, Math.ceil((FIN.getTime() - Date.now()) / 86400000));
  return (
    <div className="page">
      <div className="eyebrow">Semaine {sem} sur 10 · {joursRestants} jours avant le 28 février</div>
      <h1>Aujourd’hui</h1>
      <p className="muted">
        Maths appliquées ECG, du programme ECT au niveau concours, avec la finance comme fil rouge.
      </p>
      {exportEnRetard(p) && (
        <div className="callout warn">
          <p>
            Ta dernière sauvegarde date de plus d’une semaine. <Link to="/sauvegarde">Exporter maintenant</Link>.
          </p>
        </div>
      )}
      <div className="stats">
        <div className="stat"><div className="label">Chapitres validés</div><div className="value">{valides} / {carte.chapitres.length}</div></div>
        <div className="stat"><div className="label">Heures travaillées</div><div className="value">{(minutes / 60).toFixed(1)} h</div></div>
        <div className="stat"><div className="label">Objectif</div><div className="value">100 h</div></div>
      </div>
      {prochain && (
        <div className="card">
          <div className="eyebrow">À reprendre</div>
          <h2>{prochain.titre}</h2>
          <div className="progress" aria-label="Avancement"><span style={{ width: `${Math.round(avancement(p, prochain.id) * 100)}%` }} /></div>
          <div className="btn-row">
            <Link className="btn primary" to={`/chapitre/${prochain.id}`}>Ouvrir le chapitre →</Link>
          </div>
        </div>
      )}
      <h2 style={{ marginTop: 28 }}>Programme de la semaine {sem}</h2>
      <div className="grid">
        {aFaire.map((c) => (
          <Link key={c.id} to={chapitreById(c.id) ? `/chapitre/${c.id}` : '/parcours'} className={`card chap-card ${chapitreById(c.id) ? '' : 'locked'}`}>
            <div className="top"><span className={`tag ${c.niveau}`}>{c.niveau} · ch. {c.numero}</span><span className="small muted">{heures(c.heures)}</span></div>
            <h3>{c.titre}</h3>
            <div className="foot"><span>{c.finance}</span><span>{chapitreById(c.id) ? 'Ouvrir →' : 'à rédiger'}</span></div>
          </Link>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 18 }}>
        La session du jour complète (révisions dues, nouveau contenu, puis exercices) arrive en phase 2 avec le diagnostic et le planning recalculé.
      </p>
    </div>
  );
}
