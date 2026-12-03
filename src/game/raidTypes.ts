import type { UndeadArchetype, UndeadFinding } from '../types/necro';

export type WardKind = 'treeshake' | 'ballista' | 'tesla' | 'lantern';
export type TargetPriority = 'first' | 'strongest' | 'weakest';
export type SpellKind = 'freeze' | 'chain' | 'nova';
export type StageThemeId = 'initiate' | 'veteran' | 'nightmare';

export interface HarvestPumpkin {
  id: string;
  x: number;
  y: number;
  ready: boolean;
  cooldownMs: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface WardBlueprint {
  kind: WardKind;
  name: string;
  subtitle: string;
  hotkey: '1' | '2' | '3' | '4';
  counterArchetype: UndeadArchetype;
  baseCost: number;
  upgradeCosts: [number, number]; // Lv1->Lv2, Lv2->Lv3
  baseDamage: number;
  baseRange: number;
  fireRateMs: number;
  slowFactor?: number;
  splashRadius?: number;
  chainCount?: number;
  accentColor: string;
  spriteKey: string;
}

export interface WardSlot {
  id: string;
  x: number;
  y: number;
  ward: PlacedWard | null;
}

export interface PlacedWard {
  id: string;
  slotId: string;
  kind: WardKind;
  level: 1 | 2 | 3;
  x: number;
  y: number;
  cooldownMs: number;
  priority: TargetPriority;
  kills: number;
  totalDamage: number;
  recoil: number; // 0..1 visual animation recoil
}

export interface RaidEnemy {
  id: string;
  finding: UndeadFinding;
  lane: number;
  pathProgress: number; // 0..1 along spline
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number; // progress units per second
  manaReward: number;
  sanctuaryDamage: number;
  isBoss: boolean;
  frozenMs: number;
  slowedMs: number;
  hitFlashMs: number;
  alive: boolean;
  reachedAltar: boolean;
}

export interface Projectile {
  id: string;
  kind: WardKind | 'stake';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number; // 0..1
  color: string;
  isCrit: boolean;
}

export interface FloatingDamage {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  lifeMs: number;
  maxLifeMs: number;
  isCrit: boolean;
}

export interface ParticleBurst {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  lifeMs: number;
  maxLifeMs: number;
}

export interface WaveDefinition {
  waveNumber: 1 | 2 | 3;
  title: string;
  subtitle: string;
  findings: UndeadFinding[];
}

export interface SpellState {
  freezeCooldownMs: number;
  chainCooldownMs: number;
  novaCharge: number; // 0..100
}

export type RaidPhase = 'prep' | 'active' | 'wave-clear' | 'victory' | 'defeat';

export interface RaidEvent {
  type:
    | 'exorcised'
    | 'ward-built'
    | 'ward-upgraded'
    | 'ward-sold'
    | 'ward-fired'
    | 'stake-fired'
    | 'spell-cast'
    | 'altar-hit'
    | 'wave-started'
    | 'wave-cleared'
    | 'victory'
    | 'defeat';
  findingId?: string;
  wardKind?: WardKind;
  spellKind?: SpellKind;
  isCrit?: boolean;
  x?: number;
  y?: number;
}

export interface RaidState {
  stageTheme: StageThemeId;
  phase: RaidPhase;
  currentWave: 1 | 2 | 3;
  waves: WaveDefinition[];
  spawnQueue: UndeadFinding[];
  spawnTimerMs: number;
  mana: number;
  sanctuaryHp: number;
  maxSanctuaryHp: number;
  score: number;
  combo: number;
  comboTimerMs: number;
  slots: WardSlot[];
  pumpkins: HarvestPumpkin[];
  lightningFlashMs: number;
  lightningTimerMs: number;
  enemies: RaidEnemy[];
  projectiles: Projectile[];
  floatingTexts: FloatingDamage[];
  particles: ParticleBurst[];
  spells: SpellState;
  exorcisedFindingIds: string[];
  breachedFindingIds: string[];
  selectedSlotId: string | null;
  selectedEnemyId: string | null;
  screenShakeMs: number;
  hitStopMs: number;
  elapsedMs: number;
  nextEntitySeq: number;
  pendingEvents: RaidEvent[];
}
