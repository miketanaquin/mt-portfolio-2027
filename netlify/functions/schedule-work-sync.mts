export const config = { schedule: '17 * * * *' };

export default async function scheduleWorkSync(request: Request, context: { site: { url?: string } }) {
  const secret = process.env.WORK_SYNC_SECRET;
  if (!secret || !process.env.WORK_NETLIFY_TEAM || !process.env.WORK_NETLIFY_TOKEN) return;

  const url = new URL('/.netlify/functions/sync-work', context.site.url ?? request.url);
  const response = await fetch(url, {
    method: 'POST', headers: { Authorization: `Bearer ${secret}` }, redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status !== 202) throw new Error(`Unable to start the Works sync (${response.status}).`);
}
