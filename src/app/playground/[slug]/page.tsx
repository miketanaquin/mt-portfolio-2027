import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { experiments } from '@/content/experiments';
import { LabLoader } from '@/components/labs/loader';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return experiments.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const experiment = experiments.find((item) => item.slug === slug);
  if (!experiment) notFound();
  return pageMetadata(`${experiment.title} — MIKE.`, experiment.description, `/playground/${slug}`);
}
export default async function ExperimentPage({ params }: Props) {
  const { slug } = await params;
  const experiment = experiments.find((item) => item.slug === slug);
  if (!experiment) notFound();
  return <>
    <header className="shell route-head"><Link href="/playground" className="text-link"><ArrowLeft size={18} aria-hidden="true" /> Playground</Link>
      <p className="eyebrow"><span /> Interaction study</p><h1>{experiment.title}<span>.</span></h1><p>{experiment.description}</p>
    </header>
    <div className="shell">
      <LabLoader slug={experiment.slug} />
      <section className="implementation"><h2>Implementation notes</h2><p>{experiment.note}</p>
        <ul className="tags">{experiment.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      </section>
    </div>
  </>;
}
