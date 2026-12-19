# Contribuer — Codex (moteur phonétique)

Documentation de contribution pour le moteur de la Phase 1. Pour la vision
produit et les concepts linguistiques, voir `README.md`.

## Architecture

Le moteur et la logique de jeu sont des **fonctions pures**, sans DOM ni
dépendance runtime (Node ≥ 18, testables via `node:test`). Les services et
l'interface sont ajoutés par-dessus sans framework.

| Fichier | Rôle |
|---|---|
| `src/core/graphemes.js` | Primitives graphémiques : jeux de caractères, normalisation, tokenisation. |
| `src/core/phonetics.js` | Découpage, classification et analyse (`splitPhonemes`, `classifyUnit`, `analyzeName`). |
| `src/data/gen1.js` | Référentiel Gen-1 : noms français, découpage attendu, `dexId` et slug sprite. |
| `src/game/level.js` | Éligibilité par niveau (`LEVEL1_POOL`, `syllablesAtLevel`, `eligiblePokemon`). |
| `src/game/round.js` | Construction d'une manche (cible, tuiles, prompt). |
| `src/game/session.js` | Construction d'une session de 5 manches distinctes. |
| `src/game/state.js` | Machine à états d'une manche (`createRoundState`, `choose`, `isSolved`). |
| `src/services/sprite.js` | URLs des sprites (pokesprite puis PokeAPI). |
| `src/services/audio.js` | Retours sonores Web Audio (succès, nudge, déblocage). |
| `src/ui/view.js` | Coquille DOM et références. |
| `src/ui/render.js` | Rendu du prompt, des tuiles, du retour et de la révélation. |
| `src/ui/sprite-loader.js` | Préchargement et cache des sprites. |
| `src/ui/main.js` | Orchestration : session, manches, focus, audio, sprite. |
| `src/ui/styles.css` | Design tokens, mise en page responsive, accessibilité visuelle. |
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

## Déploiement (GitHub Pages)

Dépôt distant : <https://github.com/fljdin/codex.git> — site publié sur
<https://fljdin.github.io/codex/>.

- Chaque push sur `main` déclenche `.github/workflows/deploy.yml` : tests,
  build Vite, puis publication de `dist/` sur la branche orpheline `gh-pages`
  avec `peaceiris/actions-gh-pages`.
- GitHub Pages sert la branche `gh-pages` (dossier racine). `base: './'` dans
  `vite.config.js` rend les chemins relatifs compatibles avec le sous-chemin
  `/codex/`.
- Ne pas committer `dist/` sur `main` (ignoré par `.gitignore`) et ne pas créer
  `gh-pages` à la main avec jj : cette branche ne contient que le build.
- Prévisualisation locale du build : `bun run build && bun run preview`.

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
