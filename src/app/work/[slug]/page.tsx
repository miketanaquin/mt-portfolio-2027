import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ProjectArt } from '@/components/project-card';
import { ExternalLink } from '@/components/external-link';
import { projects } from '@/content/projects';
import { projectEngineering } from '@/content/project-engineering';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return pageMetadata(`${project.title} — MIKE.`, project.description, `/work/${slug}`);
}
export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const related = projects.filter((item) => item.slug !== slug)
    .sort((a, b) => b.stack.filter((tech) => project.stack.includes(tech)).length - a.stack.filter((tech) => project.stack.includes(tech)).length)
    .slice(0, 2);
  return <>
    <header className="shell route-head"><Link href="/work" className="text-link"><ArrowLeft size={18} aria-hidden="true" /> All projects</Link>
      <p className="eyebrow"><span /> {project.category} / {project.year}</p>
      <h1>{project.title}<span>.</span></h1><p>{project.description}</p>
    </header>
    <div className="shell">
      <div className={`case-art ${project.artwork?.mobile ? "responsive-previews" : ""}`}><ProjectArt project={project} />
        {project.artwork?.mobile && <figure className="mobile-preview"><Image src={project.artwork.mobile} alt={`Mobile view of the ${project.title} homepage`} width={430} height={900} sizes="(max-width: 720px) 64vw, 20vw" /><figcaption className="mono">Mobile screenshot</figcaption></figure>}
      </div>
      <dl className="case-meta">
        <div><dt className="mono">Role</dt><dd>{project.role}</dd></div>
        <div><dt className="mono">Project type</dt><dd>{project.status}</dd></div>
        <div><dt className="mono">Stack</dt><dd>{project.stack.join(' · ')}</dd></div>
      </dl>
      <div className="case-body">
        <article><h2>Objective</h2><p>{project.objective}</p></article>
        <article><h2>Implementation</h2><p>{project.implementation}</p></article>
        <article><h2>Key features</h2><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></article>
        {projectEngineering[slug]?.map(({ heading, body }) => <article key={heading}><h2>{heading}</h2><p>{body}</p></article>)}
        {(project.demo || project.source) && <article><h2>Project links</h2>
          {project.demo && <ExternalLink className="text-link" href={project.demo}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></ExternalLink>}
          {project.source && <ExternalLink className="text-link" href={project.source}>Source code <ArrowUpRight size={16} aria-hidden="true" /></ExternalLink>}
        </article>}
      </div>
      <aside className="related"><h2>Related work</h2>{related.map((item) => <Link href={`/work/${item.slug}`} className="text-link" key={item.slug}>{item.title} <ArrowUpRight size={17} aria-hidden="true" /></Link>)}</aside>
    </div>
  </>;
}
