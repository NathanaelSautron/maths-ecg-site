/**
 * Exécution de Python dans la page avec Pyodide, chargé seulement au premier clic.
 * Site GitHub Pages : Pyodide est servi par le site lui-même (dossier pyodide/).
 * Fichier HTML unique : il est chargé depuis le site GitHub Pages, puis depuis le CDN jsDelivr ; il faut donc internet.
 */
export const PYODIDE_VERSION = '314.0.8';
export const PAGES_URL = 'https://nathanaelsautron.github.io/maths-ecg-site/';

type PyProxyLike = { destroy?: () => void };
type Pyodide = {
  runPythonAsync: (code: string, opts?: { globals?: unknown }) => Promise<unknown>;
  loadPackagesFromImports: (code: string) => Promise<void>;
  setStdout: (o: { batched: (s: string) => void }) => void;
  setStderr: (o: { batched: (s: string) => void }) => void;
  globals: { get: (k: string) => unknown };
  toPy: (o: unknown) => PyProxyLike;
};

function candidats(): string[] {
  const cdn = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
  if (__SINGLE_FILE__) return [PAGES_URL + 'pyodide/', cdn];
  return [new URL('pyodide/', document.baseURI).href, cdn];
}

let chargement: Promise<Pyodide> | null = null;

export function chargerPyodide(onEtat?: (m: string) => void): Promise<Pyodide> {
  if (chargement) return chargement;
  chargement = (async () => {
    let derniere: unknown;
    for (const url of candidats()) {
      try {
        onEtat?.(`Chargement de Python (${new URL(url).host})…`);
        const mod = await import(/* @vite-ignore */ url + 'pyodide.mjs');
        const py = (await mod.loadPyodide({ indexURL: url })) as Pyodide;
        await py.runPythonAsync(PRELUDE);
        return py;
      } catch (e) {
        derniere = e;
      }
    }
    chargement = null;
    throw new Error('Impossible de charger Python. Vérifie ta connexion internet. ' + String(derniere));
  })();
  return chargement;
}

/** Redirige plt.show() vers des images PNG récupérées par la page. */
const PRELUDE = `
import sys, io, base64
_figures = []
def _installer_matplotlib():
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    def _show(*a, **k):
        for n in plt.get_fignums():
            buf = io.BytesIO()
            plt.figure(n).savefig(buf, format="png", dpi=110, bbox_inches="tight")
            _figures.append(base64.b64encode(buf.getvalue()).decode())
        plt.close("all")
    plt.show = _show
`;

export type Resultat = { sortie: string; erreur: string | null; images: string[]; testOk: boolean | null; testMessage?: string };

export async function executerPython(code: string, test: string | undefined, onEtat?: (m: string) => void): Promise<Resultat> {
  const py = await chargerPyodide(onEtat);
  let sortie = '';
  py.setStdout({ batched: (s) => (sortie += s + '\n') });
  py.setStderr({ batched: (s) => (sortie += s + '\n') });
  onEtat?.('Chargement des bibliothèques…');
  await py.loadPackagesFromImports(code);
  if (/matplotlib/.test(code)) await py.runPythonAsync('_installer_matplotlib()');
  await py.runPythonAsync('_figures.clear()');
  onEtat?.('Exécution…');
  const ns = py.toPy({});
  let erreur: string | null = null;
  let testOk: boolean | null = null;
  let testMessage: string | undefined;
  try {
    await py.runPythonAsync(code, { globals: ns });
  } catch (e) {
    erreur = nettoyer(String((e as Error).message ?? e));
  }
  if (!erreur && test) {
    try {
      await py.runPythonAsync(test, { globals: ns });
      testOk = true;
    } catch (e) {
      testOk = false;
      testMessage = nettoyer(String((e as Error).message ?? e));
    }
  }
  const figs = py.globals.get('_figures') as { toJs: () => string[] } | undefined;
  const images = figs ? figs.toJs() : [];
  ns.destroy?.();
  return { sortie, erreur, images, testOk, testMessage };
}

/** Garde la fin utile d'une trace Python (la ligne d'erreur, sans la pile interne de Pyodide). */
function nettoyer(msg: string): string {
  const lignes = msg.trim().split('\n');
  const i = lignes.findIndex((l) => l.includes('File "<exec>"'));
  return (i >= 0 ? lignes.slice(i) : lignes.slice(-3)).join('\n');
}
