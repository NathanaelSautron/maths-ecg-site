export function Placeholder({ titre, phase, texte }: { titre: string; phase: number; texte: string }) {
  return (
    <div className="page narrow">
      <div className="eyebrow">Phase {phase}</div>
      <h1>{titre}</h1>
      <p className="muted">{texte}</p>
    </div>
  );
}
