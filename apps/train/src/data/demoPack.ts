/** Embedded demo pack (mirrors data/packs/_demo). No real community audio. */

export type LessonItem = {
  schema_version: string;
  id: string;
  track_id: string;
  kind: string;
  meaning: { en: string; ne: string };
  provisional_text: string;
  image_id: string | null;
  seed_audio: null;
  tags: string[];
  license: 'private' | 'research' | 'open';
  sort_index: number;
};

export type Track = {
  schema_version: string;
  id: string;
  org_id: string;
  display_name: { en: string; ne: string; endonym: string };
  family: string;
  varieties: { id: string; label: string; notes?: string }[];
  homelands: string[];
  script_status: string;
  vitality_band: string;
  origin_summary: { en: string; ne: string };
  status: string;
  steward_name: string;
};

export const DEMO_TRACK: Track = {
  schema_version: '1.0.0',
  id: 'demo-himalayan',
  org_id: 'demo-org',
  display_name: {
    en: 'Demo Himalayan (fictional)',
    ne: 'डेमो हिमाली (काल्पनिक)',
    endonym: 'Demo',
  },
  family: 'demo',
  varieties: [
    {
      id: 'demo-central',
      label: 'Central (demo)',
      notes: 'Fictional variety for UI testing only',
    },
  ],
  homelands: ['demo-district'],
  script_status: 'provisional_devanagari',
  vitality_band: 'demo',
  origin_summary: {
    en: 'Fictional track for app development. Replace with a partner-gated real language track before any public learning launch.',
    ne: 'यो ट्र्याक एप विकासका लागि मात्र हो। सार्वजनिक सिकाइ अघि साझेदारसहितको वास्तविक भाषा ट्र्याक राख्नुहोस्।',
  },
  status: 'draft',
  steward_name: 'AKT Tech (demo)',
};

export const DEMO_ITEMS: LessonItem[] = [
  {
    schema_version: '1.0.0',
    id: 'demo-item-greeting',
    track_id: 'demo-himalayan',
    kind: 'phrase',
    meaning: { en: 'Hello', ne: 'नमस्ते' },
    provisional_text: '(demo greeting)',
    image_id: 'img-greeting',
    seed_audio: null,
    tags: ['greeting', 'core'],
    license: 'open',
    sort_index: 1,
  },
  {
    schema_version: '1.0.0',
    id: 'demo-item-water',
    track_id: 'demo-himalayan',
    kind: 'word',
    meaning: { en: 'water', ne: 'पानी' },
    provisional_text: '(demo water)',
    image_id: 'img-water',
    seed_audio: null,
    tags: ['swadesh', 'daily'],
    license: 'open',
    sort_index: 2,
  },
  {
    schema_version: '1.0.0',
    id: 'demo-item-mother',
    track_id: 'demo-himalayan',
    kind: 'word',
    meaning: { en: 'mother', ne: 'आमा' },
    provisional_text: '(demo mother)',
    image_id: 'img-mother',
    seed_audio: null,
    tags: ['family'],
    license: 'open',
    sort_index: 3,
  },
  {
    schema_version: '1.0.0',
    id: 'demo-item-food',
    track_id: 'demo-himalayan',
    kind: 'word',
    meaning: { en: 'food', ne: 'खाना' },
    provisional_text: '(demo food)',
    image_id: 'img-food',
    seed_audio: null,
    tags: ['daily'],
    license: 'open',
    sort_index: 4,
  },
  {
    schema_version: '1.0.0',
    id: 'demo-item-thankyou',
    track_id: 'demo-himalayan',
    kind: 'phrase',
    meaning: { en: 'Thank you', ne: 'धन्यवाद' },
    provisional_text: '(demo thank you)',
    image_id: 'img-thanks',
    seed_audio: null,
    tags: ['greeting', 'core'],
    license: 'open',
    sort_index: 5,
  },
];

export const CONSENT_OPERATOR_VERSION = 'consent-operator-2026-07-v1';
export const CONSENT_SPEAKER_VERSION = 'consent-speaker-guardian-2026-07-v1';
