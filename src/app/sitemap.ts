import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/metadata';
import { projects } from '@/content/projects';
import { experiments } from '@/content/experiments';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/work', '/playground', ...projects.map(({ slug }) => `/work/${slug}`), ...experiments.map(({ slug }) => `/playground/${slug}`)]
    .map((path) => ({ url: new URL(path, siteUrl).href }));
}
