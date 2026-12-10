import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { ExternalLink } from '@/components/external-link';
import type { Project } from '@/content/projects';

function ProjectLinks({ source, demo }: { source?: string; demo?: string }) {
  if (!source && !demo) return null;
  return <div className="project-external">
    {source && <ExternalLink className="text-link" href={source}>Source code <ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>}
    {demo && <ExternalLink className="text-link" href={demo}>Live demo <ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>}
  </div>;
}

export function ProjectArt({ project }: { project: Project }) {
  if (project.artwork) return (
    <figure className={`project-art authentic-art ${project.color}${project.artwork.mobile ? ' project-screenshot' : ''}`}>
      <Image src={project.artwork.src} alt={project.artwork.alt} fill sizes="(max-width: 720px) 90vw, 55vw" />
      <figcaption><span>{project.artwork.label}</span><span>{project.year}</span></figcaption>
    </figure>
  );
  const announcement = project.slug === 'announcement-system';
  return (
    <figure className={`project-art ${project.color}`}>
      <svg viewBox="0 0 600 340" aria-hidden="true">
        <g className="art-guides" fill="none">
          <circle cx="300" cy="170" r="130" /><circle cx="300" cy="170" r="100" />
          <path d="M80 170h440M300 20v300M115 62h370v216H115z" />
        </g>
        {announcement ? <g transform="translate(300 170)">
          <path className="art-deep" d="M-140-61h280v122h-280z" />
          <path className="art-mid" d="M-116-81h232v162h-232z" />
          <path className="art-main" d="M-91-102h182v204H-91z" />
          <path className="art-ink" fill="none" strokeWidth="5" strokeLinecap="round" d="M-45-40h90m-90 26h90m-90 26h58" />
          <circle cx="90" cy="-102" r="23" className="art-soft" />
          <path d="M90-113v13m0 7v1" className="art-ink" strokeWidth="3" strokeLinecap="round" />
        </g> : <g transform="translate(300 170)">
          <path className="art-deep" d="m0-112 130 72v92L0 122l-130-70v-92z" />
          <path className="art-mid" d="m0-112 130 72L0 28l-130-68z" />
          <path className="art-main" d="m0-64 66 36L0 8l-66-36zM0 40l66-36v40L0 80l-66-36V4z" />
          <path className="art-ink" fill="none" strokeWidth="2" d="M0 40v40" />
        </g>}
      </svg>
      <figcaption><span>Concept illustration</span><span>{project.year}</span></figcaption>
    </figure>
  );
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="project-card">
      <div className="project-preview">
        <ProjectArt project={project} />
        <div className="project-info">
          <div>
            <p className="mono project-category">{String(index + 1).padStart(2, '0')} / {project.category}</p>
            <h3><Link href={`/work/${project.slug}`} className="project-link">{project.title}<span className="visually-hidden"> case study</span></Link></h3>
            <p>{project.description}</p><p className="project-role mono">{project.status} · {project.role}</p>
          </div>
          <span className="arrow-box"><ArrowUpRight size={21} aria-hidden="true" /></span>
        </div>
      </div>
      <ul className="tags" aria-label={`${project.title} technologies`}>{project.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
      <ProjectLinks source={project.source} demo={project.demo} />
    </article>
  );
}

export function PixevoraCard() {
  return <article className="project-card pixevora-card">
    <figure className="project-art authentic-art blue project-screenshot">
      <picture>
        <source media="(max-width: 520px)" srcSet="/images/projects/pixevora-mobile.webp" />
        <Image src="/images/projects/pixevora-desktop.webp" alt="Screenshot of Pixevora" fill unoptimized />
      </picture>
    </figure>
    <div className="project-info"><div>
      <h3>Pixevora</h3>
      <p>An independent photography journal with curated collections, original stories, and live photo discovery powered by Unsplash.</p>
    </div></div>
    <ProjectLinks source="https://github.com/miketanaquin/pixevora" demo="https://pixevora.netlify.app/" />
  </article>;
}
