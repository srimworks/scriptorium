# Technical Design Document — NecroPR (`srimworks/scriptorium`)

## 1. Exact File Tree To Implement

Keep the existing root configs (`package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/index.css`) unchanged, and create/update ONLY these clean modules:

```
src/
  types/
    necro.ts                     # Shared TypeScript interfaces
  samples/
    hauntedRepos.ts              # 3 rich multi-file sample repositories
  engine/
    tensionModel.ts              # Pure [0..1] tension & 0..100 purity grade math
    astAnalyzer.ts               # Pure TypeScript Compiler AST cross-file analyzer
    patchGenerator.ts            # Pure unified .patch diff + Kiro bugfix.md generator
    githubFetcher.ts             # Public GitHub repo fetcher + local FileList reader
    runAnalysis.ts               # Worker dispatcher with sync fallback
    __tests__/
      necroEngine.pbt.test.ts    # Vitest + fast-check Property-Based Tests (P1, P2, P3)
  workers/
    astWorker.ts                 # Web Worker wrapping analyzeRepository()
  audio/
    necropolisSynth.ts           # Pure Web Audio API harmonic synth + AnalyserNode
  components/
    NecropolisCanvas.tsx         # Interactive isometric graveyard <canvas> + particles
    SeanceDrawer.tsx             # Code inspector, diff preview tab & export buttons
  App.tsx                        # Main studio shell wiring presets, GitHub bar, audio & views
```

## 2. Exact Shared Interfaces (`src/types/necro.ts`)

```typescript
export type UndeadArchetype =
  | 'zombie-export'
  | 'phantom-dependency'
  | 'frankenstein-monster'
  | 'fossil-ritual';

export interface RepoFile {
  path: string;
  content: string;
}

export interface UndeadFinding {
  id: string;
  archetype: UndeadArchetype;
  filePath: string;
  symbolName: string;
  startLine: number;
  endLine: number;
  snippet: string;
  reason: string;
  complexity?: number;
  patchable: boolean;
}

export interface FileNodeSummary {
  path: string;
  directory: string;
  imports: string[];
  findingCount: number;
}

export interface AnalysisResult {
  repoName: string;
  totalFiles: number;
  totalLines: number;
  files: FileNodeSummary[];
  findings: UndeadFinding[];
}

export interface HealthMetrics {
  tension: number;      // [0, 1]
  purityScore: number;  // 0..100 integer
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}
```

## 3. Exact Engine Contracts

### 3.1 `src/engine/tensionModel.ts`
- Weights: `'zombie-export': 1.0`, `'phantom-dependency': 1.2`, `'frankenstein-monster': 1.8`, `'fossil-ritual': 0.5`.
- `computeAudioTension(totalFiles: number, activeFindings: UndeadFinding[]): number`:
  - If `activeFindings.length === 0`, return `0`.
  - Compute `weighted = sum(weight[f.archetype])`, `scale = Math.max(1, totalFiles) * 2.2`.
  - Return `Math.min(1, Math.max(0, 1 - Math.exp(-weighted / scale)))`.
- `computeHealthMetrics(totalFiles: number, activeFindings: UndeadFinding[]): HealthMetrics`:
  - `tension = computeAudioTension(totalFiles, activeFindings)`
  - `purityScore = Math.round((1 - tension) * 100)`
  - Grade mapping: `=== 100 -> 'S'`, `>= 85 -> 'A'`, `>= 70 -> 'B'`, `>= 55 -> 'C'`, `>= 40 -> 'D'`, else `'F'`.

### 3.2 `src/engine/astAnalyzer.ts`
- `ENTRYPOINTS = new Set(['main.tsx', 'main.ts', 'index.tsx', 'index.ts', 'App.tsx', 'vite.config.ts'])` (matched against basename of `file.path`, except nested barrel files only skip if root `src/main.*`, `src/index.*`, `src/App.tsx`, or root `index.*` / `vite.config.*`). Specifically: treat `path` as an entrypoint when `/(^|\/)(main|App|vite\.config)\.(tsx?|jsx?)$/.test(path)` OR `/^(src\/)?index\.(tsx?|jsx?)$/.test(path)`.
- Path normalization: strip leading `./` or `/`. Resolve relative import `spec` from `fromFile` directory against candidate extensions `['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx', '/index.js']`.
- Track per target file:
  - `importedNamesByFile: Map<string, Set<string>>` (`'*'` marks all exports of that file as used; `'default'` marks default export; named imports record original exported identifier `(spec.propertyName ?? spec.name).text`; also handle `export { a } from './b'` and `export * from './b'`).
  - `usedPackages: Set<string>`: for non-relative specifiers, extract package root (`spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]`).
- Emit findings deterministically sorted by `filePath`, then `startLine`:
  1. `phantom-dependency`: parse any `package.json` `dependencies` object; for each dep not in `usedPackages` and not in `['react', 'react-dom']`, locate its exact line in `package.json` and emit `patchable: true`.
  2. `zombie-export`: on top-level statements with export modifier (`ts.canHaveModifiers(stmt)` + `SyntaxKind.ExportKeyword`, excluding `SyntaxKind.DefaultKeyword` unless unused), extract declared symbol name(s). If file is NOT an entrypoint and neither `'*'` nor `symbolName` is in `importedNamesByFile.get(file.path)`, emit `zombie-export` (`patchable: true`) with 1-based `startLine` / `endLine` from `sourceFile.getLineAndCharacterOfPosition`.
  3. `frankenstein-monster`: recursively walk `FunctionDeclaration`, `MethodDeclaration`, `ArrowFunction`, `FunctionExpression`. Count `1` + branches (`IfStatement`, `ForStatement`, `ForInStatement`, `ForOfStatement`, `WhileStatement`, `DoStatement`, `CaseClause`, `CatchClause`, `ConditionalExpression`, and `BinaryExpression` with `AmpersandAmpersandToken`, `BarBarToken`, `QuestionQuestionToken`) without double-counting nested inner functions. If `complexity >= 10`, emit `frankenstein-monster` (`patchable: false`, `complexity`).
  4. `fossil-ritual`: scan lines for `/\/\/.*(TODO|FIXME|HACK|XXX)/i`; emit `fossil-ritual` (`patchable: true`, `startLine: idx + 1`, `endLine: idx + 1`).

### 3.3 `src/engine/patchGenerator.ts`
- `applyExorcismToFile(file: RepoFile, fileFindings: UndeadFinding[]): string`:
  - For `package.json` with `phantom-dependency` findings: parse JSON safely, delete exorcised keys from `dependencies`, and return `JSON.stringify(parsed, null, 2) + '
'` so output is guaranteed 100% valid JSON!
  - For source files with `patchable` findings (`zombie-export`, `fossil-ritual`): remove 1-based line ranges `[startLine..endLine]` cleanly.
- `generateUnifiedPatch(files: RepoFile[], exorcisedFindings: UndeadFinding[]): string`:
  - For each modified file, build standard unified diff (`diff --git a/{path} b/{path}`, `--- a/{path}`, `+++ b/{path}`, `@@ -1,{oldLen} +1,{newLen} @@`) showing `-` removed lines and ` ` context lines cleanly.
- `generateKiroBugfixSpec(repoName: string, findings: UndeadFinding[]): string`:
  - Output valid Kiro `bugfix.md` Markdown containing `## Debt & Defect Summary`, `## Targeted Symbols`, and `## EARS Preservation Invariants` (`WHEN entrypoint modules execute THEN THE SYSTEM SHALL CONTINUE TO preserve all reachable exports...`).

## 4. Sequence Diagram

```
User / Judge          App.tsx          runAnalysis/Worker        NecropolisSynth
     |                   |                     |                        |
     |-- Select Repo --->|                     |                        |
     |                   |-- RepoFile[] ------>|                        |
     |                   |<-- AnalysisResult --|                        |
     |                   |-- setTension(t) ---------------------------->|
     |-- Exorcise Item ->| (spawn particles)   |                        |
     |                   |-- playExorcismChime() + setTension(t_new) -->|
     |-- Export Patch -->|-- generateUnifiedPatch() -> Blob Download    |
```
