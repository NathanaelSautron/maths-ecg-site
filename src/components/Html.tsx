import type { Rendu } from '../content/schema';

/** Affiche un texte déjà compilé (Markdown + KaTeX) au build. Le contenu vient du dépôt, jamais de l'utilisateur. */
export function Html({ r, inline = false, className = 'prose' }: { r: Rendu; inline?: boolean; className?: string }) {
  return inline ? (
    <span className={className} dangerouslySetInnerHTML={{ __html: r.html }} />
  ) : (
    <div className={className} dangerouslySetInnerHTML={{ __html: r.html }} />
  );
}
