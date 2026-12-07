# AGENTS.md — Codex Phonetics Engine

## Current Status

**Active Development:** Modular phonetics engine (pure `src/core/phonetics.js`, Node-testable via `node:test`).

**Reference:** `notes.md` (git-ignored) contains the monolithic MVP game (1888 lines). New architecture rebuilds in modules.

## Product Vision

**Codex** is a French phonological/syllabic awareness game for ages 4–7. 

**Phases:**
1. **Phase 1 (NOW):** Phonetics engine — split syllables, classify by difficulty (7 levels).
2. **Phase 2 (NEXT):** Single-screen UI — one Pokémon (Pikachu), tile assembly game (PI-KA-CHU).
3. **Phase 3 (FUTURE):** Multi-Pokémon game (reprise du MVP multi-écran from `notes.md` ou nouvelle architecture).

**Deployment:** Static HTML+CSS+JS on GitHub Pages (Vite build in dev; native ES modules or bundle).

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

### Module Structure (Phase 1)

```
src/core/phonetics.js      # Pure functions: splitPhonemes, classifyUnit, analyzeName
                           # (no DOM, Node-importable, testable)
test/phonetics.test.js     # node:test harness
package.json               # { "type": "module", scripts: test }
README.md                  # French: linguistic concepts, difficulty scale, limits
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
npm test    # or: node --test test/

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

- **CSS:** Design tokens in `:root` (line 16); BEM-like naming (`.stage-card`, `.choice-tile`, `.pokeball-dot`)
- **JS:** camelCase functions, `SCREAMING_SNAKE_CASE` for constants (`POKEMON_POOL`, `SESSION_SIZE=5`)
- **Language:** French UI strings throughout; comments are English + French

## Product Roadmap (Phases 1–3)

### Phase 1 — Phonetics Engine (IN PROGRESS)
- Modular, testable syllable splitter + classifier (7 difficulty levels)
- Pure functions, Node-importable, zero DOM
- Status: 6 jj passes planned; each reviewed and committed independently
- Delivery: `src/core/phonetics.js` + tests + French linguistic README

### Phase 2 — Single-Screen UI (NEXT)
- One Pokémon: Pikachu (PI-KA-CHU)
- Tile-assembly game: child taps syllable tiles to reconstruct the name
- Silhouette reveal on success + Web Audio feedback
- Use Vite for dev (ES modules + hot reload) + static build for GitHub Pages
- Delivery: `index.html` + `src/ui/` + `src/services/` + Vite build

### Phase 3 — Multi-Pokémon / Levels (FUTURE)
- Extend Phase 1 phonetics: use all 7 difficulty levels for progressive challenge
- Multiple Pokémon pool: 25+ Gen-1 names (from `notes.md`)
- Multi-level progression: Difficulty 1→7 as the player advances
- Optionally: return to multi-screen game flow (home, game, victory screens)
- Deployment: GitHub Pages static + optional backend for telemetry

## References

- **Phonological classifiers:** See `classifyUnit()` and `DIFFICULTY_LEVELS` in `src/core/phonetics.js` for syllable structure rules
- **Difficulty scale:** Documented in `README.md` (French); based on structural features (onset/nucleus/coda), not letter-pattern heuristics
- **Linguistic model:** Heuristic approximation; true phonology requires grapheme→phoneme conversion + exceptions (marked for future)
- **Accessibility:** To be added in Phase 2 UI (`aria-label`, `aria-live`, `role` attributes on tiles and feedback)

