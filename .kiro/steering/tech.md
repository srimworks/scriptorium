---
inclusion: always
---
# Technical Steering & Single-Pass Build Rules

1. **Frozen Dependencies (Zero `npm install` Mutations)**:
   - Use ONLY packages already installed in `package.json`: `react` (`^18.3.1`), `react-dom`, `typescript` (`ts.createSourceFile`), `lucide-react`, `tailwindcss` (`v3.4`), `vitest`, and `fast-check`.
   - Never run `npm install <new-pkg>` during task execution.
2. **Tailwind CSS v3 Conventions**:
   - Keep `@tailwind base; @tailwind components; @tailwind utilities;` in `src/index.css`.
   - Custom theme tokens (`bg-obsidian`, `bg-crypt`, `border-hairline`, `text-spectral`, `text-lantern`, `text-wraith`, `text-ritual`, `font-display`, `font-mono`) are already registered in `tailwind.config.js`.
3. **Pure Deterministic Engine First**:
   - Place all pure analysis, tension math, and diff/spec generators in `src/engine/` with zero DOM or `window` references so `vitest` + `fast-check` tests run in Node without browser mocks.
   - Wrap Web Worker invocation in `src/engine/runAnalysis.ts` with a `try/catch` fallback to direct synchronous `analyzeRepository()` if `typeof Worker === 'undefined'`.
4. **Strict TypeScript Hygiene**:
   - Zero `any` types. Explicit interfaces and return types on all exported functions.
   - For React 18 return types, use `React.JSX.Element` or omit JSX return annotation on components if `JSX` namespace is not imported.
