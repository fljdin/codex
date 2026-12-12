# Contribuer — Codex (moteur phonétique)

Documentation de contribution pour le moteur de la Phase 1. Pour la vision
produit et les concepts linguistiques, voir `README.md`.

## Architecture

Le moteur est constitué de **fonctions pures**, sans DOM ni dépendance runtime
(Node ≥ 18, testable via `node:test`).

| Fichier | Rôle |
|---|---|
| `src/core/graphemes.js` | Primitives graphémiques : jeux de caractères, normalisation, tokenisation. |
| `src/core/phonetics.js` | Découpage, classification et analyse (`splitPhonemes`, `classifyUnit`, `analyzeName`). |
| `src/data/gen1.js` | Référentiel Gen-1 : noms français et découpage attendu. |
| `test/` | Tests (`node:test`). |

Conventions : code, identifiants et commentaires en **anglais** ; documentation
linguistique en **français**.

## Règles internes

Les détails sont documentés directement dans le code — ne pas les dupliquer ici :

- jeux de caractères, `Y` contextuel, dénasalisation : `src/core/graphemes.js` ;
- algorithme de découpage (attaque maximale, `E` final conditionnel, multi-mot)
  et dérivation des niveaux de difficulté : JSDoc de `splitPhonemes` et
  `classifyUnit` dans `src/core/phonetics.js`.

## Workflow de développement

Le projet utilise **Jujutsu**. Voir `AGENTS.md` pour le détail. En résumé :

1. Une passe = un change : `jj diff -r @` / `jj show @` pour relire.
2. Si OK : `jj describe -m "feat: ..."` puis `jj new`.
3. Sinon : on révise dans le même change.
