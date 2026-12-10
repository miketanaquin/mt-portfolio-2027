import { getStore } from '@netlify/blobs';
import { initialWork, workCatalogKey, workStoreName, type PublishedWork } from './work-catalog.ts';

export function getWorkStore() {
  return getStore(workStoreName, { consistency: 'strong' });
}

export async function getPublishedWork(): Promise<PublishedWork[]> {
  if (!process.env.NETLIFY_BLOBS_CONTEXT && !globalThis.netlifyBlobsContext) return initialWork;

  try {
    return await getWorkStore().get(workCatalogKey, { type: 'json' }) ?? initialWork;
  } catch {
    console.error('Unable to read the synced Works catalog.');
    return initialWork;
  }
}
