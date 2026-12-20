import { useState } from 'react';
import type { CodeBloc } from '../content/schema';
import { Html } from './Html';
import { executerPython, type Resultat } from '../lib/pyodide';
import { executerSql, type ResultatSql } from '../lib/sql';
import { majChapitre } from '../store/progress';

export function CodeRunner({ chapitre, bloc }: { chapitre: string; bloc: CodeBloc }) {
  const [code, setCode] = useState(bloc.code);
  const [etat, setEtat] = useState<string | null>(null);
  const [py, setPy] = useState<Resultat | null>(null);
  const [sql, setSql] = useState<ResultatSql | null>(null);
  const [voirSolution, setVoirSolution] = useState(false);

  const lancer = async () => {
    setPy(null);
    setSql(null);
    try {
      if (bloc.langage === 'python') {
        const r = await executerPython(code, bloc.test, setEtat);
        setPy(r);
        if (r.testOk) majChapitre(chapitre, (c) => ({ ...c, code: { ...c.code, [bloc.id]: true } }));
      } else {
        setEtat('Chargement de SQLite…');
        setSql(await executerSql(bloc.test ?? '', code));
      }
    } catch (e) {
      setPy({ sortie: '', erreur: (e as Error).message, images: [], testOk: null });
    } finally {
      setEtat(null);
    }
  };

  return (
    <article className="card" data-code={bloc.id}>
      <div className="eyebrow">
        {bloc.langage === 'python' ? 'Python' : 'SQL'}
        {bloc.horsProgramme && <span className="hp-label">Hors programme ECG</span>}
      </div>
      <h3>{bloc.titre}</h3>
      <Html r={bloc.consigne} />
      <label className="sr-only" htmlFor={`code-${bloc.id}`}>
        Code
      </label>
      <textarea
        id={`code-${bloc.id}`}
        className="code-area"
        spellCheck={false}
        value={code}
        rows={Math.min(28, code.split('\n').length + 2)}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            const t = e.currentTarget;
            const s = t.selectionStart;
            setCode(code.slice(0, s) + '    ' + code.slice(t.selectionEnd));
            requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4));
          }
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) lancer();
        }}
      />
      <div className="btn-row">
        <button type="button" className="btn primary" onClick={lancer} disabled={!!etat}>
          {etat ?? 'Exécuter et vérifier'}
        </button>
        <button type="button" className="btn" onClick={() => setCode(bloc.code)}>
          Réinitialiser
        </button>
        <button type="button" className="btn" onClick={() => setVoirSolution(!voirSolution)}>
          {voirSolution ? 'Masquer la solution' : 'Voir une solution'}
        </button>
        <span className="small muted">Ctrl + Entrée pour exécuter</span>
      </div>
      {py && (
        <>
          <div className="code-out" role="status" data-testid="sortie">
            {py.sortie}
            {py.erreur && <span className="err">{py.erreur}</span>}
          </div>
          {py.images.map((b, i) => (
            <img key={i} className="code-img" alt={`Figure ${i + 1} produite par le code`} src={`data:image/png;base64,${b}`} />
          ))}
          {py.testOk === true && <div className="callout ok"><p>Les vérifications passent.</p></div>}
          {py.testOk === false && <div className="callout err"><p>Une vérification échoue : {py.testMessage}</p></div>}
        </>
      )}
      {sql && (
        <div className="code-out" role="status">
          {'erreur' in sql ? <span className="err">{sql.erreur}</span> : [sql.colonnes.join(' | '), ...sql.lignes.map((l) => l.join(' | '))].join('\n')}
        </div>
      )}
      {voirSolution && <pre className="code-out">{bloc.solution}</pre>}
    </article>
  );
}
