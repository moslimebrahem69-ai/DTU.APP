import { UNIVERSITIES_CHUNKS } from './universities.js';
import { APP_CHUNKS } from './app.js';
import { STUDY_CHUNKS } from './study.js';
import { WORK_CHUNKS } from './work.js';

export const CORPUS = [...APP_CHUNKS, ...UNIVERSITIES_CHUNKS, ...STUDY_CHUNKS, ...WORK_CHUNKS];

/* كل مجال بيتقرا لوحده، والاسترجاع بيختار المجال من السؤال (شوف
   detectDomain في api/_retrieval.js) وبيبعت شريحة صغيرة للبرومبت.
   version بتزيد لما شكل القطع يتغيّر، وupdated لما محتوى القطع يتغيّر. */
export const CORPUS_META = {
  version: '2',
  updated: '2026-12-30',
  domains: {
    app: APP_CHUNKS.length,
    universities: UNIVERSITIES_CHUNKS.length,
    study: STUDY_CHUNKS.length,
    work: WORK_CHUNKS.length,
  },
  /* مجال التطبيق: الكوميت اللي اتقرا منه كل مصدر فيه (شوف app.js). */
  appCommit: 'bf037a5',
};
