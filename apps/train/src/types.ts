export type LicenseChoice = 'private' | 'research' | 'open';

export type LocalClip = {
  id: string;
  trackId: string;
  itemId: string | null;
  mode: 'self' | 'guardian';
  uri: string;
  license: LicenseChoice;
  createdAt: string;
  operatorConsentVersion: string;
  speakerConsentVersion?: string;
};

export type RootStackParamList = {
  Home: undefined;
  Origin: undefined;
  Phrasebook: undefined;
  About: undefined;
  OperatorConsent: { next: 'learn' | 'self' | 'guardian' };
  Learn: undefined;
  LearnItem: { itemId: string; index: number };
  SelfRecord: { itemId?: string };
  GuardianConsent: undefined;
  GuardianRecord: { itemId?: string };
  Queue: undefined;
};
