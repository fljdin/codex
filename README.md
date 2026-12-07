# PokéSons — Moteur phonétique

## Vue d'ensemble

**PokéSons** est un jeu d'éveil à la lecture (4–7 ans) basé sur l'analyse phonologique du français. Cette première phase bâtit un **moteur phonétique pur** : découpage en syllabes et classification par niveau de difficulté (1–7).

## Concepts linguistiques

### Qu'est-ce qu'une syllabe (ici, « phonème/unité ») ?

Nous travaillons sur des **unités syllabiques** — des chunks orthographiques correspondant à des blocs sonores naturels du français. Exemple : *Pikachu* = PI-KA-CHU (trois syllabes).

Attention : nous raisonnons sur des **graphèmes** (lettres écrites), pas sur des phonèmes (sons exacts). Raison : pour un jeu typographique et pour l'accès sans une table graphème→phonème complète.

### Hiérarchie sonore et acquisition

Les enfants acquièrent les syllabes dans un ordre prévisible :

1. **Voyelles pures** (A, O, I) — simples, isolées.
2. **Syllabes ouvertes simples** (CV : SA, PI) — l'attaque (consonne) + noyau (voyelle).
3. **Noyaux complexes** (EAU, OU, ON, AN…) — digraphes vocaliques ou nasales.
4. **Voyelles sans attaque** (VC : AR, IL) — coda simple, pas d'attaque.
5. **Syllabes fermées simples** (CVC : BUL, NIX) — attaque + noyau + coda.
6. **Grappes d'attaque** (CCV : TRA, BRA) — deux consonnes avant la voyelle.
7. **Combinaisons complexes** (grappes, codas multiples) — avancé.

Cet ordre suit la **hiérarchie de sonorité** et les **résultats d'acquisition du français** (Jakobson, travaux sur le français).

## Échelle de difficulté (7 niveaux)

| Difficulté | Clé | Structure | Exemples |
|---|---|---|---|
| 1 | `V` | Voyelle seule, ouverte | A, O, I, É |
| 2 | `CV` | C + V simple, ouverte | SA, PI, **CHU** |
| 3 | `CV_COMPLEX` | (C)V digraphe, ouverte | EAU, OI, SOU, ON |
| 4 | `VC` | V + C, sans attaque | AR, IL, OS |
| 5 | `CVC` | C + V + C simple | BUL, NIX, PUC |
| 6 | `CCV` | C≥2 + V, ouverte | TRA, BRA, PLI |
| 7 | `COMPLEX` | Grappes, noyau fermé complexe | TRUC, STRIC, BON |

**Note importante :** Nous traitons les **digrammes consonantiques** (CH, PH, GN, QU, TH) comme une seule consonne. Ainsi, CHU = CV = difficulté 2 (non pas difficulté 7).

## Modèle de features

Chaque unité syllabique est analysée par trois features structurelles :

- **`onsetSize`** : nombre de consonnes avant le noyau (0, 1, 2, …).
- **`nucleusType`** : `simple` (voyelle 1 lettre : A, E…) ou `complex` (digraphe : EAU, ON…).
- **`codaSize`** : nombre de consonnes après le noyau (0, 1, 2, …).

La difficulté est **dérivée** de ces features, ce qui rend le système extensible et transparent.

### Exemple : BUL

- Tokens : B (consonne), U (voyelle simple), L (consonne) → 3 tokens.
- onsetSize = 1 (B avant le U).
- nucleusType = 'simple' (U est une voyelle seule).
- codaSize = 1 (L après le U).
- Structure : CVC.
- Difficulté : 5 (CVC fermée simple).

## Limitations connues

### Orthographe française irrégulière

Le français a beaucoup d'exceptions que notre modèle graphémique ne capture pas :

- **Lettres muettes** : finale (Rattata → RAT-TA-TA, les S finals muets), internes.
- **Liaisons** : complexes en contexte.
- **Schwa et réductions** : le français réduit certaines voyelles.
- **Exceptions lexicales** : noms propres peu réguliers.

### Échappatoires

Pour des noms qui s'analysent mal :
- **Mappage d'exception** : table `SYLLABLE_OVERRIDES` par nom ID (implémentée en Phase 2).
- **Biblio dédiée** : hyphenation ou syllabification externe plus tard (si corpus grandit).

## API publique

```js
// Découper un nom en unités syllabiques
splitPhonemes(name) → ['PI','KA','CHU']

// Classifier une unité
classifyUnit(unit) → {
  unit: 'CHU',
  difficulty: 2,
  difficultyKey: 'CV',
  difficultyLabel: '…',
  structure: 'CV',
  onsetSize: 1,
  nucleus: 'U',
  nucleusType: 'simple',
  codaSize: 0,
  isOpenSyllable: true,
  isSimpleCV: true
}

// Analyser un nom complet
analyzeName(name) → [ classifyUnit(u) for u in splitPhonemes(name) ]

// Constante : table des 7 niveaux
DIFFICULTY_LEVELS → [ {level, key, label}, … ]
```

## Tests

```bash
npm test     # ou: node --test test/
```

Les tests couvrent :
- Tokenization graphématique (simples + digraphes).
- Découpage syllabique (corpus de noms Gen-1 français).
- Classification (tous les niveaux 1–7).
- Bords (noms vides, multi-syllabes, etc.).

## Développement

### Workflow Jujutsu

Cf. `AGENTS.md` pour le workflow complet.

Résumé :

1. I implement a pass → you review: `jj diff -r @` or `jj show @`.
2. If OK: `jj describe -m "feat: ..."` and `jj new`.
3. If changes: edit locally or ask me; revise in the same change.

### Prochaines phases

- **Phase 2** : UI single-screen (Pikachu, tiles).
- **Phase 3** : Multi-Pokémon, niveaux 1–7.
