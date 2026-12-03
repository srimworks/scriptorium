import * as ts from 'typescript';
import type { RepoFile, UndeadFinding, FileNodeSummary, AnalysisResult } from '../types/necro';

// Entrypoint detection as per design spec
function isEntrypoint(path: string): boolean {
  if (/(^|\/)(main|App|vite\.config)\.(tsx?|jsx?)$/.test(path)) return true;
  if (/^(src\/)?index\.(tsx?|jsx?)$/.test(path)) return true;
  return false;
}

function normalizePathStr(p: string): string {
  return p.replace(/^\.\//, '').replace(/^\//, '');
}

function resolveImportSpec(spec: string, fromFile: string): string {
  if (!spec.startsWith('.')) return spec; // package

  const fromDir = fromFile.includes('/')
    ? fromFile.slice(0, fromFile.lastIndexOf('/'))
    : '';

  const extensions = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx', '/index.js'];

  for (const ext of extensions) {
    let candidate = spec + ext;
    if (fromDir) {
      const parts = fromDir.split('/');
      const specParts = candidate.split('/');
      const resolved: string[] = [...parts];
      for (const part of specParts) {
        if (part === '..') resolved.pop();
        else if (part !== '.') resolved.push(part);
      }
      candidate = resolved.join('/');
    } else {
      candidate = candidate.replace(/^\.\//, '');
    }
    candidate = normalizePathStr(candidate);
    // We'll return the unextended form; matching happens later against file paths
    if (ext !== '') return candidate;
  }
  // fallback: resolve without extension
  return normalizePathStr(spec);
}

function resolveImportToFile(spec: string, fromFile: string, filePaths: Set<string>): string | null {
  if (!spec.startsWith('.')) return null;

  const fromDir = fromFile.includes('/')
    ? fromFile.slice(0, fromFile.lastIndexOf('/'))
    : '';

  const extensions = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx', '/index.js'];

  for (const ext of extensions) {
    let candidate = spec + ext;
    // resolve relative to fromDir
    const parts = fromDir ? fromDir.split('/') : [];
    const specParts = candidate.split('/');
    const resolved: string[] = [...parts];
    for (const part of specParts) {
      if (part === '..') resolved.pop();
      else if (part !== '.') resolved.push(part);
    }
    candidate = normalizePathStr(resolved.join('/'));
    if (filePaths.has(candidate)) return candidate;
    // also try with src/ prefix stripped
    const withoutSrc = candidate.replace(/^src\//, '');
    if (filePaths.has(withoutSrc)) return withoutSrc;
  }
  return null;
}

function extractPackageRoot(spec: string): string {
  if (spec.startsWith('@')) return spec.split('/').slice(0, 2).join('/');
  return spec.split('/')[0];
}

function countCyclomaticComplexity(node: ts.Node): number {
  let count = 1;
  function walk(n: ts.Node): void {
    switch (n.kind) {
      case ts.SyntaxKind.IfStatement:
      case ts.SyntaxKind.ForStatement:
      case ts.SyntaxKind.ForInStatement:
      case ts.SyntaxKind.ForOfStatement:
      case ts.SyntaxKind.WhileStatement:
      case ts.SyntaxKind.DoStatement:
      case ts.SyntaxKind.CaseClause:
      case ts.SyntaxKind.CatchClause:
      case ts.SyntaxKind.ConditionalExpression:
        count++;
        break;
      case ts.SyntaxKind.BinaryExpression: {
        const bin = n as ts.BinaryExpression;
        const op = bin.operatorToken.kind;
        if (
          op === ts.SyntaxKind.AmpersandAmpersandToken ||
          op === ts.SyntaxKind.BarBarToken ||
          op === ts.SyntaxKind.QuestionQuestionToken
        ) {
          count++;
        }
        break;
      }
    }
    // Don't recurse into nested function boundaries
    const isFnBoundary =
      n !== node &&
      (ts.isFunctionDeclaration(n) ||
        ts.isMethodDeclaration(n) ||
        ts.isArrowFunction(n) ||
        ts.isFunctionExpression(n));
    if (!isFnBoundary) {
      ts.forEachChild(n, walk);
    }
  }
  ts.forEachChild(node, walk);
  return count;
}

function getFunctionName(node: ts.FunctionDeclaration | ts.MethodDeclaration | ts.ArrowFunction | ts.FunctionExpression): string {
  if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) {
    return node.name?.text ?? '(anonymous)';
  }
  if (ts.isMethodDeclaration(node)) {
    return ts.isIdentifier(node.name) ? node.name.text : '(computed)';
  }
  // ArrowFunction: look at parent variable declaration
  const parent = node.parent;
  if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }
  return '(anonymous)';
}

function getLineRange(sf: ts.SourceFile, node: ts.Node): { startLine: number; endLine: number } {
  const start = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  const end = sf.getLineAndCharacterOfPosition(node.getEnd());
  return { startLine: start.line + 1, endLine: end.line + 1 };
}

let findingCounter = 0;
function nextId(): string {
  return `finding-${++findingCounter}`;
}

export function analyzeRepository(repoName: string, files: RepoFile[]): AnalysisResult {
  findingCounter = 0;

  const filePaths = new Set(files.map(f => normalizePathStr(f.path)));

  // Map normalized path -> source file
  const sourceFiles = new Map<string, ts.SourceFile>();
  for (const f of files) {
    const p = normalizePathStr(f.path);
    if (p.endsWith('.json')) continue;
    if (!p.match(/\.(ts|tsx|js|jsx)$/)) continue;
    sourceFiles.set(p, ts.createSourceFile(p, f.content, ts.ScriptTarget.ES2022, true));
  }

  // Phase 1: collect all imports per file (what names from which files are referenced)
  // importedNamesByFile: target normalized path -> Set<names | '*'>
  const importedNamesByFile = new Map<string, Set<string>>();
  const usedPackages = new Set<string>();

  // Also track per-file imports for FileNodeSummary
  const fileImports = new Map<string, string[]>();

  for (const [filePath, sf] of sourceFiles) {
    const importsFromHere: string[] = [];

    function processImportClause(importClause: ts.ImportClause | undefined, moduleSpec: string): void {
      const resolved = resolveImportToFile(moduleSpec, filePath, filePaths);
      if (resolved) {
        importsFromHere.push(resolved);
        if (!importedNamesByFile.has(resolved)) importedNamesByFile.set(resolved, new Set());
        const targetSet = importedNamesByFile.get(resolved)!;
        if (!importClause) {
          // side-effect import
          targetSet.add('*');
          return;
        }
        // namespace: import * as X
        if (importClause.namedBindings && ts.isNamespaceImport(importClause.namedBindings)) {
          targetSet.add('*');
          return;
        }
        // default import
        if (importClause.name) {
          targetSet.add('default');
        }
        // named imports
        if (importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          for (const spec of importClause.namedBindings.elements) {
            const originalName = (spec.propertyName ?? spec.name).text;
            targetSet.add(originalName);
          }
        }
      } else if (!moduleSpec.startsWith('.')) {
        usedPackages.add(extractPackageRoot(moduleSpec));
      }
    }

    ts.forEachChild(sf, (node) => {
      if (ts.isImportDeclaration(node)) {
        const moduleSpec = (node.moduleSpecifier as ts.StringLiteral).text;
        processImportClause(node.importClause, moduleSpec);
        return;
      }

      // export { a } from './b'
      if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
        const moduleSpec = (node.moduleSpecifier as ts.StringLiteral).text;
        const resolved = resolveImportToFile(moduleSpec, filePath, filePaths);
        if (resolved) {
          importsFromHere.push(resolved);
          if (!importedNamesByFile.has(resolved)) importedNamesByFile.set(resolved, new Set());
          const targetSet = importedNamesByFile.get(resolved)!;
          if (!node.exportClause || ts.isNamespaceExport(node.exportClause)) {
            targetSet.add('*');
          } else if (ts.isNamedExports(node.exportClause)) {
            for (const spec of node.exportClause.elements) {
              const originalName = (spec.propertyName ?? spec.name).text;
              targetSet.add(originalName);
            }
          }
        } else if (!moduleSpec.startsWith('.')) {
          usedPackages.add(extractPackageRoot(moduleSpec));
        }
        return;
      }
    });

    fileImports.set(filePath, [...new Set(importsFromHere)]);
  }

  const findings: UndeadFinding[] = [];

  // Phase 2: phantom-dependency from package.json
  const pkgFile = files.find(f => normalizePathStr(f.path) === 'package.json');
  if (pkgFile) {
    try {
      const pkg = JSON.parse(pkgFile.content) as Record<string, unknown>;
      const deps = (pkg.dependencies ?? {}) as Record<string, string>;
      const lines = pkgFile.content.split('\n');
      const REACT_EXCLUSIONS = new Set(['react', 'react-dom']);
      for (const dep of Object.keys(deps)) {
        if (REACT_EXCLUSIONS.has(dep)) continue;
        if (!usedPackages.has(dep)) {
          // Find the line number of this dep in package.json
          const depPattern = new RegExp(`"${dep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`);
          let lineNum = 1;
          for (let i = 0; i < lines.length; i++) {
            if (depPattern.test(lines[i])) {
              lineNum = i + 1;
              break;
            }
          }
          findings.push({
            id: nextId(),
            archetype: 'phantom-dependency',
            filePath: normalizePathStr(pkgFile.path),
            symbolName: dep,
            startLine: lineNum,
            endLine: lineNum,
            snippet: lines[lineNum - 1]?.trim() ?? dep,
            reason: `Package "${dep}" is listed in dependencies but never imported in source files.`,
            patchable: true,
          });
        }
      }
    } catch {
      // malformed package.json — skip
    }
  }

  // Phase 3: per-file findings
  for (const [filePath, sf] of sourceFiles) {
    const lines = sf.text.split('\n');
    const isEntry = isEntrypoint(filePath);
    const importedInThisFile = importedNamesByFile.get(filePath) ?? new Set<string>();

    // zombie-export
    if (!isEntry) {
      ts.forEachChild(sf, (stmt) => {
        if (!ts.canHaveModifiers(stmt)) return;
        const mods = ts.getModifiers(stmt);
        if (!mods) return;
        const hasExport = mods.some(m => m.kind === ts.SyntaxKind.ExportKeyword);
        if (!hasExport) return;
        const hasDefault = mods.some(m => m.kind === ts.SyntaxKind.DefaultKeyword);

        // Extract exported symbol names
        const names: string[] = [];

        if (ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt)) {
          if (hasDefault) {
            names.push('default');
          } else if (stmt.name) {
            names.push(stmt.name.text);
          }
        } else if (ts.isVariableStatement(stmt)) {
          for (const decl of stmt.declarationList.declarations) {
            if (ts.isIdentifier(decl.name)) names.push(decl.name.text);
          }
        } else if (ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt) || ts.isEnumDeclaration(stmt)) {
          names.push(stmt.name.text);
        }

        for (const symbolName of names) {
          if (symbolName === 'default') continue; // skip default exports
          const isImported =
            importedInThisFile.has('*') ||
            importedInThisFile.has(symbolName);
          if (!isImported) {
            const { startLine, endLine } = getLineRange(sf, stmt);
            const snippetLine = lines[startLine - 1] ?? '';
            findings.push({
              id: nextId(),
              archetype: 'zombie-export',
              filePath,
              symbolName,
              startLine,
              endLine,
              snippet: snippetLine.trim(),
              reason: `"${symbolName}" is exported from ${filePath} but never imported anywhere in the repository.`,
              patchable: true,
            });
          }
        }
      });
    }

    // frankenstein-monster
    function walkForComplexity(node: ts.Node): void {
      let isFn = false;
      let fnNode: ts.FunctionDeclaration | ts.MethodDeclaration | ts.ArrowFunction | ts.FunctionExpression | null = null;

      if (ts.isFunctionDeclaration(node)) { isFn = true; fnNode = node; }
      else if (ts.isMethodDeclaration(node)) { isFn = true; fnNode = node; }
      else if (ts.isArrowFunction(node)) { isFn = true; fnNode = node; }
      else if (ts.isFunctionExpression(node)) { isFn = true; fnNode = node; }

      if (isFn && fnNode) {
        const complexity = countCyclomaticComplexity(fnNode);
        if (complexity >= 10) {
          const name = getFunctionName(fnNode);
          const { startLine, endLine } = getLineRange(sf, fnNode);
          const snippetLine = lines[startLine - 1] ?? '';
          findings.push({
            id: nextId(),
            archetype: 'frankenstein-monster',
            filePath,
            symbolName: name,
            startLine,
            endLine,
            snippet: snippetLine.trim(),
            reason: `Function "${name}" has cyclomatic complexity ${complexity} (threshold: 10).`,
            complexity,
            patchable: false,
          });
        }
      }

      ts.forEachChild(node, walkForComplexity);
    }
    walkForComplexity(sf);

    // fossil-ritual
    const fossilPattern = /\/\/.*?(TODO|FIXME|HACK|XXX)/i;
    for (let i = 0; i < lines.length; i++) {
      if (fossilPattern.test(lines[i])) {
        const lineNum = i + 1;
        findings.push({
          id: nextId(),
          archetype: 'fossil-ritual',
          filePath,
          symbolName: `comment@line${lineNum}`,
          startLine: lineNum,
          endLine: lineNum,
          snippet: lines[i].trim(),
          reason: `Fossilized ritual comment found: ${lines[i].trim()}`,
          patchable: true,
        });
      }
    }
  }

  // Sort deterministically: filePath, then startLine
  findings.sort((a, b) => {
    const c = a.filePath.localeCompare(b.filePath);
    return c !== 0 ? c : a.startLine - b.startLine;
  });

  // Build FileNodeSummary
  const fileSummaries: FileNodeSummary[] = [];
  const findingsByFile = new Map<string, number>();
  for (const f of findings) {
    findingsByFile.set(f.filePath, (findingsByFile.get(f.filePath) ?? 0) + 1);
  }

  for (const f of files) {
    const p = normalizePathStr(f.path);
    const dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '.';
    fileSummaries.push({
      path: p,
      directory: dir,
      imports: fileImports.get(p) ?? [],
      findingCount: findingsByFile.get(p) ?? 0,
    });
  }

  const totalLines = files.reduce((s, f) => s + f.content.split('\n').length, 0);

  return {
    repoName,
    totalFiles: files.length,
    totalLines,
    files: fileSummaries,
    findings,
  };
}
