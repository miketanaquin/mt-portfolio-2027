import { ProjectCard } from '@/components/project-card';
import { projects } from '@/content/projects';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Work — MIKE.', 'Project case studies spanning media, commerce, internal operations, and education.', '/work');

export default function Work() {
  return <>
    <header className="shell route-head"><p className="eyebrow"><span /> Project archive</p><h1>Work<span>.</span></h1><p>Web applications, product interfaces, and internal tools I’ve helped design, build, and maintain.</p></header>
    <div className="shell work-grid route-list">
      {projects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}
    </div>
  </>;
}
