import { useRef, useState } from 'react';
import { exporter, importer, reinitialiser, useProgress, exportEnRetard } from '../store/progress';

export function Sauvegarde() {
  const p = useProgress();
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const telecharger = () => {
    const blob = new Blob([exporter()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `maths-ecg-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg({ ok: true, t: 'Sauvegarde téléchargée.' });
  };
  return (
    <div className="page narrow">
      <div className="eyebrow">Dans ce navigateur · sans compte</div>
      <h1>Sauvegarde</h1>
      <p className="muted">
        Ta progression est enregistrée dans ce navigateur. Le site en ligne et le fichier HTML local ont chacun leur propre stockage : l’export puis l’import JSON servent aussi à passer de l’un à l’autre.
      </p>
      <div className="card">
        <h2>Exporter</h2>
        <p>Dernier export : {p.dernierExport ? new Date(p.dernierExport).toLocaleString('fr-FR') : 'jamais'}.</p>
        {exportEnRetard(p) && <div className="callout warn"><p>Rappel : pense à exporter ta progression (dernier export de plus de 7 jours).</p></div>}
        <button type="button" className="btn primary" onClick={telecharger}>Télécharger la sauvegarde (.json)</button>
      </div>
      <div className="card">
        <h2>Importer</h2>
        <p>L’import remplace toute la progression actuelle, après vérification du fichier.</p>
        <input ref={file} type="file" accept="application/json,.json" aria-label="Fichier de sauvegarde" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const err = importer(await f.text());
          setMsg(err ? { ok: false, t: err } : { ok: true, t: 'Sauvegarde importée.' });
          if (file.current) file.current.value = '';
        }} />
      </div>
      <div className="card">
        <h2>Réinitialiser</h2>
        <button type="button" className="btn" onClick={() => {
          if (confirm('Effacer toute la progression de ce navigateur ? Exporte-la avant si tu veux la garder.')) { reinitialiser(); setMsg({ ok: true, t: 'Progression effacée.' }); }
        }}>Effacer la progression</button>
      </div>
      {msg && <div className={`callout ${msg.ok ? 'ok' : 'err'}`} role="status"><p>{msg.t}</p></div>}
    </div>
  );
}
