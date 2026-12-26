import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, Github, Linkedin, Facebook, Phone, MessageCircle } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';
import { learningPlatformsData } from '../data/learningPlatforms';
import { youtubeChannelsData } from '../data/youtubeChannels';
import youtubeCourses from '../data/youtubeCourses.json';
import { EXAM_BANK } from '../data/examBank';
import directoryRaw from '../data/directory.json';
import { supabase } from '../lib/supabase';

/* الصورة: النسخة الجديدة عند مستر، والسلوت فاضل مكانه لحد ما يوافق. */
const PHOTO_READY = false;

const PHONE_LOCAL = '01017098353';
const PHONE_INTL = '201017098353';

const LINKS = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/moslim-ebrahim', Icon: Linkedin },
  { name: 'Facebook', url: 'https://www.facebook.com/1F51FLGJFY', Icon: Facebook },
  { name: 'GitHub', url: 'https://github.com/moslimebrahem69-ai', Icon: Github },
];

const COUNTS = {
  platforms: learningPlatformsData.length,
  courses: (youtubeCourses as { courses: unknown[] }).courses.length,
  channels: youtubeChannelsData.length,
  questions: EXAM_BANK.reduce((sum, s) => sum + s.questions.length, 0),
  directory: ((directoryRaw as { items?: unknown[] }).items ?? []).length,
};

export function AboutPage() {
  const { t } = useTranslation();
  const [trainings, setTrainings] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    supabase
      .from('trainings')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
      .then(({ count }) => {
        if (alive && typeof count === 'number') setTrainings(count);
      });
    return () => {
      alive = false;
    };
  }, []);

  const stats = [
    { v: COUNTS.platforms, l: 'منصة' },
    { v: COUNTS.courses, l: 'كورس' },
    { v: COUNTS.channels, l: 'قناة' },
    { v: COUNTS.questions, l: 'سؤال' },
    { v: trainings, l: 'تدريب' },
    { v: COUNTS.directory, l: 'مدخل دليل' },
  ].filter((s) => s.v !== null);

  return (
    <div className="pb-10">
      {/* هيرو بعرض الشاشة */}
      <section className="relative -mx-4 sm:-mx-6 lg:-mx-8">
        <div className="relative overflow-hidden">
          {/* الخلفية */}
          <div className="absolute inset-0 bg-[#12112b]" />
          <div className="absolute inset-0 opacity-90 [background:radial-gradient(120%_100%_at_88%_0%,#6d5bd0_0%,#2a2358_45%,#12112b_100%)]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px]" />

          <div className="relative mx-auto flex max-w-[1080px] flex-col-reverse items-center justify-center gap-6 px-5 pb-24 pt-7 sm:flex-row sm:items-center sm:gap-16 sm:px-8 sm:pb-24 sm:pt-14">
            {/* الكلام */}
            <div className="flex min-w-0 flex-col justify-center text-center sm:max-w-[430px] sm:text-start">
              <p className="text-micro font-semibold uppercase tracking-[0.18em] text-white/50">صاحب المنصة</p>
              <h1 className="mt-2 text-[32px] font-bold leading-[1.15] text-white sm:text-[46px] lg:text-[52px]">
                {t('aboutBuilder')}
              </h1>
              <p className="mt-2 text-body-sm font-medium text-white/70 sm:text-body">
                ميكاترونكس · سنة تانية · جامعة الدلتا التكنولوجية
              </p>
              <p className="mt-4 max-w-[32ch] text-body leading-relaxed text-white/85 sm:text-title sm:leading-snug">
                بنيت المنصة دي لزمايلي، عشان المحاضرات والامتحانات متبقاش متفرقة.
              </p>
            </div>

            {/* الصورة */}
            <div className="relative w-[165px] shrink-0 sm:w-[250px] lg:w-[300px]">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-br from-[#4a3d93] via-[#6d5bd0] to-[#c9a66b] shadow-2xl">
                {PHOTO_READY ? (
                  <img src="/moslim-portrait.jpg" alt="مسلم إبراهيم" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center">
                    <span className="text-[84px] font-bold text-white/85">م</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* شريط الأرقام */}
        <div className="relative z-10 mx-auto -mt-12 max-w-[1180px] px-4 sm:px-8">
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-hair bg-hair shadow-xl sm:grid-cols-6">
            {stats.map(({ v, l }) => (
              <div key={l} className="bg-card px-2 py-3 text-center">
                <p className="text-[26px] font-bold leading-none tabular-nums text-ink sm:text-[34px] lg:text-[38px]">
                  {(v as number).toLocaleString('ar-EG')}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold text-muted-ink sm:text-[11px]">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* اللينكات والتواصل */}
      <section className="mx-auto mt-4 w-full max-w-[720px]">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {LINKS.map(({ name, url, Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => openSmartLink(url, name, () => window.open(url, '_blank', 'noopener'))}
              className="group flex items-center gap-1.5 rounded-full border border-hair bg-card px-3.5 py-2 text-label font-semibold text-ink transition-colors hover:border-brand/40 cursor-pointer"
            >
              <Icon className="h-3.5 w-3.5 text-muted-ink transition-colors group-hover:text-brand" />
              {name}
              <ArrowUpLeft className="h-3 w-3 text-muted-ink transition-colors group-hover:text-brand" />
            </button>
          ))}

          <a
            href={`tel:+${PHONE_INTL}`}
            className="flex items-center gap-1.5 rounded-full border border-hair bg-card px-3.5 py-2 text-label font-semibold text-ink"
          >
            <Phone className="h-3.5 w-3.5 text-muted-ink" />
            <span dir="ltr">{PHONE_LOCAL}</span>
          </a>

          <button
            type="button"
            onClick={() =>
              openSmartLink(`https://wa.me/${PHONE_INTL}`, 'واتساب', () =>
                window.open(`https://wa.me/${PHONE_INTL}`, '_blank', 'noopener')
              )
            }
            className="flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-label font-semibold text-brand-ink cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            واتساب
          </button>
        </div>

        <p className="mt-5 text-center text-micro text-muted-ink">أي غلط أو اقتراح؟ كلمني.</p>
      </section>
    </div>
  );
}
