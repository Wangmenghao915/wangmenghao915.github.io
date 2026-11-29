import { getTomlContent, getMarkdownContent } from '@/lib/content';
import type { FeedPageConfig } from '@/types/feed';
import { loadLearningLibrary } from '@/lib/learning';

export function loadFeed(filename: string, locale?: string, options?: { learningPreview?: boolean }): FeedPageConfig | null {
  const config = getTomlContent<FeedPageConfig>(filename, locale);
  if (!config || config.type !== 'feed' || !['news', 'notes', 'awards'].includes(config.kind)) {
    return null;
  }

  const items = (config.items ?? [])
    .filter(item => Boolean(config.kind === 'news' ? item.content?.trim() : item.title?.trim()))
    .map(item => ({
      ...item,
      // Note articles are local Markdown files; reject absolute and traversal paths.
      ...(config.kind === 'notes' && item.source &&
        /^notes\/(?:[\w.-]+\/)*[\w.-]+\.md$/.test(item.source) &&
        !item.source.split('/').includes('..')
        ? { body: getMarkdownContent(item.source, locale) }
        : {}),
    }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  const learning = config.kind === 'notes'
    ? loadLearningLibrary(locale, !options?.learningPreview)
    : undefined;
  return { ...config, items, ...(learning ? { learning } : {}) };
}
