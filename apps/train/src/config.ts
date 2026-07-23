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
export const APP_VERSION = '0.1.0';

export const STORAGE_KEYS = {
  operatorConsent: '@nepal_oral/operator_consent_v1',
  clips: '@nepal_oral/clips_v1',
} as const;
