'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import {
  ArrowUpRight, FileText, Github, GraduationCap, Heart,
  Linkedin, Mail, MapPin,
} from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import type { SidebarConfig } from '@/types/sidebar';
import { useLocaleStore } from '@/lib/stores/localeStore';
import styles from './Profile.module.css';

interface ProfileProps {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  sidebar?: SidebarConfig;
  bio?: string;
  navigation?: string[];
  enableOnePageMode?: boolean;
}

function externalUrl(value?: string): string | undefined {
  const url = value?.trim();
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

function OrcidIcon({ size = 16 }: { size?: number }) {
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
  author, social, features, sidebar, bio,
  navigation = [], enableOnePageMode = false,
}: ProfileProps) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');
  const [liked, setLiked] = useState(false);
  const location = social.location?.trim();
  const addressDetails = (social.location_details ?? []).filter(line => line.trim());
  const mapUrl = externalUrl(social.location_url);
  const hasAddress = Boolean(location || addressDetails.length);
  const route = (slug: string) => enableOnePageMode ? `/#${slug}` : `/${slug}/`;

  const links = [
    { label: zh ? '邮箱' : 'Email', icon: Mail, href: social.email?.trim() ? `mailto:${social.email.trim()}` : undefined },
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
    <header id="about" className={`${styles.profile} ${author.avatar ? '' : styles.noPortrait}`} aria-labelledby="profile-name">
      <div className={styles.identity}>
        <p className={styles.eyebrow}><span aria-hidden="true" />{zh ? '个人学术主页' : 'Academic profile'}</p>
        <div className={styles.nameRow}>
          <h1 id="profile-name" className={styles.name}>{author.name}</h1>
          {sidebar?.alternate_name && <span className={styles.alternateName}>{sidebar.alternate_name}</span>}
        </div>
        <div className={styles.roles}>
          {author.title && <span className={styles.position}>{author.title}</span>}
          {author.institution && <span className={styles.institution}>{author.institution}</span>}
        </div>
        {bio && <div className={styles.bio}><ReactMarkdown>{bio}</ReactMarkdown></div>}
        {sidebar?.motto?.trim() && <p className={styles.motto}>{sidebar.motto}</p>}

        {hasAddress && (
          <div className={styles.location}>
            <MapPin size={15} aria-hidden="true" />
            <div>
              {mapUrl
                ? <a href={mapUrl} target="_blank" rel="noopener noreferrer">{location || addressDetails[0]}</a>
                : <span>{location || addressDetails[0]}</span>}
              {addressDetails.slice(location ? 0 : 1).map((line, index) => <p key={index}>{line}</p>)}
            </div>
          </div>
        )}
        {(links.length > 0 || navigation.includes('cv') || features.enable_likes) && (
          <div className={styles.links} aria-label={zh ? '学术链接' : 'Academic links'}>
            {navigation.includes('cv') && (
              <Link href={route('cv')} className={`${styles.link} ${styles.primaryLink}`}>
                <FileText size={16} aria-hidden="true" />
                <span>{zh ? '个人简历' : 'Curriculum vitae'}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
            {links.map(({ label, icon: Icon, href }) => (
              <a key={label} href={href} className={styles.link}
                target={href?.startsWith('mailto:') ? undefined : '_blank'}
                rel={href?.startsWith('mailto:') ? undefined : 'noopener noreferrer'}>
                <Icon size={16} />
                <span>{label}</span>
                <ArrowUpRight size={13} className={styles.linkArrow} aria-hidden="true" />
              </a>
            ))}
            {features.enable_likes && (
              <button type="button" className={styles.link} onClick={toggleLike} aria-pressed={liked}>
                <Heart size={16} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
                {liked ? (zh ? '已点赞' : 'Liked') : (zh ? '点赞' : 'Like')}
              </button>
            )}
          </div>
        )}
      </div>
      {author.avatar && (
        <div className={styles.portrait}>
          <div className={styles.avatar}>
            <Image src={author.avatar} alt={author.name} width={480} height={640}
              sizes="(max-width: 640px) 120px, (max-width: 900px) 180px, 232px"
              className={styles.avatarImage} priority />
          </div>
          <div className={styles.portraitRule} aria-hidden="true"><span /><span /></div>
        </div>
      )}
    </header>
  );
}
