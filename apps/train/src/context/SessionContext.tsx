import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { uploadClip as apiUploadClip } from '../api/client';
import { DEFAULT_API_BASE_URL, STORAGE_KEYS } from '../config';
import {
  CONSENT_OPERATOR_VERSION,
  CONSENT_SPEAKER_VERSION,
  DEMO_TRACK,
} from '../data/demoPack';
import type {
  LicenseChoice,
  LocalClip,
  ProgressState,
  UploadState,
} from '../types';

type OperatorConsentBlob = {
  granted: boolean;
  at: string | null;
  version: string;
};

type SessionState = {
  hydrated: boolean;
  operatorConsented: boolean;
  operatorConsentAt: string | null;
  speakerConsented: boolean;
  speakerLicense: LicenseChoice;
  speakerConsentAt: string | null;
  clips: LocalClip[];
  varietyId: string;
  progress: ProgressState;
  apiBaseUrl: string;
  apiKey: string;
  grantOperatorConsent: () => Promise<void>;
  grantSpeakerConsent: (license: LicenseChoice) => void;
  resetSpeakerConsent: () => void;
  setVarietyId: (id: string) => Promise<void>;
  setApiBaseUrl: (url: string) => Promise<void>;
  setApiKey: (key: string) => Promise<void>;
  markPracticed: (itemId: string) => Promise<void>;
  recordQuizResult: (correct: boolean) => Promise<void>;
  addClip: (
    clip: Omit<
      LocalClip,
      | 'id'
      | 'createdAt'
      | 'operatorConsentVersion'
      | 'speakerConsentVersion'
      | 'varietyId'
      | 'uploadStatus'
    > & { id?: string; varietyId?: string | null }
  ) => Promise<void>;
  clearClips: () => Promise<void>;
  removeClip: (id: string) => Promise<void>;
  exportQueuePayload: () => string;
  uploadOne: (id: string) => Promise<void>;
  uploadPending: () => Promise<{ ok: number; failed: number }>;
  pendingUploadCount: number;
};

const SessionContext = createContext<SessionState | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const emptyProgress = (): ProgressState => ({
  practicedItemIds: [],
  quizCorrect: 0,
  quizAttempts: 0,
});

function normalizeClip(c: LocalClip): LocalClip {
  return {
    ...c,
    varietyId: c.varietyId ?? null,
    uploadStatus: c.uploadStatus ?? 'pending',
  };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [operatorConsented, setOperatorConsented] = useState(false);
  const [operatorConsentAt, setOperatorConsentAt] = useState<string | null>(
    null
  );
  const [speakerConsented, setSpeakerConsented] = useState(false);
  const [speakerLicense, setSpeakerLicense] = useState<LicenseChoice>('private');
  const [speakerConsentAt, setSpeakerConsentAt] = useState<string | null>(null);
  const [clips, setClips] = useState<LocalClip[]>([]);
  const [varietyId, setVarietyIdState] = useState(
    DEMO_TRACK.varieties[0]?.id ?? 'demo-central'
  );
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [apiBaseUrl, setApiBaseUrlState] = useState(DEFAULT_API_BASE_URL);
  const [apiKey, setApiKeyState] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [
          consentRaw,
          clipsRaw,
          progressRaw,
          varietyRaw,
          apiUrlRaw,
          apiKeyRaw,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.operatorConsent),
          AsyncStorage.getItem(STORAGE_KEYS.clips),
          AsyncStorage.getItem(STORAGE_KEYS.progress),
          AsyncStorage.getItem(STORAGE_KEYS.varietyId),
          AsyncStorage.getItem(STORAGE_KEYS.apiBaseUrl),
          AsyncStorage.getItem(STORAGE_KEYS.apiKey),
        ]);
        if (cancelled) return;
        if (consentRaw) {
          const c = JSON.parse(consentRaw) as OperatorConsentBlob;
          if (c.granted && c.version === CONSENT_OPERATOR_VERSION) {
            setOperatorConsented(true);
            setOperatorConsentAt(c.at);
          }
        }
        if (clipsRaw) {
          const parsed = JSON.parse(clipsRaw) as LocalClip[];
          setClips(parsed.map(normalizeClip));
        }
        if (progressRaw) {
          setProgress(JSON.parse(progressRaw) as ProgressState);
        }
        if (varietyRaw) {
          setVarietyIdState(varietyRaw);
        }
        if (apiUrlRaw) {
          setApiBaseUrlState(apiUrlRaw);
        }
        if (apiKeyRaw) {
          setApiKeyState(apiKeyRaw);
        }
      } catch {
        // Fresh session if storage corrupt
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistClips = useCallback((next: LocalClip[]) => {
    setClips(next);
    void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
  }, []);

  const patchClip = useCallback(
    (id: string, patch: Partial<LocalClip>) => {
      setClips((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
        void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const grantOperatorConsent = useCallback(async () => {
    const at = new Date().toISOString();
    setOperatorConsented(true);
    setOperatorConsentAt(at);
    const blob: OperatorConsentBlob = {
      granted: true,
      at,
      version: CONSENT_OPERATOR_VERSION,
    };
    await AsyncStorage.setItem(
      STORAGE_KEYS.operatorConsent,
      JSON.stringify(blob)
    );
  }, []);

  const setVarietyId = useCallback(async (id: string) => {
    setVarietyIdState(id);
    await AsyncStorage.setItem(STORAGE_KEYS.varietyId, id);
  }, []);

  const setApiBaseUrl = useCallback(async (url: string) => {
    const cleaned = url.trim().replace(/\/+$/, '');
    setApiBaseUrlState(cleaned);
    await AsyncStorage.setItem(STORAGE_KEYS.apiBaseUrl, cleaned);
  }, []);

  const setApiKey = useCallback(async (key: string) => {
    setApiKeyState(key);
    await AsyncStorage.setItem(STORAGE_KEYS.apiKey, key);
  }, []);

  const markPracticed = useCallback(async (itemId: string) => {
    setProgress((prev) => {
      if (prev.practicedItemIds.includes(itemId)) return prev;
      const next = {
        ...prev,
        practicedItemIds: [...prev.practicedItemIds, itemId],
      };
      void AsyncStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordQuizResult = useCallback(async (correct: boolean) => {
    setProgress((prev) => {
      const next = {
        ...prev,
        quizAttempts: prev.quizAttempts + 1,
        quizCorrect: prev.quizCorrect + (correct ? 1 : 0),
      };
      void AsyncStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
      return next;
    });
  }, []);

  const addClip = useCallback(
    async (
      partial: Omit<
        LocalClip,
        | 'id'
        | 'createdAt'
        | 'operatorConsentVersion'
        | 'speakerConsentVersion'
        | 'varietyId'
        | 'uploadStatus'
      > & { id?: string; varietyId?: string | null }
    ) => {
      const needsSpeakerConsent =
        partial.mode === 'guardian' || partial.mode === 'story';
      const clip: LocalClip = {
        id: partial.id ?? uid('clip'),
        trackId: partial.trackId,
        itemId: partial.itemId,
        mode: partial.mode,
        uri: partial.uri,
        license: partial.license,
        varietyId:
          partial.varietyId === undefined ? varietyId : partial.varietyId,
        note: partial.note,
        sourceClipId: partial.sourceClipId,
        createdAt: new Date().toISOString(),
        operatorConsentVersion: CONSENT_OPERATOR_VERSION,
        speakerConsentVersion: needsSpeakerConsent
          ? CONSENT_SPEAKER_VERSION
          : undefined,
        uploadStatus: 'pending',
      };
      setClips((prev) => {
        const next = [clip, ...prev];
        void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
        return next;
      });
    },
    [varietyId]
  );

  const clearClips = useCallback(async () => {
    persistClips([]);
  }, [persistClips]);

  const removeClip = useCallback(async (id: string) => {
    setClips((prev) => {
      const next = prev.filter((c) => c.id !== id);
      void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
      return next;
    });
  }, []);

  const uploadOne = useCallback(
    async (id: string) => {
      const clip = clips.find((c) => c.id === id);
      if (!clip) throw new Error('Clip not found');
      if (clip.uploadStatus === 'uploaded') return;
      if (!apiBaseUrl) throw new Error('Set API base URL first');

      patchClip(id, { uploadStatus: 'uploading', uploadError: undefined });
      try {
        const result = await apiUploadClip(apiBaseUrl, clip, {
          apiKey: apiKey || undefined,
        });
        patchClip(id, {
          uploadStatus: 'uploaded' as UploadState,
          serverId: result.id,
          uploadedAt: result.received_at,
          uploadError: undefined,
        });
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Upload failed';
        patchClip(id, { uploadStatus: 'failed', uploadError: message });
        throw e;
      }
    },
    [clips, apiBaseUrl, apiKey, patchClip]
  );

  const uploadPending = useCallback(async () => {
    const pending = clips.filter(
      (c) => c.uploadStatus !== 'uploaded' && c.uploadStatus !== 'uploading'
    );
    let ok = 0;
    let failed = 0;
    for (const c of pending) {
      try {
        await uploadOne(c.id);
        ok += 1;
      } catch {
        failed += 1;
      }
    }
    return { ok, failed };
  }, [clips, uploadOne]);

  const exportQueuePayload = useCallback(() => {
    return JSON.stringify(
      {
        app: 'nepal-oral-train',
        exportedAt: new Date().toISOString(),
        trackId: DEMO_TRACK.id,
        varietyId,
        apiBaseUrl,
        operatorConsentVersion: CONSENT_OPERATOR_VERSION,
        clips: clips.map((c) => ({
          id: c.id,
          trackId: c.trackId,
          itemId: c.itemId,
          mode: c.mode,
          license: c.license,
          varietyId: c.varietyId,
          note: c.note,
          sourceClipId: c.sourceClipId,
          createdAt: c.createdAt,
          localUri: c.uri,
          uploadStatus: c.uploadStatus,
          serverId: c.serverId,
          operatorConsentVersion: c.operatorConsentVersion,
          speakerConsentVersion: c.speakerConsentVersion,
        })),
      },
      null,
      2
    );
  }, [clips, varietyId, apiBaseUrl]);

  const pendingUploadCount = useMemo(
    () =>
      clips.filter(
        (c) => c.uploadStatus === 'pending' || c.uploadStatus === 'failed'
      ).length,
    [clips]
  );

  const value = useMemo<SessionState>(
    () => ({
      hydrated,
      operatorConsented,
      operatorConsentAt,
      speakerConsented,
      speakerLicense,
      speakerConsentAt,
      clips,
      varietyId,
      progress,
      apiBaseUrl,
      apiKey,
      grantOperatorConsent,
      grantSpeakerConsent: (license: LicenseChoice) => {
        setSpeakerConsented(true);
        setSpeakerLicense(license);
        setSpeakerConsentAt(new Date().toISOString());
      },
      resetSpeakerConsent: () => {
        setSpeakerConsented(false);
        setSpeakerLicense('private');
        setSpeakerConsentAt(null);
      },
      setVarietyId,
      setApiBaseUrl,
      setApiKey,
      markPracticed,
      recordQuizResult,
      addClip,
      clearClips,
      removeClip,
      exportQueuePayload,
      uploadOne,
      uploadPending,
      pendingUploadCount,
    }),
    [
      hydrated,
      operatorConsented,
      operatorConsentAt,
      speakerConsented,
      speakerLicense,
      speakerConsentAt,
      clips,
      varietyId,
      progress,
      apiBaseUrl,
      apiKey,
      grantOperatorConsent,
      setVarietyId,
      setApiBaseUrl,
      setApiKey,
      markPracticed,
      recordQuizResult,
      addClip,
      clearClips,
      removeClip,
      exportQueuePayload,
      uploadOne,
      uploadPending,
      pendingUploadCount,
    ]
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
