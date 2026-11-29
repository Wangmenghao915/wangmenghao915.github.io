import type { LearningLibrary } from './learning';

export type FeedKind = 'news' | 'notes' | 'awards';

export interface FeedItem {
  title?: string;
  subtitle?: string;
  date?: string;
  category?: string;
  content?: string;
  tags?: string[];
  link?: string;
  source?: string;
  body?: string;
  /** Explicitly include this award in the homepage preview. */
  featured?: boolean;
}

export interface FeedPageConfig {
  type: 'feed';
  kind: FeedKind;
  title: string;
  description?: string;
  empty?: string;
  items?: FeedItem[];
  learning?: LearningLibrary;
}
