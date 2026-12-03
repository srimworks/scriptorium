import React, { useState } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Coins,
  Eye,
  FastForward,
  FileDiff,
  Flame,
  Heart,
  HelpCircle,
  Home,
  Play,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Trash2,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getWardSellValue, getWardStats, STAGE_CONFIGS, WARD_BLUEPRINTS } from '../game/raidKernel';
import type { RaidState, SpellKind, TargetPriority, WardKind } from '../game/raidTypes';
import type { HealthMetrics, UndeadFinding } from '../types/necro';

const WARD_ORDER: WardKind[] = ['treeshake', 'ballista', 'tesla', 'lantern'];

const WARD_COUNTER_SHORT: Record<WardKind, string> = {
  treeshake: '2× Export',
  ballista: '2× Pkg',
  tesla: '2× Boss',
  lantern: '2× Ritual',
};

interface TopBarProps {
  repoName: string;
  raid: RaidState;
  health: HealthMetrics;
  mode: 'raid' | 'grimoire';
  speedMultiplier: 1 | 2;
  showHeatmap: boolean;
  muted: boolean;
  onBackToGate: () => void;
  onToggleMode: () => void;
  onToggleSpeed: () => void;
  onToggleHeatmap: () => void;
  onToggleMute: () => void;
  onResetRaid: () => void;
}

export const TacticalTopBar: React.FC<TopBarProps> = ({
  repoName,
  raid,
  health,
  mode,
  speedMultiplier,
  showHeatmap,
  muted,
  onBackToGate,
  onToggleMode,
  onToggleSpeed,
  onToggleHeatmap,
  onToggleMute,
  onResetRaid,
}) => {
  const stageCfg = STAGE_CONFIGS[raid.stageTheme];
  const gradeColor =
    health.grade === 'S' || health.grade === 'A'
      ? '#2AF598'
      : health.grade === 'B' || health.grade === 'C'
        ? '#FF9E00'
        : '#FF3366';

  return (
    <header className="z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 bg-[#0B0E16]/95 px-3 py-2 backdrop-blur-md">
      {/* Left: Repo & Biome */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackToGate}
          className="reliquary-button flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#9CA6BA] hover:text-[#F8FAFC]"
          title="Return to Summoning Gate"
        >
          <Home className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono-code max-w-[140px] truncate text-xs font-bold text-[#F8FAFC] sm:max-w-[200px]">
              {repoName}
            </span>
            <span className="hidden rounded-full border border-[#D4AF37]/30 bg-[#151A24] px-2 py-0.5 text-[10px] font-semibold text-[#FDE047] lg:inline">
              {stageCfg.biomeName}
            </span>
          </div>
          <div className="text-[10px] text-[#9CA6BA]">
            Wave <span className="font-mono-code text-[#D4AF37]">{raid.currentWave}/3</span> •{' '}
            <span className="font-mono-code text-[#2AF598]">{raid.exorcisedFindingIds.length}</span> Exorcised
            <span className="hidden md:inline"> • {stageCfg.mechanicBadge}</span>
          </div>
        </div>
      </div>

      {/* Center: Live Telemetry */}
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#151A24]/90 px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1" title="Production main Branch Sanctuary Integrity">
          <Heart className="h-3.5 w-3.5 text-[#FF3366]" />
          <span className="font-mono-code font-bold text-[#F8FAFC]">{raid.sanctuaryHp}</span>
        </div>
        <div className="h-3.5 w-px bg-white/10" />
        <div className="flex items-center gap-1" title="Sanctified Mana">
          <Coins className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span className="font-mono-code font-bold text-[#FDE047]">{raid.mana}</span>
        </div>
        <div className="h-3.5 w-px bg-white/10" />
        <div className="flex items-center gap-1.5" title="Real-time AST Codebase Purity Grade">
          <Shield className="h-3.5 w-3.5" style={{ color: gradeColor }} />
          <span className="font-display text-sm font-extrabold" style={{ color: gradeColor }}>
            {health.grade}
          </span>
          <span className="font-mono-code text-[11px] text-[#9CA6BA]">{health.purityScore}%</span>
        </div>
        {raid.combo > 1 && (
          <>
            <div className="h-3.5 w-px bg-white/10" />
            <div className="font-mono-code flex items-center gap-0.5 font-bold text-[#FF9E00]">
              <Flame className="h-3.5 w-3.5" />
              {raid.combo}×
            </div>
          </>
        )}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleMode}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#1E2533] px-2.5 py-1.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#2AF598]"
        >
          {mode === 'raid' ? (
            <>
              <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Grimoire &amp; Patch</span>
              <span className="sm:hidden">Patch</span>
            </>
          ) : (
            <>
              <Swords className="h-3.5 w-3.5 text-[#2AF598]" />
              <span>Back to Raid</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleHeatmap}
          className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs transition ${
            showHeatmap
              ? 'border-[#2AF598] bg-[#2AF598]/20 text-[#2AF598]'
              : 'border-white/10 bg-[#0E1118] text-[#9CA6BA] hover:text-white'
          }`}
          title="Toggle Ward Coverage Heatmap [H]"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleSpeed}
          className={`font-mono-code flex h-8 items-center gap-0.5 rounded-xl border px-2 text-xs font-bold transition ${
            speedMultiplier === 2
              ? 'border-[#FF9E00] bg-[#FF9E00]/20 text-[#FF9E00]'
              : 'border-white/10 bg-[#0E1118] text-[#9CA6BA] hover:text-white'
          }`}
          title="Toggle Simulation Speed"
        >
          <FastForward className="h-3 w-3" />
          {speedMultiplier}×
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#0E1118] text-[#9CA6BA] hover:text-[#2AF598]"
          title={muted ? 'Unmute Soundtrack & SFX' : 'Mute Audio'}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5 text-[#FF3366]" /> : <Volume2 className="h-3.5 w-3.5 text-[#2AF598]" />}
        </button>

        <button
          type="button"
          onClick={onResetRaid}
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#0E1118] text-[#9CA6BA] hover:text-white"
          title="Restart Crypt Raid"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <HotkeysPopover />
      </div>
    </header>
  );
};

interface BottomDockProps {
  raid: RaidState;
  placingWardKind: WardKind | null;
  onSelectWardToBuild: (kind: WardKind | null) => void;
  onStartWave: () => void;
  onCastSpell: (spell: SpellKind) => void;
}

export const TacticalBottomDock: React.FC<BottomDockProps> = ({
  raid,
  placingWardKind,
  onSelectWardToBuild,
  onStartWave,
  onCastSpell,
}) => {
  return (
    <footer className="z-30 flex flex-wrap items-center justify-center gap-2 border-t border-[#D4AF37]/20 bg-[#0B0E16]/95 px-3 py-2 backdrop-blur-md">
      {/* 4 Sanctified Wards (horizontally scrollable on narrow mobile with zero clipping) */}
      <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5">
        {WARD_ORDER.map((kind) => {
          const bp = WARD_BLUEPRINTS[kind];
          const isSelected = placingWardKind === kind;
          const canAfford = raid.mana >= bp.baseCost;
          return (
            <button
              key={kind}
              type="button"
              disabled={!canAfford}
              onClick={() => onSelectWardToBuild(isSelected ? null : kind)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition disabled:opacity-40 ${
                isSelected
                  ? 'border-[#2AF598] bg-[#2AF598]/15 shadow-[0_0_16px_rgba(42,245,152,0.18)]'
                  : 'border-white/10 bg-[#151A24]/90 hover:border-[#D4AF37]/50'
              }`}
            >
              <img
                src={`./assets/art/${bp.spriteKey}.webp`}
                alt={bp.name}
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-mono-code rounded bg-white/10 px-1 text-[9px] text-[#CBD5E1]">
                    {bp.hotkey}
                  </span>
                  <span className="text-[11px] font-semibold text-[#F8FAFC]">{bp.name.split(' ')[0]}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="font-mono-code text-[10px] font-bold text-[#FDE047]">{bp.baseCost}✦</span>
                  <span className="font-mono-code text-[9px]" style={{ color: bp.accentColor }}>
                    {WARD_COUNTER_SHORT[kind]}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3 Active Spells + Unleash Wave */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={raid.spells.freezeCooldownMs > 0 || raid.phase !== 'active'}
          onClick={() => onCastSpell('freeze')}
          className="reliquary-button flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-[#38BDF8] disabled:opacity-40"
          title="git blame Frost Nova [Q]"
        >
          <Snowflake className="h-3.5 w-3.5" />
          <span>
            {raid.spells.freezeCooldownMs > 0 ? `${Math.ceil(raid.spells.freezeCooldownMs / 1000)}s` : '[Q] Freeze'}
          </span>
        </button>

        <button
          type="button"
          disabled={raid.spells.chainCooldownMs > 0 || raid.phase !== 'active'}
          onClick={() => onCastSpell('chain')}
          className="reliquary-button flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-[#2AF598] disabled:opacity-40"
          title="Tree-Shake Chain Surge [W]"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>
            {raid.spells.chainCooldownMs > 0 ? `${Math.ceil(raid.spells.chainCooldownMs / 1000)}s` : '[W] Chain'}
          </span>
        </button>

        <button
          type="button"
          disabled={raid.spells.novaCharge < 100 || raid.phase !== 'active'}
          onClick={() => onCastSpell('nova')}
          className={`flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${
            raid.spells.novaCharge >= 100
              ? 'border-[#FDE047] bg-[#FDE047] text-[#07080C] shadow-[0_0_20px_rgba(253,224,71,0.45)]'
              : 'border-white/10 bg-[#151A24] text-[#9CA6BA] opacity-65'
          }`}
          title="Sacred git apply Supernova [Space]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="font-mono-code">
            {raid.spells.novaCharge >= 100 ? '[SPACE] NOVA!' : `Nova ${raid.spells.novaCharge}%`}
          </span>
        </button>

        {(raid.phase === 'prep' || raid.phase === 'wave-clear') && (
          <button
            type="button"
            onClick={onStartWave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2AF598] bg-[#2AF598] px-4 py-2 text-xs font-extrabold tracking-wide text-[#07080C] shadow-[0_0_24px_rgba(42,245,152,0.35)] transition hover:bg-[#49FFAC]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {raid.phase === 'prep' ? 'UNLEASH WAVE I' : `UNLEASH WAVE ${raid.currentWave + 1}`}
          </button>
        )}
      </div>
    </footer>
  );
};

interface ArenaOverlaysProps {
  raid: RaidState;
  recentExorcisms: UndeadFinding[];
  onUpgradeSelected: () => void;
  onSellSelected: () => void;
  onSetPriority: (priority: TargetPriority) => void;
  onOpenGrimoire: () => void;
}

export const ArenaFloatingOverlays: React.FC<ArenaOverlaysProps> = ({
  raid,
  recentExorcisms,
  onUpgradeSelected,
  onSellSelected,
  onSetPriority,
  onOpenGrimoire,
}) => {
  const selectedSlot = raid.slots.find((s) => s.id === raid.selectedSlotId) ?? null;
  const selectedWard = selectedSlot?.ward ?? null;
  const selectedEnemy = raid.enemies.find((e) => e.id === raid.selectedEnemyId && e.alive) ?? null;

  return (
    <>
      {/* Live Kill-to-Code Exorcism Diff Ticker (Bottom-Left of Arena Stage) */}
      {recentExorcisms.length > 0 && (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-20 hidden max-w-sm flex-col gap-1.5 sm:flex">
          {recentExorcisms.slice(-3).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={onOpenGrimoire}
              className="reliquary-panel flex items-center gap-2 rounded-xl px-3 py-1.5 text-left text-[11px] transition hover:border-[#2AF598]/70"
            >
              <FileDiff className="h-3.5 w-3.5 shrink-0 text-[#2AF598]" />
              <span className="font-mono-code truncate text-[#FDA4AF]">- {f.symbolName}</span>
              <span className="font-mono-code shrink-0 text-[10px] text-[#64748B]">
                {f.filePath}:{f.startLine}
              </span>
              <span className="font-mono-code ml-auto shrink-0 rounded bg-[#2AF598]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#2AF598]">
                {f.patchable ? '.PATCH' : 'KIRO SPEC'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Selected Ward / Enemy Inspector (Top-Right of Arena Stage) */}
      {(selectedWard || selectedEnemy) && (
        <div className="reliquary-panel absolute top-3 right-3 z-20 w-64 rounded-2xl p-3.5 text-xs">
          {selectedWard ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-[#F8FAFC]">
                  {WARD_BLUEPRINTS[selectedWard.kind].name}
                </span>
                <span className="font-mono-code rounded-md bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-bold text-[#FDE047]">
                  LV.{selectedWard.level}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#9CA6BA]">
                {WARD_BLUEPRINTS[selectedWard.kind].subtitle}
              </p>

              <div className="font-mono-code mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#07080C]/70 p-2 text-center text-[11px]">
                <div>
                  <div className="text-[9px] text-[#64748B]">DMG</div>
                  <div className="font-bold text-[#F8FAFC]">{getWardStats(selectedWard).damage}</div>
                </div>
                <div>
                  <div className="text-[9px] text-[#64748B]">RNG</div>
                  <div className="font-bold text-[#F8FAFC]">{getWardStats(selectedWard).range}</div>
                </div>
                <div>
                  <div className="text-[9px] text-[#64748B]">KILLS</div>
                  <div className="font-bold text-[#2AF598]">{selectedWard.kills}</div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-1">
                {(['first', 'strongest', 'weakest'] as TargetPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onSetPriority(p)}
                    className={`flex-1 rounded-lg py-1 text-[10px] font-semibold uppercase transition ${
                      selectedWard.priority === p
                        ? 'border border-[#2AF598]/50 bg-[#2AF598]/20 text-[#2AF598]'
                        : 'border border-white/5 bg-[#0E1118] text-[#64748B] hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex gap-1.5">
                {selectedWard.level < 3 ? (
                  <button
                    type="button"
                    onClick={onUpgradeSelected}
                    disabled={raid.mana < WARD_BLUEPRINTS[selectedWard.kind].upgradeCosts[selectedWard.level - 1]}
                    className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#2AF598] py-1.5 font-bold text-[#07080C] transition hover:bg-[#49FFAC] disabled:opacity-40"
                  >
                    <ArrowUpCircle className="h-3.5 w-3.5" />
                    Up ({WARD_BLUEPRINTS[selectedWard.kind].upgradeCosts[selectedWard.level - 1]}✦)
                  </button>
                ) : (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 py-1.5 font-bold text-[#FDE047]">
                    MAX
                  </div>
                )}
                <button
                  type="button"
                  onClick={onSellSelected}
                  className="flex items-center justify-center gap-1 rounded-xl border border-[#FF3366]/40 bg-[#FF3366]/15 px-2.5 py-1.5 font-semibold text-[#FDA4AF] hover:bg-[#FF3366]/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />+{getWardSellValue(selectedWard)}
                </button>
              </div>
            </div>
          ) : selectedEnemy ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-code truncate font-bold text-[#F8FAFC]">
                  {selectedEnemy.finding.symbolName}
                </span>
                <span className="font-mono-code text-[10px] text-[#FF3366]">
                  {selectedEnemy.hp}/{selectedEnemy.maxHp}
                </span>
              </div>
              <div className="font-mono-code mt-1 truncate text-[10px] text-[#9CA6BA]">
                {selectedEnemy.finding.filePath}:{selectedEnemy.finding.startLine}
              </div>
              <pre className="font-mono-code mt-2 max-h-24 overflow-auto rounded-xl bg-[#07080C] p-2 text-[10px] text-[#CBD5E1]">
                {selectedEnemy.finding.snippet}
              </pre>
            </div>
          ) : null}
        </div>
      )}
    </>
  );
};

// ─── Hotkeys & 2× Counter Matrix Popover ─────────────────────────────────────

const HOTKEY_ROWS: Array<{ key: string; action: string }> = [
  { key: '1', action: 'Build Tree-Shake Obelisk' },
  { key: '2', action: 'Build Purge Ballista' },
  { key: '3', action: 'Build Refactor Arc Coil' },
  { key: '4', action: 'Build Sanctum Lantern' },
  { key: 'Q', action: 'Cast Freeze (git blame Nova)' },
  { key: 'W', action: 'Cast Chain Surge' },
  { key: 'Space', action: 'Unleash Sacred Supernova (100% charge)' },
  { key: 'H', action: 'Toggle Ward Coverage Heatmap' },
  { key: 'Esc', action: 'Deselect / Cancel Placement' },
];

const COUNTER_MATRIX: Array<{ ward: string; archetype: string; mult: string; color: string }> = [
  { ward: 'Tree-Shake', archetype: 'Zombie Export', mult: '2×', color: '#2AF598' },
  { ward: 'Ballista',   archetype: 'Phantom Dep',   mult: '2×', color: '#9D4EDD' },
  { ward: 'Arc Coil',  archetype: 'Frankenstein',   mult: '2×', color: '#FF9E00' },
  { ward: 'Lantern',   archetype: 'Fossil Ritual',  mult: '2×', color: '#FF3366' },
];

function HotkeysPopover(): React.JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold transition ${
          open
            ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#FDE047]'
            : 'border-white/10 bg-[#0E1118] text-[#9CA6BA] hover:text-[#FDE047]'
        }`}
        title="Hotkeys & Counter Matrix [?]"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open && (
        <>
          {/* Backdrop — clicking it closes the popover */}
          <div
            className="fixed inset-0 z-40"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />

          {/* Popover panel */}
          <div
            role="dialog"
            aria-label="Hotkeys and counter matrix"
            className="absolute right-0 top-10 z-50 w-80 rounded-2xl border border-[#D4AF37]/30 bg-[#0B0E16]/98 p-4 shadow-2xl backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3
                className="text-sm font-bold text-[#FDE047]"
                style={{ fontFamily: 'Cinzel, Georgia, serif' }}
              >
                ⌨ Hotkeys
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#64748B] hover:text-white text-lg leading-none"
                aria-label="Close hotkeys popover"
              >
                ×
              </button>
            </div>

            {/* Hotkey list */}
            <ul className="mb-4 space-y-1">
              {HOTKEY_ROWS.map((row) => (
                <li key={row.key} className="flex items-center gap-2 text-[11px]">
                  <kbd className="inline-flex min-w-[2rem] items-center justify-center rounded-md border border-[#D4AF37]/40 bg-[#1E2533] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FDE047]">
                    {row.key}
                  </kbd>
                  <span className="text-[#CBD5E1]">{row.action}</span>
                </li>
              ))}
            </ul>

            {/* 2× Counter Matrix */}
            <h3
              className="mb-2 text-sm font-bold text-[#FF9E00]"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              ⚔ 2× Counter Matrix
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {COUNTER_MATRIX.map((row) => (
                <div
                  key={row.ward}
                  className="flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-[10px]"
                  style={{
                    borderColor: `${row.color}44`,
                    backgroundColor: `${row.color}10`,
                  }}
                >
                  <span className="font-semibold" style={{ color: row.color }}>
                    {row.ward}
                  </span>
                  <span className="text-[#9CA6BA]">→</span>
                  <span className="font-mono font-bold" style={{ color: row.color }}>
                    {row.mult} {row.archetype}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
