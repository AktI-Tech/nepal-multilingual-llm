/** Embedded demo pack (mirrors data/packs/_demo + extras). No real community audio. */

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

export type StoryPrompt = {
  id: string;
  title_en: string;
  title_ne: string;
  prompt_en: string;
  prompt_ne: string;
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
    {
      id: 'demo-eastern',
      label: 'Eastern (demo)',
      notes: 'Second fictional variety so users practice picking a lect',
    },
  ],
  homelands: ['demo-district', 'demo-hills'],
  script_status: 'provisional_devanagari',
  vitality_band: 'demo',
  origin_summary: {
    en: 'Fictional track for app development. Replace with a partner-gated real language track before any public learning launch.',
    ne: 'यो ट्र्याक एप विकासका लागि मात्र हो। सार्वजनिक सिकाइ अघि साझेदारसहितको वास्तविक भाषा ट्र्याक राख्नुहोस्।',
  },
  status: 'draft',
  steward_name: 'AKT Tech (demo)',
};

function item(
  partial: Omit<LessonItem, 'schema_version' | 'track_id' | 'seed_audio' | 'license'>
): LessonItem {
  return {
    schema_version: '1.0.0',
    track_id: DEMO_TRACK.id,
    seed_audio: null,
    license: 'open',
    ...partial,
  };
}

export const DEMO_ITEMS: LessonItem[] = [
  item({
    id: 'demo-item-greeting',
    kind: 'phrase',
    meaning: { en: 'Hello', ne: 'नमस्ते' },
    provisional_text: '(demo greeting)',
    image_id: 'img-greeting',
    tags: ['greeting', 'core'],
    sort_index: 1,
  }),
  item({
    id: 'demo-item-water',
    kind: 'word',
    meaning: { en: 'water', ne: 'पानी' },
    provisional_text: '(demo water)',
    image_id: 'img-water',
    tags: ['swadesh', 'daily'],
    sort_index: 2,
  }),
  item({
    id: 'demo-item-mother',
    kind: 'word',
    meaning: { en: 'mother', ne: 'आमा' },
    provisional_text: '(demo mother)',
    image_id: 'img-mother',
    tags: ['family'],
    sort_index: 3,
  }),
  item({
    id: 'demo-item-food',
    kind: 'word',
    meaning: { en: 'food', ne: 'खाना' },
    provisional_text: '(demo food)',
    image_id: 'img-food',
    tags: ['daily'],
    sort_index: 4,
  }),
  item({
    id: 'demo-item-thankyou',
    kind: 'phrase',
    meaning: { en: 'Thank you', ne: 'धन्यवाद' },
    provisional_text: '(demo thank you)',
    image_id: 'img-thanks',
    tags: ['greeting', 'core'],
    sort_index: 5,
  }),
  item({
    id: 'demo-item-house',
    kind: 'word',
    meaning: { en: 'house', ne: 'घर' },
    provisional_text: '(demo house)',
    image_id: 'img-house',
    tags: ['daily', 'swadesh'],
    sort_index: 6,
  }),
  item({
    id: 'demo-item-river',
    kind: 'word',
    meaning: { en: 'river', ne: 'नदी' },
    provisional_text: '(demo river)',
    image_id: 'img-river',
    tags: ['land', 'swadesh'],
    sort_index: 7,
  }),
  item({
    id: 'demo-item-child',
    kind: 'word',
    meaning: { en: 'child', ne: 'बच्चा' },
    provisional_text: '(demo child)',
    image_id: 'img-child',
    tags: ['family'],
    sort_index: 8,
  }),
];

/** Guardian / family free-speech prompts (default private). */
export const STORY_PROMPTS: StoryPrompt[] = [
  {
    id: 'story-festival',
    title_en: 'A festival memory',
    title_ne: 'चाडपर्वको सम्झना',
    prompt_en: 'Ask them to tell about a festival or celebration from their youth.',
    prompt_ne: 'उहाँलाई युवाकालको कुनै चाडपर्वको कथा भन्न अनुरोध गर्नुहोस्।',
  },
  {
    id: 'story-place',
    title_en: 'A special place',
    title_ne: 'विशेष ठाउँ',
    prompt_en: 'Ask about a river, hill, village, or market they remember well.',
    prompt_ne: 'उहाँलाई याद भएको नदी, डाँडा, गाउँ वा बजारको बारेमा सोध्नुहोस्।',
  },
  {
    id: 'story-food',
    title_en: 'Food & kitchen',
    title_ne: 'खाना र भान्सा',
    prompt_en: 'Ask how a traditional dish was prepared at home.',
    prompt_ne: 'घरमा कुनै परम्परागत परिकार कसरी बनाइन्थ्यो भनेर सोध्नुहोस्।',
  },
  {
    id: 'story-words',
    title_en: 'Words we are losing',
    title_ne: 'हराउँदै गएका शब्द',
    prompt_en: 'Ask for three words younger people rarely use now.',
    prompt_ne: 'अहिलेका युवाले कम प्रयोग गर्ने तीन शब्द सोध्नुहोस्।',
  },
];

export const CONSENT_OPERATOR_VERSION = 'consent-operator-2026-07-v1';
export const CONSENT_SPEAKER_VERSION = 'consent-speaker-guardian-2026-07-v1';

export function sortedItems(): LessonItem[] {
  return [...DEMO_ITEMS].sort((a, b) => a.sort_index - b.sort_index);
}
