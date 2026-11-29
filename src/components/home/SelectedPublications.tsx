'use client';

import Link from 'next/link';
import { ArrowUpRight, FileText, Github } from 'lucide-react';
import type { Publication } from '@/types/publication';
import { useLocaleStore } from '@/lib/stores/localeStore';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';

interface SelectedPublicationsProps {
  publications: Publication[];
  title?: string;
  enableOnePageMode?: boolean;
}

function safeLink(value?: string): string | undefined {
  const url = value?.trim();
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

export default function SelectedPublications({
  publications,
  title,
  enableOnePageMode = false,
}: SelectedPublicationsProps) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');

  return (
    <section className="editorial-feed feed-publications feed-compact">
      <header className="feed-heading">
        <h2>{title || (zh ? '学术论文' : 'Publications')}</h2>

        <Link
          className="feed-all"
          href={enableOnePageMode ? '/#publications' : '/publications/'}
        >
          {zh ? '全部论文' : 'All publications'}
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </header>

      {publications.length === 0 ? (
        <p className="feed-empty">
          {zh ? '暂无公开论文，后续将在这里更新。' : 'No public publications yet.'}
        </p>
      ) : (
        <div className="feed-list">
          {publications.map(pub => {
            const doi = pub.doi?.trim();
            const paperLink =
              safeLink(pub.url) ||
              (doi && /^10\.\d+\//.test(doi)
                ? `https://doi.org/${doi}`
                : undefined);
            const codeLink = safeLink(pub.code);
            const venue = pub.journal || pub.conference;

            return (
              <article key={pub.id} className="feed-news-row">
                <time className="feed-date" dateTime={String(pub.year)}>
                  {pub.year}
                </time>

                <div className="min-w-0 space-y-1.5">
                  <h3>
                    <FormattedBibTeXText
                      nodes={pub.titleNodes}
                      fallback={pub.title}
                    />
                  </h3>

                  {pub.authors.length > 0 && (
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {pub.authors.map((author, index) => (
                        <span key={index}>
                          <span
                            className={[
                              author.isHighlighted
                                ? 'font-semibold text-accent-dark'
                                : '',
                              author.isCoAuthor
                                ? 'underline underline-offset-4'
                                : '',
                            ].join(' ')}
                          >
                            {author.name}
                          </span>
                          {author.isCorresponding && <sup>†</sup>}
                          {index < pub.authors.length - 1 && ', '}
                        </span>
                      ))}
                    </p>
                  )}

                  {venue && (
                    <p className="text-sm text-neutral-600 italic">
                      {venue}
                    </p>
                  )}

                  {pub.description && (
                    <p className="text-sm text-neutral-600 leading-relaxed line-clamp-2">
                      {pub.description}
                    </p>
                  )}

                  {(paperLink || codeLink) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                      {paperLink && (
                        <a
                          href={paperLink}
                          className="feed-inline-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FileText size={14} aria-hidden="true" />
                          {zh ? '论文' : 'Paper'}
                        </a>
                      )}

                      {codeLink && (
                        <a
                          href={codeLink}
                          className="feed-inline-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Github size={14} aria-hidden="true" />
                          {zh ? '代码' : 'Code'}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
