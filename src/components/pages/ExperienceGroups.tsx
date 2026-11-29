'use client';

import ReactMarkdown from 'react-markdown';
import { GraduationCap, Microscope } from 'lucide-react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import type { CardPageConfig } from '@/types/page';

const educationLabels = ['Education', '教育经历'];
const researchLabels = ['Research', '科研经历'];

export default function ExperienceGroups({ config, embedded = false }: { config: CardPageConfig; embedded?: boolean }) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');
  const education = config.items.filter(item => item.tags?.some(tag => educationLabels.includes(tag)));
  const research = config.items.filter(item => !education.includes(item));
  const groups = [
    { name: zh ? '教育经历' : 'Education', Icon: GraduationCap, items: education },
    { name: zh ? '科研经历' : 'Research Experience', Icon: Microscope, items: research },
  ];
  const Heading = embedded ? 'h2' : 'h1';
  return (
    <div>
      <header className="mb-10">
        <Heading className={`font-serif font-bold text-primary ${embedded ? 'text-2xl' : 'text-4xl'}`}>{config.title}</Heading>
        {config.description && <p className="mt-3 text-neutral-600 leading-relaxed">{config.description}</p>}
      </header>
      <div className="space-y-10">
        {groups.filter(group => group.items.length > 0).map(({ name, Icon, items }) => (
          <section key={name}>
            <div className="flex items-center gap-2.5 pb-3 mb-4 border-b-2 border-accent">
              <Icon className="text-accent-dark" size={22} strokeWidth={1.7} aria-hidden="true" />
              <h2 className="font-serif font-bold text-2xl text-primary">{name}</h2>
            </div>
            <div className="grid gap-3">
              {items.map((item, index) => {
                const tags = item.tags?.filter(tag => ![...educationLabels, ...researchLabels].includes(tag)) ?? [];
                const href = item.link && /^https?:\/\//i.test(item.link) ? item.link : undefined;
                return (
                  <article key={index} className="card-bg rounded-xl border border-neutral-200 p-5 sm:p-6">
                    <div className="flex flex-wrap justify-between items-baseline gap-x-4 gap-y-1">
                      <h3 className="font-semibold text-primary text-lg leading-snug min-w-0 break-words">{href ? <a href={href} className="hover:underline underline-offset-4">{item.title}</a> : item.title}</h3>
                      {item.date && <span className="text-xs text-neutral-500 tabular-nums">{item.date}</span>}
                    </div>
                    {item.subtitle && <p className="mt-1.5 text-sm font-medium text-accent-dark">{item.subtitle}</p>}
                    {item.content && <div className="mt-3 text-sm text-neutral-600 leading-relaxed [&_p+p]:mt-2 [&_strong]:text-primary"><ReactMarkdown>{item.content}</ReactMarkdown></div>}
                    {tags.length > 0 && <div className="flex flex-wrap gap-2 mt-3">{tags.map((tag, i) => <span key={i} className="text-xs px-2 py-1 rounded bg-neutral-100 text-neutral-600">{tag}</span>)}</div>}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
