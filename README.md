# NecroPR: Crypt Exorcist (`srimworks/scriptorium`)

[![Live Demo](https://img.shields.io/badge/Play_Live_Demo-srimworks.github.io%2Fscriptorium-2AF598?style=for-the-badge)](https://srimworks.github.io/scriptorium/)
[![License: MIT](https://img.shields.io/badge/License-MIT-D4AF37?style=for-the-badge)](https://github.com/srimworks/scriptorium/blob/main/LICENSE)
[![Kiroween 2026](https://img.shields.io/badge/Kiroween_2026-Frankenstein_%26_Costume_Contest-FF3366?style=for-the-badge)](https://kiroween.devpost.com/)

**NecroPR: Crypt Exorcist** is a 100% client-side **Playable 2.5D Tactical AST Dead-Code Exorcist & Kiro Bugfix Spec Generator** built with [Kiro](https://kiro.dev/docs/specs/) for the **Kiroween 2026** hackathon (**Frankenstein** & **Costume Contest** categories).

> **Live Playable App:** https://srimworks.github.io/scriptorium/

---

## The Frankenstein Premise: Real Code Bugs = Playable Undead Monsters

Traditional dead-code linters dump dry terminal lists that sit ignored in backlogs. **NecroPR** fuses a **real cross-file TypeScript Compiler AST engine** with a **playable Halloween tactical action-defense game**:

1. **Real Cross-File TypeScript AST Engine (`src/engine/` + Web Worker):** Parses `.ts`, `.tsx`, `.js`, `.jsx`, and `package.json` from curated haunted repos, local file uploads, or any live public GitHub repository (`owner/repo`) to uncover:
   - **Zombie Exports** (unused cross-file exports)
   - **Phantom Dependencies** (unimported `package.json` packages)
   - **Frankenstein Monsters** (functions with cyclomatic complexity `>= 10`)
   - **Fossil Rituals** (`TODO` / `FIXME` / `HACK` / `XXX` relics)
2. **3 Distinct Playable Halloween Realms (`src/game/raidKernel.ts` + `CryptRaidArena.tsx`):**
   - **INITIATE — *Moonlit Pumpkin Hollow*:** Twin cobblestone lanes + clickable glowing Jack-o'-Lanterns (`+20✦` Mana).
   - **VETERAN — *The Astral Catacombs*:** Figure-8 Crossing Vortex with a central Arcane Rift that accelerates enemies unless slowed/frozen.
   - **NIGHTMARE — *Blood Moon Cathedral*:** 3-Lane Crimson Siege under a Blood Moon with forked lightning storms.
3. **Real Engineering Payoff in Real Time (`ArchitectGrimoire.tsx` + `patchGenerator.ts`):**
   - Every monster slain in the arena flashes in the **Live Exorcism Diff Feed** and updates the repository's **Purity Grade (`F` → `S`)**.
   - **Dead code** (*Zombie Exports*, *Phantom Dependencies*, *Fossil Rituals*) compiles into a clean `-U3` **`exorcism.patch`** (`git apply`-ready unified diff).
   - **Complex living monoliths** (*Frankenstein Bosses*, complexity `>= 10`) compile into an interactive **Kiro EARS Refactoring Spec (`bugfix.md`)** with a 1-click **`Copy Kiro #spec Prompt`** button!
4. **Adaptive Gothic Cathedral Soundtrack (`src/audio/soundDirector.ts`):** Undertaker-inspired bronze cathedral bell tolls, solemn D-minor pipe organ funeral march (`crypt-vigil.mp3`), heavy doom boss march (`exorcism-raid.mp3`), and Web Audio combat SFX.

---

## How Kiro Built This Repository (`/.kiro` Architecture)

All Kiro specifications, steering rules, agent hooks, and custom agent profiles are committed at the root of [`srimworks/scriptorium`](https://github.com/srimworks/scriptorium/tree/main/.kiro):

- **[`.kiro/specs/scriptorium/`](./.kiro/specs/scriptorium/)** — v1 AST Engine EARS specifications (`requirements.md`, `design.md`, `tasks.md`) + `23` `fast-check` Property-Based Tests.
- **[`.kiro/specs/scriptorium-v2/`](./.kiro/specs/scriptorium-v2/)** — v2–v4 Deterministic Zero-DOM AST Raid Kernel specifications + `5` Raid Kernel `fast-check` PBTs (`28/28` total passing).
- **[`.kiro/steering/`](./.kiro/steering/)** — Workspace steering (`product.md`, `tech.md`, `gothic-ui-tokens.md`, `audio-dsp-safety.md`).
- **[`.kiro/hooks/`](./.kiro/hooks/)** — Automated `PostFileSave` JSON validation and `AgentStop` `npm run verify` (`tsc --noEmit && vitest run`) verification hooks.
- **[`.kiro/agents/necro-architect.md`](./.kiro/agents/necro-architect.md)** — Custom domain agent profile.

---

## Quick Start & Verification

```bash
git clone https://github.com/srimworks/scriptorium.git
cd scriptorium
npm install
npm run verify   # TypeScript check + 28/28 fast-check Property-Based Tests
npm run dev      # Start local dev server
```

## License
Released under the [MIT License](./LICENSE).
