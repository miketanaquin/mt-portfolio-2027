# MIKE. — Beyond the interface

Portfolio of Mike Louie O. Tañaquin, Front-End Engineer. Built with the Next.js App Router, React, strict TypeScript, and a responsive CSS design system.

## Local development

Use Node.js 22.17 or later in the Node.js 22 release line.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The homepage, work archive, and playground are available at `/`, `/work`, and `/playground`.

## Configuration

The site runs without environment variables. Copy `.env.example` to `.env.local` to customize local settings.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Canonical public origin. Defaults to `https://miketanaquin.netlify.app`. Set this before building for a different production domain. |
| `GITHUB_TOKEN` | Optional server-only token for higher GitHub API rate limits. Never put it in a public variable. |

Professional content lives in `src/content`. Set `profile.availability` to show a confirmed availability message. Add public project URLs to the relevant project entry once verified. AuraKicks includes desktop and mobile screenshots captured from a local copy of the public storefront. MiloCinema includes desktop and mobile screenshots from its live homepage. The former Multimedia Streaming and Sneaker E-commerce case-study URLs redirect to MiloCinema and AuraKicks, respectively. Other projects use labeled concept illustrations. The portrait and downloadable résumé came from the previous portfolio.

## Architecture

- `src/app` contains prerendered content routes, canonical metadata, crawl directives, and the server-side GitHub endpoint. Public GitHub responses are cached for 15 minutes. The widget loads near the viewport and offers a retry on failure.
- `src/components` contains the navigation, keyboard-accessible command palette, homepage widgets, project illustrations, and five individually loaded experiments.
- `src/lib/orbit.mjs` describes the torus knot. The WebGL renderer and static preview share its geometry. The homepage activates WebGL only on capable desktop devices with motion enabled and pauses drawing offscreen. The geometry lab renders on input.
- `public/branding` and `public/images` contain the SVG identity, sharing graphics, and optimized WebP assets. To regenerate the artwork, run `node scripts/create-art.mjs`. To also regenerate the portrait, pass the path to the original photograph.
- Fontsource bundles Space Grotesk, Geist Sans, and Geist Mono locally. Lucide provides interface icons. The playground uses native browser APIs and CSS transitions.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

With the production server running and Chrome installed, run `node tests/browser.mjs`. Set `BROWSER_PATH` to use a specific Chromium executable or `TEST_BASE_URL` for another local URL. The script saves desktop and mobile screenshots in `test-results/`.

## Hosting

For Netlify, import this workspace as a Next.js project. The included `netlify.toml` specifies the build and output settings. Keep the Next.js runtime enabled for the API route and image optimization. For Vercel, import the project and use the Next.js preset. Configure `SITE_URL` if using a different domain and add a server-side `GITHUB_TOKEN` only if needed. Run `npm run build` for the production build, or `npm start` to serve it locally. The redesign has not been deployed.

### Automatic Works updates

In the portfolio's Netlify project, add these environment variables with the Functions scope and Production deploy context, then redeploy.

| Variable | Purpose |
| --- | --- |
| `WORK_NETLIFY_TEAM` | Slug of the Netlify team that owns the projects to discover. |
| `WORK_NETLIFY_TOKEN` | Netlify personal access token with access to list that team's projects. |
| `WORK_SYNC_SECRET` | A random secret of at least 32 bytes that authorizes the background sync. |

The schedule runs at minute 17 every hour. To refresh immediately, open **Logs & Metrics → Functions → schedule-work-sync** in Netlify and choose **Run now**. Check the `sync-work` function logs for the result. The sync reads public GitHub repos, matches them against ready production deploys in the configured team, and captures desktop and mobile WebP screenshots. The Works page reads the latest catalog from Netlify Blobs. Pixevora uses the included production screenshots until the first sync. A new project appears after its first successful capture, and existing screenshots stay available while a refresh retries.

