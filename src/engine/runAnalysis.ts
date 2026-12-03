import type { RepoFile, AnalysisResult } from '../types/necro';
import { analyzeRepository } from './astAnalyzer';

export function runAnalysis(
  repoName: string,
  files: RepoFile[]
): Promise<AnalysisResult> {
  return new Promise((resolve, reject) => {
    if (typeof Worker === 'undefined') {
      // Synchronous fallback for environments without Worker support (e.g. Vitest/Node)
      try {
        resolve(analyzeRepository(repoName, files));
      } catch (err) {
        reject(err);
      }
      return;
    }

    let worker: Worker;
    try {
      worker = new Worker(new URL('../workers/astWorker.ts', import.meta.url), {
        type: 'module',
      });
    } catch {
      // Worker construction failed — fall back to sync
      try {
        resolve(analyzeRepository(repoName, files));
      } catch (err) {
        reject(err);
      }
      return;
    }

    worker.onmessage = (event) => {
      worker.terminate();
      const data = event.data as { type: string; result?: AnalysisResult; message?: string };
      if (data.type === 'result' && data.result) {
        resolve(data.result);
      } else {
        reject(new Error(data.message ?? 'Worker returned unknown response'));
      }
    };

    worker.onerror = (err) => {
      worker.terminate();
      reject(new Error(err.message));
    };

    worker.postMessage({ repoName, files });
  });
}
