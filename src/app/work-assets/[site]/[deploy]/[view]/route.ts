import { getWorkStore } from '@/lib/work-storage';

export async function GET(_request: Request, { params }: { params: Promise<{ site: string; deploy: string; view: string }> }) {
  const { site, deploy, view } = await params;
  if (![site, deploy].every((part) => /^[a-z0-9-]{1,80}$/i.test(part)) || (view !== 'desktop' && view !== 'mobile')) {
    return new Response(null, { status: 404 });
  }
  if (!process.env.NETLIFY_BLOBS_CONTEXT && !globalThis.netlifyBlobsContext) return new Response(null, { status: 404 });

  try {
    const image = await getWorkStore().get(`screenshots/${site}/${deploy}/${view}`, { type: 'stream' });
    if (!image) return new Response(null, { status: 404 });
    return new Response(image, { headers: {
      'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable',
    } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
