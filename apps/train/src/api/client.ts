import type { LocalClip } from '../types';

export type UploadResult = {
  id: string;
  client_clip_id: string | null;
  review_status: string;
  audio_sha256: string;
  received_at: string;
  org_id?: string;
};

export type HealthResult = {
  status: string;
  version: string;
  clip_count: number;
  storage_backend?: string;
};

export type RemotePackListItem = {
  id: string;
  org_id: string;
  track_id: string;
  title: string;
  version: string;
  published: boolean;
  item_count: number;
  updated_at: string;
};

export type RemotePackItem = {
  id: string;
  kind: string;
  meaning_ne: string;
  meaning_en: string;
  provisional_text: string;
  tags: string[];
  license: 'private' | 'research' | 'open';
  variety_id: string | null;
  source_clip_id: string | null;
  seed_audio_clip_id: string | null;
  sort_index: number;
};

export type RemotePack = {
  id: string;
  org_id: string;
  track_id: string;
  title: string;
  version: string;
  published: boolean;
  items: RemotePackItem[];
  updated_at: string;
};

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}${path}`;
}

function authHeaders(apiKey?: string): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (apiKey) headers['X-API-Key'] = apiKey;
  return headers;
}

export async function checkHealth(
  baseUrl: string,
  apiKey?: string
): Promise<HealthResult> {
  const res = await fetch(joinUrl(baseUrl, '/health'), {
    headers: authHeaders(apiKey),
  });
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return (await res.json()) as HealthResult;
}

export async function listPacks(
  baseUrl: string,
  apiKey?: string
): Promise<RemotePackListItem[]> {
  const res = await fetch(joinUrl(baseUrl, '/v1/packs'), {
    headers: authHeaders(apiKey),
  });
  if (!res.ok) {
    throw new Error(`List packs failed (${res.status})`);
  }
  return (await res.json()) as RemotePackListItem[];
}

export async function fetchPack(
  baseUrl: string,
  orgId: string,
  packId: string,
  apiKey?: string
): Promise<RemotePack> {
  const res = await fetch(
    joinUrl(baseUrl, `/v1/packs/${encodeURIComponent(orgId)}/${encodeURIComponent(packId)}`),
    { headers: authHeaders(apiKey) }
  );
  if (!res.ok) {
    throw new Error(`Fetch pack failed (${res.status})`);
  }
  return (await res.json()) as RemotePack;
}

/** Absolute URL for clip audio (app must send API key when required). */
export function clipAudioUrl(baseUrl: string, clipId: string): string {
  return joinUrl(baseUrl, `/v1/clips/${encodeURIComponent(clipId)}/audio`);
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
