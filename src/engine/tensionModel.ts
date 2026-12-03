import type { UndeadFinding, UndeadArchetype, HealthMetrics } from '../types/necro';

const ARCHETYPE_WEIGHTS: Record<UndeadArchetype, number> = {
  'zombie-export': 1.0,
  'phantom-dependency': 1.2,
  'frankenstein-monster': 1.8,
  'fossil-ritual': 0.5,
};

export function computeAudioTension(
  totalFiles: number,
  activeFindings: UndeadFinding[]
): number {
  if (activeFindings.length === 0) return 0;
  const weighted = activeFindings.reduce(
    (sum, f) => sum + ARCHETYPE_WEIGHTS[f.archetype],
    0
  );
  const scale = Math.max(1, totalFiles) * 2.2;
  return Math.min(1, Math.max(0, 1 - Math.exp(-weighted / scale)));
}

export function computeHealthMetrics(
  totalFiles: number,
  activeFindings: UndeadFinding[]
): HealthMetrics {
  const tension = computeAudioTension(totalFiles, activeFindings);
  const purityScore = Math.round((1 - tension) * 100);
  let grade: HealthMetrics['grade'];
  if (purityScore === 100) grade = 'S';
  else if (purityScore >= 85) grade = 'A';
  else if (purityScore >= 70) grade = 'B';
  else if (purityScore >= 55) grade = 'C';
  else if (purityScore >= 40) grade = 'D';
  else grade = 'F';
  return { tension, purityScore, grade };
}
