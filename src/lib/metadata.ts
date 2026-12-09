import type { Metadata } from 'next';
import { profile } from '@/content/profile';

export const siteUrl = new URL(process.env.SITE_URL || 'https://miketanaquin.netlify.app');
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'MIKE.', type: 'website', images: ['/branding/social.png'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/branding/social.png'] },
  };
}
export const homeMetadata = pageMetadata('Mike Tañaquin — Front-End Engineer & Creative Developer', profile.description, '/');
