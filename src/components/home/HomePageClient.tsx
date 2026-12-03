'use client';

import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import type { Publication } from '@/types/publication';
import type { CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';
import type { FeedPageConfig } from '@/types/feed';
import type { SidebarConfig, SidebarStats } from '@/types/sidebar';
import EditorialFeed from '@/components/feeds/EditorialFeed';
import { AcademicSnapshot, CurrentExploration, ExperiencePreview, ResearchFocus } from './AcademicOverview';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'feed';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
  feed?: FeedPageConfig;
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'feed'; id: string; config: FeedPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  sidebar?: SidebarConfig;
  sidebarStats?: SidebarStats;
  sidebarNavigation?: string[];
  experience?: CardPageConfig;
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  if (!data) return null;

  const zh = locale.startsWith('zh');
  const onePage = Boolean(data.enableOnePageMode);
  const navigation = data.sidebarNavigation ?? [];
  const route = (slug: string) => onePage ? `/#${slug}` : `/${slug}/`;
  const about = data.pagesToShow.find((page): page is Extract<PageData, { type: 'about' }> => page.type === 'about');
  const sections = about?.sections ?? [];
  const bio = sections.find(section => section.type === 'markdown' && section.id === 'about');
  const publicationSections = sections.filter(section => section.type === 'publications');
  const newsSections = sections.filter(section => section.type === 'list' || section.feed?.kind === 'news');
  const awardsSections = sections.filter(section => section.feed?.kind === 'awards');
  const otherSections = sections.filter(section =>
    section !== bio && !publicationSections.includes(section) && !newsSections.includes(section) && !awardsSections.includes(section));
  const otherPages = data.pagesToShow.filter(page => page !== about);

  function renderSection(section: SectionConfig) {
    switch (section.type) {
      case 'markdown':
        return <About content={section.content || ''} title={section.title} />;
      case 'publications':
        if (onePage && otherPages.some(page => page.type === 'publication' && page.id === 'publications')) return null;
        return <SelectedPublications publications={section.publications || []} title={section.title} enableOnePageMode={onePage} />;
      case 'feed':
        if (!section.feed || (onePage && otherPages.some(page => page.id === section.feed?.kind))) return null;
        return <EditorialFeed config={section.feed} title={section.title} limit={section.limit} preview />;
      case 'list':
        return <News items={section.items || []} title={section.title} />;
      default:
        return null;
    }
  }

  function modules(items: SectionConfig[]) {
    return items.map(section => {
      const content = renderSection(section);
      return content ? (
        <div key={section.id} className="academic-module" id={onePage ? `preview-${section.id}` : section.id}>
          {content}
        </div>
      ) : null;
    });
  }

  return (
    <div className="academic-home">
      <Profile author={data.author} social={data.social} features={data.features}
        sidebar={data.sidebar} bio={bio?.content} navigation={navigation} enableOnePageMode={onePage} />

      <ResearchFocus sidebar={data.sidebar} interests={data.researchInterests} zh={zh} />

      <div className="academic-content-grid">
        <div className="academic-main-column">
          {!onePage && data.experience && navigation.includes('experience') &&
            <ExperiencePreview config={data.experience} zh={zh} />}
          {modules(publicationSections)}
          {modules(otherSections)}
          {onePage && otherPages.map(page => (
            <section key={page.id} id={page.id} className="academic-module academic-full-page">
              {page.type === 'about' && modules(page.sections)}
              {page.type === 'publication' && <PublicationsList config={page.config} publications={page.publications} embedded />}
              {page.type === 'text' && <TextPage config={page.config} content={page.content} embedded />}
              {page.type === 'feed' && <EditorialFeed config={page.config} embedded />}
              {page.type === 'card' && <CardPage config={page.config} embedded />}
            </section>
          ))}
        </div>
        <aside className="academic-side-column" aria-label={zh ? '动态与近期研究' : 'Updates and current research'}>
          {data.sidebar?.show_snapshot && data.sidebarStats &&
            <AcademicSnapshot stats={data.sidebarStats} zh={zh} href={navigation.includes('publications') ? route('publications') : undefined} />}
          {modules(newsSections)}
          <CurrentExploration sidebar={data.sidebar} zh={zh} href={navigation.includes('notes') ? route('notes') : undefined} />
          {modules(awardsSections)}
        </aside>
      </div>

    </div>
  );
}
