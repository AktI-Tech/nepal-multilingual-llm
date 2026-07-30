export type LicenseChoice = 'private' | 'research' | 'open';

export type ClipMode =
  | 'self'
  | 'guardian'
  | 'respeak'
  | 'teach'
  | 'story';

export type UploadState = 'pending' | 'uploading' | 'uploaded' | 'failed';

export type LocalClip = {
  id: string;
  trackId: string;
  itemId: string | null;
  mode: ClipMode;
  uri: string;
  license: LicenseChoice;
  varietyId: string | null;
  note?: string;
  sourceClipId?: string;
  createdAt: string;
  operatorConsentVersion: string;
  speakerConsentVersion?: string;
  uploadStatus?: UploadState;
  serverId?: string;
  uploadError?: string;
  uploadedAt?: string;
};

export type ProgressState = {
  practicedItemIds: string[];
  quizCorrect: number;
  quizAttempts: number;
};

export type RootStackParamList = {
  Home: undefined;
  Origin: undefined;
  Phrasebook: undefined;
  About: undefined;
  Profile: undefined;
  Progress: undefined;
  Contribute: undefined;
  OperatorConsent: {
    next: 'learn' | 'self' | 'guardian' | 'quiz' | 'contribute' | 'respeak' | 'teach' | 'story';
  };
  Learn: undefined;
  LearnItem: { itemId: string; index: number };
  Quiz: undefined;
  Packs: undefined;
  SelfRecord: { itemId?: string };
  Respeak: undefined;
  Teach: undefined;
  Story: undefined;
  GuardianConsent: { after?: 'record' | 'story' };
  GuardianRecord: { itemId?: string; mode?: 'guardian' | 'story' };
  Queue: undefined;
};
