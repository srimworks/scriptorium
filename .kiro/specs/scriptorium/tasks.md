# Implementation Plan

- [ ] 1. Create domain types, bundled haunted sample repos, and tension math
  - Create `src/types/necro.ts` with `UndeadArchetype`, `RepoFile`, `UndeadFinding`, `FileNodeSummary`, `AnalysisResult`, and `HealthMetrics` exactly matching `design.md`
  - Create `src/samples/hauntedRepos.ts` exporting `HAUNTED_SAMPLE_REPOS` with 3 rich multi-file TypeScript presets (`crypt-commerce-api`, `phantom-state-machine`, `cursed-dashboard-ui`) containing realistic cross-file `zombie-export`, `phantom-dependency`, `frankenstein-monster` (complexity >= 10), and `fossil-ritual` examples
  - Create `src/engine/tensionModel.ts` implementing `computeAudioTension` and `computeHealthMetrics`
  - _Requirements: 1.1, 1.2, 4.2_

- [ ] 2. Implement cross-file TypeScript AST analyzer, `.patch` & Kiro `bugfix.md` exporters, and Worker bridge
  - Create `src/engine/astAnalyzer.ts` implementing `analyzeRepository(repoName, files)` with `ts.createSourceFile` to resolve relative imports, exclude entrypoints, and detect all 4 undead archetypes
  - Create `src/engine/patchGenerator.ts` implementing `applyExorcismToFile`, `generateUnifiedPatch`, and `generateKiroBugfixSpec` (ensuring `package.json` dependency removals always serialize valid JSON)
  - Create `src/workers/astWorker.ts` and `src/engine/runAnalysis.ts` (with automatic synchronous fallback when `Worker` is unavailable) plus `src/engine/githubFetcher.ts` (public GitHub tree/raw fetcher + local `FileList` reader)
  - _Requirements: 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 5.2_

- [ ] 3. Implement `fast-check` Property-Based Test suite (`P1`, `P2`, `P3`) in Vitest
  - Create `src/engine/__tests__/necroEngine.pbt.test.ts` testing Property P1 (imported and entrypoint exports are never flagged as `zombie-export`, unimported non-entrypoint exports always are), Property P2 (deterministic unified diff headers and valid JSON after `phantom-dependency` removal), and Property P3 (bounded `[0, 1]` monotonic tension and Purity Score math), plus integration checks on `HAUNTED_SAMPLE_REPOS`
  - Run `npm run verify` to confirm `tsc --noEmit` and `vitest run` pass 100%
  - _Requirements: 2.2, 2.3, 4.2, 5.1, 5.2_

- [ ] 4. Build the Procedural Web Audio Synthesizer and Isometric Haunted Necropolis Canvas
  - Create `src/audio/necropolisSynth.ts` implementing `NecropolisSynth` with pure `AudioContext` synthesis (smooth `setTargetAtTime` morphing from minor-second sawtooth dissonance to D-major cathedral chord, filtered mist noise, `playExorcismChime()`, `AnalyserNode` waveform readout, and `dispose()`)
  - Create `src/components/NecropolisCanvas.tsx` rendering retina-scaled isometric crypt platforms per folder, glowing Bezier import cobwebs, archetype-specific tombstones, pan/zoom controls, hover tooltips, click selection, and 35-particle ember bursts on exorcism
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ] 5. Assemble the Seance Inspector Drawer, Main Studio UI, and Final Production Build Check
  - Create `src/components/SeanceDrawer.tsx` with Source Snippet view, Live Unified `.patch` Diff preview tab, Exorcise / Restore toggle, Exorcise All Patchable button, and 1-click Blob downloads for `exorcism.patch` and `bugfix.md`
  - Replace `src/App.tsx` with the complete Gothic Necropolis Studio wiring preset selector, GitHub URL bar (default placeholder `srimworks/scriptorium` with inline error/fallback banner), local file upload, live KPI & Purity Grade strip, Audio Summon/Mute toggle + mini waveform scope, filterable undead list, `NecropolisCanvas`, and `SeanceDrawer`
  - Run `npm run verify` and `npm run build` to confirm zero TypeScript, Vitest, or Vite bundle errors
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 3.1, 3.2, 3.3, 4.1, 5.1, 5.2_
