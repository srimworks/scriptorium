# Requirements Document — `NecroPR: Crypt Exorcist` (`scriptorium-v2`)

## Introduction
`NecroPR: Crypt Exorcist` fuses a deterministic cross-file TypeScript AST analyzer (`src/engine/`) with a playable 2.5D Halloween tactical action-defense game (`src/game/`, `src/components/CryptRaidArena.tsx`) across 3 distinct realms (*Initiate*, *Veteran*, *Nightmare*), producing real `-U3` `exorcism.patch` diffs and Kiro EARS `bugfix.md` specs.

## Requirements

### Requirement 1: Real AST-to-Monster Bijection & 3-Realm Stage Geometry
**User Story:** As a developer defending my `main` branch, I want every real TypeScript AST defect to spawn as a playable undead monster across 3 distinct Halloween realms so that gameplay directly reflects real technical debt.

#### Acceptance Criteria
1. WHEN `createInitialRaidState(findings, stageTheme)` is invoked THEN THE SYSTEM SHALL partition 100% of `findings` into 3 escalating waves with zero loss or duplication.
2. WHEN `stageTheme` is `'initiate'`, `'veteran'`, or `'nightmare'` THEN THE SYSTEM SHALL configure distinct lane paths, road-clear ward pedestals, and stage-exclusive mechanics (Harvest Pumpkins, Figure-8 Rift Warp, or 3-Lane Blood Moon Siege).

### Requirement 2: Active Wave Telemetry & Boss Threat Callouts
**User Story:** As a player in the Crypt Raid arena, I want clear visual wave & Frankenstein Boss announcements and a live wave progress counter so I can react immediately when high-complexity bosses spawn.

#### Acceptance Criteria
1. WHEN a new wave starts (`phase === 'active'`) THEN THE SYSTEM SHALL expose a deterministic helper `getWaveProgress(state)` returning `{ remainingInWave, totalInWave, bossAlive, activeBossName }` in `src/game/raidKernel.ts`.
2. WHEN `getWaveProgress(state)` is evaluated for any valid `RaidState` THEN THE SYSTEM SHALL satisfy `0 <= remainingInWave <= totalInWave` and `bossAlive === true` if and only if at least one living `frankenstein-monster` enemy exists.
3. WHEN a wave starts or a Frankenstein Boss is active THEN THE SYSTEM SHALL display a non-blocking gothic callout banner inside `CryptRaidArena.tsx` without overlapping HUD controls.

### Requirement 3: Keyboard Shortcut Legend & Grimoire Polish
**User Story:** As a first-time evaluator, I want a toggleable `[?]` Keyboard & Counter Legend popover in `TacticalTopBar` so I can inspect hotkeys (`[1-4]`, `[Q/W/Space]`, `[H]`, `[Tab]`) and the 4×4 Ward counter matrix at any time.

#### Acceptance Criteria
1. WHEN the user clicks the `?` help button in `TacticalTopBar` THEN THE SYSTEM SHALL toggle an accessible obsidian popover listing all hotkeys and Ward-to-Archetype `2.0x` counters without pausing or obscuring the canvas.
2. WHEN `npm run verify` and `npm run build` execute via the `AgentStop` hook THEN THE SYSTEM SHALL exit with code `0` and zero TypeScript or Vitest failures.
