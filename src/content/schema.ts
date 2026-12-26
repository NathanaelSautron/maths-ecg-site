import { z } from 'zod';
import { renderMarkdown } from './markdown';

/** Texte Markdown + KaTeX, compilé en HTML pendant la validation. */
export type Rendu = { src: string; html: string };

const mdWith = (inline: boolean) =>
  z
    .string()
    .trim()
    .min(1, 'texte vide')
    .transform((src, ctx): Rendu => {
      try {
        return { src, html: renderMarkdown(src, inline) };
      } catch (e) {
        ctx.addIssue({ code: 'custom', message: (e as Error).message });
        return z.NEVER;
      }
    });
export const Md = mdWith(false);
export const MdInline = mdWith(true);

const Id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'identifiant en minuscules, chiffres et tirets');

// ---------- Questions corrigées automatiquement ----------
const QBase = {
  id: Id,
  enonce: Md,
  explication: Md,
  /** Étape du cours à revoir en cas d'erreur (id d'une étape de cours.yaml). */
  etape: Id.optional(),
};
export const QuestionSchema = z.discriminatedUnion('type', [
  z.object({
    ...QBase,
    type: z.literal('qcm'),
    choix: z.array(MdInline).min(2).max(6),
    /** Indices (à partir de 0) des bonnes réponses : il faut toutes les cocher, et seulement elles. */
    reponses: z.array(z.number().int().min(0)).min(1),
  }),
  z.object({
    ...QBase,
    type: z.literal('numerique'),
    reponse: z.number(),
    /** Écart absolu toléré. */
    tolerance: z.number().min(0).default(0),
    unite: z.string().optional(),
  }),
  z.object({
    ...QBase,
    type: z.literal('vraifaux'),
    reponse: z.boolean(),
  }),
]);
export type Question = z.output<typeof QuestionSchema>;

export const TagSchema = z.enum(['rappel-ect', 'appliquees', 'approfondies', 'au-dela', 'finance']);
export type Tag = z.output<typeof TagSchema>;

// ---------- Fichiers d'un chapitre ----------
export const ChapitreMetaSchema = z.object({
  id: Id,
  numero: z.number().int().min(1).optional(),
  titre: z.string().min(3),
  niveau: z.enum(['A', 'B', 'C']).optional(),
  ect: z.enum(['vu', 'partiel', 'nouveau']).optional(),
  prerequis: z.array(Id),
  programme: z.object({
    /** Semestres du programme officiel ; vide si le chapitre est entièrement au-delà du programme ECG. */
    semestres: z.array(z.number().int().min(1).max(4)).default([]),
    /** Rubriques du programme officiel couvertes (intitulés courts, pas de recopie). */
    rubriques: z.array(z.string().min(3)).min(1),
  }),
  manuel: z.array(
    z.object({
      source: z.enum(['manuel-1', 'manuel-2', 'complements']),
      chapitre: z.string().optional(),
      pages: z.string().regex(/^\d+(-\d+)?$/, 'pages imprimées, ex. 303-330'),
      note: z.string().optional(),
    }),
  ),
  objectif: z.object({ savoirFaire: z.array(MdInline).min(3) }),
  finance: z.object({ titre: z.string(), probleme: Md, resolution: Md }),
  visualisations: z.array(z.object({ id: Id, titre: z.string(), description: MdInline })).min(1),
});

export const EtapeSchema = z.object({
  id: Id,
  titre: z.string().min(3),
  intuition: Md,
  exemple: Md,
  enonce: Md,
  piege: Md,
  question: QuestionSchema,
  viz: Id.optional(),
});

export const MethodeSchema = z.object({ id: Id, si: MdInline, alors: Md, exemple: Md.optional() });

export const ExerciceSchema = z.object({
  id: Id,
  palier: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  titre: z.string().min(3),
  minutes: z.number().int().positive(),
  enonce: Md,
  indices: z.tuple([Md, Md, Md]),
  correction: Md,
  bareme: z.array(z.object({ critere: MdInline, points: z.number().positive() })).min(1),
  etapes: z.array(Id).default([]),
  /** Origine : « type concours » tant qu'aucun sujet n'est dans source/annales/. */
  origine: z.literal('type concours').optional(),
});

export const CodeSchema = z.object({
  id: Id,
  langage: z.enum(['python', 'sql']),
  titre: z.string(),
  consigne: Md,
  /** Code fourni à compléter (les trous sont marqués par des commentaires « À COMPLÉTER »). */
  code: z.string().min(1),
  /** Une solution complète, exécutée par npm run check. */
  solution: z.string().min(1),
  /** Python : assertions exécutées après le code ; SQL : schéma et données créés avant la requête. */
  test: z.string().optional(),
  /** SQL : résultat attendu de la solution, ligne par ligne. */
  attendu: z.array(z.array(z.union([z.string(), z.number(), z.null()]))).optional(),
  horsProgramme: z.boolean().default(false),
});

export const PontSchema = z.object({
  titre: z.string(),
  sections: z.array(z.object({ titre: z.string(), contenu: Md, horsProgramme: z.boolean().default(false) })).min(1),
});

export const FlashcardSchema = z.object({
  id: Id,
  type: z.enum(['definition', 'formule', 'hypotheses', 'methode']),
  recto: Md,
  verso: Md,
});

export const SyntheseSchema = z.object({
  resume: Md.optional(),
  sections: z
    .array(
      z.object({
        titre: z.string().min(2),
        statut: z.enum(['demontre', 'admis', 'simplifie']).optional(),
        contenu: Md,
      }),
    )
    .min(1),
});
export type Synthese = z.output<typeof SyntheseSchema>;

export const ChapitreSchema = z
  .object({
    meta: ChapitreMetaSchema,
    entree: z.array(QuestionSchema).length(5),
    etapes: z.array(EtapeSchema).min(3),
    methodes: z.array(MethodeSchema).min(3),
    exercices: z.array(ExerciceSchema).min(4),
    code: z.array(CodeSchema).default([]),
    pont: PontSchema,
    flashcards: z.array(FlashcardSchema).min(8),
    sortie: z.array(QuestionSchema).min(10),
    synthese: SyntheseSchema,
  })
  .superRefine((c, ctx) => {
    const etapes = new Set(c.etapes.map((e) => e.id));
    const vizIds = new Set(c.meta.visualisations.map((v) => v.id));
    const all = [...c.entree, ...c.etapes.map((e) => e.question), ...c.sortie];
    const ids = new Set<string>();
    const dup = (id: string, where: string) => {
      if (ids.has(id)) ctx.addIssue({ code: 'custom', message: `identifiant en double : ${id} (${where})` });
      ids.add(id);
    };
    for (const q of all) {
      dup(q.id, 'question');
      if (q.etape && !etapes.has(q.etape)) ctx.addIssue({ code: 'custom', message: `${q.id} renvoie à une étape inconnue : ${q.etape}` });
      if (q.type === 'qcm') {
        for (const r of q.reponses)
          if (r >= q.choix.length) ctx.addIssue({ code: 'custom', message: `${q.id} : réponse ${r} hors des choix` });
      }
    }
    for (const q of c.sortie)
      if (!q.etape) ctx.addIssue({ code: 'custom', message: `${q.id} : une question de sortie doit renvoyer à une étape` });
    for (const e of c.etapes) {
      dup(e.id, 'étape');
      if (e.viz && !vizIds.has(e.viz)) ctx.addIssue({ code: 'custom', message: `étape ${e.id} : visualisation inconnue ${e.viz}` });
    }
    for (const x of [...c.exercices, ...c.code, ...c.flashcards, ...c.methodes]) dup(x.id, 'élément');
    for (const x of c.exercices)
      for (const e of x.etapes)
        if (!etapes.has(e)) ctx.addIssue({ code: 'custom', message: `exercice ${x.id} : étape inconnue ${e}` });
    const paliers = new Set(c.exercices.map((x) => x.palier));
    for (const p of [1, 2, 3, 4] as const)
      if (!paliers.has(p)) ctx.addIssue({ code: 'custom', message: `aucun exercice de palier ${p}` });
  });

export type Chapitre = z.output<typeof ChapitreSchema>;
/** Version légère d'un chapitre : ce que les pages générales affichent sans charger les textes. */
export type ChapitreIndex = {
  meta: Pick<Chapitre['meta'], 'id' | 'numero' | 'titre'>;
  etapes: Pick<Chapitre['etapes'][number], 'id' | 'titre'>[];
  exercices: Pick<Chapitre['exercices'][number], 'id' | 'titre' | 'palier' | 'minutes'>[];
  code: Pick<Chapitre['code'][number], 'id' | 'titre'>[];
  flashcards: Pick<Chapitre['flashcards'][number], 'id' | 'type'>[];
};
export type ChapitreMeta = Chapitre['meta'];
export type Etape = Chapitre['etapes'][number];
export type Exercice = Chapitre['exercices'][number];
export type CodeBloc = Chapitre['code'][number];
export type Flashcard = Chapitre['flashcards'][number];

export const ModuleSchema = z.object({
  id: Id,
  numero: z.number().int().min(0),
  titre: z.string().min(3),
  description: z.string().min(3),
});
export type ModuleCarte = z.output<typeof ModuleSchema>;

export const CarteChapitreSchema = z.object({
  id: Id,
  code: z.string().regex(/^\d+\.\d+$/, 'code attendu ex. 1.2'),
  module: Id,
  titre: z.string().min(3),
  tags: z.array(TagSchema).min(1),
  prerequis: z.array(Id),
  finance: z.string().min(3),
  sommaire: z.array(z.string().min(3)).min(2),
});
export type CarteChapitre = z.output<typeof CarteChapitreSchema>;

/** Carte complète du programme (modules et chapitres, rédigés ou à venir). */
export const CarteSchema = z.object({
  modules: z.array(ModuleSchema).min(1),
  chapitres: z.array(CarteChapitreSchema).min(1),
});
export type Carte = z.output<typeof CarteSchema>;

// ---------- Diagnostic initial (phase 2) ----------
const DiagBase = { ...QBase, bloc: Id, chapitre: Id };
export const DiagnosticQuestionSchema = z.discriminatedUnion('type', [
  z.object({
    ...DiagBase,
    type: z.literal('qcm'),
    choix: z.array(MdInline).min(2).max(6),
    reponses: z.array(z.number().int().min(0)).min(1),
  }),
  z.object({
    ...DiagBase,
    type: z.literal('numerique'),
    reponse: z.number(),
    tolerance: z.number().min(0).default(0),
    unite: z.string().optional(),
  }),
  z.object({
    ...DiagBase,
    type: z.literal('vraifaux'),
    reponse: z.boolean(),
  }),
]);
export type DiagnosticQuestion = z.output<typeof DiagnosticQuestionSchema>;

export const DiagnosticSchema = z
  .object({
    titre: z.string().min(3),
    dureeMinutes: z.number().int().positive(),
    introduction: Md,
    blocs: z.array(z.object({ id: Id, titre: z.string().min(3), description: MdInline })).min(1),
    questions: z.array(DiagnosticQuestionSchema).min(10),
  })
  .superRefine((d, ctx) => {
    const blocs = new Set<string>();
    for (const b of d.blocs) {
      if (blocs.has(b.id)) ctx.addIssue({ code: 'custom', message: `bloc en double : ${b.id}` });
      blocs.add(b.id);
    }
    const qids = new Set<string>();
    for (const q of d.questions) {
      if (qids.has(q.id)) ctx.addIssue({ code: 'custom', message: `question en double : ${q.id}` });
      qids.add(q.id);
      if (!blocs.has(q.bloc)) ctx.addIssue({ code: 'custom', message: `${q.id} : bloc inconnu ${q.bloc}` });
      if (q.type === 'qcm') {
        for (const r of q.reponses)
          if (r >= q.choix.length) ctx.addIssue({ code: 'custom', message: `${q.id} : réponse ${r} hors des choix` });
      }
    }
  });
export type Diagnostic = z.output<typeof DiagnosticSchema>;
