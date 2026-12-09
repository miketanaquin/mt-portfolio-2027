'use client';

import dynamic from 'next/dynamic';
import type { ExperimentSlug } from '@/content/experiments';

const loading = () => <div className="lab-stage" role="status">Loading experiment…</div>;
const labs = {
  'magnetic-interaction': dynamic(() => import('./magnetic'), { loading, ssr: false }),
  'particle-field': dynamic(() => import('./particles'), { loading, ssr: false }),
  'spring-physics': dynamic(() => import('./spring'), { loading, ssr: false }),
  'orbital-geometry': dynamic(() => import('./geometry'), { loading, ssr: false }),
  'ui-motion': dynamic(() => import('./ui-motion'), { loading, ssr: false }),
};

export function LabLoader({ slug }: { slug: ExperimentSlug }) {
  const Lab = labs[slug];
  return <Lab />;
}
