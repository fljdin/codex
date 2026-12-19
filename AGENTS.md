# AGENTS.md — Codex Phonetics Engine

## Current Status

**Phase 2 complete:** single-screen "missing vowel" game (level 1 = `V`, 5 rounds, 16 eligible Gen-1 names), deployed on GitHub Pages. Engine and game logic are pure, Node-testable via `node:test` (211 tests).

**Next:** Phase 3 — extend the game to levels 2–7 and a larger pool.

**Reference:** `notes.md` (git-ignored) contains the monolithic MVP game (1888 lines). New architecture rebuilds in modules.

## Product Vision

**Codex** is a French phonological/syllabic awareness game for ages 4–7. 

**Phases:**
1. **Phase 1 (DONE):** Phonetics engine — split syllables, classify by difficulty (7 levels).
2. **Phase 2 (DONE):** Single-screen game — missing vowel (level 1), silhouette reveal, audio feedback, accessibility.
3. **Phase 3 (NEXT):** Levels 2–7 and larger pool (reprise du MVP multi-écran from `notes.md` ou nouvelle architecture).

**Deployment:** Static HTML+CSS+JS on GitHub Pages — <https://fljdin.github.io/codex/>. GitHub Actions builds with Vite (`bunx vite@8.4.2 build`) and publishes `dist/` to the `gh-pages` branch (`.github/workflows/deploy.yml`); `base: './'` in `vite.config.js`.

## Phase 1: Phonetics Engine Architecture

### Implementation Choices

**Classification Model:** Difficulty scale (1–7) based on **structural features** (not orthographic letter-pattern heuristic):
- Features: `onsetSize`, `nucleusType` (simple/complex), `codaSize`
- Difficulty levels mapped to phonological/pedagogical gradient
- **Scientifically-grounded note:** Heuristic (not exact), based on acquisition order (CV/V simple, clusters/closed later)

**Difficulty Ladder** (ascending):
1. `V` — Simple vowel (A, O, I)
2. `CV` — Consonant + vowel, open (SA, PI, CHU)
3. `CV_COMPLEX` — Complex nucleus (digraph/nasal), open (EAU, ON, SOU)
4. `VC` — Closed, no onset (AR, IL)
5. `CVC` — Closed, single onset (BUL, NIX)
6. `CCV` — Onset cluster, open (TRA, BRA)
7. `COMPLEX` — Advanced (onset/coda clusters, etc.)

**Limitations (documented):**
- Grapheme-based approximation (not true phonological analysis).
- Silent letters, exceptions → optional per-name override map (`SYLLABLE_OVERRIDES`) when corpus grows.
- Inline comments document heuristic limitations and upgrade paths.

### Module Structure

```
src/core/phonetics.js      # Pure functions: splitPhonemes, classifyUnit, analyzeName
src/core/graphemes.js      # Grapheme sets, normalizer, tokenizer
src/data/gen1.js           # 151 Gen-1 entries: name, syllables, dexId, slug
src/game/                  # Pure game logic: level, round, session, state
src/services/              # Browser services: audio (Web Audio), sprite URLs
src/ui/                    # DOM shell, renderers, main orchestration, styles
test/                      # node:test harness (211 tests)
index.html                 # Vite entry
package.json               # { "type": "module", scripts: dev/build/preview/test }
CONTRIBUTING.md            # French: architecture, Vite, deploy, workflow
README.md                  # French: linguistic concepts, difficulty scale, game
```

**Public API:**
- `splitPhonemes(name)` → `["PI","KA","CHU"]`
- `classifyUnit(unit)` → `{ unit, difficulty, difficultyKey, difficultyLabel, structure, onsetSize, nucleusType, codaSize, ... }`
- `analyzeName(name)` → array of classified units
- `DIFFICULTY_LEVELS` constant export

**Code Conventions:**
- **Code/comments/identifiers:** English
- **Linguistic documentation:** French (`README.md`)
- No runtime dependencies; `node ≥ 18` for testing

## Development Workflow (Jujutsu-based)

### Setup (one-time)

```bash
jj config set --user user.name  "Your Name"
jj config set --user user.email "your.email@example.com"
```

### Work Pattern: Small Reviewable Changes

Each Phase 1 pass is one **jj change**:

1. **Scaffold** — `package.json` + empty module + test harness
2. **Graphemes** — Sets + normalizer + tokenizer
3. **Split** — `splitPhonemes` syllabification
4. **Classify** — Features + 7 difficulty levels + `classifyUnit`
5. **Analyze** — `analyzeName` + edge cases
6. **README** — French linguistic documentation

**Flow per pass:**
- I implement changes in one file group (e.g., `src/core/phonetics.js` + `test/phonetics.test.js`)
- You review: `jj diff -r @` or `jj show @`
- If OK, you name it: `jj describe -m "feat: ..."`
- Then start next: `jj new`
- If changes needed, you edit locally or ask me to revise in the same change (no new change until `describe`)

**Key jj concepts learned per pass:**
1. `describe`, `new`, `status`, `diff`
2. `diff -r @`, `log`
3. `split` (optional: separate impl/tests)
4. `squash` (fold fixups)
5. `bookmark set` (mark milestones)
6. `undo`, `op log` (recovery)

### Testing

```bash
# Run tests after each pass
bun run test    # or: node --test

# Build / preview the UI (Vite fetched on demand, pinned 8.4.2)
bun run build
bun run preview

# See current change
jj show @

# See all history
jj log
```

### Recovery

```bash
# See what operations happened
jj op log

# Undo last operation
jj undo

# Jump to a past state
jj op restore <operation-id>
```

## Style & Naming Conventions

- **CSS:** Design tokens in `:root` (`src/ui/styles.css`); BEM-like naming (`.stage`, `.choice`, `.sprite-wrapper`, `.syllable.is-hidden`)
- **JS:** camelCase functions, `SCREAMING_SNAKE_CASE` for constants (`LEVEL1_POOL`, `SESSION_SIZE=5`, `SUCCESS_FREQUENCIES`)
- **Language:** French UI strings throughout; code/comments/identifiers English, docs French
- **Documentation:** JSDoc English; `README.md`/`CONTRIBUTING.md` French

## Product Roadmap (Phases 1–3)

### Phase 1 — Phonetics Engine (DONE)
- Modular, testable syllable splitter + classifier (7 difficulty levels)
- Pure functions, Node-importable, zero DOM
- Delivery: `src/core/` + `src/data/gen1.js` + tests + French linguistic README

### Phase 2 — Single-Screen Game (DONE)
- Level 1 (`V`) "missing vowel": one syllable hidden, 4 simple-vowel tiles
- 16 eligible Gen-1 names (those containing `A`, `É` or `O`), session of 5 rounds
- Silhouette + sprite preload before tiles, reveal on success, Web Audio success/nudge
- Vite for dev/build; accessibility (`aria-label`, `aria-live`, `role`, focus management, reduced motion)
- Delivery: `index.html` + `src/game/` + `src/services/` + `src/ui/` + `gh-pages` deployment

### Phase 3 — Multi-Pokémon / Levels (NEXT)
- Extend phonetics usage: use all 7 difficulty levels for progressive challenge
- Larger Pokémon pool and multi-level progression: Difficulty 1→7
- Optionally: return to multi-screen game flow (home, game, victory screens)
- Deployment: GitHub Pages static + optional backend for telemetry

## References

- **Phonological classifiers:** See `classifyUnit()` and `DIFFICULTY_LEVELS` in `src/core/phonetics.js` for syllable structure rules
- **Difficulty scale:** Documented in `README.md` (French); based on structural features (onset/nucleus/coda), not letter-pattern heuristics
- **Linguistic model:** Heuristic approximation; true phonology requires grapheme→phoneme conversion + exceptions (marked for future)
- **Accessibility:** Implemented in `src/ui/view.js`, `src/ui/render.js`, `src/ui/main.js` and `src/ui/styles.css` (ARIA labels, live regions, focus flow, `prefers-reduced-motion`); no DOM tests (manual/a11y-tree verification)

