'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Publication } from '@/types/publication';
import type { PublicationPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';
import PublicationEntry, { CorrespondingLegend } from './PublicationEntry';

interface PublicationsListProps {
  config: PublicationPageConfig;
  publications: Publication[];
  embedded?: boolean;
}

export default function PublicationsList({
  config, publications, embedded = false,
}: PublicationsListProps) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');
  const [type, setType] = useState('all');

  const Heading = embedded ? 'h2' : 'h1';
  const years = useMemo(() => [...new Set(publications.map(p => p.year))].sort((a, b) => b - a), [publications]);
  const types = useMemo(() => [...new Set(publications.map(p => p.type))].sort(), [publications]);
  const firstAuthorCount = publications.filter(p => p.authors[0]?.isHighlighted).length;
  const journalCount = publications.filter(p => p.type === 'journal').length;
  const typeLabels: Record<string, [string, string]> = {
    journal: ['Journal articles', '期刊论文'],
    conference: ['Conference papers', '会议论文'],
    workshop: ['Workshop papers', '研讨会论文'],
    preprint: ['Preprints', '预印本'],
    'book-chapter': ['Book chapters', '书籍章节'],
    book: ['Books', '专著'],
    thesis: ['Theses', '学位论文'],
    patent: ['Patents', '专利'],
    'technical-report': ['Technical reports', '技术报告'],
  };

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return publications.filter(p => {
      const haystack = [
        p.title, p.journal, p.conference, p.doi, p.description,
        String(p.year), ...p.tags, ...p.authors.map(a => a.name),
        ...(p.researchHighlights ?? []),
      ].filter(Boolean).join(' ').toLowerCase();
      return terms.every(term => haystack.includes(term))
        && (year === 'all' || String(p.year) === year)
        && (type === 'all' || p.type === type);
    });
  }, [publications, query, year, type]);

  return (
    <div className="editorial-feed feed-publications feed-archive">
      <header className="mb-7">
        <Heading className={`font-serif font-bold text-primary ${embedded ? 'text-2xl' : 'text-4xl'} tracking-tight`}>
          {config.title}
        </Heading>
        {config.description && <p className="mt-3 text-neutral-600 leading-relaxed">{config.description}</p>}
      </header>

      {publications.length > 0 && (
        <div className="flex flex-wrap gap-7 pb-5 mb-7 border-b border-neutral-200">
          <div>
            <div className="font-serif text-3xl font-semibold text-primary tabular-nums">{publications.length}</div>
            <p className="text-xs text-neutral-500 mt-1">{zh ? '学术成果' : 'Publications'}</p>
          </div>
          <div className="pl-7 border-l border-neutral-200">
            <div className="font-serif text-3xl font-semibold text-primary tabular-nums">{journalCount}</div>
            <p className="text-xs text-neutral-500 mt-1">{zh ? '期刊论文' : 'Journal articles'}</p>
          </div>
          <div className="pl-7 border-l border-neutral-200">
            <div className="font-serif text-3xl font-semibold text-primary tabular-nums">{firstAuthorCount}</div>
            <p className="text-xs text-neutral-500 mt-1">{zh ? '第一作者论文' : 'First-author papers'}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <label className="relative flex-1 min-w-0">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
          <input
            type="search"
            aria-label={zh ? '搜索论文' : 'Search publications'}
            placeholder={zh ? '搜索标题、作者、期刊或 DOI...' : 'Search titles, authors, venues or DOI...'}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full rounded-lg border border-neutral-200 bg-background pl-10 pr-3 py-2.5 text-sm text-primary outline-none focus:border-accent"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label={zh ? '出版年份' : 'Publication year'}
            value={year}
            onChange={e => setYear(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-background px-3 py-2 text-sm text-neutral-700 focus:border-accent"
          >
            <option value="all">{zh ? '全部年份' : 'All years'}</option>
            {years.map(y => <option key={y} value={String(y)}>{y}</option>)}
          </select>
          <select
            aria-label={zh ? '论文类型' : 'Publication type'}
            value={type}
            onChange={e => setType(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-background px-3 py-2 text-sm text-neutral-700 focus:border-accent"
          >
            <option value="all">{zh ? '全部类型' : 'All types'}</option>
            {types.map(t => <option key={t} value={t}>{typeLabels[t]?.[zh ? 1 : 0] ?? t}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="feed-empty">
          {publications.length === 0
            ? (zh ? '暂无公开论文。' : 'No public publications yet.')
            : (zh ? '没有符合筛选条件的论文。' : 'No publications match your filters.')}
          {publications.length > 0 && (
            <button type="button" className="feed-inline-link ml-3" onClick={() => { setQuery(''); setYear('all'); setType('all'); }}>
              {zh ? '清除筛选' : 'Clear filters'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-9">
          {years.map(y => {
            const entries = filtered.filter(p => p.year === y);
            if (!entries.length) return null;
            return (
              <section key={y}>
                <header className="feed-heading">
                  <h2>{y}</h2>
                  <span className="text-xs text-neutral-500" aria-live="polite">
                    {zh ? `${entries.length} 篇论文` : `${entries.length} ${entries.length === 1 ? 'publication' : 'publications'}`}
                  </span>
                </header>
                {entries.map(pub => <PublicationEntry key={pub.id} pub={pub} zh={zh} />)}
              </section>
            );
          })}
          {filtered.some(pub => pub.authors.some(a => a.isCorresponding)) && <CorrespondingLegend zh={zh} />}
        </div>
      )}
    </div>
  );
}
