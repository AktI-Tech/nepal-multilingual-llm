import type { LocalClip } from '../types';

export type UploadResult = {
  id: string;
  client_clip_id: string | null;
  review_status: string;
  audio_sha256: string;
  received_at: string;
};

export type HealthResult = {
  status: string;
  version: string;
  clip_count: number;
};

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}${path}`;
}

export async function checkHealth(
  baseUrl: string,
  apiKey?: string
): Promise<HealthResult> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (apiKey) headers['X-API-Key'] = apiKey;
  const res = await fetch(joinUrl(baseUrl, '/health'), { headers });
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return (await res.json()) as HealthResult;
}

/**
 * Upload one local recording. File is read from the device URI.
 */
export async function uploadClip(
  baseUrl: string,
  clip: LocalClip,
  options?: { apiKey?: string }
): Promise<UploadResult> {
  const form = new FormData();

  // React Native FormData file shape
  form.append('audio', {
    uri: clip.uri,
    name: `${clip.id}.m4a`,
    type: 'audio/m4a',
  } as unknown as Blob);

  form.append('client_clip_id', clip.id);
  form.append('track_id', clip.trackId);
  form.append('mode', clip.mode);
  form.append('license', clip.license);
  form.append('created_at', clip.createdAt);
  if (clip.itemId) form.append('item_id', clip.itemId);
  if (clip.varietyId) form.append('variety_id', clip.varietyId);
  if (clip.note) form.append('note', clip.note);
  if (clip.sourceClipId) form.append('source_clip_id', clip.sourceClipId);

  const consents = [clip.operatorConsentVersion, clip.speakerConsentVersion]
    .filter(Boolean)
    .join(',');
  if (consents) form.append('consent_versions', consents);

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options?.apiKey) {
    headers['X-API-Key'] = options.apiKey;
  }

  const res = await fetch(joinUrl(baseUrl, '/v1/clips'), {
    method: 'POST',
    headers,
    body: form,
  });

  if (!res.ok) {
    let detail = `Upload failed (${res.status})`;
    try {
      const body = (await res.json()) as { detail?: string };
      if (body.detail) detail = String(body.detail);
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return (await res.json()) as UploadResult;
}
