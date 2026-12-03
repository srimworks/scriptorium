# Requirements Document — NecroPR (`srimworks/scriptorium`)

## Introduction
**NecroPR** (hosted at `https://github.com/srimworks/scriptorium`) is a zero-backend browser studio for **Kiroween 2026** (Frankenstein category) that stitches together cross-file TypeScript AST static analysis, an interactive isometric Haunted Necropolis `<canvas>`, procedural Web Audio harmonic synthesis, and actionable `.patch` + Kiro `bugfix.md` exports.

---

## Requirements

### Requirement 1: Instant Sample Vault, GitHub Repo Fetcher & Local File Upload
**User Story:** As a judge or developer, I want the app to open immediately with a rich multi-file repository analyzed—and let me switch presets, fetch any public GitHub repo (`owner/repo`), or upload local source files—so I can evaluate real dead-code exorcism in under 5 seconds with `$0` backend infrastructure.

#### Acceptance Criteria
1.1. WHEN the application mounts THEN THE SYSTEM SHALL immediately load and analyze the default preset (`crypt-commerce-api`) from `src/samples/hauntedRepos.ts` and render its isometric necropolis without requiring network access.
1.2. WHEN a user clicks any of the 3 bundled sample presets (`crypt-commerce-api`, `phantom-state-machine`, `cursed-dashboard-ui`) THEN THE SYSTEM SHALL analyze and render that codebase in under 300ms.
1.3. WHEN a user enters a public GitHub repository (`owner/repo` or `https://github.com/owner/repo`, e.g., `srimworks/scriptorium`) and clicks **Summon Repo** THEN THE SYSTEM SHALL fetch its Git tree and `.ts`/`.tsx`/`.js`/`.jsx`/`package.json` files (up to 35 files) via GitHub's public HTTPS endpoints.
1.4. WHEN a GitHub fetch encounters HTTP 403 rate limiting, 404, or network failure THEN THE SYSTEM SHALL display a clear inline recovery banner without crashing and preserve access to bundled presets.
1.5. WHEN a user selects local `.ts`, `.tsx`, `.js`, `.jsx`, or `package.json` files via the file picker THEN THE SYSTEM SHALL read their contents in memory and run full cross-file analysis.

### Requirement 2: Cross-File TypeScript AST Undead Detection Engine
**User Story:** As a developer refactoring a codebase, I want accurate multi-file AST symbol resolution so genuine dead exports, unused dependencies, complex functions, and stale `TODO`s are separated from active entrypoint code.

#### Acceptance Criteria
2.1. WHEN analyzing a `RepoFile[]` collection THEN THE SYSTEM SHALL parse source files with `ts.createSourceFile` inside a Web Worker (falling back cleanly to synchronous execution when `Worker` is unavailable).
2.2. WHEN an exported declaration (`function`, `class`, `const`/`let`/`var`, `interface`, `type`, `enum`) is neither imported nor re-exported by any other file in the repository AND does not reside in an entrypoint (`main.tsx`, `main.ts`, `index.tsx`, `index.ts`, `App.tsx`, `vite.config.ts`) THEN THE SYSTEM SHALL emit a `zombie-export` finding (`patchable: true`) with accurate 1-based `startLine`, `endLine`, and code `snippet`.
2.3. WHEN `package.json` lists `dependencies` whose package names are never imported in any source file (ignoring `react` and `react-dom`) THEN THE SYSTEM SHALL emit a `phantom-dependency` finding (`patchable: true`) per unused dependency.
2.4. WHEN any function, method, or arrow function has cyclomatic complexity `>= 10` THEN THE SYSTEM SHALL emit a `frankenstein-monster` finding (`patchable: false`) recording its exact `complexity` integer.
2.5. WHEN source comments contain `TODO`, `FIXME`, `HACK`, or `XXX` THEN THE SYSTEM SHALL emit a `fossil-ritual` finding (`patchable: true`) with line coordinates and comment text.

### Requirement 3: Interactive Isometric Haunted Necropolis Canvas
**User Story:** As a user visually triaging technical debt, I want directories, cross-file imports, and undead findings rendered as an interactive isometric graveyard with particle exorcism effects.

#### Acceptance Criteria
3.1. WHEN an `AnalysisResult` is active THEN THE SYSTEM SHALL draw isometric obsidian crypt platforms grouped by directory, glowing Bezier cobwebs for cross-file imports, drifting mist particles, and archetype-colored tombstones for non-exorcised findings on a retina-scaled `<canvas>`.
3.2. WHEN a user hovers or clicks a tombstone on the canvas (or selects it in the filterable sidebar list) THEN THE SYSTEM SHALL highlight that tombstone and display its full details in the Seance Inspector drawer.
3.3. WHEN a user exorcises a finding (or clicks **Exorcise All Patchable**) THEN THE SYSTEM SHALL trigger a particle dissolution burst on the canvas and immediately recompute the repository Purity Score (`0–100`) and audio tension (`[0, 1]`).

### Requirement 4: Procedural Web Audio Debt Synthesizer & Live Waveform Scope
**User Story:** As a user, I want repository debt sonified in real time via pure Web Audio synthesis so high debt sounds tensely dissonant and exorcising code resolves into a pure cathedral chord.

#### Acceptance Criteria
4.1. WHEN the user toggles **Summon Audio** ON THEN THE SYSTEM SHALL initialize a pure `AudioContext` graph (`OscillatorNode`, `BiquadFilterNode`, `GainNode`, `AnalyserNode`) with zero external MP3/WAV requests and render a live waveform mini-scope in the header.
4.2. WHEN active debt tension shifts within `[0, 1]` THEN THE SYSTEM SHALL smoothly ramp oscillator frequencies/detune from minor-second sawtooth dissonance (`tension = 1.0`) toward a warm D-major chord (`146.83 Hz`, `220 Hz`, `293.66 Hz`, `369.99 Hz` at `tension = 0.0`) without clicks.
4.3. WHEN a finding is exorcised while audio is active THEN THE SYSTEM SHALL synthesize a multi-harmonic bell chime.

### Requirement 5: Unified `.patch` Diff Preview & Kiro `bugfix.md` Spec Export
**User Story:** As an engineer, I want to preview and download both a standard `exorcism.patch` unified diff and a `.kiro` `bugfix.md` specification so my cleanup session produces real engineering artifacts.

#### Acceptance Criteria
5.1. WHEN one or more `patchable` findings are exorcised THEN THE SYSTEM SHALL display a live unified diff preview tab and allow 1-click download of `exorcism.patch` with valid `--- a/...`, `+++ b/...`, and `@@` hunk headers (preserving valid JSON syntax when removing unused dependencies from `package.json`).
5.2. WHEN the user clicks **Export Kiro `bugfix.md`** THEN THE SYSTEM SHALL download a structured Kiro Bugfix Spec documenting undead findings alongside EARS preservation invariants (`WHEN ... THEN THE SYSTEM SHALL CONTINUE TO ...`).

---

## Universal Correctness Properties (`fast-check` PBT)
- **P1 — Imported & Entrypoint Symbol Safety:** Across arbitrary generated multi-file TypeScript module graphs, any exported symbol imported by another module (or declared in `index.ts`/`main.tsx`/`App.tsx`) SHALL NEVER be flagged as a `zombie-export`, whereas an unimported export in a non-entrypoint module SHALL ALWAYS be flagged.
- **P2 — Deterministic Unified Patch & Valid JSON Preservation:** Across arbitrary file contents and non-overlapping exorcised line spans (plus `package.json` phantom dependency removals), `generateUnifiedPatch` SHALL be deterministic, emit valid unified hunk headers, and produce valid parseable JSON when patching `package.json`.
- **P3 — Bounded Monotonic Tension & Purity Math:** Across all non-negative file counts and finding combinations, `computeAudioTension` SHALL return a finite value in `[0, 1]` (never `NaN`/`Infinity`) and removing any finding SHALL never increase tension or decrease Purity Score.
