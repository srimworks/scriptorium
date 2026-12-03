# Implementation Plan — `scriptorium-v2`

- [x] 1. Implement deterministic Zero-DOM AST Raid Kernel (`src/game/raidTypes.ts`, `src/game/raidKernel.ts`) and 3-realm stage layouts (`initiate`, `veteran`, `nightmare`) with `fast-check` PBTs (`P4–P8`).
  - _Requirements: 1.1, 1.2_

- [x] 2. Build 3-row 8-viewport responsive arena (`CryptRaidArena.tsx`, `TacticalHud.tsx`, `SummoningGateHero.tsx`, `ArchitectGrimoire.tsx`) with `-U3` unified diffs, Live Kill-to-Diff Feed, Kiro EARS Spec tab, and adaptive gothic soundtrack (`soundDirector.ts`).
  - _Requirements: 1.2_

- [x] 3. Add `getWaveProgress(state: RaidState)` helper to `src/game/raidKernel.ts` and property-based test `P9` in `src/game/__tests__/raidKernel.pbt.test.ts` verifying `0 <= remainingInWave <= totalInWave` and `bossAlive` accuracy across all 3 stage themes.
  - _Requirements: 2.1, 2.2_

- [x] 4. Render a sleek non-blocking Boss/Wave Threat Banner in `src/components/CryptRaidArena.tsx` using `getWaveProgress(raid)` whenever a Frankenstein Boss is alive on the battlefield, and add a compact `?` Hotkeys & 2× Counter Matrix popover button to `TacticalTopBar` in `src/components/TacticalHud.tsx`.
  - _Requirements: 2.3, 3.1_

- [x] 5. Run `npm run verify` and `npx vite build --base=./` to certify all TypeScript types, `29/29` Vitest `fast-check` PBTs, and the production bundle pass with `0` errors.
  - _Requirements: 3.2_
