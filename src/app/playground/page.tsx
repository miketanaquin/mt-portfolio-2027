import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { experiments } from '@/content/experiments';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Engineering Playground — MIKE.', 'Five interactive studies in motion, spring physics, particles, and WebGL.', '/playground');

export default function Playground() {
  return <>
    <header className="shell route-head"><p className="eyebrow"><span /> Engineering playground</p><h1>Where curiosity<br />becomes code<span>.</span></h1><p>Five hands-on experiments in interaction, motion, and browser rendering.</p></header>
    <ol className="shell experiment-list route-list">
      {experiments.map((experiment) => <li key={experiment.slug}><Link href={`/playground/${experiment.slug}`}>
        <span className="experiment-mark" aria-hidden="true">{experiment.mark}</span>
        <div><h2>{experiment.title}</h2><p>{experiment.description}</p></div>
        <ArrowUpRight size={20} aria-hidden="true" />
      </Link></li>)}
    </ol>
  </>;
}
