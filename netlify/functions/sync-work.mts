import { timingSafeEqual } from 'node:crypto';
import serverlessChromium from '@sparticuz/chromium';
import { chromium, type Browser } from 'playwright-core';
import { profile } from '../../src/content/profile.ts';
import { projects } from '../../src/content/projects.ts';
import { captureWork } from '../../src/lib/capture-work.mjs';
import { initialWork, workCatalogKey, type PublishedWork } from '../../src/lib/work-catalog.ts';
import { discoverWork, reconcileWork, type GitHubRepo, type NetlifySite } from '../../src/lib/work-discovery.ts';
import { getWorkStore } from '../../src/lib/work-storage.ts';

export const config = { background: true };

async function listAll<T>(endpoint: string, headers: Record<string, string>): Promise<T[]> {
  const results: T[] = [];
  // Follow only the provider's pagination signal, keeping the credential on its API origin.
  for (let page = 1; page <= 100; page++) {
    const url = new URL(endpoint);
    url.searchParams.set('per_page', '100');
    url.searchParams.set('page', String(page));
    const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`${url.hostname} returned ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error(`${url.hostname} returned an invalid project list.`);
    results.push(...data);
    if (!/\brel="next"/.test(response.headers.get('link') ?? '')) return results;
  }
  throw new Error('The Works sync exceeded the pagination limit.');
}

export default async function syncWork(request: Request, context: { site: { id?: string } }) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const secret = process.env.WORK_SYNC_SECRET;
  const token = process.env.WORK_NETLIFY_TOKEN;
  const team = process.env.WORK_NETLIFY_TEAM;
  if (!secret || !token || !team) return new Response(null, { status: 503 });
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return new Response(null, { status: 401 });

  const started = Date.now();
  const owner = profile.githubUsername;
  const store = getWorkStore();
  const [previous, repos, sites] = await Promise.all([
    store.getWithMetadata(workCatalogKey, { type: 'json' }),
    listAll<GitHubRepo>(`https://api.github.com/users/${owner}/repos?type=owner`, {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'mike-portfolio',
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    }),
    listAll<NetlifySite>(`https://api.netlify.com/api/v1/${encodeURIComponent(team)}/sites`, { Authorization: `Bearer ${token}` }),
  ]);
  const oldEntries: PublishedWork[] = previous?.data ?? initialWork;
  const candidates = discoverWork({ owner, portfolioSiteId: context.site.id, repos, sites,
    excludedSources: projects.flatMap(({ source }) => source ? [source] : []),
  });

  let browser: Browser | undefined;
  let next: PublishedWork[];
  try {
    next = await reconcileWork(candidates, oldEntries, async ({ siteId, deployId, screenshotUrl }) => {
      if (Date.now() - started > 10 * 60_000) return null;
      try {
        browser ??= await chromium.launch({
          executablePath: await serverlessChromium.executablePath(), args: serverlessChromium.args,
          env: { PATH: process.env.PATH, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH, FONTCONFIG_PATH: process.env.FONTCONFIG_PATH },
        });
        const images = await captureWork(browser, screenshotUrl);
        const imageKey = `${siteId}/${deployId}`;
        await Promise.all([
          store.set(`screenshots/${imageKey}/desktop`, Uint8Array.from(images.desktop).buffer, { onlyIfNew: true }),
          store.set(`screenshots/${imageKey}/mobile`, Uint8Array.from(images.mobile).buffer, { onlyIfNew: true }),
        ]);
        return {
          desktop: `/work-assets/${imageKey}/desktop`, mobile: `/work-assets/${imageKey}/mobile`,
        };
      } catch (error) {
        console.warn(`Could not capture ${screenshotUrl}; the next sync will retry.`, error);
        return null;
      }
    });
  } finally {
    await browser?.close();
  }

  if (!previous || JSON.stringify(next) !== JSON.stringify(oldEntries)) {
    const result = await store.setJSON(workCatalogKey, next, previous?.etag ? { onlyIfMatch: previous.etag } : { onlyIfNew: true });
    if (!result.modified) console.info('A concurrent Works sync updated the catalog.');
  }
  console.info(`Works sync checked ${candidates.length} eligible project(s) and prepared ${next.length} card(s).`);
}
