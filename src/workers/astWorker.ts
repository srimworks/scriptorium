import type { RepoFile, AnalysisResult } from '../types/necro';
import { analyzeRepository } from '../engine/astAnalyzer';

export interface WorkerRequest {
  repoName: string;
  files: RepoFile[];
}

export type WorkerResponse =
  | { type: 'result'; result: AnalysisResult }
  | { type: 'error'; message: string };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  try {
    const { repoName, files } = event.data;
    const result = analyzeRepository(repoName, files);
    const response: WorkerResponse = { type: 'result', result };
    self.postMessage(response);
  } catch (err) {
    const response: WorkerResponse = {
      type: 'error',
      message: err instanceof Error ? err.message : String(err),
    };
    self.postMessage(response);
  }
};
