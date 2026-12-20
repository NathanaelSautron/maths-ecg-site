import { carte } from '../data';
import { useProgress } from '../store/progress';
import { projetDebloque, heures } from '../lib/statut';

const nom = (id: string) => carte.chapitres.find((c) => c.id === id)?.titre ?? carte.projets.find((p) => p.id === id)?.titre ?? id;

export function Ingenierie() {
  const p = useProgress();
  return (
    <div className="page">
      <div className="eyebrow">6 projets · 15 h · débloqués par les chapitres</div>
      <h1>Ingénierie financière</h1>
      <p className="muted">Chaque projet : le problème, les maths utilisées, un code Python à compléter, une visualisation et une question d’interprétation. Ce qui dépasse le programme est étiqueté « Hors programme ECG ».</p>
      <div className="grid" style={{ marginTop: 18 }}>
        {carte.projets.map((pr) => {
          const d = projetDebloque(p, pr.id);
          return (
            <div key={pr.id} className={`card chap-card ${d.ok ? '' : 'locked'}`}>
              <div className="top"><span className="tag">Projet {pr.numero}</span><span className="small muted">{heures(pr.heures)} · semaine {pr.semaine}</span></div>
              <h3>{pr.titre}</h3>
              <p className="small">{pr.resume}</p>
              <div className="foot" style={{ display: 'block' }}>
                {d.ok ? 'Débloqué : contenu en phase 3.' : <>À valider avant : {d.manquants.map(nom).join(' · ')}</>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
