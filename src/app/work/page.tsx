import { connection } from 'next/server';
import { ProjectCard, PublishedWorkCard } from '@/components/project-card';
import { projects } from '@/content/projects';
import { pageMetadata } from '@/lib/metadata';
import { getPublishedWork } from '@/lib/work-storage';

export const metadata = pageMetadata('Work — MIKE.', 'Project case studies spanning media, commerce, internal operations, and education.', '/work');

export default async function Work() {
  await connection();
  const published = await getPublishedWork();
  return <>
    <header className="shell route-head"><p className="eyebrow"><span /> Project archive</p><h1>Work<span>.</span></h1><p>Web applications, product interfaces, and internal tools I’ve helped design, build, and maintain.</p></header>
    <div className="shell work-grid route-list">
      {projects.slice(0, 1).map((project) => <ProjectCard key={project.slug} project={project} index={0} />)}
      {published.map((project) => <PublishedWorkCard key={project.source} project={project} />)}
      {projects.slice(1).map((project, index) => <ProjectCard key={project.slug} project={project} index={index + 1} />)}
    </div>
  </>;
}
