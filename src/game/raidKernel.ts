import type { UndeadArchetype, UndeadFinding } from '../types/necro';
import type {
  HarvestPumpkin,
  PlacedWard,
  Point2D,
  RaidEnemy,
  RaidState,
  SpellKind,
  StageThemeId,
  TargetPriority,
  WardBlueprint,
  WardKind,
  WardSlot,
  WaveDefinition,
} from './raidTypes';

export const ARENA_WIDTH = 1200;
export const ARENA_HEIGHT = 680;
export const ALTAR_POS: Point2D = { x: 1085, y: 340 };
export const STARTING_MANA = 260;
export const MAX_SANCTUARY_HP = 100;
export const MANUAL_STAKE_DAMAGE = 26;

export const WARD_BLUEPRINTS: Record<WardKind, WardBlueprint> = {
  treeshake: {
    kind: 'treeshake',
    name: 'Tree-Shake Obelisk',
    subtitle: '2× vs Zombie Exports',
    hotkey: '1',
    counterArchetype: 'zombie-export',
    baseCost: 70,
    upgradeCosts: [90, 145],
    baseDamage: 24,
    baseRange: 185,
    fireRateMs: 620,
    accentColor: '#2AF598',
    spriteKey: 'ward-treeshake',
  },
  ballista: {
    kind: 'ballista',
    name: 'Purge Ballista',
    subtitle: '2× vs Phantom Deps',
    hotkey: '2',
    counterArchetype: 'phantom-dependency',
    baseCost: 85,
    upgradeCosts: [105, 165],
    baseDamage: 38,
    baseRange: 245,
    fireRateMs: 840,
    accentColor: '#9D4EDD',
    spriteKey: 'ward-ballista',
  },
  tesla: {
    kind: 'tesla',
    name: 'Refactor Arc Coil',
    subtitle: '2× vs Frankenstein Bosses',
    hotkey: '3',
    counterArchetype: 'frankenstein-monster',
    baseCost: 110,
    upgradeCosts: [130, 195],
    baseDamage: 32,
    baseRange: 195,
    fireRateMs: 780,
    chainCount: 3,
    accentColor: '#FF9E00',
    spriteKey: 'ward-tesla',
  },
  lantern: {
    kind: 'lantern',
    name: 'Sanctum Lantern',
    subtitle: '2× vs Fossils • AoE Slow',
    hotkey: '4',
    counterArchetype: 'fossil-ritual',
    baseCost: 95,
    upgradeCosts: [115, 170],
    baseDamage: 18,
    baseRange: 175,
    fireRateMs: 920,
    slowFactor: 0.52,
    splashRadius: 82,
    accentColor: '#FF3366',
    spriteKey: 'ward-lantern',
  },
};

export interface StageConfig {
  id: StageThemeId;
  biomeName: string;
  mechanicBadge: string;
  moonColor: string;
  fogColor: string;
  laneColor: string;
  lanes: Point2D[][];
  slots: Array<{ id: string; x: number; y: number }>;
  pumpkins: Array<{ id: string; x: number; y: number }>;
  startingMana: number;
}

export const STAGE_CONFIGS: Record<StageThemeId, StageConfig> = {
  initiate: {
    id: 'initiate',
    biomeName: 'Moonlit Pumpkin Hollow',
    mechanicBadge: 'Click glowing Jack-o-Lanterns for +20✦ Mana',
    moonColor: '#FFB703',
    fogColor: 'rgba(42, 245, 152, 0.08)',
    laneColor: 'rgba(255, 145, 0, 0.42)',
    startingMana: 260,
    lanes: [
      [
        { x: 40, y: 175 },
        { x: 250, y: 155 },
        { x: 485, y: 230 },
        { x: 740, y: 185 },
        { x: 920, y: 295 },
        ALTAR_POS,
      ],
      [
        { x: 40, y: 505 },
        { x: 265, y: 525 },
        { x: 505, y: 445 },
        { x: 750, y: 490 },
        { x: 920, y: 385 },
        ALTAR_POS,
      ],
    ],
    slots: [
      { id: 'slot-u1', x: 185, y: 235 },
      { id: 'slot-u2', x: 365, y: 120 },
      { id: 'slot-u3', x: 590, y: 150 },
      { id: 'slot-u4', x: 820, y: 135 },
      { id: 'slot-m1', x: 350, y: 340 },
      { id: 'slot-m2', x: 610, y: 340 },
      { id: 'slot-m3', x: 810, y: 340 },
      { id: 'slot-m4', x: 970, y: 235 },
      { id: 'slot-l1', x: 195, y: 440 },
      { id: 'slot-l2', x: 385, y: 555 },
      { id: 'slot-l3', x: 625, y: 525 },
      { id: 'slot-l4', x: 970, y: 445 },
    ],
    pumpkins: [
      { id: 'pk-1', x: 125, y: 340 },
      { id: 'pk-2', x: 485, y: 115 },
      { id: 'pk-3', x: 495, y: 565 },
      { id: 'pk-4', x: 865, y: 555 },
    ],
  },
  veteran: {
    id: 'veteran',
    biomeName: 'The Astral Catacombs',
    mechanicBadge: 'Figure-8 Crossing Vortex • Center Rift accelerates foes',
    moonColor: '#C084FC',
    fogColor: 'rgba(157, 78, 221, 0.11)',
    laneColor: 'rgba(192, 132, 252, 0.45)',
    startingMana: 280,
    lanes: [
      // Top-left crosses down to bottom-right then up to Altar
      [
        { x: 40, y: 135 },
        { x: 265, y: 155 },
        { x: 560, y: 340 },
        { x: 800, y: 510 },
        { x: 955, y: 425 },
        ALTAR_POS,
      ],
      // Bottom-left crosses up to top-right then down to Altar
      [
        { x: 40, y: 545 },
        { x: 265, y: 525 },
        { x: 560, y: 340 },
        { x: 800, y: 170 },
        { x: 955, y: 255 },
        ALTAR_POS,
      ],
    ],
    slots: [
      { id: 'v-1', x: 170, y: 245 },
      { id: 'v-2', x: 170, y: 435 },
      { id: 'v-3', x: 375, y: 130 },
      { id: 'v-4', x: 375, y: 550 },
      { id: 'v-5', x: 445, y: 340 },
      { id: 'v-6', x: 560, y: 215 },
      { id: 'v-7', x: 560, y: 465 },
      { id: 'v-8', x: 680, y: 340 },
      { id: 'v-9', x: 825, y: 280 },
      { id: 'v-10', x: 825, y: 400 },
      { id: 'v-11', x: 950, y: 145 },
      { id: 'v-12', x: 950, y: 535 },
    ],
    pumpkins: [],
  },
  nightmare: {
    id: 'nightmare',
    biomeName: 'Blood Moon Cathedral',
    mechanicBadge: '3-Lane Crimson Siege • Blood Moon Lightning Storms',
    moonColor: '#FF3366',
    fogColor: 'rgba(255, 51, 102, 0.10)',
    laneColor: 'rgba(255, 51, 102, 0.48)',
    startingMana: 310,
    lanes: [
      // Upper Gargoyle Walk
      [
        { x: 40, y: 120 },
        { x: 340, y: 120 },
        { x: 670, y: 165 },
        { x: 920, y: 245 },
        ALTAR_POS,
      ],
      // Center Broken Nave (Fastest direct assault!)
      [
        { x: 40, y: 340 },
        { x: 360, y: 340 },
        { x: 700, y: 340 },
        ALTAR_POS,
      ],
      // Lower Blood Crypt
      [
        { x: 40, y: 560 },
        { x: 340, y: 560 },
        { x: 670, y: 515 },
        { x: 920, y: 435 },
        ALTAR_POS,
      ],
    ],
    slots: [
      { id: 'n-1', x: 205, y: 225 },
      { id: 'n-2', x: 205, y: 455 },
      { id: 'n-3', x: 420, y: 225 },
      { id: 'n-4', x: 420, y: 455 },
      { id: 'n-5', x: 565, y: 80 },
      { id: 'n-6', x: 565, y: 600 },
      { id: 'n-7', x: 645, y: 255 },
      { id: 'n-8', x: 645, y: 425 },
      { id: 'n-9', x: 830, y: 120 },
      { id: 'n-10', x: 830, y: 270 },
      { id: 'n-11', x: 830, y: 410 },
      { id: 'n-12', x: 830, y: 560 },
    ],
    pumpkins: [],
  },
};

export const LANE_WAYPOINTS = STAGE_CONFIGS.initiate.lanes;

export function sampleLanePosition(stageTheme: StageThemeId, lane: number, progress: number): Point2D {
  const lanes = STAGE_CONFIGS[stageTheme].lanes;
  const pts = lanes[lane % lanes.length];
  const clamped = Math.max(0, Math.min(1, progress));
  const segCount = pts.length - 1;
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const a = pts[idx];
  const b = pts[idx + 1];
  return {
    x: a.x + (b.x - a.x) * localT,
    y: a.y + (b.y - a.y) * localT,
  };
}

export function getDamageMultiplier(wardKind: WardKind, enemyArchetype: UndeadArchetype): number {
  return WARD_BLUEPRINTS[wardKind].counterArchetype === enemyArchetype ? 2.0 : 1.0;
}

export function getWardStats(ward: PlacedWard) {
  const bp = WARD_BLUEPRINTS[ward.kind];
  const dmgMult = ward.level === 1 ? 1 : ward.level === 2 ? 1.55 : 2.3;
  const rangeMult = ward.level === 1 ? 1 : ward.level === 2 ? 1.14 : 1.28;
  const rateMult = ward.level === 1 ? 1 : ward.level === 2 ? 0.88 : 0.76;
  return {
    damage: Math.round(bp.baseDamage * dmgMult),
    range: Math.round(bp.baseRange * rangeMult),
    fireRateMs: Math.round(bp.fireRateMs * rateMult),
  };
}

export function getWardSellValue(ward: PlacedWard): number {
  const bp = WARD_BLUEPRINTS[ward.kind];
  let invested = bp.baseCost;
  if (ward.level >= 2) invested += bp.upgradeCosts[0];
  if (ward.level >= 3) invested += bp.upgradeCosts[1];
  return Math.round(invested * 0.75);
}

export function partitionFindingsIntoWaves(findings: UndeadFinding[]): WaveDefinition[] {
  const wave1: UndeadFinding[] = [];
  const wave2: UndeadFinding[] = [];
  const wave3: UndeadFinding[] = [];

  findings.forEach((f, idx) => {
    if (f.archetype === 'frankenstein-monster') {
      wave3.push(f);
    } else if (f.archetype === 'phantom-dependency' || idx % 3 === 1) {
      wave2.push(f);
    } else {
      wave1.push(f);
    }
  });

  // Guarantee non-empty wave distribution when findings exist
  if (findings.length > 0 && wave1.length === 0) {
    const donor = wave2.length > 0 ? wave2 : wave3;
    if (donor.length > 0) wave1.push(donor.shift()!);
  }
  if (findings.length >= 2 && wave2.length === 0) {
    const donor = wave1.length > 1 ? wave1 : wave3;
    if (donor.length > 1) wave2.push(donor.pop()!);
  }
  if (findings.length >= 3 && wave3.length === 0) {
    const donor = wave2.length > 1 ? wave2 : wave1;
    if (donor.length > 1) wave3.push(donor.pop()!);
  }

  return [
    {
      waveNumber: 1,
      title: 'Wave I — Dead Code Vanguard',
      subtitle: 'Zombie Exports & Fossil Relics emerge from the outer crypts',
      findings: wave1,
    },
    {
      waveNumber: 2,
      title: 'Wave II — Phantom Dependency Siege',
      subtitle: 'Fast-phasing Wraiths surge along both cobblestone lanes',
      findings: wave2,
    },
    {
      waveNumber: 3,
      title: 'Wave III — Frankenstein Reckoning',
      subtitle: 'High-complexity Abomination Bosses march on the main Altar',
      findings: wave3,
    },
  ];
}

function createEnemyFromFinding(finding: UndeadFinding, seq: number, stageTheme: StageThemeId): RaidEnemy {
  const laneCount = STAGE_CONFIGS[stageTheme].lanes.length;
  const lane = seq % laneCount;
  const startPos = sampleLanePosition(stageTheme, lane, 0);
  const isBoss = finding.archetype === 'frankenstein-monster';
  const complexityBoost = (finding.complexity ?? 1) * 14;

  const baseHpByArchetype: Record<UndeadArchetype, number> = {
    'zombie-export': 85,
    'phantom-dependency': 68,
    'frankenstein-monster': 210 + complexityBoost,
    'fossil-ritual': 115,
  };

  const speedByArchetype: Record<UndeadArchetype, number> = {
    'zombie-export': 0.056,
    'phantom-dependency': 0.082,
    'frankenstein-monster': 0.036,
    'fossil-ritual': 0.048,
  };

  const rewardByArchetype: Record<UndeadArchetype, number> = {
    'zombie-export': 28,
    'phantom-dependency': 34,
    'frankenstein-monster': 75,
    'fossil-ritual': 32,
  };

  const maxHp = baseHpByArchetype[finding.archetype];
  return {
    id: `enemy-${seq}-${finding.id}`,
    finding,
    lane,
    pathProgress: 0,
    x: startPos.x,
    y: startPos.y,
    hp: maxHp,
    maxHp,
    speed: speedByArchetype[finding.archetype],
    manaReward: rewardByArchetype[finding.archetype],
    sanctuaryDamage: isBoss ? 25 : 10,
    isBoss,
    frozenMs: 0,
    slowedMs: 0,
    hitFlashMs: 0,
    alive: true,
    reachedAltar: false,
  };
}

export function createInitialRaidState(
  findings: UndeadFinding[],
  stageTheme: StageThemeId = 'initiate',
): RaidState {
  const cfg = STAGE_CONFIGS[stageTheme];
  const waves = partitionFindingsIntoWaves(findings);
  const slots: WardSlot[] = cfg.slots.map((c) => ({
    id: c.id,
    x: c.x,
    y: c.y,
    ward: null,
  }));
  const pumpkins: HarvestPumpkin[] = cfg.pumpkins.map((p) => ({
    id: p.id,
    x: p.x,
    y: p.y,
    ready: true,
    cooldownMs: 0,
  }));

  return {
    stageTheme,
    phase: findings.length === 0 ? 'victory' : 'prep',
    currentWave: 1,
    waves,
    spawnQueue: [],
    spawnTimerMs: 0,
    mana: cfg.startingMana,
    sanctuaryHp: MAX_SANCTUARY_HP,
    maxSanctuaryHp: MAX_SANCTUARY_HP,
    score: 0,
    combo: 0,
    comboTimerMs: 0,
    slots,
    pumpkins,
    lightningFlashMs: 0,
    lightningTimerMs: stageTheme === 'nightmare' ? 7500 : 14000,
    enemies: [],
    projectiles: [],
    floatingTexts: [],
    particles: [],
    spells: {
      freezeCooldownMs: 0,
      chainCooldownMs: 0,
      novaCharge: 35,
    },
    exorcisedFindingIds: [],
    breachedFindingIds: [],
    selectedSlotId: null,
    selectedEnemyId: null,
    screenShakeMs: 0,
    hitStopMs: 0,
    elapsedMs: 0,
    nextEntitySeq: 1,
    pendingEvents: [],
  };
}

export function startNextWave(state: RaidState): RaidState {
  if (state.phase === 'active' || state.phase === 'victory' || state.phase === 'defeat') {
    return state;
  }

  let nextWaveNum: 1 | 2 | 3 = state.currentWave;
  if (state.phase === 'wave-clear') {
    if (state.currentWave === 1) nextWaveNum = 2;
    else if (state.currentWave === 2) nextWaveNum = 3;
    else return { ...state, phase: 'victory' };
  }

  // Skip empty waves deterministically
  let waveDef = state.waves[nextWaveNum - 1];
  while (waveDef && waveDef.findings.length === 0 && nextWaveNum < 3) {
    nextWaveNum = (nextWaveNum + 1) as 1 | 2 | 3;
    waveDef = state.waves[nextWaveNum - 1];
  }

  if (!waveDef || waveDef.findings.length === 0) {
    return { ...state, phase: 'victory', pendingEvents: [...state.pendingEvents, { type: 'victory' }] };
  }

  return {
    ...state,
    phase: 'active',
    currentWave: nextWaveNum,
    spawnQueue: [...waveDef.findings],
    spawnTimerMs: 120,
    pendingEvents: [...state.pendingEvents, { type: 'wave-started' }],
  };
}

export function buildWard(state: RaidState, slotId: string, kind: WardKind): RaidState {
  const bp = WARD_BLUEPRINTS[kind];
  if (state.mana < bp.baseCost) return state;

  const slotIdx = state.slots.findIndex((s) => s.id === slotId);
  if (slotIdx === -1 || state.slots[slotIdx].ward !== null) return state;

  const slot = state.slots[slotIdx];
  const newWard: PlacedWard = {
    id: `ward-${state.nextEntitySeq}`,
    slotId,
    kind,
    level: 1,
    x: slot.x,
    y: slot.y,
    cooldownMs: 0,
    priority: 'first',
    kills: 0,
    totalDamage: 0,
    recoil: 0,
  };

  const nextSlots = state.slots.map((s, i) => (i === slotIdx ? { ...s, ward: newWard } : s));
  return {
    ...state,
    mana: state.mana - bp.baseCost,
    slots: nextSlots,
    selectedSlotId: slotId,
    nextEntitySeq: state.nextEntitySeq + 1,
    pendingEvents: [...state.pendingEvents, { type: 'ward-built', wardKind: kind, x: slot.x, y: slot.y }],
  };
}

export function upgradeWard(state: RaidState, slotId: string): RaidState {
  const slotIdx = state.slots.findIndex((s) => s.id === slotId);
  if (slotIdx === -1) return state;
  const ward = state.slots[slotIdx].ward;
  if (!ward || ward.level >= 3) return state;

  const cost = WARD_BLUEPRINTS[ward.kind].upgradeCosts[ward.level - 1];
  if (state.mana < cost) return state;

  const upgraded: PlacedWard = {
    ...ward,
    level: (ward.level + 1) as 2 | 3,
  };
  const nextSlots = state.slots.map((s, i) => (i === slotIdx ? { ...s, ward: upgraded } : s));
  return {
    ...state,
    mana: state.mana - cost,
    slots: nextSlots,
    pendingEvents: [...state.pendingEvents, { type: 'ward-upgraded', wardKind: ward.kind, x: ward.x, y: ward.y }],
  };
}

export function sellWard(state: RaidState, slotId: string): RaidState {
  const slotIdx = state.slots.findIndex((s) => s.id === slotId);
  if (slotIdx === -1) return state;
  const ward = state.slots[slotIdx].ward;
  if (!ward) return state;

  const refund = getWardSellValue(ward);
  const nextSlots = state.slots.map((s, i) => (i === slotIdx ? { ...s, ward: null } : s));
  return {
    ...state,
    mana: state.mana + refund,
    slots: nextSlots,
    selectedSlotId: null,
    pendingEvents: [...state.pendingEvents, { type: 'ward-sold', wardKind: ward.kind, x: ward.x, y: ward.y }],
  };
}

export function setWardPriority(state: RaidState, slotId: string, priority: TargetPriority): RaidState {
  const nextSlots = state.slots.map((s) =>
    s.id === slotId && s.ward ? { ...s, ward: { ...s.ward, priority } } : s,
  );
  return { ...state, slots: nextSlots };
}

function applyDamageToEnemy(
  state: RaidState,
  enemyId: string,
  damage: number,
  color: string,
  isCrit: boolean,
  sourceWardSlotId?: string,
): RaidState {
  let seq = state.nextEntitySeq;
  let mana = state.mana;
  let score = state.score;
  let combo = state.combo;
  let comboTimerMs = state.comboTimerMs;
  let novaCharge = state.spells.novaCharge;
  let hitStopMs = state.hitStopMs;
  let screenShakeMs = state.screenShakeMs;
  const exorcisedFindingIds = [...state.exorcisedFindingIds];
  const pendingEvents = [...state.pendingEvents];
  const floatingTexts = [...state.floatingTexts];
  const particles = [...state.particles];
  let slots = state.slots;

  const enemies = state.enemies.map((enemy) => {
    if (enemy.id !== enemyId || !enemy.alive) return enemy;
    const nextHp = Math.max(0, enemy.hp - damage);
    const killed = nextHp <= 0;

    floatingTexts.push({
      id: `ft-${seq++}`,
      x: enemy.x + ((seq % 3) - 1) * 10,
      y: enemy.y - 26,
      text: isCrit ? `${damage}!` : `${damage}`,
      color: isCrit ? '#FDE047' : color,
      lifeMs: 680,
      maxLifeMs: 680,
      isCrit,
    });

    if (killed) {
      mana += enemy.manaReward;
      combo += 1;
      comboTimerMs = 4500;
      score += Math.round((enemy.isBoss ? 500 : 120) * (1 + combo * 0.12));
      novaCharge = Math.min(100, novaCharge + (enemy.isBoss ? 35 : 14));
      hitStopMs = Math.max(hitStopMs, enemy.isBoss ? 55 : 28);
      if (enemy.isBoss) screenShakeMs = Math.max(screenShakeMs, 260);
      if (!exorcisedFindingIds.includes(enemy.finding.id)) {
        exorcisedFindingIds.push(enemy.finding.id);
      }
      pendingEvents.push({
        type: 'exorcised',
        findingId: enemy.finding.id,
        isCrit,
        x: enemy.x,
        y: enemy.y,
      });

      for (let i = 0; i < (enemy.isBoss ? 18 : 10); i++) {
        const angle = (Math.PI * 2 * i) / (enemy.isBoss ? 18 : 10);
        const speed = 55 + (i % 4) * 32;
        particles.push({
          id: `pt-${seq++}`,
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          size: enemy.isBoss ? 5 : 3.5,
          lifeMs: 520,
          maxLifeMs: 520,
        });
      }

      if (sourceWardSlotId) {
        slots = slots.map((s) =>
          s.id === sourceWardSlotId && s.ward
            ? {
                ...s,
                ward: {
                  ...s.ward,
                  kills: s.ward.kills + 1,
                  totalDamage: s.ward.totalDamage + damage,
                },
              }
            : s,
        );
      }
    } else if (sourceWardSlotId) {
      slots = slots.map((s) =>
        s.id === sourceWardSlotId && s.ward
          ? { ...s, ward: { ...s.ward, totalDamage: s.ward.totalDamage + damage } }
          : s,
      );
    }

    return {
      ...enemy,
      hp: nextHp,
      alive: !killed,
      hitFlashMs: 130,
    };
  });

  return {
    ...state,
    mana,
    score,
    combo,
    comboTimerMs,
    hitStopMs,
    screenShakeMs,
    slots,
    enemies,
    exorcisedFindingIds,
    floatingTexts: floatingTexts.slice(-28),
    particles: particles.slice(-80),
    spells: { ...state.spells, novaCharge },
    nextEntitySeq: seq,
    pendingEvents,
  };
}

export function fireManualStake(state: RaidState, enemyId: string): RaidState {
  const target = state.enemies.find((e) => e.id === enemyId && e.alive);
  if (!target) return state;

  let next: RaidState = {
    ...state,
    selectedEnemyId: enemyId,
    projectiles: [
      ...state.projectiles,
      {
        id: `proj-${state.nextEntitySeq}`,
        kind: 'stake' as const,
        fromX: ALTAR_POS.x,
        fromY: ALTAR_POS.y,
        toX: target.x,
        toY: target.y,
        progress: 0,
        color: '#E2E8F0',
        isCrit: false,
      },
    ],
    nextEntitySeq: state.nextEntitySeq + 1,
    pendingEvents: [...state.pendingEvents, { type: 'stake-fired' as const, x: target.x, y: target.y }],
  };

  next = applyDamageToEnemy(next, enemyId, MANUAL_STAKE_DAMAGE, '#E2E8F0', false);
  return next;
}

export function castSpell(state: RaidState, spell: SpellKind): RaidState {
  const living = state.enemies.filter((e) => e.alive);
  if (living.length === 0) return state;

  if (spell === 'freeze' && state.spells.freezeCooldownMs <= 0) {
    return {
      ...state,
      enemies: state.enemies.map((e) => (e.alive ? { ...e, frozenMs: Math.max(e.frozenMs, 3200) } : e)),
      spells: { ...state.spells, freezeCooldownMs: 12000 },
      screenShakeMs: Math.max(state.screenShakeMs, 110),
      pendingEvents: [...state.pendingEvents, { type: 'spell-cast', spellKind: 'freeze' }],
    };
  }

  if (spell === 'chain' && state.spells.chainCooldownMs <= 0) {
    let next: RaidState = {
      ...state,
      spells: { ...state.spells, chainCooldownMs: 15000 },
      screenShakeMs: Math.max(state.screenShakeMs, 150),
      pendingEvents: [...state.pendingEvents, { type: 'spell-cast', spellKind: 'chain' }],
    };
    const targets = [...living].sort((a, b) => b.pathProgress - a.pathProgress).slice(0, 6);
    for (const t of targets) {
      const bonus = t.finding.archetype === 'zombie-export' ? 90 : 52;
      next = applyDamageToEnemy(next, t.id, bonus, '#2AF598', t.finding.archetype === 'zombie-export');
    }
    return next;
  }

  if (spell === 'nova' && state.spells.novaCharge >= 100) {
    let next: RaidState = {
      ...state,
      spells: { ...state.spells, novaCharge: 0 },
      screenShakeMs: 360,
      hitStopMs: 65,
      pendingEvents: [...state.pendingEvents, { type: 'spell-cast', spellKind: 'nova' }],
    };
    for (const t of living) {
      next = applyDamageToEnemy(next, t.id, 135, '#FDE047', true);
    }
    return next;
  }

  return state;
}

function pickTarget(ward: PlacedWard, enemies: RaidEnemy[], range: number): RaidEnemy | null {
  const inRange = enemies.filter((e) => {
    if (!e.alive) return false;
    const dx = e.x - ward.x;
    const dy = e.y - ward.y;
    return Math.hypot(dx, dy) <= range;
  });
  if (inRange.length === 0) return null;

  if (ward.priority === 'strongest') {
    return inRange.sort((a, b) => b.hp - a.hp)[0];
  }
  if (ward.priority === 'weakest') {
    return inRange.sort((a, b) => a.hp - b.hp)[0];
  }
  return inRange.sort((a, b) => b.pathProgress - a.pathProgress)[0];
}

export function harvestPumpkin(state: RaidState, pumpkinId: string): RaidState {
  const idx = state.pumpkins.findIndex((p) => p.id === pumpkinId && p.ready);
  if (idx === -1) return state;
  const p = state.pumpkins[idx];
  const nextPumpkins = state.pumpkins.map((pk, i) =>
    i === idx ? { ...pk, ready: false, cooldownMs: 14000 } : pk,
  );
  return {
    ...state,
    mana: state.mana + 20,
    pumpkins: nextPumpkins,
    floatingTexts: [
      ...state.floatingTexts,
      {
        id: `ft-${state.nextEntitySeq}`,
        x: p.x,
        y: p.y - 24,
        text: '+20✦',
        color: '#FFB703',
        lifeMs: 900,
        maxLifeMs: 900,
        isCrit: true,
      },
    ],
    nextEntitySeq: state.nextEntitySeq + 1,
    pendingEvents: [...state.pendingEvents, { type: 'ward-upgraded', x: p.x, y: p.y }],
  };
}

// ─── Wave Progress Helper (Task 3) ──────────────────────────────────────────

export interface WaveProgress {
  /** Number of enemies still alive or not yet spawned in the current wave. */
  remainingInWave: number;
  /** Total enemies belonging to the current wave (spawned + queued + alive). */
  totalInWave: number;
  /** True if at least one alive enemy is a frankenstein-monster boss. */
  bossAlive: boolean;
}

/**
 * Returns wave-progress telemetry for the active raid state.
 * Counts enemies that belong to the current wave across three buckets:
 *   1. still in spawnQueue (not yet on the battlefield)
 *   2. alive on the battlefield
 * Dead enemies (reached altar or killed) are excluded from remaining.
 */
export function getWaveProgress(state: RaidState): WaveProgress {
  const waveDef = state.waves[state.currentWave - 1];
  const totalInWave = waveDef ? waveDef.findings.length : 0;

  // Enemies on the battlefield that belong to the current wave's findings
  const waveFindingIds = new Set(waveDef ? waveDef.findings.map((f) => f.id) : []);

  const aliveInWave = state.enemies.filter(
    (e) => e.alive && waveFindingIds.has(e.finding.id),
  ).length;
  const inQueue = state.spawnQueue.filter((f) => waveFindingIds.has(f.id)).length;
  const remainingInWave = aliveInWave + inQueue;

  const bossAlive = state.enemies.some(
    (e) => e.alive && e.isBoss && waveFindingIds.has(e.finding.id),
  );

  return { remainingInWave, totalInWave, bossAlive };
}

export function stepRaidTick(inputState: RaidState, rawDtMs: number): RaidState {
  const dtMs = Math.max(0, Math.min(100, rawDtMs));
  const nextLightningTimer = inputState.lightningTimerMs - dtMs;
  const triggerLightning = nextLightningTimer <= 0;
  const nextPumpkins = inputState.pumpkins.map((pk) => {
    if (pk.ready) return pk;
    const rem = Math.max(0, pk.cooldownMs - dtMs);
    return { ...pk, cooldownMs: rem, ready: rem === 0 };
  });

  let state: RaidState = {
    ...inputState,
    elapsedMs: inputState.elapsedMs + dtMs,
    screenShakeMs: Math.max(0, inputState.screenShakeMs - dtMs),
    hitStopMs: Math.max(0, inputState.hitStopMs - dtMs),
    comboTimerMs: Math.max(0, inputState.comboTimerMs - dtMs),
    combo: inputState.comboTimerMs - dtMs <= 0 ? 0 : inputState.combo,
    pumpkins: nextPumpkins,
    lightningFlashMs: triggerLightning ? 260 : Math.max(0, inputState.lightningFlashMs - dtMs),
    lightningTimerMs: triggerLightning
      ? inputState.stageTheme === 'nightmare'
        ? 11000
        : 18000
      : nextLightningTimer,
    spells: {
      ...inputState.spells,
      freezeCooldownMs: Math.max(0, inputState.spells.freezeCooldownMs - dtMs),
      chainCooldownMs: Math.max(0, inputState.spells.chainCooldownMs - dtMs),
    },
    pendingEvents: [],
  };

  // Advance visual particles, projectiles, floating texts even during hit-stop
  const dtSec = dtMs / 1000;
  state.projectiles = state.projectiles
    .map((p) => ({ ...p, progress: p.progress + dtSec * 6.5 }))
    .filter((p) => p.progress < 1);
  state.floatingTexts = state.floatingTexts
    .map((ft) => ({ ...ft, y: ft.y - dtSec * 36, lifeMs: ft.lifeMs - dtMs }))
    .filter((ft) => ft.lifeMs > 0);
  state.particles = state.particles
    .map((pt) => ({
      ...pt,
      x: pt.x + pt.vx * dtSec,
      y: pt.y + pt.vy * dtSec,
      lifeMs: pt.lifeMs - dtMs,
    }))
    .filter((pt) => pt.lifeMs > 0);

  if (state.phase !== 'active' || state.hitStopMs > 0) {
    return state;
  }

  // 1. Spawn enemies from queue
  let spawnTimerMs = state.spawnTimerMs - dtMs;
  const spawnQueue = [...state.spawnQueue];
  const spawnedEnemies = [...state.enemies];
  let seq = state.nextEntitySeq;

  if (spawnQueue.length > 0 && spawnTimerMs <= 0) {
    const nextFinding = spawnQueue.shift()!;
    spawnedEnemies.push(createEnemyFromFinding(nextFinding, seq++, state.stageTheme));
    spawnTimerMs = nextFinding.archetype === 'frankenstein-monster' ? 1800 : 950;
  }

  state = {
    ...state,
    spawnQueue,
    spawnTimerMs,
    enemies: spawnedEnemies,
    nextEntitySeq: seq,
  };

  // 2. Move living enemies along their lanes
  let sanctuaryHp = state.sanctuaryHp;
  const breachedFindingIds = [...state.breachedFindingIds];
  const moveEvents = [...state.pendingEvents];

  state.enemies = state.enemies.map((e) => {
    if (!e.alive) return e;
    const frozenMs = Math.max(0, e.frozenMs - dtMs);
    const slowedMs = Math.max(0, e.slowedMs - dtMs);
    const hitFlashMs = Math.max(0, e.hitFlashMs - dtMs);

    // Veteran Stage Exclusive Mechanic: Spectral Rift Warp accelerates foes near center nexus!
    const riftBoost =
      state.stageTheme === 'veteran' && e.pathProgress > 0.34 && e.pathProgress < 0.56 && frozenMs <= 0 && slowedMs <= 0
        ? 1.45
        : 1.0;
    const speedFactor = (frozenMs > 0 ? 0.08 : slowedMs > 0 ? 0.52 : 1.0) * riftBoost;
    const nextProgress = e.pathProgress + e.speed * speedFactor * dtSec;
    if (nextProgress >= 1) {
      sanctuaryHp = Math.max(0, sanctuaryHp - e.sanctuaryDamage);
      if (!breachedFindingIds.includes(e.finding.id)) {
        breachedFindingIds.push(e.finding.id);
      }
      moveEvents.push({ type: 'altar-hit', findingId: e.finding.id, x: ALTAR_POS.x, y: ALTAR_POS.y });
      return {
        ...e,
        pathProgress: 1,
        x: ALTAR_POS.x,
        y: ALTAR_POS.y,
        alive: false,
        reachedAltar: true,
        frozenMs,
        slowedMs,
        hitFlashMs,
      };
    }

    const pos = sampleLanePosition(state.stageTheme, e.lane, nextProgress);
    return {
      ...e,
      pathProgress: nextProgress,
      x: pos.x,
      y: pos.y,
      frozenMs,
      slowedMs,
      hitFlashMs,
    };
  });

  state = {
    ...state,
    sanctuaryHp,
    breachedFindingIds,
    screenShakeMs:
      sanctuaryHp < inputState.sanctuaryHp ? Math.max(state.screenShakeMs, 240) : state.screenShakeMs,
    pendingEvents: moveEvents,
  };

  if (state.sanctuaryHp <= 0) {
    return {
      ...state,
      phase: 'defeat',
      pendingEvents: [...state.pendingEvents, { type: 'defeat' }],
    };
  }

  // 3. Fire Sanctified Wards
  for (let i = 0; i < state.slots.length; i++) {
    const slot = state.slots[i];
    if (!slot.ward) continue;

    const ward = slot.ward;
    const nextCooldown = Math.max(0, ward.cooldownMs - dtMs);
    const nextRecoil = Math.max(0, ward.recoil - dtSec * 4.2);

    if (nextCooldown > 0) {
      state.slots = state.slots.map((s, idx) =>
        idx === i && s.ward ? { ...s, ward: { ...s.ward, cooldownMs: nextCooldown, recoil: nextRecoil } } : s,
      );
      continue;
    }

    const stats = getWardStats(ward);
    const target = pickTarget(ward, state.enemies, stats.range);
    if (!target) {
      state.slots = state.slots.map((s, idx) =>
        idx === i && s.ward ? { ...s, ward: { ...s.ward, cooldownMs: 0, recoil: nextRecoil } } : s,
      );
      continue;
    }

    const bp = WARD_BLUEPRINTS[ward.kind];
    const mult = getDamageMultiplier(ward.kind, target.finding.archetype);
    const dmg = Math.round(stats.damage * mult);
    const isCrit = mult > 1.0;

    state = {
      ...state,
      slots: state.slots.map((s, idx) =>
        idx === i && s.ward
          ? { ...s, ward: { ...s.ward, cooldownMs: stats.fireRateMs, recoil: 1 } }
          : s,
      ),
      projectiles: [
        ...state.projectiles,
        {
          id: `proj-${state.nextEntitySeq}`,
          kind: ward.kind,
          fromX: ward.x,
          fromY: ward.y - 18,
          toX: target.x,
          toY: target.y,
          progress: 0,
          color: bp.accentColor,
          isCrit,
        },
      ],
      nextEntitySeq: state.nextEntitySeq + 1,
      pendingEvents: [
        ...state.pendingEvents,
        { type: 'ward-fired', wardKind: ward.kind, isCrit, x: ward.x, y: ward.y },
      ],
    };

    state = applyDamageToEnemy(state, target.id, dmg, bp.accentColor, isCrit, slot.id);

    // Special ward effects: Lantern AoE slow + splash, Tesla chain lightning
    if (ward.kind === 'lantern' && bp.splashRadius) {
      const splashTargets = state.enemies.filter(
        (e) => e.alive && e.id !== target.id && Math.hypot(e.x - target.x, e.y - target.y) <= bp.splashRadius!,
      );
      state.enemies = state.enemies.map((e) =>
        e.alive && Math.hypot(e.x - target.x, e.y - target.y) <= bp.splashRadius!
          ? { ...e, slowedMs: Math.max(e.slowedMs, 2400) }
          : e,
      );
      for (const st of splashTargets) {
        state = applyDamageToEnemy(state, st.id, Math.round(dmg * 0.55), bp.accentColor, false, slot.id);
      }
    } else if (ward.kind === 'tesla' && bp.chainCount) {
      const chainTargets = state.enemies
        .filter((e) => e.alive && e.id !== target.id && Math.hypot(e.x - target.x, e.y - target.y) <= 135)
        .slice(0, bp.chainCount - 1);
      for (const ct of chainTargets) {
        state = applyDamageToEnemy(state, ct.id, Math.round(dmg * 0.65), bp.accentColor, false, slot.id);
      }
    }
  }

  // 4. Check wave clear / victory
  const remainingAlive = state.enemies.some((e) => e.alive);
  if (state.spawnQueue.length === 0 && !remainingAlive) {
    const hasMoreWaves = state.waves
      .slice(state.currentWave)
      .some((w) => w.findings.length > 0);
    if (!hasMoreWaves) {
      return {
        ...state,
        phase: 'victory',
        mana: state.mana + 120,
        pendingEvents: [...state.pendingEvents, { type: 'victory' }],
      };
    }
    return {
      ...state,
      phase: 'wave-clear',
      mana: state.mana + 95,
      pendingEvents: [...state.pendingEvents, { type: 'wave-cleared' }],
    };
  }

  return state;
}
