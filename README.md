# Codex — Moteur phonétique

## Vue d'ensemble

**Codex** est un jeu d'éveil à la lecture (4–7 ans) basé sur l'analyse
phonologique du français. Cette première phase bâtit un **moteur phonétique
pur** : découpage des noms en syllabes et classification par niveau de
difficulté (1–7).

Le moteur est validé sur le corpus des **151 Pokémon de première génération**
(noms français).

## Concepts linguistiques

### Qu'est-ce qu'une syllabe (ici, « phonème/unité ») ?

Nous travaillons sur des **unités syllabiques** — des chunks orthographiques
correspondant à des blocs sonores naturels du français. Exemple : *Pikachu* =
PI-KA-CHU (trois syllabes).

Attention : nous raisonnons sur des **graphèmes** (lettres écrites), pas sur des
phonèmes (sons exacts). Raison : pour un jeu typographique et pour l'accès sans
une table graphème→phonème complète.

### Hiérarchie sonore et acquisition

Les enfants acquièrent les syllabes dans un ordre prévisible :

1. **Voyelles pures** (A, O, I) — simples, isolées. 
2. **Syllabes ouvertes simples** (CV : SA, PI) — l'attaque (consonne) + noyau
  (voyelle). 
3. **Noyaux complexes** (EAU, OU, ON, ION, IER…) — digrammes/trigrammes
  vocaliques ou nasales. 
4. **Voyelles sans attaque** (VC : AR, IL) — coda simple, pas d'attaque. 
5. **Syllabes fermées simples** (CVC : BUL, NIX) — attaque + noyau + coda. 
6. **Grappes d'attaque** (CCV : TRA, BRA) — deux consonnes avant la voyelle.
7. **Combinaisons complexes** (grappes, codas multiples) — avancé.

Cet ordre suit la **hiérarchie de sonorité** et les **résultats d'acquisition du
français** (Jakobson, travaux sur le français).

## Échelle de difficulté (7 niveaux)

| Difficulté | Clé | Structure | Exemples | 
|---|---|---|---| 
| 1 | `V` | Voyelle seule, ouverte | A, O, I, É | 
| 2 | `CV` | C + V simple, ouverte | SA, PI, **CHU** | 
| 3 | `CV_COMPLEX` | (C)V digramme/trigramme, ouverte | EAU, OI, ON, SION, CIER | 
| 4 | `VC` | V + C, sans attaque | AR, IL, OS | 
| 5 | `CVC` | C + V + C simple | BUL, NIX, PUC | 
| 6 | `CCV` | C≥2 + V, ouverte | TRA, BRA, PLI | 
| 7 | `COMPLEX` | Grappes, noyau fermé complexe | TRUC, STRIC, QUEEN |

**Note importante :** Nous traitons les **digrammes consonantiques** (CH, PH,
GN, QU, TH, WH) comme une seule consonne. Ainsi, CHU = CV = difficulté 2 (non
pas difficulté 7).

## Prochaines phases

- **Phase 2** : UI single-screen (Pikachu, tiles).
- **Phase 3** : Multi-Pokémon, niveaux 1–7.

## Contribuer

Pour l'architecture, l'algorithme de découpage, le modèle de features et le
workflow de développement, voir [`CONTRIBUTING.md`](CONTRIBUTING.md).
