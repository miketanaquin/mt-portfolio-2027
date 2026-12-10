import { profile } from '@/content/profile';
import { pixevoraSource, repositoryKey } from '@/lib/work-catalog';
import { getPublishedWork } from '@/lib/work-storage';

type Repository = { name: string; html_url: string; pushed_at: string | null; fork: boolean };

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const options = {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'mike-portfolio',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'force-cache' as const,
    next: { revalidate: 900 },
  };
  const endpoint = `https://api.github.com/users/${profile.githubUsername}`;
  try {
    const [account, repos, published] = await Promise.all([
      fetch(endpoint, options),
      fetch(`${endpoint}/repos?type=owner&sort=pushed&per_page=15`, options),
      getPublishedWork(),
    ]);
    if (!account.ok || !repos.ok) throw new Error('GitHub request failed');
    const { public_repos } = await account.json() as { public_repos: number };
    const repositories = await repos.json() as Repository[];
    const excluded = new Set([pixevoraSource, ...published.map((project) => repositoryKey(project.source))]);
    return Response.json({
      count: public_repos,
      repos: repositories.filter((repo) => !repo.fork && repo.pushed_at && !excluded.has(repositoryKey(repo.html_url))).slice(0, 3).map((repo) => ({
        name: repo.name, url: repo.html_url, pushedAt: repo.pushed_at,
      })),
    }, { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' } });
  } catch {
    return Response.json({ error: 'GitHub activity is unavailable.' }, { status: 503 });
  }
}
