import { pixevoraDemo, pixevoraSource, repositoryKey, type PublishedWork } from './work-catalog.ts';

export type GitHubRepo = {
  full_name: string;
  name: string;
  html_url: string;
  description: string | null;
  private: boolean;
  fork: boolean;
};

export type NetlifySite = {
  id: string;
  name: string;
  ssl_url?: string;
  password?: string | null;
  build_settings?: { provider?: string; repo_path?: string };
  git_provider?: string;
  published_deploy?: {
    id: string;
    state: string;
    context?: string | null;
    deploy_ssl_url?: string;
    published_at?: string;
    created_at?: string;
  } | null;
};

export function discoverWork({ owner, portfolioSiteId, excludedSources, repos, sites }: {
  owner: string;
  portfolioSiteId: string | undefined;
  excludedSources: string[];
  repos: GitHubRepo[];
  sites: NetlifySite[];
}) {
  const excluded = new Set(excludedSources.map(repositoryKey));
  excluded.add(`https://github.com/${owner}/mt-portfolio-2027`);
  const publicRepos = new Map(repos.filter((repo) => repo.private === false && repo.fork === false && repo.full_name.toLowerCase() === `${owner}/${repo.name.toLowerCase()}`)
    .map((repo) => [repo.full_name.toLowerCase(), repo]));

  const candidates = sites.flatMap((site) => {
    const deploy = site.published_deploy;
    const settings = site.build_settings;
    const repo = settings?.repo_path && publicRepos.get(settings.repo_path.toLowerCase());
    if (site.id === portfolioSiteId || site.password || (settings?.provider ?? site.git_provider) !== 'github' || !repo || !deploy) return [];
    if (deploy.state !== 'ready' || (deploy.context && deploy.context !== 'production')) return [];
    if (!/^[a-z0-9-]+$/.test(site.name) || ![site.id, deploy.id].every((id) => /^[a-z0-9-]+$/i.test(id))) return [];
    const source = `https://github.com/${repo.full_name}`;
    if (repositoryKey(repo.html_url) !== repositoryKey(source) || excluded.has(repositoryKey(source))) return [];

    const isPixevora = repositoryKey(source) === pixevoraSource;
    const production = `https://${site.name}.netlify.app/`;
    if (isPixevora && production !== pixevoraDemo) return [];
    const custom = site.ssl_url ? URL.parse(site.ssl_url) : null;
    const permalink = deploy.deploy_ssl_url ? URL.parse(deploy.deploy_ssl_url) : null;
    const deployOrigin = `https://${deploy.id}--${site.name}.netlify.app`;
    const demo = isPixevora ? pixevoraDemo : custom?.protocol === 'https:' && !custom.username && !custom.password ? custom.href : production;

    return [{
      siteId: site.id,
      deployId: deploy.id,
      deployedAt: deploy.published_at ?? deploy.created_at ?? '',
      screenshotUrl: demo !== production && permalink?.origin === deployOrigin ? `${deployOrigin}/` : production,
      demo,
      title: isPixevora ? 'Pixevora' : repo.name,
      description: repo.description,
      source: repo.html_url,
    }];
  });

  // Prefer the latest deployment when the same repo is linked to multiple sites.
  candidates.sort((a, b) => b.deployedAt.localeCompare(a.deployedAt) || a.siteId.localeCompare(b.siteId));
  const seen = new Set<string>();
  return candidates.filter(({ source }) => {
    const key = repositoryKey(source);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => Number(repositoryKey(b.source) === pixevoraSource) - Number(repositoryKey(a.source) === pixevoraSource));
}

type Candidate = ReturnType<typeof discoverWork>[number];

export async function reconcileWork(candidates: Candidate[], previous: PublishedWork[], refresh: (project: Candidate) => Promise<PublishedWork['screenshots'] | null>) {
  const oldBySource = new Map(previous.map((project) => [repositoryKey(project.source), project]));
  const next: PublishedWork[] = [];

  for (const candidate of candidates) {
    const { title, description, source, demo, deployId, deployedAt } = candidate;
    const old = oldBySource.get(repositoryKey(source));
    const screenshots = old?.deployId === deployId ? old.screenshots : await refresh(candidate);
    if (screenshots) next.push({ title, description: description ?? old?.description ?? null, source, demo, deployId, deployedAt, screenshots });
    else if (old) next.push(old);
  }

  return next;
}
