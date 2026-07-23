import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { STORAGE_KEYS } from '../config';
import {
  CONSENT_OPERATOR_VERSION,
  CONSENT_SPEAKER_VERSION,
} from '../data/demoPack';
import type { LicenseChoice, LocalClip } from '../types';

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
  grantOperatorConsent: () => Promise<void>;
  grantSpeakerConsent: (license: LicenseChoice) => void;
  resetSpeakerConsent: () => void;
  addClip: (
    clip: Omit<
      LocalClip,
      'id' | 'createdAt' | 'operatorConsentVersion' | 'speakerConsentVersion'
    > & { id?: string }
  ) => Promise<void>;
  clearClips: () => Promise<void>;
  removeClip: (id: string) => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [consentRaw, clipsRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.operatorConsent),
          AsyncStorage.getItem(STORAGE_KEYS.clips),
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
          setClips(JSON.parse(clipsRaw) as LocalClip[]);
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

  const writeClips = useCallback(async (next: LocalClip[]) => {
    setClips(next);
    await AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
  }, []);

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

  const addClip = useCallback(
    async (
      partial: Omit<
        LocalClip,
        'id' | 'createdAt' | 'operatorConsentVersion' | 'speakerConsentVersion'
      > & { id?: string }
    ) => {
      const clip: LocalClip = {
        id: partial.id ?? uid('clip'),
        trackId: partial.trackId,
        itemId: partial.itemId,
        mode: partial.mode,
        uri: partial.uri,
        license: partial.license,
        createdAt: new Date().toISOString(),
        operatorConsentVersion: CONSENT_OPERATOR_VERSION,
        speakerConsentVersion:
          partial.mode === 'guardian' ? CONSENT_SPEAKER_VERSION : undefined,
      };
      setClips((prev) => {
        const next = [clip, ...prev];
        void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const clearClips = useCallback(async () => {
    await writeClips([]);
  }, [writeClips]);

  const removeClip = useCallback(async (id: string) => {
    setClips((prev) => {
      const next = prev.filter((c) => c.id !== id);
      void AsyncStorage.setItem(STORAGE_KEYS.clips, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<SessionState>(
    () => ({
      hydrated,
      operatorConsented,
      operatorConsentAt,
      speakerConsented,
      speakerLicense,
      speakerConsentAt,
      clips,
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
      addClip,
      clearClips,
      removeClip,
    }),
    [
      hydrated,
      operatorConsented,
      operatorConsentAt,
      speakerConsented,
      speakerLicense,
      speakerConsentAt,
      clips,
      grantOperatorConsent,
      addClip,
      clearClips,
      removeClip,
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
