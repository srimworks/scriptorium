import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { UndeadArchetype, UndeadFinding } from '../../types/necro';
import {
  buildWard,
  castSpell,
  createInitialRaidState,
  fireManualStake,
  getDamageMultiplier,
  getWaveProgress,
  partitionFindingsIntoWaves,
  sellWard,
  startNextWave,
  stepRaidTick,
  upgradeWard,
  WARD_BLUEPRINTS,
} from '../raidKernel';
import type { StageThemeId, WardKind } from '../raidTypes';

const archetypeArb = fc.constantFrom<UndeadArchetype>(
  'zombie-export',
  'phantom-dependency',
  'frankenstein-monster',
  'fossil-ritual',
);

const findingArb: fc.Arbitrary<UndeadFinding> = fc
  .record({
    id: fc.uuid(),
    archetype: archetypeArb,
    filePath: fc.constantFrom('src/checkout.ts', 'src/state.ts', 'package.json', 'src/legacy.ts'),
    symbolName: fc.string({ minLength: 3, maxLength: 18 }),
    startLine: fc.integer({ min: 1, max: 200 }),
    endLine: fc.integer({ min: 1, max: 220 }),
    complexity: fc.integer({ min: 1, max: 25 }),
    patchable: fc.boolean(),
  })
  .map((r) => ({
    ...r,
    endLine: Math.max(r.startLine, r.endLine),
    reason: `AST defect ${r.symbolName}`,
    snippet: `export function ${r.symbolName}() {}`,
  }));

describe('NecroPR v2 Deterministic AST Raid Kernel — Property-Based Tests', () => {
  it('P4: Conservation of AST findings — waves partition every finding 1:1 with zero loss or duplication', () => {
    fc.assert(
      fc.property(fc.array(findingArb, { minLength: 0, maxLength: 24 }), (findings) => {
        const waves = partitionFindingsIntoWaves(findings);
        const flattened = waves.flatMap((w) => w.findings);
        expect(flattened.length).toBe(findings.length);
        const originalIds = new Set(findings.map((f) => f.id));
        const waveIds = new Set(flattened.map((f) => f.id));
        expect(waveIds).toEqual(originalIds);
      }),
      { numRuns: 50 },
    );
  });

  it('P5: Economy & Sanctuary bounds — mana is never negative and sanctuaryHp stays in [0, 100]', () => {
    fc.assert(
      fc.property(
        fc.array(findingArb, { minLength: 1, maxLength: 12 }),
        fc.array(fc.constantFrom<WardKind>('treeshake', 'ballista', 'tesla', 'lantern'), {
          minLength: 1,
          maxLength: 6,
        }),
        (findings, wardKinds) => {
          let state = createInitialRaidState(findings);
          wardKinds.forEach((kind, idx) => {
            const slot = state.slots[idx % state.slots.length];
            state = buildWard(state, slot.id, kind);
            expect(state.mana).toBeGreaterThanOrEqual(0);
          });

          state = startNextWave(state);
          for (let step = 0; step < 80; step++) {
            state = stepRaidTick(state, 50);
            expect(state.mana).toBeGreaterThanOrEqual(0);
            expect(state.sanctuaryHp).toBeGreaterThanOrEqual(0);
            expect(state.sanctuaryHp).toBeLessThanOrEqual(100);
          }
        },
      ),
      { numRuns: 30 },
    );
  });

  it('P6: 4x4 Archetype Vulnerability Matrix — matching counter ward deals strictly 2.0x damage', () => {
    const kinds: WardKind[] = ['treeshake', 'ballista', 'tesla', 'lantern'];
    const archetypes: UndeadArchetype[] = [
      'zombie-export',
      'phantom-dependency',
      'frankenstein-monster',
      'fossil-ritual',
    ];

    for (const kind of kinds) {
      const counter = WARD_BLUEPRINTS[kind].counterArchetype;
      for (const arch of archetypes) {
        const mult = getDamageMultiplier(kind, arch);
        expect(mult).toBe(arch === counter ? 2.0 : 1.0);
      }
    }
  });

  it('P7: Deterministic Replay — identical findings, builds, and ticks produce identical final state', () => {
    fc.assert(
      fc.property(fc.array(findingArb, { minLength: 2, maxLength: 8 }), (findings) => {
        const runSim = () => {
          let s = createInitialRaidState(findings);
          s = buildWard(s, 'slot-m1', 'treeshake');
          s = buildWard(s, 'slot-m2', 'ballista');
          s = startNextWave(s);
          for (let i = 0; i < 40; i++) {
            s = stepRaidTick(s, 50);
          }
          return s;
        };

        const a = runSim();
        const b = runSim();
        expect(a.score).toBe(b.score);
        expect(a.mana).toBe(b.mana);
        expect(a.sanctuaryHp).toBe(b.sanctuaryHp);
        expect(a.exorcisedFindingIds).toEqual(b.exorcisedFindingIds);
      }),
      { numRuns: 20 },
    );
  });

  it('P8: Ward upgrade, sell refund, manual stake, and spell casts maintain valid state', () => {
    const sampleFinding: UndeadFinding = {
      id: 'f-test-1',
      archetype: 'zombie-export',
      filePath: 'src/dead.ts',
      symbolName: 'legacyPayment',
      startLine: 10,
      endLine: 25,
      reason: 'Unused export',
      patchable: true,
      snippet: 'export function legacyPayment() {}',
    };

    let s = createInitialRaidState([sampleFinding]);
    s = buildWard(s, 'slot-u1', 'treeshake');
    expect(s.slots.find((sl) => sl.id === 'slot-u1')?.ward?.level).toBe(1);

    s = upgradeWard(s, 'slot-u1');
    expect(s.slots.find((sl) => sl.id === 'slot-u1')?.ward?.level).toBe(2);

    const manaBeforeSell = s.mana;
    s = sellWard(s, 'slot-u1');
    expect(s.mana).toBeGreaterThan(manaBeforeSell);
    expect(s.slots.find((sl) => sl.id === 'slot-u1')?.ward).toBeNull();

    s = startNextWave(s);
    s = stepRaidTick(s, 80);
    s = stepRaidTick(s, 80);
    expect(s.enemies.length).toBe(1);
    const enemyId = s.enemies[0].id;

    // Manual stakes slay the enemy and immediately exorcise its real AST finding
    for (let i = 0; i < 6; i++) {
      s = fireManualStake(s, enemyId);
    }
    expect(s.exorcisedFindingIds).toContain('f-test-1');

    // Casting freeze on empty enemies is a safe no-op
    const afterFreeze = castSpell(s, 'freeze');
    expect(afterFreeze.mana).toBe(s.mana);
  });

  it('P9: getWaveProgress — 0 <= remainingInWave <= totalInWave and bossAlive accuracy across all 3 stage themes', () => {
    const stageThemes: StageThemeId[] = ['initiate', 'veteran', 'nightmare'];

    fc.assert(
      fc.property(
        fc.array(findingArb, { minLength: 3, maxLength: 16 }),
        fc.constantFrom<StageThemeId>(...stageThemes),
        fc.integer({ min: 1, max: 60 }),
        (findings, theme, tickCount) => {
          let state = createInitialRaidState(findings, theme);
          state = startNextWave(state);

          for (let i = 0; i < tickCount; i++) {
            state = stepRaidTick(state, 50);
          }

          const { remainingInWave, totalInWave, bossAlive } = getWaveProgress(state);

          // Core bounds invariant
          expect(remainingInWave).toBeGreaterThanOrEqual(0);
          expect(remainingInWave).toBeLessThanOrEqual(totalInWave);

          // totalInWave must equal the wave's finding count
          const waveDef = state.waves[state.currentWave - 1];
          const expectedTotal = waveDef ? waveDef.findings.length : 0;
          expect(totalInWave).toBe(expectedTotal);

          // bossAlive can only be true when there is actually a frankenstein-monster alive
          const actualBossAlive = state.enemies.some(
            (e) => e.alive && e.isBoss,
          );
          if (bossAlive) {
            expect(actualBossAlive).toBe(true);
          }
          if (!actualBossAlive) {
            expect(bossAlive).toBe(false);
          }
        },
      ),
      { numRuns: 60 },
    );
  });
});
