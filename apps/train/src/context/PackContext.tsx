import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clipAudioUrl,
  fetchPack,
  listPacks,
  type RemotePack,
  type RemotePackListItem,
} from '../api/client';
import { STORAGE_KEYS } from '../config';
import {
  DEMO_ITEMS,
  DEMO_TRACK,
  type LessonItem,
  sortedItems as demoSorted,
} from '../data/demoPack';
import { useSession } from './SessionContext';

export type AppLessonItem = LessonItem & {
  seed_audio_clip_id?: string | null;
  seed_audio_url?: string | null;
  source?: 'demo' | 'remote';
};

type PackState = {
  remotePack: RemotePack | null;
  remotePackList: RemotePackListItem[];
  activeItems: AppLessonItem[];
  packLabel: string;
  refreshPackList: () => Promise<void>;
  loadRemotePack: (orgId: string, packId: string) => Promise<void>;
  useDemoPack: () => Promise<void>;
  audioUrlForItem: (item: AppLessonItem) => string | null;
};

const PackContext = createContext<PackState | null>(null);

const REMOTE_PACK_KEY = '@nepal_oral/active_remote_pack_v1';

function remoteToLesson(item: RemotePack['items'][0], trackId: string): AppLessonItem {
  return {
    schema_version: '1.0.0',
    id: item.id,
    track_id: trackId,
    kind: item.kind,
    meaning: { en: item.meaning_en || item.id, ne: item.meaning_ne || item.id },
    provisional_text: item.provisional_text || item.meaning_en || '',
    image_id: null,
    seed_audio: null,
    tags: item.tags || [],
    license: item.license,
    sort_index: item.sort_index,
    seed_audio_clip_id: item.seed_audio_clip_id,
    source: 'remote',
  };
}

export function PackProvider({ children }: { children: React.ReactNode }) {
  const { apiBaseUrl, apiKey, hydrated } = useSession();
  const [remotePack, setRemotePack] = useState<RemotePack | null>(null);
  const [remotePackList, setRemotePackList] = useState<RemotePackListItem[]>([]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(REMOTE_PACK_KEY);
        if (raw && !cancelled) {
          setRemotePack(JSON.parse(raw) as RemotePack);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  const refreshPackList = useCallback(async () => {
    const list = await listPacks(apiBaseUrl, apiKey || undefined);
    setRemotePackList(list);
  }, [apiBaseUrl, apiKey]);

  const loadRemotePack = useCallback(
    async (orgId: string, packId: string) => {
      const pack = await fetchPack(apiBaseUrl, orgId, packId, apiKey || undefined);
      setRemotePack(pack);
      await AsyncStorage.setItem(REMOTE_PACK_KEY, JSON.stringify(pack));
    },
    [apiBaseUrl, apiKey]
  );

  const useDemoPack = useCallback(async () => {
    setRemotePack(null);
    await AsyncStorage.removeItem(REMOTE_PACK_KEY);
  }, []);

  const activeItems = useMemo((): AppLessonItem[] => {
    if (remotePack?.items?.length) {
      return [...remotePack.items]
        .sort((a, b) => a.sort_index - b.sort_index)
        .map((i) => remoteToLesson(i, remotePack.track_id));
    }
    return demoSorted().map((i) => ({ ...i, source: 'demo' as const }));
  }, [remotePack]);

  const packLabel = remotePack
    ? `${remotePack.title} v${remotePack.version}`
    : `${DEMO_TRACK.display_name.en} (demo)`;

  const audioUrlForItem = useCallback(
    (item: AppLessonItem) => {
      if (!item.seed_audio_clip_id) return null;
      return clipAudioUrl(apiBaseUrl, item.seed_audio_clip_id);
    },
    [apiBaseUrl]
  );

  const value = useMemo(
    () => ({
      remotePack,
      remotePackList,
      activeItems,
      packLabel,
      refreshPackList,
      loadRemotePack,
      useDemoPack,
      audioUrlForItem,
    }),
    [
      remotePack,
      remotePackList,
      activeItems,
      packLabel,
      refreshPackList,
      loadRemotePack,
      useDemoPack,
      audioUrlForItem,
    ]
  );

  return <PackContext.Provider value={value}>{children}</PackContext.Provider>;
}

export function usePack() {
  const ctx = useContext(PackContext);
  if (!ctx) throw new Error('usePack must be used within PackProvider');
  return ctx;
}

// silence unused import if DEMO_ITEMS only needed for types
void DEMO_ITEMS;
