import type { RepoFile } from '../types/necro';

const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx']);
const MAX_FILES = 200;
const MAX_FILE_SIZE = 200_000; // 200 KB

function isSourceFile(path: string): boolean {
  const ext = path.slice(path.lastIndexOf('.'));
  return SOURCE_EXTENSIONS.has(ext) || path.endsWith('package.json');
}

function parseOwnerRepo(input: string): { owner: string; repo: string } | null {
  const trimmed = input.trim();
  // Full URL: https://github.com/owner/repo
  const urlMatch = trimmed.match(/github\.com\/([^/\s]+)\/([^/\s]+)/);
  if (urlMatch) return { owner: urlMatch[1], repo: urlMatch[2].replace(/\.git$/, '') };
  // owner/repo shorthand
  const shortMatch = trimmed.match(/^([^/\s]+)\/([^/\s]+)$/);
  if (shortMatch) return { owner: shortMatch[1], repo: shortMatch[2] };
  return null;
}

export interface FetchResult {
  files: RepoFile[];
  rateLimited: boolean;
  error?: string;
}

export async function fetchGitHubRepo(input: string): Promise<FetchResult> {
  const parsed = parseOwnerRepo(input);
  if (!parsed) {
    return { files: [], rateLimited: false, error: `Could not parse repository identifier: "${input}"` };
  }

  const { owner, repo } = parsed;

  // Fetch the default branch's tree (recursive)
  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  let treeRes: Response;
  try {
    treeRes = await fetch(treeUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });
  } catch (err) {
    return {
      files: [],
      rateLimited: false,
      error: `Network error fetching ${owner}/${repo}: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (treeRes.status === 403 || treeRes.status === 429) {
    return { files: [], rateLimited: true, error: 'GitHub API rate limit reached. Try again later or use a bundled sample.' };
  }
  if (!treeRes.ok) {
    return {
      files: [],
      rateLimited: false,
      error: `GitHub API returned ${treeRes.status} for ${owner}/${repo}. Check that the repository is public.`,
    };
  }

  type TreeItem = { path: string; type: string; size?: number };
  const treeData = await treeRes.json() as { tree: TreeItem[]; truncated?: boolean };
  const sourceItems = treeData.tree
    .filter(item => item.type === 'blob' && isSourceFile(item.path) && (item.size ?? 0) < MAX_FILE_SIZE)
    .slice(0, MAX_FILES);

  if (sourceItems.length === 0) {
    return { files: [], rateLimited: false, error: `No TypeScript/JavaScript source files found in ${owner}/${repo}.` };
  }

  // Fetch raw content for each file
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/`;
  const fetched = await Promise.allSettled(
    sourceItems.map(async (item): Promise<RepoFile> => {
      const res = await fetch(rawBase + item.path);
      if (!res.ok) throw new Error(`Failed to fetch ${item.path}`);
      const content = await res.text();
      return { path: item.path, content };
    })
  );

  const files: RepoFile[] = [];
  for (const r of fetched) {
    if (r.status === 'fulfilled') files.push(r.value);
  }

  return { files, rateLimited: false };
}

export async function readLocalFiles(fileList: FileList): Promise<RepoFile[]> {
  const results: RepoFile[] = [];
  const readFile = (file: File): Promise<RepoFile> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({ path: file.name, content: reader.result as string });
      reader.onerror = reject;
      reader.readAsText(file);
    });

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (!file) continue;
    if (!isSourceFile(file.name)) continue;
    try {
      results.push(await readFile(file));
    } catch {
      // skip unreadable files
    }
  }
  return results;
}
