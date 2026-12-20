import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { chapitreById, planifieById } from '../data';
import {
  ERREUR_LIBELLES,
  ERREUR_TYPES,
  reporterCarnet,
  resoudreCarnet,
  rouvrirCarnet,
  useProgress,
  type ErreurType,
} from '../store/progress';

type FiltreStatut = 'dues' | 'actives' | 'resolues' | 'toutes';

export function CarnetPage() {
  const p = useProgress();
  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>('actives');
  const [filtreType, setFiltreType] = useState<string>('tous');
  const [filtreChap, setFiltreChap] = useState<string>('tous');
  const maintenant = new Date();

  const statsTypes = useMemo(() => {
    const counts: Record<ErreurType, number> = { calcul: 0, methode: 0, cours: 0, redaction: 0 };
    for (const e of p.carnet) {
      if (!e.resolu) for (const t of e.types) counts[t]++;
    }
    return counts;
  }, [p.carnet]);

  const nbDues = p.carnet.filter((e) => !e.resolu && new Date(e.retour) <= maintenant).length;
  const nbActives = p.carnet.filter((e) => !e.resolu).length;
  const nbResolues = p.carnet.filter((e) => e.resolu).length;
  const chapsPresents = [...new Set(p.carnet.map((e) => e.chapitre))];

  const entrees = useMemo(() => {
    return p.carnet
      .filter((e) => {
        if (filtreStatut === 'dues' && (e.resolu || new Date(e.retour) > maintenant)) return false;
        if (filtreStatut === 'actives' && e.resolu) return false;
        if (filtreStatut === 'resolues' && !e.resolu) return false;
        if (filtreType !== 'tous' && !e.types.includes(filtreType as ErreurType)) return false;
        if (filtreChap !== 'tous' && e.chapitre !== filtreChap) return false;
        return true;
      })
      .sort((a, b) => Number(a.resolu) - Number(b.resolu) || new Date(a.retour).getTime() - new Date(b.retour).getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.carnet, filtreStatut, filtreType, filtreChap]);

  return (
    <div className="page">
      <div className="eyebrow">Retours à J+3 · classification des erreurs</div>
      <h1>Carnet d’erreurs</h1>
      <p className="muted">
        Chaque exercice où tu n’obtiens pas tous les points du barème est enregistré ici avec le type d’erreur identifié, puis reprogrammé
        automatiquement dans ta session du jour trois jours plus tard.
      </p>

      <div className="stats">
        <div className="stat">
          <div className="label">À reprendre maintenant</div>
          <div className="value">{nbDues}</div>
        </div>
        <div className="stat">
          <div className="label">En cours (actives)</div>
          <div className="value">{nbActives}</div>
        </div>
        <div className="stat">
          <div className="label">Résolues</div>
          <div className="value">{nbResolues}</div>
        </div>
        <div className="stat">
          <div className="label">Total enregistré</div>
          <div className="value">{p.carnet.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="label-block" style={{ marginTop: 0 }}>
          Répartition des erreurs actives
        </div>
        <div className="chip-list">
          {ERREUR_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`btn ${filtreType === t ? 'primary' : ''}`}
              onClick={() => setFiltreType(filtreType === t ? 'tous' : t)}
            >
              {ERREUR_LIBELLES[t]} <span className="mono">({statsTypes[t]})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filters" style={{ marginTop: 14 }} role="region" aria-label="Filtres du carnet">
        <label>
          État
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value as FiltreStatut)}>
            <option value="actives">Actives ({nbActives})</option>
            <option value="dues">À reprendre maintenant ({nbDues})</option>
            <option value="resolues">Résolues ({nbResolues})</option>
            <option value="toutes">Toutes ({p.carnet.length})</option>
          </select>
        </label>
        <label>
          Chapitre
          <select value={filtreChap} onChange={(e) => setFiltreChap(e.target.value)}>
            <option value="tous">Tous les chapitres</option>
            {chapsPresents.map((id) => {
              const plan = planifieById(id);
              return (
                <option key={id} value={id}>
                  {plan ? `Ch. ${plan.numero} · ${plan.titre}` : id}
                </option>
              );
            })}
          </select>
        </label>
        {filtreType !== 'tous' && (
          <button type="button" className="btn" onClick={() => setFiltreType('tous')} style={{ alignSelf: 'end' }}>
            Réinitialiser le type
          </button>
        )}
      </div>

      {entrees.length === 0 ? (
        <div className="card" style={{ marginTop: 16 }}>
          <h2>Aucune erreur pour ce filtre</h2>
          <p className="muted">
            {p.carnet.length === 0
              ? 'Ton carnet est vide. Fais un exercice dans un chapitre : dès qu’un critère du barème manque, tu classes l’erreur et elle apparaît ici.'
              : 'Aucune entrée ne correspond aux filtres sélectionnés.'}
          </p>
          <div className="btn-row">
            <Link className="btn primary" to="/parcours">
              Aller au parcours
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          {entrees.map((e) => {
            const ch = chapitreById(e.chapitre);
            const plan = planifieById(e.chapitre);
            const ex = ch?.exercices.find((x) => x.id === e.exercice);
            const score = p.chapitres[e.chapitre]?.exercices[e.exercice];
            const due = !e.resolu && new Date(e.retour) <= maintenant;
            const jours = Math.ceil((new Date(e.retour).getTime() - maintenant.getTime()) / 86400000);
            return (
              <article key={`${e.chapitre}-${e.exercice}-${e.date}`} className="card">
                <div className="chap-head">
                  <div>
                    <div className="eyebrow">
                      {plan ? `Ch. ${plan.numero} · ${plan.titre}` : e.chapitre}
                      {ex ? ` · Palier ${ex.palier}` : ''}
                    </div>
                    <h3>{ex ? ex.titre : e.exercice}</h3>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    {score && (
                      <span className="tag">
                        dernier score {score.points}/{score.max}
                      </span>
                    )}
                    {e.resolu ? (
                      <span className="tag diag-acquis">Résolu</span>
                    ) : due ? (
                      <span className="tag diag-a-travailler">À reprendre</span>
                    ) : (
                      <span className="tag">Retour dans {jours} j</span>
                    )}
                  </div>
                </div>
                <div className="chip-list" style={{ marginTop: 6 }}>
                  {e.types.map((t) => (
                    <span key={t} className="tag">
                      {ERREUR_LIBELLES[t]}
                    </span>
                  ))}
                  <span className="small muted">
                    Noté le {new Date(e.date).toLocaleDateString('fr-FR')} · retour prévu le{' '}
                    {new Date(e.retour).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="btn-row">
                  {ch && (
                    <Link className="btn primary" to={`/chapitre/${e.chapitre}?onglet=exercices&ex=${e.exercice}`}>
                      Refaire l’exercice →
                    </Link>
                  )}
                  {!e.resolu ? (
                    <>
                      <button type="button" className="btn" onClick={() => resoudreCarnet(e.chapitre, e.exercice)}>
                        Marquer résolu
                      </button>
                      <button type="button" className="btn" onClick={() => reporterCarnet(e.chapitre, e.exercice, 3)}>
                        Reporter +3 j
                      </button>
                    </>
                  ) : (
                    <button type="button" className="btn" onClick={() => rouvrirCarnet(e.chapitre, e.exercice)}>
                      Rouvrir
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
