'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight, BookOpen, Cpu, FileText, Github, GraduationCap,
  Heart, Linkedin, Mail, MapPin, ShieldCheck,
} from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import type { SidebarConfig, SidebarStats } from '@/types/sidebar';
import { useLocaleStore } from '@/lib/stores/localeStore';
import styles from './Profile.module.css';

interface ProfileProps {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  researchInterests?: string[];
  sidebar?: SidebarConfig;
  stats?: SidebarStats;
  navigation?: string[];
  enableOnePageMode?: boolean;
}

const groupIcons = {
  cpu: Cpu,
  shield: ShieldCheck,
  book: BookOpen,
};

function externalUrl(value?: string): string | undefined {
  const url = value?.trim();
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

function OrcidIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="8" cy="7" r=".8" fill="currentColor" stroke="none" />
      <path d="M8 10v7m4-7v7h2.4a3.5 3.5 0 0 0 0-7H12Z" />
    </svg>
  );
}

export default function Profile({
  author, social, features, researchInterests, sidebar, stats,
  navigation = [], enableOnePageMode = false,
}: ProfileProps) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');
  const [liked, setLiked] = useState(false);
  const location = social.location?.trim();
  const addressDetails = (social.location_details ?? []).filter(line => line.trim());
  const mapUrl = externalUrl(social.location_url);
  const hasAddress = Boolean(location || addressDetails.length);
  const route = (slug: string) => enableOnePageMode ? `/#${slug}` : `/${slug}/`;
  const groups = sidebar?.research_groups ?? [];
  const exploring = (sidebar?.currently_exploring ?? []).filter(topic => topic.trim());

  const links = [
    { label: zh ? '学术邮箱' : 'Email', icon: Mail, href: social.email?.trim() ? `mailto:${social.email.trim()}` : undefined },
    { label: 'Google Scholar', icon: GraduationCap, href: externalUrl(social.google_scholar) },
    { label: 'ORCID', icon: OrcidIcon, href: externalUrl(social.orcid) },
    { label: 'GitHub', icon: Github, href: externalUrl(social.github) },
    { label: 'LinkedIn', icon: Linkedin, href: externalUrl(social.linkedin) },
  ].filter(link => Boolean(link.href));

  useEffect(() => {
    if (!features.enable_likes) return;
    try {
      setLiked(localStorage.getItem('jiale-website-user-liked') === 'true');
    } catch { /* storage unavailable */ }
  }, [features.enable_likes]);

  function toggleLike() {
    const next = !liked;
    setLiked(next);
    try {
      if (next) localStorage.setItem('jiale-website-user-liked', 'true');
      else localStorage.removeItem('jiale-website-user-liked');
    } catch { /* storage unavailable */ }
  }

  return (
    <aside className={styles.profile} aria-label={zh ? '个人学术信息' : 'Academic profile'}>
      <div className={styles.identity}>
        {author.avatar && (
          <div className={styles.avatar}>
            <Image
              src={author.avatar}
              alt={author.name}
              width={256}
              height={256}
              className={styles.avatarImage}
              priority
            />
          </div>
        )}
        <h1 className={styles.name}>{author.name}</h1>
        {sidebar?.alternate_name && <p className={styles.alternateName}>{sidebar.alternate_name}</p>}
        <p className={styles.position}>{author.title}</p>
        <p className={styles.institution}>{author.institution}</p>

        {hasAddress && (
          <div className={styles.location}>
            <MapPin size={15} aria-hidden="true" />
            <div>
              {mapUrl
                ? <a href={mapUrl} target="_blank" rel="noopener noreferrer">{location || addressDetails[0]}</a>
                : <span>{location || addressDetails[0]}</span>}
              {addressDetails.slice(location ? 0 : 1).map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {(links.length > 0 || navigation.includes('cv')) && (
        <section className={styles.section}>
          <h2 className={styles.heading}>{zh ? '学术链接' : 'Academic Links'}</h2>
          <div className={styles.links}>
            {links.map(({ label, icon: Icon, href }) => (
              <a key={label} href={href} className={styles.link}
                target={href?.startsWith('mailto:') ? undefined : '_blank'}
                rel={href?.startsWith('mailto:') ? undefined : 'noopener noreferrer'}>
                <Icon size={15} />
                <span>{label}</span>
                <ArrowUpRight size={13} className={styles.linkArrow} aria-hidden="true" />
              </a>
            ))}
            {navigation.includes('cv') && (
              <Link href={route('cv')} className={styles.link}>
                <FileText size={15} aria-hidden="true" />
                <span>{zh ? '个人简历' : 'Curriculum Vitae'}</span>
                <ArrowUpRight size={13} className={styles.linkArrow} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
      )}

      {(groups.length > 0 || Boolean(researchInterests?.length)) && (
        <section className={styles.section}>
          <h2 className={styles.heading}>{zh ? '研究兴趣' : 'Research Interests'}</h2>
          {groups.length > 0 ? (
            <div className={styles.groups}>
              {groups.map((group, index) => {
                const Icon = groupIcons[group.icon ?? 'book'] ?? BookOpen;
                return (
                  <div className={styles.group} key={index}>
                    <h3 className={styles.groupTitle}>
                      <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                      <span>{group.title}</span>
                    </h3>
                    <ul className={styles.topics}>
                      {group.topics.map((topic, i) => <li key={i}>{topic}</li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <ul className={styles.simpleInterests}>
              {researchInterests?.map((interest, index) => <li key={index}>{interest}</li>)}
            </ul>
          )}
        </section>
      )}

      {exploring.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.heading}>{zh ? '近期探索' : 'Currently Exploring'}</h2>
          <ul className={styles.exploring}>
            {exploring.map((topic, index) => <li key={index}>{topic}</li>)}
          </ul>
          {navigation.includes('notes') && (
            <Link href={route('notes')} className={styles.moreLink}>
              {zh ? '学习笔记与发现' : 'Learning notes & discoveries'}
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
        </section>
      )}

      {sidebar?.show_snapshot && stats && (
        <section className={styles.section}>
          <h2 className={styles.heading}>{zh ? '学术成果概览' : 'Academic Snapshot'}</h2>
          <dl className={styles.stats}>
            <div>
              <dt>{zh ? '学术论文' : 'Publications'}</dt>
              <dd>{stats.publications}</dd>
            </div>
            <div>
              <dt>{zh ? '第一作者论文' : 'First-author papers'}</dt>
              <dd>{stats.firstAuthor}</dd>
            </div>
          </dl>
          {navigation.includes('publications') && (
            <Link href={route('publications')} className={styles.moreLink}>
              {zh ? '查看学术成果' : 'View publications'}
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
        </section>
      )}

      {sidebar?.motto?.trim() && (
        <section className={styles.section}>
          <h2 className={styles.heading}>{zh ? '研究愿景' : 'Research Vision'}</h2>
          <p className={styles.motto}>{sidebar.motto}</p>
        </section>
      )}

      {features.enable_likes && (
        <button type="button" className={styles.like} onClick={toggleLike} aria-pressed={liked}>
          <Heart size={16} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
          {liked ? (zh ? '已点赞' : 'Liked') : (zh ? '点赞' : 'Like')}
        </button>
      )}
    </aside>
  );
}
