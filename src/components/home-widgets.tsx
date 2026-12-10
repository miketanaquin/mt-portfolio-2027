'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Copy, CodeXml } from 'lucide-react';
import { copyEmail } from './site-chrome';
import { profile } from '@/content/profile';
import { technologyGroups } from '@/content/technologies';
import { generalProjects } from '@/content/projects';
import { ExternalLink } from '@/components/external-link';

export function AboutPanel({ children, className }: { children: React.ReactNode; className: string }) {
  return <article className={`about-panel ${className}`} onPointerMove={(event) => {
    if (event.pointerType !== 'mouse') return;
    const panel = event.currentTarget;
    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    panel.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
  }}>{children}</article>;
}
export function ManilaTime() {
  const [time, setTime] = useState<Date>();
  useEffect(() => {
    const update = () => setTime(new Date());
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  return time ? <time dateTime={time.toISOString()}>{new Intl.DateTimeFormat('en-GB', {
    timeZone: profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).format(time)}</time> : <span>UTC+08</span>;
}

export function CopyEmailButton() {
  const [text, setText] = useState('');
  return <div className="copy-email">
    <button className="button secondary" type="button" onClick={async () => setText(await copyEmail())}><Copy size={16} aria-hidden="true" /> Copy email</button>
    <span role="status">{text}</span>
  </div>;
}

export function TechnologyStack() {
  const [category, setCategory] = useState<number | null>(null);
  const visible = category === null ? technologyGroups : [technologyGroups[category]];
  return <>
    <div className="stack-filters" aria-label="Filter technologies">
      <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>All tools</button>
      {technologyGroups.map(({ label }, index) => <button key={label} type="button" aria-pressed={category === index} onClick={() => setCategory(index)}>{label}</button>)}
    </div>
    <div className="stack-grid">
      {visible.map(({ label, items }) => <div className="stack-group" key={label}>
        <h3 className="mono">{label}</h3>
        {items.map(([name, description, icon]) => {
          const related = generalProjects.find((project) => project.stack.includes(name));
          return <details className="technology" key={name}>
            <summary><span><Image src={`/icons/tech/${icon}.svg`} alt="" width={16} height={16} unoptimized />{name}</span></summary>
            <p>{description}</p>
            {related && <Link href={`/work/${related.slug}`}>{related.title} <ArrowUpRight size={15} aria-hidden="true" /></Link>}
          </details>;
        })}
      </div>)}
    </div>
  </>;
}

type Activity = { count: number; repos: { name: string; url: string; pushedAt: string }[] };
export function GitHubActivity() {
  const [activity, setActivity] = useState<Activity>();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!target || status !== 'idle') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setStatus('loading');
    }, { rootMargin: '200px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [target, status]);

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    fetch('/api/github', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('GitHub unavailable');
        return response.json() as Promise<Activity>;
      })
      .then((data) => { setActivity(data); setStatus('ready'); })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [status]);

  return <article className="dashboard-panel github-widget" ref={setTarget}>
    <div className="panel-heading"><CodeXml size={19} aria-hidden="true" /><h3>GitHub activity</h3><ExternalLink href={profile.github} aria-label="Open GitHub profile"><ArrowUpRight size={18} /></ExternalLink></div>
    {activity ? <>
      <p>{activity.count} public repositories</p>
      {activity.repos.length ? <ul>{activity.repos.map((repo) => <li key={repo.url}>
        <ExternalLink href={repo.url}>{repo.name}</ExternalLink>
        <time dateTime={repo.pushedAt}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: profile.timezone }).format(new Date(repo.pushedAt))}</time>
      </li>)}</ul> : <p>No recent public repository updates.</p>}
    </> : <p role="status">{status === 'error' ? 'GitHub activity is unavailable right now.' : 'Loading public activity…'}</p>}
    {status === 'error' && <button type="button" className="text-link" onClick={() => setStatus('loading')}>Try again</button>}
  </article>;
}
