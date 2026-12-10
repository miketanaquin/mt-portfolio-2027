import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from '@/components/external-link';
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, Download, MapPin, Radio } from 'lucide-react';
import { profile, experience } from '@/content/profile';
import { featuredProjects, generalProjects } from '@/content/projects';
import { experiments } from '@/content/experiments';
import { ProjectCard } from '@/components/project-card';
import { HeroOrbit } from '@/components/hero-orbit';
import { GitHubActivity, CopyEmailButton, ManilaTime, TechnologyStack, AboutPanel } from '@/components/home-widgets';
import { homeMetadata, siteUrl } from '@/lib/metadata';

export const metadata = homeMetadata;

export default function Home() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': new URL('/#mike', siteUrl).href, name: profile.name, jobTitle: 'Front-End Engineer', url: siteUrl.href, sameAs: [profile.github, profile.linkedin], image: new URL('/images/portrait.webp', siteUrl).href },
      { '@type': 'WebSite', name: 'MIKE.', url: siteUrl.href, author: { '@id': new URL('/#mike', siteUrl).href } },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <section id="home" className="hero shell" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-main">
        <div className="hero-content">
          <p className="eyebrow"><span /> Front-end engineer / creative developer</p>
          <h1 id="hero-title">Beyond the<br /><em>interface<span>.</span></em></h1>
          <p className="hero-description">I’m Mike Tañaquin, a front-end engineer building responsive web interfaces with a focus on design, interaction, and the code that holds it all together.</p>
          <div className="actions">
            <Link className="button primary" href="#work">Explore my work <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <a href={profile.resume} download className="button secondary"><Download size={16} aria-hidden="true" /> Download résumé</a>
          </div>
        </div>
        <HeroOrbit />
        <div className="hero-annotation mono" aria-hidden="true"><i /> ORBITAL STUDY <span>01</span></div>
      </div>
      <div className="hero-bottom mono">
        <span><MapPin size={15} aria-hidden="true" /> RIZAL, PHILIPPINES <span className="timezone"> / UTC+08</span></span>
        <a href="#work">Scroll to explore <ArrowDown size={15} aria-hidden="true" /></a>
      </div>
    </section>

    <div className="shell stats" aria-label="Portfolio in numbers">
      <div><strong>2023</strong><span>Engineering career began</span></div>
      <div><strong>{String(generalProjects.length).padStart(2, '0')}</strong><span>Documented projects</span></div>
      <div><strong>{String(experiments.length).padStart(2, '0')}</strong><span>Interactive experiments</span></div>
    </div>

    <section id="work" className="shell section">
      <div className="section-head"><div><p className="eyebrow"><span /> Selected work</p><h2>Built with purpose<span>.</span></h2></div><Link className="text-link" href="/work">All projects <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
      <div className="work-grid">{featuredProjects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}</div>
    </section>

    <section id="about" className="shell section">
      <div className="section-head"><div><p className="eyebrow"><span /> About me</p><h2>The engineer behind<br />the experience<span>.</span></h2></div></div>
      <div className="about-grid">
        <AboutPanel className="bio"><p className="mono">Profile</p><h3>Mike Louie O. Tañaquin</h3><p>I turn design mockups into responsive, reusable components. My software engineering background in Laravel informs how I think about the interfaces I build, from the data they depend on to how they behave across browsers.</p><p>I care about clear code, accessible interactions, and making a page feel responsive on the devices people actually use.</p></AboutPanel>
        <figure className="portrait"><Image src="/images/portrait.webp" alt="Portrait of Mike Tañaquin" fill sizes="(max-width: 650px) 90vw, (max-width: 960px) 42vw, 30vw" /></figure>
        <AboutPanel className="location"><MapPin size={21} aria-hidden="true" /><h3>{profile.location}</h3><p className="mono"><ManilaTime /> PHT</p></AboutPanel>
        <AboutPanel className="education"><p className="mono">Education / {profile.education.dates}</p><h3>{profile.education.school}</h3><p>{profile.education.degree}</p></AboutPanel>
      </div>
    </section>

    <section id="stack" className="shell section">
      <div className="section-head"><div><p className="eyebrow"><span /> Technical arsenal</p><h2>Tools of the craft<span>.</span></h2></div></div>
      <TechnologyStack />
    </section>

    <section id="experience" className="shell section experience-section">
      <div className="section-head"><div><p className="eyebrow"><span /> Experience</p><h2>Experience that<br />shapes my work<span>.</span></h2></div></div>
      <ol className="timeline">
        {experience.map((job) => <li key={job.company}>
          <p className="mono">{job.dates}</p><h3>{job.role}</h3><p className="company">{job.company}</p><p>{job.summary}</p>
          <details><summary>Responsibilities</summary><ul>{job.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
            {job.projects.map((slug) => <Link key={slug} href={`/work/${slug}`}>{generalProjects.find((project) => project.slug === slug)?.title} <ArrowUpRight size={15} aria-hidden="true" /></Link>)}
          </details>
          <ul className="tags">{job.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
        </li>)}
      </ol>
    </section>

    <section id="playground" className="shell section">
      <div className="section-head"><div><p className="eyebrow"><span /> Engineering playground</p><h2>Where curiosity<br />becomes code<span>.</span></h2></div><Link href="/playground" className="text-link">Enter playground <ArrowRight size={18} aria-hidden="true" /></Link></div>
      <div className="lab-strip">{experiments.map((experiment) => <Link key={experiment.slug} href={`/playground/${experiment.slug}`}><span aria-hidden="true">{experiment.mark}</span><strong>{experiment.title}</strong><ArrowUpRight size={17} aria-hidden="true" /></Link>)}</div>
    </section>

    <section className="shell section developer-section" aria-labelledby="developer-title">
      <div className="section-head"><div><p className="eyebrow"><span /> Developer dashboard</p><h2 id="developer-title">Live signals<span>.</span></h2></div></div>
      <div className="dashboard">
        <GitHubActivity />
        <article className="dashboard-panel"><div className="panel-heading"><Clock3 size={19} aria-hidden="true" /><h3>Local time</h3></div><p className="clock"><ManilaTime /></p><p className="mono">Asia/Manila · UTC+08</p></article>
        <article className="dashboard-panel"><div className="panel-heading"><Radio size={19} aria-hidden="true" /><h3>Portfolio development</h3></div><p>Explore the interaction studies built for this portfolio.</p><Link className="text-link" href="/playground">View experiments <ArrowUpRight size={16} aria-hidden="true" /></Link>{profile.availability && <p>{profile.availability}</p>}</article>
      </div>
    </section>

    <section id="contact" className="shell section contact">
      <p className="eyebrow"><span /> Contact</p>
      <h2>Let’s build something<br />exceptional<span>.</span></h2>
      <p>Have a project, an opportunity, or an idea worth exploring? I’d love to hear from you.</p>
      <div className="actions"><a href={`mailto:${profile.email}`} className="button primary">Email me <ArrowUpRight size={17} aria-hidden="true" /></a><CopyEmailButton /></div>
      <div className="contact-links"><a href={`mailto:${profile.email}`}>{profile.email}</a><ExternalLink href={profile.github}>GitHub</ExternalLink><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink><a href={`tel:${profile.phone}`}>+63 906 139 5059</a><a href={profile.resume} download>Résumé <Download size={15} aria-hidden="true" /></a></div>
    </section>
  </>;
}
