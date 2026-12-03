'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FileText, Github, ChevronDown, Copy, Check } from 'lucide-react';
import type { Publication } from '@/types/publication';
import FormattedBibTeXText from './FormattedBibTeXText';

function safeLink(value?: string): string | undefined {
  const url = value?.trim();
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

export function publicationAnchor(pub: Publication): string {
  return `paper-${encodeURIComponent(pub.id)}`;
}

export function CorrespondingLegend({ zh }: { zh: boolean }) {
  return <p className="mt-3 text-xs text-neutral-500">{zh ? '* 通讯作者' : '* Corresponding author'}</p>;
}

export default function PublicationEntry({
  pub, zh, compact = false, enableOnePageMode = false,
}: {
  pub: Publication;
  zh: boolean;
  compact?: boolean;
  enableOnePageMode?: boolean;
}) {
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'failed'>('idle');
  const venue = pub.journal || pub.conference || pub.venue;
  const doi = pub.doi?.trim();
  const paperLink = safeLink(pub.url) || (doi && /^10\.\d+\//.test(doi) ? `https://doi.org/${doi}` : undefined);
  const codeLink = safeLink(pub.code);
  const pdfLink = safeLink(pub.pdfUrl);
  const firstAuthor = Boolean(pub.authors[0]?.isHighlighted);
  const hasDetails = Boolean(pub.researchHighlights?.length || pub.abstract);

  const citationMeta = [
    pub.volume && `${zh ? '卷' : 'Vol.'} ${pub.volume}`,
    pub.issue && `${zh ? '期' : 'No.'} ${pub.issue}`,
    pub.pages && `${zh ? '页码 / 文章编号' : 'Pages / Article'} ${pub.pages}`,
    String(pub.year),
  ].filter(Boolean).join(' · ');

  const typeNames: Record<string, [string, string]> = {
    journal: ['Journal article', '期刊论文'],
    conference: ['Conference paper', '会议论文'],
    workshop: ['Workshop paper', '研讨会论文'],
    preprint: ['Preprint', '预印本'],
    'book-chapter': ['Book chapter', '书籍章节'],
    book: ['Book', '专著'],
    thesis: ['Thesis', '学位论文'],
    patent: ['Patent', '专利'],
    'technical-report': ['Technical report', '技术报告'],
  };

  async function copyBibTeX() {
    if (!pub.bibtex) return;
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setCopyState('done');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <article
      id={compact ? undefined : publicationAnchor(pub)}
      className={compact
        ? 'feed-news-row academic-paper-row'
        : 'py-6 border-b border-neutral-200 scroll-mt-28'}
    >
      {compact && <time className="feed-date" dateTime={String(pub.year)}>{pub.year}</time>}
      <div className={compact ? 'min-w-0 space-y-1.5' : 'min-w-0 space-y-3'}>
        {compact && (venue || firstAuthor) && (
          <div className="academic-paper-meta">
            {venue && <span className="academic-paper-venue">{venue}</span>}
            {firstAuthor && <span className="academic-paper-role">{zh ? '第一作者' : 'First author'}</span>}
          </div>
        )}
        {!compact && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="feed-category feed-category-research">
              {typeNames[pub.type]?.[zh ? 1 : 0] ?? pub.type}
            </span>
            {firstAuthor && <span className="text-xs font-medium text-neutral-600">{zh ? '第一作者' : 'First author'}</span>}
          </div>
        )}

        <h3 className={compact ? undefined : '!text-xl !leading-snug'}>
          {paperLink ? (
            <a href={paperLink} target="_blank" rel="noopener noreferrer">
              <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
            </a>
          ) : <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />}
        </h3>

        <p className="text-sm text-neutral-600 leading-relaxed">
          {pub.authors.map((author, i) => (
            <span key={i}>
              <span className={[
                author.isHighlighted ? 'font-semibold text-accent-dark' : '',
                author.isCoAuthor ? 'underline underline-offset-4' : '',
              ].join(' ')}>
                {author.name}
              </span>
              {author.isCorresponding && <sup aria-label={zh ? '通讯作者' : 'Corresponding author'}>*</sup>}
              {i < pub.authors.length - 1 && ', '}
            </span>
          ))}
        </p>

        <div className="space-y-1">
          {!compact && venue && <p className="text-sm font-medium italic text-primary">{venue}</p>}
          {!compact && <p className="text-xs text-neutral-500 tabular-nums">{citationMeta}</p>}
        </div>

        {!compact && pub.description && (
          <div className="bg-neutral-100/60 rounded-md px-4 py-3 border-l-2 border-accent">
            <p className="text-xs font-semibold text-primary mb-1.5">{zh ? '研究概述' : 'Research overview'}</p>
            <p className="text-sm leading-relaxed text-neutral-700">{pub.description}</p>
          </div>
        )}

        {!compact && pub.tags.length > 0 && (
          <div className="feed-tags">{pub.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-2 items-center pt-1">
          {paperLink && (
            <a href={paperLink} target="_blank" rel="noopener noreferrer" className="feed-inline-link">
              <FileText size={14} aria-hidden="true" />{zh ? '论文' : 'Paper'}<ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          {pdfLink && <a href={pdfLink} className="feed-inline-link" target="_blank" rel="noopener noreferrer">PDF</a>}
          {codeLink && (
            <a href={codeLink} className="feed-inline-link" target="_blank" rel="noopener noreferrer">
              <Github size={14} aria-hidden="true" />{zh ? '代码' : 'Code'}
            </a>
          )}
          {compact && (
            <Link
              href={`${enableOnePageMode ? '/' : '/publications/'}#${publicationAnchor(pub)}`}
              className="feed-inline-link"
            >
              {zh ? '研究详情' : 'Details'}<ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
        </div>

        {!compact && doi && (
          <p className="text-xs text-neutral-500 break-all">
            DOI: {doi}
          </p>
        )}

        {!compact && hasDetails && (
          <details className="feed-note-details border-t border-neutral-200 pt-3">
            <summary>
              {zh ? '研究详情' : 'Research details'}<ChevronDown size={14} aria-hidden="true" />
            </summary>
            <div className="mt-3 text-sm leading-relaxed text-neutral-700 space-y-3">
              {Boolean(pub.researchHighlights?.length) && (
                <div>
                  <h4 className="font-semibold text-primary mb-2">{zh ? '主要贡献' : 'Key contributions'}</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    {pub.researchHighlights?.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>
              )}
              {pub.abstract && (
                <div>
                  <h4 className="font-semibold text-primary mb-2">{zh ? '摘要' : 'Abstract'}</h4>
                  <p>{pub.abstract}</p>
                </div>
              )}
            </div>
          </details>
        )}

        {!compact && pub.bibtex && (
          <details className="feed-note-details">
            <summary>BibTeX<ChevronDown size={14} aria-hidden="true" /></summary>
            <div className="mt-3 rounded-md border border-neutral-200 bg-neutral-100/60 overflow-hidden">
              <div className="flex justify-end px-3 py-2 border-b border-neutral-200">
                <button type="button" onClick={copyBibTeX} className="feed-inline-link">
                  {copyState === 'done' ? <Check size={14} /> : <Copy size={14} />}
                  {copyState === 'done' ? (zh ? '已复制' : 'Copied') : (zh ? '复制引用' : 'Copy citation')}
                </button>
              </div>
              <pre className="p-3 overflow-x-auto text-xs leading-relaxed select-text"><code>{pub.bibtex}</code></pre>
              {copyState === 'failed' && <p className="px-3 pb-3 text-xs text-neutral-500" role="status">{zh ? '请手动选中并复制引用。' : 'Please select and copy the citation manually.'}</p>}
            </div>
          </details>
        )}
      </div>
    </article>
  );
}
