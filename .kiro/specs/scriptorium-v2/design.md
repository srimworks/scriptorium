# Design — `NecroPR v2: Crypt Exorcist`

## Architecture
- **Pure Zero-DOM Simulation Kernel (`src/game/raidKernel.ts`):**
  - Immutable/deterministic step function `stepRaidTick(state, dtMs)` decoupled from React/Canvas so it can be verified with `fast-check` Property-Based Tests.
  - Normalized coordinate space (`1200 x 680` logical arena) mapped cleanly onto any responsive high-DPI `<canvas>`.
- **Visual World ("Obsidian Reliquary & Sanctified Brass"):**
  - 4-tier obsidian elevation (`#07080C`, `#0E1118`, `#151A24`, `#1E2533`), semantic archetype channels (`#2AF598`, `#9D4EDD`, `#FF9E00`, `#FF3366`), self-hosted/loaded `Cinzel` + `Sora` + `JetBrains Mono` (`tabular-nums`), concentric radii, and `framer-motion` spring physics (`stiffness: 380, damping: 30`).
- **Audio Director (`src/audio/soundDirector.ts`):**
  - Dual-deck HTML5 Audio crossfader for `public/assets/audio/crypt-vigil.mp3` and `public/assets/audio/exorcism-raid.mp3` (`lyria-3.5`) + procedural Web Audio API combat SFX.
- **Property-Based Invariants (`src/game/__tests__/raidKernel.pbt.test.ts`):**
  - **P4 (AST Conservation):** Total spawned enemies across all waves equals `findings.length`.
  - **P5 (Economy & Sanctuary Bounds):** `mana >= 0` and `0 <= sanctuaryHp <= 100` for all valid actions and ticks.
  - **P6 (Vulnerability Matrix):** Matching ward archetype deals strictly `2.0x` base damage.
  - **P7 (Deterministic Replay):** Identical initial findings + identical tick sequence produce identical final state.
