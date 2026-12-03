'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MarkdownTable from '@/components/markdown/MarkdownTable';
import {
  ArrowUpRight, ArrowLeft, ArrowRight, BookOpen, ChevronRight, Download,
  FileCode, FolderOpen, Search,
} from 'lucide-react';
import type { LearningFile, LearningLibrary, LearningModule, LearningTrack } from '@/types/learning';
import styles from './LearningNotes.module.css';

interface Props {
  library: LearningLibrary;
  zh: boolean;
}

function formatCounts(files: LearningFile[], zh: boolean) {
  const notes = files.filter(file => file.kind === 'markdown').length;
  const sources = files.length - notes;
  const parts: string[] = [];
  if (notes) parts.push(zh ? `${notes} 篇笔记` : `${notes} ${notes === 1 ? 'note' : 'notes'}`);
  if (sources) parts.push(zh ? `${sources} 个源文件` : `${sources} source ${sources === 1 ? 'file' : 'files'}`);
  return parts.join(' · ');
}

function ordinal(index: number) {
  return String(index + 1).padStart(2, '0');
}

function groupByDirectory(files: LearningFile[]) {
  const groups = new Map<string, LearningFile[]>();
  for (const file of files) {
    const directory = file.path.split('/').slice(0, -1).join('/');
    const list = groups.get(directory) ?? [];
    list.push(file);
    groups.set(directory, list);
  }
  return [...groups.entries()];
}

function fileSize(size: number) {
  return size < 1024 ? `${size} B` : `${(size / 1024).toFixed(1)} KB`;
}

function downloadFile(file: LearningFile) {
  if (file.body === undefined) return;
  const blob = new Blob([file.body], { type: 'text/plain;charset=utf-8' });
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = file.path.split('/').pop() || 'note.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function relativeFile(href: string | undefined, file: LearningFile, learningModule: LearningModule) {
  if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(href)) return undefined;
  try {
    const base = `https://learning.invalid/${file.path.split('/').map(encodeURIComponent).join('/')}`;
    const resolved = new URL(href, base);
    const relative = decodeURIComponent(resolved.pathname.slice(1));
    if (resolved.origin !== 'https://learning.invalid') return undefined;
    return learningModule.files.find(candidate => candidate.path === relative);
  } catch {
    return undefined;
  }
}

function stripOpeningTitle(body: string) {
  // The reader already presents the note's title. The stored .md is unchanged.
  return body.replace(/^\uFEFF?[ \t]*#[ \t]+[^\r\n]+(?:\r?\n|$)/, '').trimStart();
}

export function LearningPreview({ library, zh }: Props) {
  const modules = library.tracks.flatMap(track =>
    track.modules.map(learningModule => ({ track, learningModule })));
  const allFiles = modules.flatMap(({ learningModule }) => learningModule.files);
  return (
    <div className={styles.preview}>
      <div className={styles.previewLabel}>
        <BookOpen size={15} aria-hidden="true" />
        <span>{zh ? '学习笔记' : 'Learning Notes'}</span>
      </div>
      {modules.slice(0, 3).map(({ track, learningModule }) => {
        const notes = learningModule.files.filter(file => file.kind === 'markdown');
        const visible = (notes.length ? notes : learningModule.files).slice(0, 2);
        return (
          <div className={styles.previewModule} key={`${track.id}/${learningModule.id}`}>
            <div className={styles.previewMeta}>
              <span>{track.title}</span>
              <span className={styles.previewCount}>{formatCounts(learningModule.files, zh)}</span>
            </div>
            <h3>{learningModule.title}</h3>
            {learningModule.description && <p className={styles.moduleDescription}>{learningModule.description}</p>}
            {visible.map(file => (
              <Link key={file.id} href={`/notes/#${file.id}`} className={styles.previewLink}>
                <span className={styles.entryNumber} aria-hidden="true">{ordinal(allFiles.findIndex(entry => entry.id === file.id))}</span>
                <span>{file.title}</span>
                <ArrowUpRight size={13} className={styles.previewArrow} aria-hidden="true" />
              </Link>
            ))}
          </div>
        );
      })}
      <Link href="/notes/#learning-notes" className={styles.libraryLink}>
        {zh ? '浏览学习知识库' : 'Browse the learning library'}
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

type ReaderEntry = { track: LearningTrack; learningModule: LearningModule; file: LearningFile };

export default function LearningNotes({ library, zh }: Props) {
  const entries = useMemo<ReaderEntry[]>(() => library.tracks.flatMap(track =>
    track.modules.flatMap(learningModule => learningModule.files.map(file => ({ track, learningModule, file })))), [library]);
  const [activeId, setActiveId] = useState('');
  const [query, setQuery] = useState('');
  const active = entries.find(entry => entry.file.id === activeId) ?? entries[0];

  useEffect(() => {
    function syncHash() {
      const id = window.location.hash.slice(1);
      if (entries.some(entry => entry.file.id === id)) setActiveId(id);
      else if (!id || id === 'learning-notes') setActiveId('');
    }
    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, [entries]);

  // Direct links from the homepage also scroll correctly after client rendering.
  useEffect(() => {
    if (active && window.location.hash === `#${active.file.id}`) {
      document.getElementById(active.file.id)?.scrollIntoView({ block: 'start' });
    }
  }, [active]);

  if (!active) return null;

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  function matches(track: LearningTrack, learningModule: LearningModule, file: LearningFile) {
    const haystack = [track.title, learningModule.title, file.title, file.path, file.summary].filter(Boolean).join(' ').toLowerCase();
    return terms.every(term => haystack.includes(term));
  }
  const filtered = library.tracks.map(track => ({
    ...track,
    modules: track.modules.map(learningModule => ({
      ...learningModule, files: learningModule.files.filter(file => matches(track, learningModule, file)),
    })).filter(learningModule => learningModule.files.length),
  })).filter(track => track.modules.length);

  const { file, learningModule, track } = active;
  const currentIndex = entries.findIndex(entry => entry.file.id === file.id);
  const previous = entries[currentIndex - 1];
  const next = entries[currentIndex + 1];
  const moduleTotal = library.tracks.reduce((total, item) => total + item.modules.length, 0);
  const matchingCount = filtered.reduce((total, item) =>
    total + item.modules.reduce((count, module) => count + module.files.length, 0), 0);
  return (
    <section className={styles.library} id="learning-notes" aria-label={zh ? '学习笔记' : 'Learning Notes'}>
      <div className={styles.libraryHeader}>
        <div>
          <div className={styles.eyebrow}>{zh ? '学术知识库' : 'Academic knowledge base'}</div>
          <h2>{zh ? '学习笔记' : 'Learning Notes'}</h2>
          <p>{zh ? '分层组织的学习记录、技术笔记与工程实践。' : 'A structured record of learning, technical notes, and engineering practice.'}</p>
        </div>
        <div className={styles.libraryStats} aria-label={zh ? '知识库概览' : 'Library overview'}>
          <div><strong>{library.tracks.length}</strong><span>{zh ? '研究方向' : 'Tracks'}</span></div>
          <div><strong>{moduleTotal}</strong><span>{zh ? '学习模块' : 'Modules'}</span></div>
          <div><strong>{entries.length}</strong><span>{zh ? '文档' : 'Files'}</span></div>
        </div>
      </div>
      <div className={styles.layout}>
        <nav className={styles.index} aria-label={zh ? '学习目录' : 'Learning index'}>
          <div className={styles.indexHeading}>
            <BookOpen size={15} aria-hidden="true" />
            <span>{zh ? '学习目录' : 'Contents'}</span>
            <span className={styles.indexTotal}>{entries.length}</span>
          </div>
          <label className={styles.search}>
            <Search size={15} aria-hidden="true" />
            <input value={query} onChange={event => setQuery(event.target.value)}
              aria-label={zh ? '检索笔记或文件' : 'Search notes or files'}
              placeholder={zh ? '检索笔记…' : 'Find a note…'} />
          </label>
          {terms.length > 0 && <p className={styles.searchStatus} role="status">
            {zh ? `${matchingCount} 个匹配结果` : `${matchingCount} matching ${matchingCount === 1 ? 'file' : 'files'}`}
          </p>}
          {filtered.map(t => (
            <div key={t.id} className={styles.track}>
              <h3><span className={styles.entryNumber}>{ordinal(library.tracks.findIndex(item => item.id === t.id))}</span>{t.title}</h3>
              {t.modules.map(m => (
                <details key={m.id} className={styles.module} open>
                  <summary>
                    <FolderOpen size={16} aria-hidden="true" />
                    <span>{m.title}</span>
                    <ChevronRight size={13} className={styles.chevron} aria-hidden="true" />
                  </summary>
                  <div className={styles.moduleCount}>{formatCounts(m.files, zh)}</div>
                  {groupByDirectory(m.files).map(([directory, files]) => (
                    <div key={directory} className={styles.fileGroup}>
                      {directory && (
                        <div className={styles.folderLabel}>
                          <FolderOpen size={13} aria-hidden="true" />
                          <span>{directory}</span>
                        </div>
                      )}
                      {files.map(f => (
                        <a key={f.id} href={`#${f.id}`}
                          className={`${styles.fileLink} ${f.id === file.id ? styles.active : ''}`}
                          aria-current={f.id === file.id ? 'location' : undefined}
                          onClick={() => setActiveId(f.id)}>
                          <span className={styles.entryNumber} aria-hidden="true">{ordinal(entries.findIndex(entry => entry.file.id === f.id))}</span>
                          <span>{f.title}</span>
                        </a>
                      ))}
                    </div>
                  ))}
                </details>
              ))}
            </div>
          ))}
          {!filtered.length && <p className={styles.noResults}>{zh ? '没有匹配的笔记。' : 'No matching files.'}</p>}
          <p className={styles.indexFooter}>{formatCounts(entries.map(entry => entry.file), zh)}</p>
        </nav>

        <article className={styles.reader} id={file.id}>
          <div className={styles.breadcrumb}>
            <span>{track.title}</span>
            <ChevronRight size={12} aria-hidden="true" />
            <span>{learningModule.title}</span>
          </div>
          <header className={styles.articleHeader}>
            <div className={styles.readerMeta}>
              <span>{ordinal(currentIndex)} / {String(entries.length).padStart(2, '0')}</span>
              <span>{file.kind === 'markdown' ? (zh ? '学习笔记' : 'LEARNING NOTE') : (zh ? '工程源文件' : 'SOURCE FILE')}</span>
              {file.language === 'zh' && !zh && <span>Chinese original</span>}
              {file.language === 'en' && zh && <span>英文原文</span>}
              <span>{fileSize(file.size)}</span>
            </div>
            <h3 className={styles.readerTitle}>{file.title}</h3>
            {file.summary && <p className={styles.readerSummary}>{file.summary}</p>}
            <div className={styles.readerActions}>
              {file.sourceUrl && (
                <a href={file.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {zh ? 'GitHub 源文件' : 'View on GitHub'}<ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
              {file.body !== undefined && (
                <button type="button" onClick={() => downloadFile(file)}>
                  <Download size={14} aria-hidden="true" />{zh ? '下载原文件' : 'Download source'}
                </button>
              )}
            </div>
          </header>

          {file.body === undefined ? (
            <p className={styles.largeFile}>{zh
              ? '此文件暂不提供站内预览，请通过 GitHub 查看或下载原文件。'
              : 'An inline preview is unavailable for this file. View or download the original on GitHub.'}</p>
          ) : file.kind === 'markdown' ? (
            <div className={styles.markdown} lang={file.language === 'zh' ? 'zh' : file.language === 'en' ? 'en' : undefined}>
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                table: MarkdownTable,
                h1: ({ children }) => <h4 className={styles.majorHeading}>{children}</h4>,
                h2: ({ children }) => <h4 className={styles.sectionHeading}>{children}</h4>,
                h3: ({ children }) => <h5>{children}</h5>,
                h4: ({ children }) => <h6>{children}</h6>,
                h5: ({ children }) => <h6>{children}</h6>,
                a: ({ href, children }) => {
                  const target = relativeFile(href, file, learningModule);
                  return target
                    ? <a href={`#${target.id}`} onClick={() => setActiveId(target.id)}>{children}</a>
                    : <a href={href}>{children}</a>;
                },
              }}>{stripOpeningTitle(file.body)}</ReactMarkdown>
            </div>
          ) : (
            <div className={styles.codeFile}>
              <div className={styles.codeFilename}><FileCode size={15} aria-hidden="true" />{file.path}</div>
              <pre><code>{file.body}</code></pre>
            </div>
          )}
          <nav className={styles.articleNavigation} aria-label={zh ? '笔记翻页' : 'Note navigation'}>
            {previous ? <a href={`#${previous.file.id}`} onClick={() => setActiveId(previous.file.id)}>
              <span><ArrowLeft size={14} aria-hidden="true" />{zh ? '上一篇' : 'Previous note'}</span>
              <strong>{previous.file.title}</strong>
            </a> : <span />}
            {next ? <a href={`#${next.file.id}`} onClick={() => setActiveId(next.file.id)}>
              <span>{zh ? '下一篇' : 'Next note'}<ArrowRight size={14} aria-hidden="true" /></span>
              <strong>{next.file.title}</strong>
            </a> : <span />}
          </nav>
        </article>
      </div>
    </section>
  );
}
