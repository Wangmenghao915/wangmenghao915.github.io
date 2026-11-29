'use client';

import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MarkdownTable from '@/components/markdown/MarkdownTable';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import type { FeedPageConfig, FeedItem } from '@/types/feed';
import LearningNotes, { LearningPreview } from '@/components/learning/LearningNotes';

const labels: Record<string, [string, string]> = {
  paper: ['Paper', '论文'],
  submission: ['Submission', '投稿'],
  conference: ['Conference', '会议'],
  talk: ['Talk', '报告'],
  research: ['Research', '科研'],
  award: ['Award', '获奖'],
  news: ['News', '动态'],
  learning: ['Learning', '学习'],
  reading: ['Reading', '阅读'],
  discovery: ['Discovery', '发现'],
  technical: ['Technical', '技术'],
};

function formatDate(value: string | undefined, zh: boolean): string {
  if (!value) return '';
  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value);
  if (!match) return value;
  const [, year, month, day] = match;
  if (!month) return year;
  const m = Number(month);
  if (m < 1 || m > 12) return value;
  // Retain precision; do not invent a day for month-only dates.
  if (zh) return `${year}年${m}月${day ? `${Number(day)}日` : ''}`;
  const name = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return day ? `${name} ${Number(day)}, ${year}` : `${name} ${year}`;
}

function categoryName(category: string, zh: boolean): string {
  return labels[category]?.[zh ? 1 : 0] ?? category;
}

function safeHref(href?: string): string | undefined {
  if (!href) return undefined;
  if (/^https?:\/\//i.test(href) || /^\/(?![\/\\])/.test(href)) return href;
  return undefined;
}

function DateText({ item, zh }: { item: FeedItem; zh: boolean }) {
  if (!item.date) return null;
  return <time className="feed-date" dateTime={item.date}>{formatDate(item.date, zh)}</time>;
}

function Category({ item, zh }: { item: FeedItem; zh: boolean }) {
  if (!item.category) return null;
  const tone = ['paper', 'submission', 'research', 'technical'].includes(item.category) ? 'research' : 'general';
  return <span className={`feed-category feed-category-${tone}`}>{categoryName(item.category, zh)}</span>;
}

function Body({ content }: { content?: string }) {
  if (!content) return null;
  return <div className="feed-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: MarkdownTable }}>{content}</ReactMarkdown></div>;
}

interface Props {
  config: FeedPageConfig;
  title?: string;
  limit?: number;
  preview?: boolean;
  embedded?: boolean;
}

export default function EditorialFeed({ config, title, limit, preview = false, embedded = false }: Props) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');
  const allItems = config.items ?? [];
  // Only explicitly featured awards appear on the homepage.
  // News/Notes previews and all full archive pages keep their existing behavior.
  const previewItems = config.kind === 'awards'
    ? allItems.filter(item => item.featured === true)
    : allItems;
  const items = preview ? previewItems.slice(0, limit ?? 5) : allItems;
  const hasLearning = config.kind === 'notes' && Boolean(config.learning?.tracks.length);
  const Heading = preview || embedded ? 'h2' : 'h1';
  const archiveLabel = config.kind === 'news' ? (zh ? '全部动态' : 'All news')
    : config.kind === 'notes' ? (zh ? '全部笔记' : 'All notes')
    : (zh ? '全部荣誉' : 'All awards');

  return (
    <section className={`editorial-feed feed-${config.kind} ${preview || embedded ? 'feed-compact' : 'feed-archive'}`}>
      <header className="feed-heading">
        <Heading>{title ?? config.title}</Heading>
        {preview && (
          <Link className="feed-all" href={`/${config.kind}/`}>
            {archiveLabel}<ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
      </header>

      {!preview && config.description && <p className="feed-description">{config.description}</p>}

      {hasLearning && config.learning && (
        preview
          ? <LearningPreview library={config.learning} zh={zh} />
          : <LearningNotes library={config.learning} zh={zh} />
      )}

      {!preview && hasLearning && items.length > 0 && (
        <h2 className="font-serif text-xl font-bold text-primary mt-10 mb-2">
          {zh ? '其他笔记与发现' : 'Other Notes & Discoveries'}
        </h2>
      )}

      {items.length === 0 ? (
        hasLearning ? null : <p className="feed-empty">{config.empty ?? (zh ? '暂无内容。' : 'No entries yet.')}</p>
      ) : (
        <div className="feed-list">
          {items.map((item, index) => {
            const href = safeHref(item.link);
            if (config.kind === 'news') {
              return (
                <article className="feed-news-row" key={index}>
                  <DateText item={item} zh={zh} />
                  <div className="feed-news-body">
                    <Category item={item} zh={zh} />
                    <Body content={item.content} />
                    {href && <a className="feed-inline-link" href={href}>{zh ? '详情' : 'Details'} <ArrowUpRight size={13} aria-hidden="true" /></a>}
                  </div>
                </article>
              );
            }

            if (config.kind === 'notes') {
              return (
                <article className="feed-note-row" key={index} id={`note-${index}`}>
                  <div className="feed-note-meta"><Category item={item} zh={zh} /><DateText item={item} zh={zh} /></div>
                  <h3>{href ? <a href={href}>{item.title} <ArrowUpRight size={15} aria-hidden="true" /></a>
                    : preview && item.body ? <Link href={`/notes/#note-${index}`}>{item.title} <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    : item.title}</h3>
                  <Body content={item.content} />
                  {item.tags && item.tags.length > 0 && <div className="feed-tags">{item.tags.map((tag, i) => <span key={i}>{tag}</span>)}</div>}
                  {!preview && item.body && (
                    <details className="feed-note-details">
                      <summary>{zh ? '阅读完整笔记' : 'Read full note'}<ChevronDown size={15} aria-hidden="true" /></summary>
                      <Body content={item.body} />
                    </details>
                  )}
                </article>
              );
            }

            return (
              <article className="feed-award-row" key={index}>
                <div>
                  <h3>{href ? <a href={href}>{item.title} <ArrowUpRight size={15} aria-hidden="true" /></a> : item.title}</h3>
                  {item.subtitle && <p className="feed-award-issuer">{item.subtitle}</p>}
                  <Body content={item.content} />
                </div>
                <DateText item={item} zh={zh} />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
