import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TAGS, TAG_LABELS, carte, chapitreById, diagnostic, modules, planifieById } from '../data';
import type { Tag } from '../content/schema';
import { useProgress } from '../store/progress';
import { avancement, statutChapitre } from '../lib/statut';
import { statutDiagnosticChapitre, type DiagStatut } from '../lib/diagnostic';

const DIAG_BADGE: Record<DiagStatut, { cls: string; txt: string }> = {
  acquis: { cls: 'diag-acquis', txt: 'Diagnostic : acquis' },
  partiel: { cls: 'diag-partiel', txt: 'Diagnostic : à consolider' },
  'a-travailler': { cls: 'diag-a-travailler', txt: 'Diagnostic : à revoir' },
};

const TAG_CLASS: Record<Tag, string> = {
  'rappel-ect': 'tag-ect',
  appliquees: 'tag-app',
  approfondies: 'tag-appro',
  'au-dela': 'tag-audela',
  finance: 'tag-fin',
};

export function ProgrammePage() {
  const p = useProgress();
  const [recherche, setRecherche] = useState('');
  const [filtreModule, setFiltreModule] = useState<string>('tous');
  const [filtreTag, setFiltreTag] = useState<string>('tous');
  const [filtreEtat, setFiltreEtat] = useState<'tous' | 'redige' | 'a-venir'>('tous');

  const nbRediges = useMemo(() => carte.chapitres.filter((c) => !!chapitreById(c.id)).length, []);

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return carte.chapitres.filter((c) => {
      if (filtreModule !== 'tous' && c.module !== filtreModule) return false;
      if (filtreTag !== 'tous' && !c.tags.includes(filtreTag as Tag)) return false;
      const redige = !!chapitreById(c.id);
      if (filtreEtat === 'redige' && !redige) return false;
      if (filtreEtat === 'a-venir' && redige) return false;
      if (q) {
        const haystack = [c.code, c.titre, c.finance, ...c.sommaire].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [recherche, filtreModule, filtreTag, filtreEtat]);

  const parModule = useMemo(() => {
    return modules
      .map((m) => ({
        module: m,
        chapitres: filtres.filter((c) => c.module === m.id),
      }))
      .filter((g) => g.chapitres.length > 0);
  }, [filtres]);

  return (
    <div className="page">
      <div className="eyebrow">
        {carte.chapitres.length} chapitres · {modules.length} modules · {nbRediges} rédigé{nbRediges > 1 ? 's' : ''}
      </div>
      <div className="chap-head">
        <div>
          <h1>Programme complet</h1>
          <p className="muted">
            Tout le programme est visible et accessible sans verrou. Les prérequis sont des repères conseillés avec liens directs.
          </p>
        </div>
        <Link className="btn" to="/formulaire">
          Formulaire général →
        </Link>
      </div>

      {/* Légende des étiquettes */}
      <div className="chip-list" style={{ marginBottom: 14 }}>
        <span className="small muted">Étiquettes :</span>
        {ALL_TAGS.map((t) => (
          <button
            key={t}
            type="button"
            className={`tag ${TAG_CLASS[t]} ${filtreTag === t ? 'tag-active' : ''}`}
            onClick={() => setFiltreTag((cur) => (cur === t ? 'tous' : t))}
          >
            {TAG_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters">
          <label style={{ flex: '1 1 220px' }}>
            Rechercher une notion, un chapitre ou un lien finance
            <input
              type="search"
              placeholder="ex. Markowitz, diagonalisation, Lagrange, VaR…"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
          </label>
          <label>
            Module
            <select aria-label="Filtrer par module" value={filtreModule} onChange={(e) => setFiltreModule(e.target.value)}>
              <option value="tous">Tous les modules ({modules.length})</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  Module {m.numero} · {m.titre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Étiquette
            <select aria-label="Filtrer par étiquette" value={filtreTag} onChange={(e) => setFiltreTag(e.target.value)}>
              <option value="tous">Toutes</option>
              {ALL_TAGS.map((t) => (
                <option key={t} value={t}>
                  {TAG_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label>
            État
            <select
              aria-label="Filtrer par état"
              value={filtreEtat}
              onChange={(e) => setFiltreEtat(e.target.value as 'tous' | 'redige' | 'a-venir')}
            >
              <option value="tous">Tous ({carte.chapitres.length})</option>
              <option value="redige">Rédigés ({nbRediges})</option>
              <option value="a-venir">À venir ({carte.chapitres.length - nbRediges})</option>
            </select>
          </label>
        </div>
        <div className="small muted" style={{ marginTop: 10 }}>
          {filtres.length} chapitre{filtres.length > 1 ? 's' : ''} affiché{filtres.length > 1 ? 's' : ''} sur {carte.chapitres.length}.
          {(recherche || filtreModule !== 'tous' || filtreTag !== 'tous' || filtreEtat !== 'tous') && (
            <>
              {' '}
              <button
                type="button"
                className="btn"
                style={{ padding: '2px 8px', fontSize: 12, marginLeft: 6 }}
                onClick={() => {
                  setRecherche('');
                  setFiltreModule('tous');
                  setFiltreTag('tous');
                  setFiltreEtat('tous');
                }}
              >
                Réinitialiser
              </button>
            </>
          )}
        </div>
      </div>

      {parModule.length === 0 ? (
        <div className="card">
          <p className="muted">Aucun chapitre ne correspond à ces critères.</p>
        </div>
      ) : (
        parModule.map(({ module: mod, chapitres: chs }) => (
          <section key={mod.id} style={{ marginTop: 26 }} aria-labelledby={`mod-${mod.id}`}>
            <div className="chap-head" style={{ alignItems: 'baseline', marginBottom: 8 }}>
              <div>
                <h2 id={`mod-${mod.id}`} style={{ marginBottom: 4 }}>
                  Module {mod.numero} — {mod.titre}
                </h2>
                <p className="small muted" style={{ marginBottom: 8 }}>
                  {mod.description}
                </p>
              </div>
              <span className="small muted">{chs.length} chapitre{chs.length > 1 ? 's' : ''}</span>
            </div>

            <div className="grid programme-grid">
              {chs.map((c) => {
                const st = statutChapitre(p, c.id);
                const redige = st !== 'non-redige';
                const pct = Math.round(avancement(p, c.id) * 100);
                const diagRes = statutDiagnosticChapitre(p, diagnostic, c.id);
                const etatTxt =
                  st === 'valide' ? 'Validé ✓' : st === 'en-cours' ? `Rédigé · ${pct} %` : redige ? 'Rédigé' : 'À venir';

                return (
                  <article key={c.id} className={`card chap-card ${redige ? '' : 'chap-avenir'}`}>
                    <div className="top">
                      <span className="mono small" style={{ fontWeight: 700 }}>
                        {c.code}
                      </span>
                      <span className={`tag ${redige ? 'A' : 'C'}`}>{etatTxt}</span>
                    </div>

                    <h3>
                      <Link to={`/chapitre/${c.id}`}>{c.titre}</Link>
                    </h3>

                    <div className="chip-list">
                      {c.tags.map((t) => (
                        <span key={t} className={`tag ${TAG_CLASS[t]}`}>
                          {TAG_LABELS[t]}
                        </span>
                      ))}
                      {diagRes && (
                        <span className={`tag ${DIAG_BADGE[diagRes.statut].cls}`}>
                          {DIAG_BADGE[diagRes.statut].txt}
                        </span>
                      )}
                    </div>

                    <ul className="small sommaire-list">
                      {c.sommaire.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>

                    <p className="small muted" style={{ margin: 0 }}>
                      <strong>Lien finance :</strong> {c.finance}
                    </p>

                    {c.prerequis.length > 0 && (
                      <div className="small muted">
                        <strong>Prérequis conseillés :</strong>{' '}
                        {c.prerequis.map((pr, idx) => {
                          const target = planifieById(pr);
                          return (
                            <span key={pr}>
                              {idx > 0 && ', '}
                              <Link to={`/chapitre/${pr}`}>{target ? `${target.code} ${target.titre}` : pr}</Link>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {redige && (
                      <div className="progress" aria-hidden="true">
                        <span style={{ width: `${pct}%` }} />
                      </div>
                    )}

                    <div className="foot">
                      <Link className="btn" to={`/chapitre/${c.id}`} style={{ padding: '5px 10px', fontSize: 13 }}>
                        {redige ? 'Ouvrir le chapitre →' : 'Voir le sommaire →'}
                      </Link>
                      {redige && (
                        <Link className="small" to={`/chapitre/${c.id}?onglet=synthese`}>
                          Fiche synthèse
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
