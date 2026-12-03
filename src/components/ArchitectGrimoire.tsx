import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Code2, Copy, Download, FileCode2, FileDiff, ShieldCheck, Skull, Sparkles } from 'lucide-react';
import { generateKiroBugfixSpec, generateUnifiedPatch } from '../engine/patchGenerator';
import type { AnalysisResult, HealthMetrics, RepoFile, UndeadFinding } from '../types/necro';

interface ArchitectGrimoireProps {
  analysis: AnalysisResult;
  files: RepoFile[];
  exorcisedIds: Set<string>;
  health: HealthMetrics;
  onToggleExorcise: (findingId: string) => void;
  onExorciseAllPatchable: () => void;
}

function triggerDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const ArchitectGrimoire: React.FC<ArchitectGrimoireProps> = ({
  analysis,
  files,
  exorcisedIds,
  health,
  onToggleExorcise,
  onExorciseAllPatchable,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(analysis.findings[0]?.id ?? null);
  const [tab, setTab] = useState<'source' | 'patch' | 'kiro'>('patch');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyKiroPrompt = () => {
    const prompt = `#spec:exorcism Apply exorcism.patch for dead code and follow .kiro/specs/exorcism/bugfix.md EARS preservation invariants to safely refactor all Frankenstein complexity >= 10 functions in ${analysis.repoName}.`;
    void navigator.clipboard?.writeText(prompt);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const selectedFinding: UndeadFinding | null =
    analysis.findings.find((f) => f.id === selectedId) ?? analysis.findings[0] ?? null;

  const unifiedPatch = useMemo(() => {
    const activeFindings = analysis.findings.filter((f) => exorcisedIds.has(f.id) && f.patchable);
    return generateUnifiedPatch(files, activeFindings);
  }, [analysis.findings, exorcisedIds, files]);

  const kiroSpec = useMemo(() => {
    return generateKiroBugfixSpec(analysis.repoName, analysis.findings);
  }, [analysis.repoName, analysis.findings]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3 overflow-y-auto px-4 py-3 sm:px-6"
    >
      {/* Top Export & Purity Banner */}
      <div className="reliquary-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
            Architect Grimoire — Live AST &amp; Exorcism Diff
          </h2>
          <p className="mt-0.5 text-xs text-[#9CA6BA]">
            {exorcisedIds.size} of {analysis.findings.length} undead symbols exorcised • Purity{' '}
            <span className="font-mono-code font-bold text-[#2AF598]">
              {health.grade} ({health.purityScore}%)
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExorciseAllPatchable}
            className="reliquary-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2AF598]"
          >
            <ShieldCheck className="h-4 w-4" />
            Exorcise All Patchable
          </button>

          <button
            type="button"
            disabled={!unifiedPatch.trim()}
            onClick={() => triggerDownload('exorcism.patch', unifiedPatch)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2AF598] px-4 py-2 text-xs font-bold text-[#07080C] transition hover:bg-[#49FFAC] disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download exorcism.patch
          </button>

          <button
            type="button"
            onClick={() => triggerDownload('bugfix.md', kiroSpec, 'text/markdown;charset=utf-8')}
            className="reliquary-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#FDE047]"
          >
            <FileCode2 className="h-4 w-4" />
            Download Kiro bugfix.md
          </button>
        </div>
      </div>

      {/* Main Split: Findings List + Live Diff / Source */}
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-12">
        {/* Left: AST Findings List */}
        <div className="reliquary-panel flex min-h-0 flex-col rounded-2xl p-3 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between px-2 text-xs font-semibold text-[#9CA6BA]">
            <span>DETECTED AST ENTITIES ({analysis.findings.length})</span>
            <span className="font-mono-code text-[10px]">CLICK TO INSPECT</span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto pr-1">
            {analysis.findings.map((f) => {
              const isExorcised = exorcisedIds.has(f.id);
              const isSelected = selectedFinding?.id === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedId(f.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    isSelected
                      ? 'border-[#D4AF37]/70 bg-[#1E2533]/90'
                      : 'border-white/5 bg-[#0E1118]/75 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      {isExorcised ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2AF598]" />
                      ) : (
                        <Skull className="h-4 w-4 shrink-0 text-[#FF3366]" />
                      )}
                      <span
                        className={`font-mono-code truncate text-xs font-semibold ${
                          isExorcised ? 'text-[#2AF598] line-through' : 'text-[#F8FAFC]'
                        }`}
                      >
                        {f.symbolName}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleExorcise(f.id);
                      }}
                      className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                        isExorcised
                          ? 'bg-[#2AF598]/15 text-[#2AF598] border border-[#2AF598]/40'
                          : 'bg-[#FF3366]/15 text-[#FDA4AF] border border-[#FF3366]/40 hover:bg-[#2AF598]/20 hover:text-[#2AF598]'
                      }`}
                    >
                      {isExorcised ? 'Exorcised' : 'Exorcise'}
                    </button>
                  </div>
                  <div className="font-mono-code mt-1 truncate text-[10px] text-[#64748B]">
                    {f.filePath}:{f.startLine} • {f.archetype}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Code Snippet & Live Unified Patch */}
        <div className="reliquary-panel flex min-h-0 flex-col rounded-2xl p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('patch')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'patch'
                    ? 'bg-[#2AF598]/20 text-[#2AF598] border border-[#2AF598]/50'
                    : 'bg-[#0E1118] text-[#9CA6BA] border border-white/5'
                }`}
              >
                <FileDiff className="h-3.5 w-3.5" />
                Live Unified .patch
              </button>
              <button
                type="button"
                onClick={() => setTab('source')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'source'
                    ? 'bg-[#D4AF37]/20 text-[#FDE047] border border-[#D4AF37]/50'
                    : 'bg-[#0E1118] text-[#9CA6BA] border border-white/5'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                AST Source Snippet
              </button>
              <button
                type="button"
                onClick={() => setTab('kiro')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'kiro'
                    ? 'bg-[#9D4EDD]/25 text-[#D8B4FE] border border-[#9D4EDD]/60'
                    : 'bg-[#0E1118] text-[#9CA6BA] border border-white/5'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Kiro EARS Spec
              </button>
            </div>
            {tab === 'kiro' ? (
              <button
                type="button"
                onClick={handleCopyKiroPrompt}
                className="reliquary-button inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#D8B4FE]"
              >
                {copiedPrompt ? <Check className="h-3.5 w-3.5 text-[#2AF598]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedPrompt ? 'Copied #spec Prompt!' : 'Copy Kiro #spec Prompt'}
              </button>
            ) : selectedFinding ? (
              <span className="font-mono-code text-[11px] text-[#9CA6BA]">
                {selectedFinding.filePath}:{selectedFinding.startLine}
              </span>
            ) : null}
          </div>

          <div className="font-mono-code min-h-0 flex-1 overflow-auto rounded-xl border border-white/10 bg-[#07080C] p-4 text-xs leading-relaxed">
            {tab === 'kiro' ? (
              <pre className="whitespace-pre-wrap text-[#E2E8F0]">{kiroSpec}</pre>
            ) : tab === 'patch' ? (
              unifiedPatch.trim() ? (
                <pre className="whitespace-pre-wrap text-[#CBD5E1]">
                  {unifiedPatch.split('\n').map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.startsWith('-') && !line.startsWith('---')
                          ? 'bg-[#FF3366]/15 text-[#FDA4AF]'
                          : line.startsWith('+') && !line.startsWith('+++')
                            ? 'bg-[#2AF598]/15 text-[#6EE7B7]'
                            : line.startsWith('@@')
                              ? 'text-[#9D4EDD]'
                              : ''
                      }
                    >
                      {line}
                    </div>
                  ))}
                </pre>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-[#64748B]">
                  Slay monsters in the Crypt Raid (or click Exorcise) to forge a real git-apply unified diff.
                </div>
              )
            ) : selectedFinding ? (
              <div>
                <div className="mb-3 rounded-lg border border-[#D4AF37]/25 bg-[#151A24] p-3 text-[#E2E8F0]">
                  <div className="font-bold text-[#FDE047]">{selectedFinding.symbolName}</div>
                  <div className="mt-1 text-[11px] text-[#9CA6BA]">{selectedFinding.reason}</div>
                </div>
                <pre className="whitespace-pre-wrap text-[#E2E8F0]">{selectedFinding.snippet}</pre>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
