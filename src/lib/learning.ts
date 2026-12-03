import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { getTomlContent } from '@/lib/content';
import type { LearningFile, LearningLibrary } from '@/types/learning';

interface EntryMetadata {
  path: string;
  anchor_suffix?: string;
  title?: string;
  title_zh?: string;
  summary?: string;
  summary_zh?: string;
  language?: string;
}

interface ModuleConfig {
  id: string;
  title: string;
  title_zh?: string;
  description?: string;
  description_zh?: string;
  directory: string;
  entries?: EntryMetadata[];
}

interface TrackConfig {
  id: string;
  title: string;
  title_zh?: string;
  description?: string;
  description_zh?: string;
  modules?: ModuleConfig[];
}

interface LibraryConfig {
  repository_url?: string;
  branch?: string;
  tracks?: TrackConfig[];
}

// Only intentionally published text files within configured learning folders.
// Never follow symlinks, scan hidden files, dependency folders or build outputs.
const allowedExtensions = new Set([
  '.md', '.markdown', '.txt', '.py', '.sh', '.bash', '.zsh',
  '.c', '.h', '.cc', '.cpp', '.cxx', '.hpp', '.cu', '.cuh',
  '.v', '.sv', '.svh', '.vhd', '.vhdl', '.tcl', '.rs', '.go',
  '.java', '.js', '.mjs', '.ts', '.tsx', '.jsx', '.cmake',
  '.toml', '.json', '.yaml', '.yml', '.ini', '.cfg',
  '.mk', '.asm', '.s', '.ptx', '.mlir', '.ll', '.csv', '.sql',
]);

const allowedNames = new Set(['Makefile', 'CMakeLists.txt', 'Dockerfile', 'README', 'LICENSE']);
const skippedDirectories = new Set([
  'node_modules', 'build', 'dist', 'out', 'target', 'vendor',
  '__pycache__', 'venv', 'env', 'site-packages',
]);
const MAX_PREVIEW_BYTES = 256 * 1024;
const MAX_LIBRARY_BODY_BYTES = 4 * 1024 * 1024;
const safeId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function localized(en: string | undefined, zh: string | undefined, isChinese: boolean) {
  return (isChinese ? zh || en : en || zh)?.trim() || undefined;
}

function getModuleRoot(directory: string): string | undefined {
  // A configured module must be strictly inside content/notes/learning/.
  if (!directory.startsWith('notes/learning/')) return undefined;
  const parts = directory.split('/');
  if (parts.some(part => !part || part === '..' || part.startsWith('.') || part.includes('\\'))) return undefined;
  let root = path.join(process.cwd(), 'content');
  try {
    if (fs.lstatSync(root).isSymbolicLink()) return undefined;
    for (const part of parts) {
      root = path.join(root, part);
      const stat = fs.lstatSync(root);
      if (stat.isSymbolicLink() || !stat.isDirectory()) return undefined;
    }
    return root;
  } catch {
    return undefined;
  }
}

function discover(root: string, relative = ''): string[] {
  const directory = path.join(root, relative);
  const entries = fs.readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    const next = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!skippedDirectories.has(entry.name)) files.push(...discover(root, next));
    } else if (entry.isFile() &&
      (allowedExtensions.has(path.extname(entry.name).toLowerCase()) || allowedNames.has(entry.name))) {
      files.push(next);
    }
  }
  return files;
}

function titleFromMarkdown(body: string) {
  // Use the first ATX heading as the default title, without changing the source.
  return body.match(/^#\s+(.+?)\s*#*\s*$/m)?.[1]?.trim();
}

function makeSourceUrl(config: LibraryConfig, directory: string, filename: string): string | undefined {
  const repo = config.repository_url?.replace(/\/+$/, '');
  if (!repo || !/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) return undefined;
  const branch = encodeURIComponent(config.branch || 'main');
  const filePath = ['content', ...directory.split('/'), ...filename.split('/')].map(encodeURIComponent).join('/');
  return `${repo}/blob/${branch}/${filePath}`;
}

export function loadLearningLibrary(locale?: string, includeBodies = true): LearningLibrary | undefined {
  // A single shared source tree; bilingual titles come from the same manifest.
  const config = getTomlContent<LibraryConfig>('learning.toml');
  if (!config?.tracks?.length) return undefined;
  const zh = locale?.toLowerCase().startsWith('zh') ?? false;
  const library: LearningLibrary = { tracks: [] };
  let remainingBytes = MAX_LIBRARY_BODY_BYTES;
  const seenTracks = new Set<string>();

  for (const track of config.tracks) {
    if (!safeId.test(track.id) || seenTracks.has(track.id)) continue;
    seenTracks.add(track.id);
    const trackData: LearningLibrary['tracks'][number] = {
      id: track.id,
      title: localized(track.title, track.title_zh, zh) || track.id,
      modules: [],
    };
    const trackDescription = localized(track.description, track.description_zh, zh);
    if (trackDescription) trackData.description = trackDescription;
    const seenModules = new Set<string>();

    for (const moduleConfig of track.modules ?? []) {
      if (!safeId.test(moduleConfig.id) || seenModules.has(moduleConfig.id)) continue;
      seenModules.add(moduleConfig.id);
      const root = getModuleRoot(moduleConfig.directory);
      if (!root) continue;
      const files: LearningFile[] = [];
      const metadata = new Map((moduleConfig.entries ?? []).map(entry => [entry.path, entry]));

      for (const relative of discover(root)) {
        const fullPath = path.join(root, relative);
        const size = fs.statSync(fullPath).size;
        const kind = /\.(?:md|markdown)$/i.test(relative) ? 'markdown' : 'source';
        const meta = metadata.get(relative);
        const sourceUrl = makeSourceUrl(config, moduleConfig.directory, relative);
        // IDs are stable across language switches and unrelated file insertions.
        const configuredSuffix = meta?.anchor_suffix;
        const suffix = configuredSuffix && /^[a-f0-9]{12}$/.test(configuredSuffix)
          ? configuredSuffix
          : createHash('sha256').update(relative).digest('hex').slice(0, 12);
        const id = `learning-${track.id}-${moduleConfig.id}-${suffix}`;
        let body: string | undefined;
        if (size <= MAX_PREVIEW_BYTES &&
            (kind === 'markdown' || (includeBodies && size <= remainingBytes))) {
          const buffer = fs.readFileSync(fullPath);
          // Ignore unexpected binary data in a file with a text extension.
          if (!buffer.includes(0)) body = buffer.toString('utf-8');
        }
        const title = localized(meta?.title, meta?.title_zh, zh)
          || (kind === 'markdown' && body ? titleFromMarkdown(body) : undefined)
          || path.basename(relative);
        const file: LearningFile = { id, path: relative, title, kind, size };
        const summary = localized(meta?.summary, meta?.summary_zh, zh);
        if (summary) file.summary = summary;
        if (meta?.language) file.language = meta.language;
        if (sourceUrl) file.sourceUrl = sourceUrl;
        if (includeBodies && body !== undefined && size <= remainingBytes) {
          file.body = body;
          remainingBytes -= size;
        }
        files.push(file);
      }
      if (!files.length) continue;
      const moduleData: LearningLibrary['tracks'][number]['modules'][number] = {
        id: moduleConfig.id,
        title: localized(moduleConfig.title, moduleConfig.title_zh, zh) || moduleConfig.id,
        files,
      };
      const description = localized(moduleConfig.description, moduleConfig.description_zh, zh);
      if (description) moduleData.description = description;
      trackData.modules.push(moduleData);
    }
    if (trackData.modules.length) library.tracks.push(trackData);
  }
  return library.tracks.length ? library : undefined;
}
