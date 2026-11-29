'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Publication } from '@/types/publication';
import { useLocaleStore } from '@/lib/stores/localeStore';
import PublicationEntry, { CorrespondingLegend } from '@/components/publications/PublicationEntry';

interface SelectedPublicationsProps {
  publications: Publication[];
  title?: string;
  enableOnePageMode?: boolean;
}

export default function SelectedPublications({
  publications, title, enableOnePageMode = false,
}: SelectedPublicationsProps) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');

  return (
    <section className="editorial-feed feed-publications feed-compact">
      <header className="feed-heading">
        <h2>{title || (zh ? '学术论文' : 'Publications')}</h2>
        <Link className="feed-all" href={enableOnePageMode ? '/#publications' : '/publications/'}>
          {zh ? '全部论文' : 'All publications'}
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </header>
      {publications.length === 0 ? (
        <p className="feed-empty">{zh ? '暂无公开论文。' : 'No public publications yet.'}</p>
      ) : (
        <>
          <div className="feed-list">
            {publications.map(pub => (
              <PublicationEntry key={pub.id} pub={pub} zh={zh} compact enableOnePageMode={enableOnePageMode} />
            ))}
          </div>
          {publications.some(pub => pub.authors.some(a => a.isCorresponding)) && <CorrespondingLegend zh={zh} />}
        </>
      )}
    </section>
  );
}
