import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Github, ShieldAlert, Skull, Sparkles, Swords, Upload } from 'lucide-react';
import type { RepoFile } from '../types/necro';

interface SampleCampaign {
  id: string;
  name: string;
  biome: string;
  tagline: string;
  difficulty: 'INITIATE' | 'VETERAN' | 'NIGHTMARE';
  bossName: string;
  accent: string;
}

const CAMPAIGNS: SampleCampaign[] = [
  {
    id: 'crypt-commerce-api',
    name: 'Crypt Commerce API',
    biome: 'Moonlit Pumpkin Hollow • 2 Lanes • Harvest Pumpkins',
    tagline: 'Legacy checkout exports, phantom payment SDKs & a sprawling 14-branch tax monolith.',
    difficulty: 'INITIATE',
    bossName: 'processLegacyCheckout',
    accent: '#FFB703',
  },
  {
    id: 'phantom-state-machine',
    name: 'Phantom State Machine',
    biome: 'The Astral Catacombs • Figure-8 Vortex • Rift Warp',
    tagline: 'Orphaned reducer actions, ghost middleware packages & fossilized TODO rituals.',
    difficulty: 'VETERAN',
    bossName: 'reconcileGhostTransitions',
    accent: '#C084FC',
  },
  {
    id: 'cursed-dashboard-ui',
    name: 'Cursed Dashboard UI',
    biome: 'Blood Moon Cathedral • 3-Lane Siege • Lightning',
    tagline: 'Unreferenced widget barrels, bloated chart deps & high-complexity render loops.',
    difficulty: 'NIGHTMARE',
    bossName: 'renderTelemetryMatrix',
    accent: '#FF3366',
  },
];

interface SummoningGateHeroProps {
  loading: boolean;
  errorMessage: string | null;
  onSelectSample: (sampleId: string) => void;
  onSummonGithub: (repoInput: string) => void;
  onUploadFiles: (files: RepoFile[], repoName: string) => void;
}

export const SummoningGateHero: React.FC<SummoningGateHeroProps> = ({
  loading,
  errorMessage,
  onSelectSample,
  onSummonGithub,
  onUploadFiles,
}) => {
  const [githubInput, setGithubInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Continuous living Halloween atmosphere (swooping bats, rising embers, drifting fog)
  useEffect(() => {
    const canvas = ambientCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = now - start;
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      ctx.clearRect(0, 0, w, h);

      // Rising glowing Halloween embers
      for (let i = 0; i < 28; i++) {
        const x = (i * 97 + Math.sin(t * 0.001 + i) * 45 + w) % w;
        const y = h - ((t * (0.04 + (i % 4) * 0.014) + i * 85) % h);
        ctx.fillStyle = i % 3 === 0 ? '#2AF598' : '#FF9E00';
        ctx.globalAlpha = 0.22 + 0.35 * Math.sin(t * 0.005 + i);
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Swooping bat silhouettes
      for (let b = 0; b < 6; b++) {
        const bx = ((t * (0.09 + (b % 3) * 0.03) + b * 280) % (w + 180)) - 90;
        const by = 85 + b * 72 + Math.sin(t * 0.004 + b * 2) * 32;
        const wing = Math.sin(t * 0.018 + b) * 9;
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = 'rgba(10, 12, 18, 0.85)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-9, -8 + wing, -18, wing);
        ctx.quadraticCurveTo(-8, 4, 0, 2);
        ctx.quadraticCurveTo(8, 4, 18, wing);
        ctx.quadraticCurveTo(9, -8 + wing, 0, 0);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleGithubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = githubInput.trim();
    if (!cleaned) return;
    onSummonGithub(cleaned);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const loaded: RepoFile[] = [];
    for (const f of Array.from(fileList)) {
      if (/\.(ts|tsx|js|jsx|json)$/i.test(f.name)) {
        const text = await f.text();
        const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
        loaded.push({ path, content: text });
      }
    }
    if (loaded.length > 0) {
      onUploadFiles(loaded, 'local-haunted-repo');
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07080C] text-[#E6E9F2]">
      {/* Full-bleed Gothic Gate Hero Plate */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('./assets/art/hero-gate.webp')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07080C]/75 via-[#07080C]/55 to-[#07080C]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(42,245,152,0.12),transparent_58%)]" />
      <canvas ref={ambientCanvasRef} className="pointer-events-none absolute inset-0 z-[5]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-6 py-10">
        {/* Top Masthead */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#151A24]/90 shadow-lg">
              <Skull className="h-5 w-5 text-[#2AF598]" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-wider text-[#F4F6FB]">
                NECROPR
              </div>
              <div className="text-[11px] tracking-[0.22em] text-[#D4AF37]/85 uppercase">
                Crypt Exorcist • AST Tactical Raid
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#0E1118]/80 px-4 py-1.5 text-xs text-[#9CA6BA] sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-[#2AF598]" />
            <span>Real TypeScript AST</span>
            <span className="text-[#D4AF37]/40">•</span>
            <span>Playable Crypt Raid</span>
            <span className="text-[#D4AF37]/40">•</span>
            <span>Real `git apply` Patches</span>
          </div>
        </header>

        {/* Center Hero Call to Action */}
        <main className="my-auto py-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#F8FAFC] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-6xl">
              Exorcise Your Dead Code
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
              Every monster marching toward your <code className="font-mono-code text-[#2AF598]">main</code>{' '}
              branch is a real unused export, phantom dependency, or Frankenstein function parsed from
              live TypeScript AST. Defend the Altar to forge a real{' '}
              <code className="font-mono-code text-[#D4AF37]">exorcism.patch</code>.
            </p>

            {/* Primary CTA + GitHub Summoner */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                disabled={loading}
                onClick={() => onSelectSample('crypt-commerce-api')}
                className="group inline-flex items-center gap-2.5 rounded-2xl border border-[#2AF598]/70 bg-[#2AF598] px-7 py-3.5 text-sm font-bold tracking-wide text-[#07080C] shadow-[0_0_32px_rgba(42,245,152,0.32)] transition hover:bg-[#49FFAC] disabled:opacity-50"
              >
                <Swords className="h-4 w-4 transition-transform group-hover:rotate-12" />
                {loading ? 'SUMMONING CRYPT...' : 'ENTER CRYPT RAID'}
              </button>

              <form onSubmit={handleGithubSubmit} className="flex w-full max-w-md items-center gap-2">
                <div className="relative flex-1">
                  <Github className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA6BA]" />
                  <input
                    type="text"
                    value={githubInput}
                    onChange={(e) => setGithubInput(e.target.value)}
                    placeholder="owner/repo (e.g. colinhacks/zod)"
                    className="font-mono-code w-full rounded-2xl border border-[#D4AF37]/30 bg-[#0E1118]/90 py-3.5 pr-4 pl-10 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#2AF598] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !githubInput.trim()}
                  className="reliquary-button rounded-2xl px-4 py-3.5 text-xs font-semibold text-[#F4F6FB] disabled:opacity-40"
                >
                  Summon
                </button>
              </form>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="reliquary-button inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-medium text-[#CBD5E1]"
                title="Scan local .ts/.tsx/package.json files"
              >
                <Upload className="h-4 w-4 text-[#D4AF37]" />
                Local Files
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".ts,.tsx,.js,.jsx,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* 1-Click Verified Live GitHub Quick-Chip */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#9CA6BA]">
              <span>Live GitHub Quick-Scan:</span>
              <button
                type="button"
                disabled={loading}
                onClick={() => onSummonGithub('srimworks/scriptorium')}
                className="font-mono-code rounded-full border border-[#2AF598]/35 bg-[#2AF598]/10 px-3 py-1 text-[#2AF598] transition hover:bg-[#2AF598]/20 disabled:opacity-40"
              >
                srimworks/scriptorium (Self-Audit!)
              </button>
            </div>

            {errorMessage && (
              <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border border-[#FF3366]/45 bg-[#FF3366]/12 px-4 py-2 text-xs text-[#FDA4AF]">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </motion.div>

          {/* 3 Haunted Campaign Tarot Cards */}
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {CAMPAIGNS.map((camp, idx) => (
              <motion.button
                key={camp.id}
                type="button"
                disabled={loading}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx, type: 'spring', stiffness: 320, damping: 28 }}
                onClick={() => onSelectSample(camp.id)}
                className="reliquary-panel group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:border-[#2AF598]/60 hover:shadow-[0_14px_38px_rgba(42,245,152,0.12)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono-code rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider"
                      style={{
                        backgroundColor: `${camp.accent}1A`,
                        color: camp.accent,
                        border: `1px solid ${camp.accent}44`,
                      }}
                    >
                      {camp.difficulty}
                    </span>
                    <Flame className="h-4 w-4 text-[#D4AF37]/70 transition-transform group-hover:scale-110 group-hover:text-[#2AF598]" />
                  </div>

                  <h2 className="font-display mt-3 text-lg font-bold text-[#F8FAFC] group-hover:text-[#2AF598]">
                    {camp.name}
                  </h2>
                  <div className="font-mono-code mt-1 text-[10px] font-semibold" style={{ color: camp.accent }}>
                    {camp.biome}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#9CA6BA]">{camp.tagline}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px]">
                  <span className="text-[#64748B]">Boss:</span>
                  <span className="font-mono-code text-[#E2E8F0]">{camp.bossName}()</span>
                </div>
              </motion.button>
            ))}
          </div>
        </main>

        {/* Bottom Lore Strip */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-[11px] text-[#64748B]">
          <span>Built for Kiroween 2026 • Deterministic TypeScript AST + Zero-DOM Raid Kernel</span>
          <span className="font-mono-code text-[#9CA6BA]">
            [1–4] Build Wards • [Click Enemy] Silver Diff-Stake • [Q/W/Space] Spells • [Tab] Grimoire
          </span>
        </footer>
      </div>
    </div>
  );
};
