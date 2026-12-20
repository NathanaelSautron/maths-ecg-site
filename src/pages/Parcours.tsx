import { Link } from 'react-router-dom';
import { carte, chapitreById } from '../data';
import { useProgress } from '../store/progress';
import { statutChapitre, avancement, LIBELLE_ECT, heures } from '../lib/statut';

const LIB = { valide: 'validé', 'en-cours': 'en cours', 'a-faire': 'à faire', 'non-redige': 'à rédiger' } as const;

export function Parcours() {
  const p = useProgress();
  const total = carte.chapitres.reduce((a, c) => a + c.heures, 0);
  return (
    <div className="page">
      <div className="eyebrow">{carte.chapitres.length} chapitres · {heures(total)} de cours · ordre des prérequis</div>
      <h1>Parcours</h1>
      <p className="muted">
        Niveau <span className="tag A">A</span> maîtrise concours, <span className="tag B">B</span> solide, <span className="tag C">C</span> essentiel,{' '}
        <span className="tag HP">HP</span> hors programme ECG.
      </p>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((s) => {
        const chs = carte.chapitres.filter((c) => c.semaine === s);
        if (!chs.length) return null;
        return (
          <section key={s} style={{ marginTop: 26 }}>
            <h2>Semaine {s}</h2>
            <div className="grid">
              {chs.map((c) => {
                const st = statutChapitre(p, c.id);
                const redige = !!chapitreById(c.id);
                return (
                  <Link key={c.id} to={redige ? `/chapitre/${c.id}` : '#'} className={`card chap-card ${redige ? '' : 'locked'}`} aria-disabled={!redige} onClick={(e) => !redige && e.preventDefault()}>
                    <div className="top">
                      <span className={`tag ${c.niveau}`}>{c.niveau} · ch. {c.numero}</span>
                      <span className="small muted">{heures(c.heures)} · {LIBELLE_ECT[c.ect]}</span>
                    </div>
                    <h3>{c.titre}</h3>
                    {redige && <div className="progress"><span style={{ width: `${Math.round(avancement(p, c.id) * 100)}%` }} /></div>}
                    <div className="foot"><span>{c.finance}</span><span>{LIB[st]}</span></div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
