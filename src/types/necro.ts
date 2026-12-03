export type UndeadArchetype =
  | 'zombie-export'
  | 'phantom-dependency'
  | 'frankenstein-monster'
  | 'fossil-ritual';

export interface RepoFile {
  path: string;
  content: string;
}

export interface UndeadFinding {
  id: string;
  archetype: UndeadArchetype;
  filePath: string;
  symbolName: string;
  startLine: number;
  endLine: number;
  snippet: string;
  reason: string;
  complexity?: number;
  patchable: boolean;
}

export interface FileNodeSummary {
  path: string;
  directory: string;
  imports: string[];
  findingCount: number;
}

export interface AnalysisResult {
  repoName: string;
  totalFiles: number;
  totalLines: number;
  files: FileNodeSummary[];
  findings: UndeadFinding[];
}

export interface HealthMetrics {
  tension: number;      // [0, 1]
  purityScore: number;  // 0..100 integer
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}
