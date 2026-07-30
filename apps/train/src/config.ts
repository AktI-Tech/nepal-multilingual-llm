/** App + Hugging Face org constants (read-only; no write tokens). */

export const HF_ORG = 'AkAiNp';

/** The three stable dataset repos under the org. */
export const HF_DATASETS = {
  demo: `${HF_ORG}/nepal-oral-demo`,
  packsOpen: `${HF_ORG}/nepal-oral-packs-open`,
  speechResearch: `${HF_ORG}/nepal-oral-speech-research`,
} as const;

export const HF_DATASET_URLS = {
  demo: `https://huggingface.co/datasets/${HF_DATASETS.demo}`,
  packsOpen: `https://huggingface.co/datasets/${HF_DATASETS.packsOpen}`,
  speechResearch: `https://huggingface.co/datasets/${HF_DATASETS.speechResearch}`,
} as const;

export const APP_NAME = 'Nepal Oral Train';
export const APP_VERSION = '0.4.0';

/** Default API for emulator / same machine. Override in Queue if needed. */
export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8001';

export const STORAGE_KEYS = {
  operatorConsent: '@nepal_oral/operator_consent_v1',
  clips: '@nepal_oral/clips_v3',
  progress: '@nepal_oral/progress_v1',
  varietyId: '@nepal_oral/variety_v1',
  apiBaseUrl: '@nepal_oral/api_base_v1',
  apiKey: '@nepal_oral/api_key_v1',
} as const;
