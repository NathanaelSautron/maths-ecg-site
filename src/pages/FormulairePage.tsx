import { use, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { chargerSyntheses } from '../charge';
import { ALL_TAGS, TAG_LABELS, chapitres as redigees, moduleById, modules, planifieById } from '../data';
import type { Tag } from '../content/schema';
import { Html } from '../components/Html';

const STATUT_LABEL = {
  demontre: 'Démontré',
  admis: 'Admis',
  simplifie: 'Simplifié',
} as const;

export function FormulairePage() {
  const syntheses = use(chargerSyntheses());
  const chapitres = useMemo(() => redigees.map((ch, i) => ({ meta: ch.meta, synthese: syntheses[i].synthese })), [syntheses]);
  const [recherche, setRecherche] = useState('');
  const [filtreModule, setFiltreModule] = useState<string>('tous');
  const [filtreTag, setFiltreTag] = useState<string>('tous');

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return chapitres.filter((ch) => {
      const info = planifieById(ch.meta.id);
      if (filtreModule !== 'tous' && info?.module !== filtreModule) return false;
      if (filtreTag !== 'tous' && !(info?.tags.includes(filtreTag as Tag) ?? false)) return false;
      if (q) {
        const hay = [
          info?.code ?? '',
          ch.meta.titre,
          ch.synthese.resume?.src ?? '',
          ...ch.synthese.sections.flatMap((s) => [s.titre, s.contenu.src]),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chapitres, recherche, filtreModule, filtreTag]);

  return (
    <div className="page">
      <div className="eyebrow">Fiches de synthèse · {chapitres.length} chapitre{chapitres.length > 1 ? 's' : ''} rédigé{chapitres.length > 1 ? 's' : ''}</div>
      <div className="chap-head">
        <div>
          <h1>Formulaire général</h1>
          <p className="muted">
            Regroupe les fiches de synthèse de tous les chapitres rédigés : définitions, théorèmes, hypothèses et formules clés, avec mention explicite de ce qui est démontré, admis ou simplifié.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => window.print()}>
          Imprimer / PDF
        </button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters">
          <label style={{ flex: '1 1 220px' }}>
            Rechercher une formule, un théorème ou un chapitre
            <input
              type="search"
              placeholder="ex. Kœnig-Huygens, binôme, pivot, Poisson…"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
          </label>
          <label>
            Module
            <select aria-label="Filtrer le formulaire par module" value={filtreModule} onChange={(e) => setFiltreModule(e.target.value)}>
              <option value="tous">Tous les modules</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  Module {m.numero} · {m.titre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Étiquette
            <select aria-label="Filtrer le formulaire par étiquette" value={filtreTag} onChange={(e) => setFiltreTag(e.target.value)}>
              <option value="tous">Toutes</option>
              {ALL_TAGS.map((t) => (
                <option key={t} value={t}>
                  {TAG_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {filtres.length === 0 ? (
        <div className="card">
          <p className="muted">Aucune fiche de synthèse ne correspond à ce filtre.</p>
        </div>
      ) : (
        filtres.map((ch) => {
          const info = planifieById(ch.meta.id);
          const mod = info ? moduleById(info.module) : undefined;
          return (
            <section key={ch.meta.id} className="card" style={{ marginBottom: 18 }}>
              <div className="chap-head" style={{ alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <div className="small muted">
                    {info?.code} {mod ? `· Module ${mod.numero} — ${mod.titre}` : ''}
                  </div>
                  <h2 style={{ marginBottom: 0 }}>{ch.meta.titre}</h2>
                </div>
                <Link className="btn" to={`/chapitre/${ch.meta.id}`}>
                  Ouvrir le chapitre →
                </Link>
              </div>
              {ch.synthese.resume && (
                <div className="callout">
                  <Html r={ch.synthese.resume} />
                </div>
              )}
              {ch.synthese.sections.map((s, i) => (
                <div key={i} className="synthese-section">
                  <div className="top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <h3 style={{ margin: 0 }}>{s.titre}</h3>
                    {s.statut && <span className="tag">{STATUT_LABEL[s.statut]}</span>}
                  </div>
                  <Html r={s.contenu} />
                </div>
              ))}
            </section>
          );
        })
      )}
    </div>
  );
}
