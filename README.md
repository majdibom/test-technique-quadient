# Suggestions de termes

[![CI](https://github.com/majdibom/test-technique-quadient/actions/workflows/ci.yml/badge.svg)](https://github.com/majdibom/test-technique-quadient/actions/workflows/ci.yml)

Réponse au sujet « Suggestions de terme » du test technique, en TypeScript.

La réponse est la bibliothèque [`projects/term-suggestions`](projects/term-suggestions/src/public-api.ts) : une classe et quelques fonctions, sans dépendance à Angular. L'application [`projects/demo`](projects/demo/src/app) n'en est qu'un client, pour l'essayer dans le navigateur.

## Démarrer

Node 26, la version de `.nvmrc` utilisée par la CI (`nvm use`).

```bash
npm ci
npm start        # démo sur http://localhost:4200
npm test         # tests en mode watch
npm run verify   # format, lint, tests avec couverture, build : ce que lance la CI
npm run bench    # benchmark sur 100 000 mots
```

## Correspondance avec l'énoncé

| Énoncé (C#)                                          | TypeScript                                                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `interface IAmTheTest`                               | [`TermSuggester`](projects/term-suggestions/src/lib/term-suggester.ts)                                    |
| `GetSuggestions(term, choices, numberOfSuggestions)` | `getSuggestions(term: string, choices: Iterable<string>, numberOfSuggestions: number): readonly string[]` |
| `int GetDifferenceScore(string dest, string src)`    | [`getDifferenceScore(destination, source)`](projects/term-suggestions/src/lib/difference-score.ts)        |
| l'implémentation                                     | [`ClosestTermSuggester`](projects/term-suggestions/src/lib/closest-term-suggester.ts)                     |

Les noms suivent les conventions TypeScript : pas de préfixe `I`, méthodes en camelCase. `Iterable<string>` accepte un tableau, un `Set` ou un générateur, comme `IEnumerable<string>`.

```ts
import { ClosestTermSuggester } from 'term-suggestions';

const suggester = new ClosestTermSuggester();
suggester.getSuggestions('gros', ['gros', 'gras', 'graisse', 'agressif', 'go', 'ros', 'gro'], 2);
// ['gros', 'gras']
```

## Algorithme

Pour chaque choix, une fenêtre de la longueur du terme glisse sur le choix, et `getDifferenceScore` compte les lettres à remplacer dans chaque position. Le score du choix est celui de sa meilleure fenêtre : 0 veut dire que le choix contient le terme.

- Un choix plus court que le terme n'a aucune fenêtre : il n'est jamais suggéré (`go`, `ros`, `gro`).
- Le classement suit l'énoncé : le score, puis l'écart de longueur avec le terme, puis l'ordre alphabétique.
- Seuls les remplacements comptent, comme le demande l'énoncé. Une distance de Levenshtein, qui autorise insertions et suppressions, donnerait 4 pour `agressif` au lieu de 1.
- Un choix en double est suggéré une fois. Un terme vide, ou un nombre de suggestions inférieur à 1 ou `NaN`, ne donne aucune suggestion. Un nombre fractionnaire est arrondi à l'entier inférieur, et `Infinity` donne tous les choix similaires. Seule `getDifferenceScore` lève une erreur, pour deux chaînes de longueurs différentes.

L'énoncé écrit `agressif` dans la liste et `aggressif` dans le commentaire de l'interface : les deux orthographes donnent `gros`, `gras`, et un test vérifie chacune.

`ClosestTermSuggester` implémente aussi [`TermRanker`](projects/term-suggestions/src/lib/term-ranker.ts), qui détaille chaque suggestion : score, écart de longueur et fenêtre trouvée. La démo s'en sert pour son affichage.

## Cas de tests

Les cas principaux de [`closest-term-suggester.spec.ts`](projects/term-suggestions/src/lib/closest-term-suggester.spec.ts), où _la liste de l'énoncé_ est `gros, gras, graisse, agressif, go, ros, gro` :

| Terme  | Choix                                | N            | Résultat                                                 |
| ------ | ------------------------------------ | ------------ | -------------------------------------------------------- |
| `gros` | la liste de l'énoncé                 | 2            | `gros, gras`                                             |
| `gros` | `gros, gras, graisse, aggressif, go` | 2            | `gros, gras`                                             |
| `gros` | la liste de l'énoncé                 | 10           | `gros, gras, agressif, graisse`                          |
| `gros` | `agressif, gras`                     | 2            | `gras, agressif` : même score, le plus court avant       |
| `gros` | `grai, agressif`                     | 2            | `agressif, grai` : le score passe avant la longueur      |
| `ab`   | `ac, aa, ad`                         | 3            | `aa, ac, ad` : ordre alphabétique                        |
| `42`   | `x41, 142, a4, 7`                    | 3            | `142, x41, a4` : les chiffres comptent comme des lettres |
| `gros` | `gros, gras, gros`                   | 2            | `gros, gras` : le doublon une seule fois                 |
| `gros` | la liste de l'énoncé                 | 2,9          | `gros, gras`                                             |
| `''`   | la liste de l'énoncé                 | 2            | aucune suggestion                                        |
| `gros` | la liste de l'énoncé                 | 0, −1, `NaN` | aucune suggestion                                        |

Des tests de propriétés ([fast-check](https://fast-check.dev/)), sur 100 entrées générées chacun, vérifient en plus que les suggestions sont distinctes et assez longues, qu'elles suivent l'ordre du classement, que tout choix écarté se classe après la dernière suggestion, et que la fenêtre détaillée redonne bien le score. Le score et la fenêtre ont aussi les leurs : symétrie, inégalité triangulaire, fenêtre la plus à gauche à score égal.

La bibliothèque compte 59 tests et la démo 37, avec une couverture de 100 % et des seuils imposés en CI. Les tests ont aussi été éprouvés par des mutations faites à la main, comme inverser une comparaison ou décaler une borne : toutes celles qui changent le comportement sont détectées.

## Performances

Garder les N meilleurs choix ne demande pas de tout trier. Un tas binaire borné, dans [`select-first.ts`](projects/term-suggestions/src/lib/select-first.ts), les sélectionne en O(m log N) au lieu de O(m log m) pour m choix. Il n'est construit qu'une fois N choix trouvés : demander tous les choix revient à un simple tri.

Médianes de `npm run bench`, sur 100 000 mots synthétiques et la même machine :

| Terme        | N     | Tri complet | Tas borné |
| ------------ | ----- | ----------- | --------- |
| `gros`       | 10    | ~41 ms      | ~13 ms    |
| `gros`       | 1 000 | ~41 ms      | ~13 ms    |
| `gros`       | ∞     | ~41 ms      | ~41 ms    |
| `suggestion` | 10    | ~14 ms      | ~5,7 ms   |

## Structure

```
projects/
├── term-suggestions/   la bibliothèque, réponse au test
│   ├── src/lib/        score, fenêtre, classement et sélection, chacun avec ses tests
│   └── benchmark/
└── demo/               la démo Angular, cliente de la bibliothèque
    └── src/app/        conteneur, liste des suggestions, réglages
```

## Choix techniques

- La bibliothèque est sans framework : ESLint y interdit tout import d'Angular ou de RxJS, et interdit à la démo d'importer autre chose que son API publique.
- TypeScript strict, renforcé par `noUncheckedIndexedAccess` et `exactOptionalPropertyTypes`, avec les diagnostics étendus d'Angular en erreur.
- Tests avec Vitest, lancé par le builder Angular, et fast-check pour les propriétés.
- La démo utilise Angular 22 sans zone et des signaux. Elle repose sur du HTML natif accessible : labels, zone `role="status"` qui annonce le nombre de résultats, contrastes WCAG AA. Le CSS est natif, sans préprocesseur.
- Les commits suivent Conventional Commits, vérifiés par commitlint en local et en CI. La CI lance `npm run verify`.
