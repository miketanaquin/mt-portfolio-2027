import assert from 'node:assert/strict';
import test from 'node:test';
import { discoverWork, reconcileWork } from '../src/lib/work-discovery.ts';
import { initialWork } from '../src/lib/work-catalog.ts';
import syncWork from '../netlify/functions/sync-work.mts';

const owner = 'miketanaquin';
const repo = (name, overrides = {}) => ({
  name, full_name: `${owner}/${name}`, html_url: `https://github.com/${owner}/${name}`,
  description: null, private: false, fork: false, ...overrides,
});
const site = (name, overrides = {}) => ({
  id: `site-${name}`, name, build_settings: { provider: 'github', repo_path: `${owner}/${name}` },
  published_deploy: { id: `deploy-${name}`, state: 'ready', context: 'production', published_at: '2026-12-10T00:00:00Z' },
  ...overrides,
});

test('discovers only unique public GitHub projects with a ready Netlify production deploy', () => {
  const names = ['pixevora', 'eligible', 'preview', 'unpublished', 'known', 'fork', 'secret', 'mt-portfolio-2027', 'github-only'];
  const candidates = discoverWork({
    owner, portfolioSiteId: 'portfolio-id', excludedSources: [repo('known').html_url],
    repos: names.map((name) => repo(name, { fork: name === 'fork', private: name === 'secret' })),
    sites: [site('pixevora'), site('eligible'), site('unpublished', { published_deploy: null }), site('known'),
      site('fork'), site('secret'), site('mt-portfolio-2027'), site('netlify-only'),
      site('preview', { published_deploy: { id: 'preview', state: 'ready', context: 'deploy-preview' } }),
      site('eligible-old', { build_settings: site('eligible').build_settings,
        published_deploy: { id: 'old', state: 'ready', context: 'production', published_at: '2026-12-09T00:00:00Z' } }),
    ],
  });
  assert.deepEqual(candidates.map(({ title, demo }) => [title, demo]), [
    ['Pixevora', 'https://pixevora.netlify.app/'], ['eligible', 'https://eligible.netlify.app/'],
  ]);
});

test('retains previous screenshots on failure and revisits an unfinished deploy on the next sync', async () => {
  const candidates = discoverWork({ owner, excludedSources: [], repos: [repo('pixevora'), repo('eligible')], sites: [site('pixevora'), site('eligible')] });
  const failed = await reconcileWork(candidates, initialWork, async () => null);
  assert.deepEqual(failed, initialWork);

  const fresh = { desktop: '/work-assets/site/deploy/desktop', mobile: '/work-assets/site/deploy/mobile' };
  const synced = await reconcileWork(candidates, failed, async () => fresh);
  assert.equal(synced.length, 2);
  assert.deepEqual(synced[0].screenshots, fresh);
  assert.match(synced[0].description, /photography journal/);
  const remaining = await reconcileWork(candidates.slice(1), synced, async () => assert.fail('Unchanged deploy was recaptured'));
  assert.deepEqual(remaining, [synced[1]]);
});

test('a temporary discovery API failure leaves the stored catalog untouched', async (t) => {
  const env = {
    WORK_SYNC_SECRET: 'fixture-secret', WORK_NETLIFY_TOKEN: 'fixture-token', WORK_NETLIFY_TEAM: 'fixture-team',
    NETLIFY_BLOBS_CONTEXT: Buffer.from(JSON.stringify({
      siteID: 'portfolio-id', token: 'fixture-token', edgeURL: 'https://blobs.example', uncachedEdgeURL: 'https://blobs.example',
    })).toString('base64'),
  };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  const calls = t.mock.method(globalThis, 'fetch', async (input) => {
    const { hostname } = new URL(input);
    if (hostname === 'api.netlify.com') return new Response(null, { status: 503 });
    return Response.json(hostname === 'blobs.example' ? initialWork : []);
  });
  const request = new Request('https://portfolio.example', { method: 'POST', headers: { Authorization: 'Bearer fixture-secret' } });
  await assert.rejects(syncWork(request, { site: { id: 'portfolio-id' } }), /api\.netlify\.com returned 503/);
  assert.ok(calls.mock.calls.some(({ arguments: [input] }) => new URL(input).hostname === 'blobs.example'));
  assert.ok(calls.mock.calls.every(({ arguments: [, options] }) => !options?.method || options.method.toLowerCase() === 'get'));
});
