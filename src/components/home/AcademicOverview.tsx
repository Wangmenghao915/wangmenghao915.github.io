'use client';

import Link from 'next/link';
import { ArrowUpRight, BookOpen, Cpu, GraduationCap, Microscope, ShieldCheck } from 'lucide-react';
import type { CardPageConfig } from '@/types/page';
import type { SidebarConfig, SidebarStats } from '@/types/sidebar';

const groupIcons = { cpu: Cpu, shield: ShieldCheck, book: BookOpen };

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <header className="academic-section-heading">
      <h2>{title}</h2>
      {href && linkLabel && <Link href={href} className="academic-more">{linkLabel}<ArrowUpRight size={14} aria-hidden="true" /></Link>}
    </header>
  );
}

export function ResearchFocus({ sidebar, interests, zh }: { sidebar?: SidebarConfig; interests?: string[]; zh: boolean }) {
  const groups = sidebar?.research_groups ?? [];
  if (!groups.length && !interests?.length) return null;
  return (
    <section className="academic-research" id="research-interests">
      <SectionHeading title={zh ? '研究方向' : 'Research interests'} />
      <div className="academic-research-grid">
        {groups.length > 0 ? groups.map((group, index) => {
          const Icon = groupIcons[group.icon ?? 'book'] ?? BookOpen;
          return (
            <article key={index} className="academic-research-card" data-field={group.icon ?? 'book'}>
              <div className="academic-research-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></div>
              <div className="academic-research-copy">
                <h3>{group.title}</h3>
                <ul>{group.topics.map((topic, i) => <li key={i}>{topic}</li>)}</ul>
              </div>
            </article>
          );
        }) : interests?.map((interest, index) => (
          <article key={index} className="academic-research-card">
            <div className="academic-research-icon"><BookOpen size={24} strokeWidth={1.6} aria-hidden="true" /></div>
            <h3>{interest}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ExperiencePreview({ config, zh }: { config: CardPageConfig; zh: boolean }) {
  const education = config.items.filter(item => item.tags?.some(tag => ['Education', '教育经历'].includes(tag)));
  const research = config.items.filter(item => !education.includes(item));
  const groups = [
    { title: zh ? '教育经历' : 'Education', Icon: GraduationCap, items: education },
    { title: zh ? '科研经历' : 'Research experience', Icon: Microscope, items: research },
  ];
  return (
    <section className="academic-module academic-experience" id="experience-preview">
      <SectionHeading title={zh ? '学术经历' : 'Academic journey'} href="/experience/" linkLabel={zh ? '完整经历' : 'Full experience'} />
      <div className="academic-experience-groups">
        {groups.filter(group => group.items.length > 0).map(({ title, Icon, items }) => (
          <div className="academic-experience-group" key={title}>
            <h3 className="academic-subheading"><Icon size={17} strokeWidth={1.7} aria-hidden="true" />{title}</h3>
            <ol className="academic-timeline">
              {items.map((item, i) => (
                <li key={i}>
                  {item.date && <p className="academic-date">{item.date}</p>}
                  <p className="academic-timeline-title">{item.title}</p>
                  {item.subtitle && <p className="academic-timeline-role">{item.subtitle}</p>}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CurrentExploration({ sidebar, zh, href }: { sidebar?: SidebarConfig; zh: boolean; href?: string }) {
  const topics = (sidebar?.currently_exploring ?? []).filter(topic => topic.trim());
  if (!topics.length) return null;
  return (
    <section className="academic-module academic-exploration" id="current-exploration">
      <SectionHeading title={zh ? '近期探索' : 'Currently exploring'} href={href} linkLabel={zh ? '笔记' : 'Notes'} />
      <ul className="academic-topic-list">
        {topics.map((topic, i) => <li key={i}><span aria-hidden="true" />{topic}</li>)}
      </ul>
    </section>
  );
}

export function AcademicSnapshot({ stats, zh, href }: { stats: SidebarStats; zh: boolean; href?: string }) {
  return (
    <section className="academic-module academic-snapshot">
      <SectionHeading title={zh ? '学术成果概览' : 'Academic snapshot'} href={href} linkLabel={zh ? '论文' : 'Papers'} />
      <dl className="academic-stats">
        <div><dt>{zh ? '学术论文' : 'Publications'}</dt><dd>{stats.publications}</dd></div>
        <div><dt>{zh ? '第一作者论文' : 'First-author papers'}</dt><dd>{stats.firstAuthor}</dd></div>
      </dl>
    </section>
  );
}
