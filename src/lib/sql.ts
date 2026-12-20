/** Exécution de SQL dans la page avec sql.js (SQLite compilé en WebAssembly), chargé au premier clic. */
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

type Db = { exec: (sql: string) => { columns: string[]; values: unknown[][] }[]; close: () => void };
let moteur: Promise<{ Database: new () => Db }> | null = null;

export function chargerSql() {
  if (!moteur)
    moteur = import('sql.js').then((m) => (m.default as unknown as (o: { locateFile: () => string }) => Promise<{ Database: new () => Db }>)({ locateFile: () => wasmUrl }));
  return moteur;
}

export type ResultatSql = { colonnes: string[]; lignes: unknown[][] } | { erreur: string };

/** Crée une base neuve avec le schéma et les données de `prepa`, puis exécute la requête. */
export async function executerSql(prepa: string, requete: string): Promise<ResultatSql> {
  const SQL = await chargerSql();
  const db = new SQL.Database();
  try {
    if (prepa) db.exec(prepa);
    const r = db.exec(requete);
    const last = r[r.length - 1];
    return last ? { colonnes: last.columns, lignes: last.values } : { colonnes: [], lignes: [] };
  } catch (e) {
    return { erreur: (e as Error).message };
  } finally {
    db.close();
  }
}
