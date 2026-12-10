export const workStoreName = 'portfolio-work';
export const workCatalogKey = 'catalog-v1';
export const pixevoraSource = 'https://github.com/miketanaquin/pixevora';
export const pixevoraDemo = 'https://pixevora.netlify.app/';

export type PublishedWork = {
  title: string;
  description: string | null;
  source: string;
  demo: string;
  deployedAt: string;
  screenshots: { desktop: string; mobile: string };
  deployId?: string;
};

export const initialWork: PublishedWork[] = [{
  title: 'Pixevora',
  description: 'An independent photography journal with curated collections, original stories, and live photo discovery powered by Unsplash.',
  source: pixevoraSource,
  demo: pixevoraDemo,
  deployedAt: '',
  screenshots: {
    desktop: '/images/projects/pixevora-desktop.webp',
    mobile: '/images/projects/pixevora-mobile.webp',
  },
}];

export function repositoryKey(source: string) {
  return source.replace(/(?:\.git)?\/+$/, '').replace(/\.git$/, '').toLowerCase();
}
