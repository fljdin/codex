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

## Interface (Vite à la demande)

Vite sert uniquement au développement de l'interface (Phase 2). Ce n'est **pas
une dépendance du projet** : `bunx` le récupère à la demande, sans `node_modules`,
version épinglée à `8.4.2` dans `package.json`.

```bash
bunx vite            # serveur de dev avec rechargement
bunx vite build      # build statique dans dist/
bunx vite preview    # sert le build localement

bun run dev          # équivalent de bunx vite
bun run build        # équivalent de bunx vite build
bun run preview      # équivalent de bunx vite preview
bun run test         # moteur (node --test)
```

En cas de montée de version, changer le numéro dans les scripts de
`package.json` et dans ce document.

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
