import katex from 'katex';
import { Marked } from 'marked';

/**
 * Markdown + maths ($…$ en ligne, $$…$$ en bloc) rendu en HTML au build.
 * Toute formule KaTeX invalide lève une erreur : le contenu est refusé.
 */
const marked = new Marked({ gfm: true, breaks: false, async: false });

const MACROS: Record<string, string> = {
  '\\R': '\\mathbb{R}',
  '\\N': '\\mathbb{N}',
  '\\Z': '\\mathbb{Z}',
  '\\E': '\\mathrm{E}',
  '\\V': '\\mathrm{V}',
  '\\Cov': '\\mathrm{Cov}',
  '\\Prob': '\\mathrm{P}',
  '\\dint': '\\displaystyle\\int',
  '\\llbracket': '[\\![',
  '\\rrbracket': ']\\!]',
};

export class MathError extends Error {}

export function renderMath(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: true,
      strict: 'error',
      trust: false,
      macros: { ...MACROS },
      output: 'html',
    });
  } catch (e) {
    throw new MathError(`Formule KaTeX invalide « ${tex} » : ${(e as Error).message}`);
  }
}

export function renderMarkdown(src: string, inline = false): string {
  const parts: string[] = [];
  const keep = (html: string) => `\u0000${parts.push(html) - 1}\u0000`;
  let text = src.replace(/\\\$/g, () => keep('$'));
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => keep(renderMath(tex.trim(), true)));
  text = text.replace(/\$([^$\n]+?)\$/g, (_, tex: string) => keep(renderMath(tex.trim(), false)));
  if (/\$/.test(text)) throw new MathError(`Dollar non apparié dans : ${src.slice(0, 120)}`);
  const html = inline ? (marked.parseInline(text) as string) : (marked.parse(text) as string);
  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => parts[Number(i)]);
}
