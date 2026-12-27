import { UNIVERSITIES_CHUNKS } from './universities.js';
import { APP_CHUNKS } from './app.js';
import { STUDY_CHUNKS } from './study.js';
import { WORK_CHUNKS } from './work.js';

export const CORPUS = [...APP_CHUNKS, ...UNIVERSITIES_CHUNKS, ...STUDY_CHUNKS, ...WORK_CHUNKS];

export const CORPUS_META = {
  version: '1',
  updated: '2026-12-27',
  domains: {
    app: APP_CHUNKS.length,
    universities: UNIVERSITIES_CHUNKS.length,
    study: STUDY_CHUNKS.length,
    work: WORK_CHUNKS.length,
  },
};
