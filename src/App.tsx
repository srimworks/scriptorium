import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Download, RotateCcw, Trophy } from 'lucide-react';
import { soundDirector } from './audio/soundDirector';
import { ArchitectGrimoire } from './components/ArchitectGrimoire';
import { CryptRaidArena } from './components/CryptRaidArena';
import { SummoningGateHero } from './components/SummoningGateHero';
import { ArenaFloatingOverlays, TacticalBottomDock, TacticalTopBar } from './components/TacticalHud';
import { fetchGitHubRepo } from './engine/githubFetcher';
import { generateUnifiedPatch } from './engine/patchGenerator';
import { runAnalysis } from './engine/runAnalysis';
import { computeHealthMetrics } from './engine/tensionModel';
import {
  buildWard,
  castSpell,
  createInitialRaidState,
  fireManualStake,
  harvestPumpkin,
  sellWard,
  setWardPriority,
  startNextWave,
  stepRaidTick,
  upgradeWard,
} from './game/raidKernel';
import type { RaidState, SpellKind, StageThemeId, TargetPriority, WardKind } from './game/raidTypes';
import { HAUNTED_SAMPLE_REPOS } from './samples/hauntedRepos';
import type { AnalysisResult, RepoFile } from './types/necro';

export default function App() {
  const [screen, setScreen] = useState<'gate' | 'arena'>('gate');
  const [mode, setMode] = useState<'raid' | 'grimoire'>('raid');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [files, setFiles] = useState<RepoFile[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [raid, setRaid] = useState<RaidState | null>(null);
  const [manualExorcisedIds, setManualExorcisedIds] = useState<Set<string>>(new Set());

  const [placingWardKind, setPlacingWardKind] = useState<WardKind | null>('treeshake');
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [muted, setMuted] = useState(false);

  const lastFrameRef = useRef<number | null>(null);

  // Merge game-slain AST findings + manual Grimoire exorcisms
  const exorcisedIds = useMemo(() => {
    const merged = new Set<string>(manualExorcisedIds);
    if (raid) {
      raid.exorcisedFindingIds.forEach((id) => merged.add(id));
    }
    return merged;
  }, [manualExorcisedIds, raid]);

  const health = useMemo(() => {
    if (!analysis) return { tension: 0, purityScore: 100, grade: 'S' as const };
    const remaining = analysis.findings.filter((f) => !exorcisedIds.has(f.id));
    return computeHealthMetrics(analysis.totalFiles, remaining);
  }, [analysis, exorcisedIds]);

  const enterCryptWithFiles = useCallback(
    async (repoFiles: RepoFile[], repoName: string, stageTheme: StageThemeId = 'initiate') => {
      setLoading(true);
      setErrorMessage(null);
      soundDirector.unlockAndStart('vigil');
      soundDirector.playBellGong(98);
      try {
        const result = await runAnalysis(repoName, repoFiles);
        setFiles(repoFiles);
        setAnalysis(result);
        setManualExorcisedIds(new Set());
        setRaid(createInitialRaidState(result.findings, stageTheme));
        setPlacingWardKind('treeshake');
        setMode('raid');
        setScreen('arena');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to analyze repository AST.');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const handleSelectSample = useCallback(
    (sampleId: string) => {
      const sample = HAUNTED_SAMPLE_REPOS.find((r) => r.id === sampleId) ?? HAUNTED_SAMPLE_REPOS[0];
      const theme: StageThemeId =
        sample.id === 'phantom-state-machine'
          ? 'veteran'
          : sample.id === 'cursed-dashboard-ui'
            ? 'nightmare'
            : 'initiate';
      void enterCryptWithFiles(sample.files, sample.label.replace(/^[^\w]+/, '').trim(), theme);
    },
    [enterCryptWithFiles],
  );

  const handleSummonGithub = useCallback(
    async (repoInput: string) => {
      setLoading(true);
      setErrorMessage(null);
      soundDirector.unlockAndStart('vigil');
      try {
        const fetched = await fetchGitHubRepo(repoInput);
        if (fetched.error || fetched.files.length === 0) {
          throw new Error(fetched.error || 'No TypeScript/JavaScript files found in repository.');
        }
        await enterCryptWithFiles(fetched.files, repoInput.trim(), 'veteran');
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Could not fetch public GitHub repository. Try a curated Haunted Campaign below.',
        );
        setLoading(false);
      }
    },
    [enterCryptWithFiles],
  );

  // Sync adaptive Lyria 3.5 soundtrack mood with Raid phase
  useEffect(() => {
    if (screen !== 'arena' || !raid) return;
    if (mode === 'raid' && raid.phase === 'active') {
      soundDirector.setMood('raid');
    } else {
      soundDirector.setMood('vigil');
    }
  }, [screen, mode, raid?.phase]);

  // 60fps Deterministic Game Loop
  useEffect(() => {
    if (screen !== 'arena' || mode !== 'raid') {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const rawDt = Math.min(60, now - lastFrameRef.current);
      lastFrameRef.current = now;

      setRaid((prev) => {
        if (!prev) return prev;
        const next = stepRaidTick(prev, rawDt * speedMultiplier);
        if (next.pendingEvents.length > 0) {
          soundDirector.playEvents(next.pendingEvents);
        }
        return next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [screen, mode, speedMultiplier]);

  // Keyboard shortcuts ([1-4], [Q/W/Space], [H], [Tab])
  useEffect(() => {
    if (screen !== 'arena') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '1') setPlacingWardKind('treeshake');
      else if (e.key === '2') setPlacingWardKind('ballista');
      else if (e.key === '3') setPlacingWardKind('tesla');
      else if (e.key === '4') setPlacingWardKind('lantern');
      else if (e.key.toLowerCase() === 'h') setShowHeatmap((v) => !v);
      else if (e.key === 'Tab') {
        e.preventDefault();
        setMode((m) => (m === 'raid' ? 'grimoire' : 'raid'));
      } else if (e.key.toLowerCase() === 'q') {
        setRaid((prev) => (prev ? castSpell(prev, 'freeze') : prev));
      } else if (e.key.toLowerCase() === 'w') {
        setRaid((prev) => (prev ? castSpell(prev, 'chain') : prev));
      } else if (e.code === 'Space') {
        e.preventDefault();
        setRaid((prev) => (prev ? castSpell(prev, 'nova') : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen]);

  const handleSelectSlot = useCallback(
    (slotId: string) => {
      setRaid((prev) => {
        if (!prev) return prev;
        const slot = prev.slots.find((s) => s.id === slotId);
        if (!slot) return prev;
        if (!slot.ward && placingWardKind) {
          const built = buildWard(prev, slotId, placingWardKind);
          if (built.pendingEvents.length > 0) soundDirector.playEvents(built.pendingEvents);
          return built;
        }
        return { ...prev, selectedSlotId: slotId, selectedEnemyId: null };
      });
    },
    [placingWardKind],
  );

  const handleClickEnemy = useCallback((enemyId: string) => {
    setRaid((prev) => {
      if (!prev) return prev;
      const next = fireManualStake(prev, enemyId);
      if (next.pendingEvents.length > 0) soundDirector.playEvents(next.pendingEvents);
      return next;
    });
  }, []);

  const handleDownloadVictoryPatch = () => {
    if (!analysis) return;
    const activeFindings = analysis.findings.filter((f) => exorcisedIds.has(f.id) && f.patchable);
    const patch = generateUnifiedPatch(files, activeFindings);
    const blob = new Blob([patch], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exorcism.patch';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const recentExorcisms = useMemo(() => {
    if (!analysis || !raid) return [];
    const byId = new Map(analysis.findings.map((f) => [f.id, f]));
    return raid.exorcisedFindingIds
      .map((id) => byId.get(id))
      .filter((f): f is NonNullable<typeof f> => Boolean(f));
  }, [analysis, raid]);

  if (screen === 'gate' || !analysis || !raid) {
    return (
      <SummoningGateHero
        loading={loading}
        errorMessage={errorMessage}
        onSelectSample={handleSelectSample}
        onSummonGithub={handleSummonGithub}
        onUploadFiles={(uploaded, name) => void enterCryptWithFiles(uploaded, name)}
      />
    );
  }

  return (
    <div className="grid h-[100dvh] w-screen grid-rows-[auto_1fr_auto] overflow-hidden bg-[#06070B] text-[#E6E9F2]">
      <TacticalTopBar
        repoName={analysis.repoName}
        raid={raid}
        health={health}
        mode={mode}
        speedMultiplier={speedMultiplier}
        showHeatmap={showHeatmap}
        muted={muted}
        onBackToGate={() => {
          soundDirector.setMood('vigil');
          setScreen('gate');
        }}
        onToggleMode={() => setMode((m) => (m === 'raid' ? 'grimoire' : 'raid'))}
        onToggleSpeed={() => setSpeedMultiplier((s) => (s === 1 ? 2 : 1))}
        onToggleHeatmap={() => setShowHeatmap((v) => !v)}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundDirector.setMuted(next);
        }}
        onResetRaid={() => {
          setManualExorcisedIds(new Set());
          setRaid(createInitialRaidState(analysis.findings, raid.stageTheme));
        }}
      />

      <main className="relative min-h-0 w-full overflow-hidden">
        {mode === 'raid' ? (
          <>
            <CryptRaidArena
              raid={raid}
              placingWardKind={placingWardKind}
              showHeatmap={showHeatmap}
              onSelectSlot={handleSelectSlot}
              onClickEnemy={handleClickEnemy}
              onHarvestPumpkin={(pumpkinId) =>
                setRaid((prev) => {
                  if (!prev) return prev;
                  const next = harvestPumpkin(prev, pumpkinId);
                  if (next.pendingEvents.length > 0) soundDirector.playEvents(next.pendingEvents);
                  return next;
                })
              }
            />
            <ArenaFloatingOverlays
              raid={raid}
              recentExorcisms={recentExorcisms}
              onUpgradeSelected={() =>
                setRaid((prev) => (prev && prev.selectedSlotId ? upgradeWard(prev, prev.selectedSlotId) : prev))
              }
              onSellSelected={() =>
                setRaid((prev) => (prev && prev.selectedSlotId ? sellWard(prev, prev.selectedSlotId) : prev))
              }
              onSetPriority={(priority: TargetPriority) =>
                setRaid((prev) =>
                  prev && prev.selectedSlotId ? setWardPriority(prev, prev.selectedSlotId, priority) : prev,
                )
              }
              onOpenGrimoire={() => setMode('grimoire')}
            />
          </>
        ) : (
          <ArchitectGrimoire
            analysis={analysis}
            files={files}
            exorcisedIds={exorcisedIds}
            health={health}
            onToggleExorcise={(id) =>
              setManualExorcisedIds((prev) => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
            onExorciseAllPatchable={() => {
              const next = new Set(exorcisedIds);
              analysis.findings.forEach((f) => {
                if (f.patchable) next.add(f.id);
              });
              setManualExorcisedIds(next);
            }}
          />
        )}
      </main>

      {mode === 'raid' ? (
        <TacticalBottomDock
          raid={raid}
          placingWardKind={placingWardKind}
          onSelectWardToBuild={setPlacingWardKind}
          onStartWave={() => setRaid((prev) => (prev ? startNextWave(prev) : prev))}
          onCastSpell={(spell: SpellKind) => setRaid((prev) => (prev ? castSpell(prev, spell) : prev))}
        />
      ) : (
        <div />
      )}

      {/* VICTORY / DEFEAT RELIQUARY MODAL */}
      <AnimatePresence>
        {mode === 'raid' && (raid.phase === 'victory' || raid.phase === 'defeat') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="reliquary-panel max-w-md rounded-3xl p-7 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#151A24]">
                <Trophy
                  className={`h-7 w-7 ${raid.phase === 'victory' ? 'text-[#2AF598]' : 'text-[#FF3366]'}`}
                />
              </div>
              <h2 className="font-display mt-4 text-2xl font-extrabold text-[#F8FAFC]">
                {raid.phase === 'victory' ? 'SANCTUARY PURIFIED' : 'ALTAR BREACHED'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#9CA6BA]">
                {raid.phase === 'victory'
                  ? `You exorcised ${exorcisedIds.size} real AST defects and raised ${analysis.repoName} to Purity Grade ${health.grade} (${health.purityScore}%).`
                  : `Undead code overwhelmed the main branch altar, but ${exorcisedIds.size} defects were still purged.`}
              </p>

              <div className="font-mono-code mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-[#07080C]/80 p-3 text-xs">
                <div>
                  <div className="text-[10px] text-[#64748B]">SCORE</div>
                  <div className="font-bold text-[#FDE047]">{raid.score}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B]">PURITY</div>
                  <div className="font-bold text-[#2AF598]">{health.grade}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B]">EXORCISED</div>
                  <div className="font-bold text-[#F8FAFC]">{exorcisedIds.size}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleDownloadVictoryPatch}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2AF598] px-4 py-3 text-xs font-extrabold text-[#07080C] hover:bg-[#49FFAC]"
                >
                  <Download className="h-4 w-4" />
                  Download Real exorcism.patch
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('grimoire')}
                    className="reliquary-button flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-[#F8FAFC]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Inspect Grimoire
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualExorcisedIds(new Set());
                      setRaid(createInitialRaidState(analysis.findings, raid.stageTheme));
                    }}
                    className="reliquary-button flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-[#CBD5E1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Play Again
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
