import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpLeft,
  Github,
  Linkedin,
  Facebook,
  Sparkles,
  GraduationCap,
  Phone,
  MessageCircle,
  Layers,
  PlayCircle,
  Youtube,
  ListChecks,
  MapPin,
  CalendarDays,
  Cpu,
} from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';
import { learningPlatformsData } from '../data/learningPlatforms';
import { youtubeChannelsData } from '../data/youtubeChannels';
import youtubeCourses from '../data/youtubeCourses.json';
import { EXAM_BANK } from '../data/examBank';
import directoryRaw from '../data/directory.json';
import { supabase } from '../lib/supabase';

/* الصورة الشخصية: النسخة المعدّلة جاهزة لكن مش منشورة لحد ما يوافق. */
const PHOTO_READY = false;

const PHONE_LOCAL = '01017098353';
const PHONE_INTL = '201017098353';

const LINKS = [
  { name: 'LinkedIn', handle: 'moslim-ebrahim', url: 'https://www.linkedin.com/in/moslim-ebrahim', Icon: Linkedin, tone: 'text-[#0A66C2] dark:text-[#5AA7E8]' },
  { name: 'Facebook', handle: 'Moslim Ebrahim', url: 'https://www.facebook.com/1F51FLGJFY', Icon: Facebook, tone: 'text-[#1877F2] dark:text-[#6BA9F5]' },
  { name: 'GitHub', handle: 'moslimebrahem69-ai', url: 'https://github.com/moslimebrahem69-ai', Icon: Github, tone: 'text-ink' },
];

/* الأرقام دي بتتحسب من ملفات البيانات نفسها وقت البناء، مش مكتوبة بإيد،
   فأي إضافة جديدة تظهر هنا لوحدها. */
const COUNTS = {
  platforms: learningPlatformsData.length,
  courses: (youtubeCourses as { courses: unknown[] }).courses.length,
  channels: youtubeChannelsData.length,
  questions: EXAM_BANK.reduce((sum, s) => sum + s.questions.length, 0),
  directory: ((directoryRaw as { items?: unknown[] }).items ?? []).length,
};

const STACK = ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Vercel'];

const STUDY_TOOLS = [
  { name: 'PLC', note: 'التحكم المنطقي المبرمج، من اللادر لحد المؤقتات' },
  { name: 'Pneumatics & Hydraulics', note: 'الدوائر والرموز والحسابات' },
  { name: 'MATLAB', note: 'البرمجة وتحليل الإشارات' },
  { name: 'SolidWorks', note: 'الرسم ثلاثي الأبعاد والتجميعات' },
  { name: 'AutoCAD', note: 'الرسم الهندسي ثنائي الأبعاد' },
];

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

  return (
    <div className="mx-auto w-full max-w-[900px] pb-10">
      {/* الهيرو */}
      <section className="relative overflow-hidden rounded-3xl border border-hair bg-card">
        <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background:radial-gradient(120%_80%_at_85%_0%,#6d5bd0_0%,transparent_58%),radial-gradient(90%_70%_at_5%_100%,#c9a66b_0%,transparent_52%)]" />
        <div className="relative flex flex-col items-center gap-5 p-5 sm:flex-row sm:items-end sm:gap-7 sm:p-8">
          <div className="relative shrink-0">
            <div className="h-32 w-32 overflow-hidden rounded-[28px] border border-hair bg-gradient-to-br from-[#3b2f7a] via-[#6d5bd0] to-[#c9a66b] shadow-xl sm:h-44 sm:w-44">
              {PHOTO_READY ? (
                <img src="/moslim-portrait.jpg" alt="مسلم إبراهيم" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center">
                  <span className="text-[56px] font-bold text-white/90 sm:text-[72px]">م</span>
                </div>
              )}
            </div>
            <span className="absolute -bottom-2 -end-2 grid h-8 w-8 place-items-center rounded-2xl border border-hair bg-card text-brand shadow">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-start">
            <h1 className="text-[28px] font-bold leading-tight text-ink sm:text-[34px]">{t('aboutBuilder')}</h1>
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-label font-semibold text-brand sm:justify-start">
              <GraduationCap className="h-3.5 w-3.5" />
              ميكاترونكس · سنة تانية · جامعة الدلتا التكنولوجية
            </p>
            <p className="mt-2.5 max-w-[52ch] text-body-sm leading-relaxed text-sub">
              عملت المنصة دي لزمايلي في الكلية: مكان واحد بدل ما المحاضرات والامتحانات والتدريبات متفرقة بين جروبات
              وملفات ومواقع.
            </p>
          </div>
        </div>

        {/* أرقام حقيقية من الداتا، محسوبة وقت البناء */}
        <div className="relative grid grid-cols-2 gap-px border-t border-hair bg-hair sm:grid-cols-3 lg:grid-cols-6">
          {[
            { v: COUNTS.platforms, l: 'منصة تعليمية', I: Layers },
            { v: COUNTS.courses, l: 'كورس على يوتيوب', I: PlayCircle },
            { v: COUNTS.channels, l: 'قناة متحقق منها', I: Youtube },
            { v: COUNTS.questions, l: 'سؤال في بنك الأسئلة', I: ListChecks },
            { v: trainings, l: 'تدريب منشور', I: CalendarDays },
            { v: COUNTS.directory, l: 'مدخل في الدليل', I: MapPin },
          ]
            .filter((x) => x.v !== null)
            .map(({ v, l, I }) => (
              <div key={l} className="bg-card px-3 py-3 text-center sm:text-start">
                <div className="flex items-center justify-center gap-1.5 text-muted-ink sm:justify-start">
                  <I className="h-3 w-3" />
                  <span className="text-[10px] font-semibold">{l}</span>
                </div>
                <p className="mt-1 text-[22px] font-bold leading-none tabular-nums text-ink">
                  {(v as number).toLocaleString('ar-EG')}
                </p>
              </div>
            ))}
        </div>
      </section>

      {/* اللينكات والتواصل */}
      <section className="mt-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {LINKS.map(({ name, handle, url, Icon, tone }) => (
            <button
              key={name}
              type="button"
              onClick={() => openSmartLink(url, name, () => window.open(url, '_blank', 'noopener'))}
              className="group flex items-center gap-2.5 rounded-2xl border border-hair bg-card p-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-hair bg-canvas ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-label font-semibold text-ink">{name}</span>
                <span className="block truncate text-micro text-muted-ink" dir="ltr">
                  {handle}
                </span>
              </span>
              <ArrowUpLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink transition-colors group-hover:text-brand" />
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-col gap-2 rounded-2xl border border-hair bg-card p-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-hair bg-canvas text-brand">
              <Phone className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-micro text-muted-ink">تليفون وواتساب</span>
              <span className="block text-body font-bold text-ink" dir="ltr">
                {PHONE_LOCAL}
              </span>
            </span>
          </div>
          <div className="flex gap-2">
            <a
              href={`tel:+${PHONE_INTL}`}
              className="tap-44 flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-hair bg-canvas px-3 text-label font-semibold text-ink sm:flex-none"
            >
              <Phone className="h-3.5 w-3.5" />
              اتصل
            </a>
            <button
              type="button"
              onClick={() =>
                openSmartLink(`https://wa.me/${PHONE_INTL}`, 'واتساب', () =>
                  window.open(`https://wa.me/${PHONE_INTL}`, '_blank', 'noopener')
                )
              }
              className="tap-44 flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-label font-semibold text-brand-ink cursor-pointer sm:flex-none"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              واتساب
            </button>
          </div>
        </div>
      </section>

      {/* إزاي اتبنت */}
      <section className="mt-3 rounded-2xl border border-hair bg-card p-4">
        <h2 className="text-title font-bold text-ink">إزاي اتبنت</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {STACK.map((s) => (
            <span
              key={s}
              className="rounded-full border border-brand-hair bg-brand-tint px-2.5 py-1 text-micro font-semibold text-brand"
              dir="ltr"
            >
              {s}
            </span>
          ))}
        </div>
        <p className="mt-2.5 text-body-sm leading-relaxed text-sub">
          واجهة React بـTypeScript وTailwind، وبيانات على Supabase، والنشر على Vercel. مفيش فريق ولا شركة ورا المشروع:
          الأدوات دي بتخلي طالب واحد يقدر يبني حاجة كاملة ويصلّحها بنفسه.
        </p>
      </section>

      {/* الدراسة والأدوات */}
      <section className="mt-3 rounded-2xl border border-hair bg-card p-4">
        <div className="flex items-center gap-1.5">
          <Cpu className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">اللي بدرسه والأدوات</h2>
        </div>
        <p className="mt-1 text-micro text-muted-ink">ميكاترونكس في DTU، والمواد اللي بنى عليها المحتوى هنا.</p>
        <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {STUDY_TOOLS.map((tool) => (
            <div key={tool.name} className="rounded-xl bg-canvas px-2.5 py-2">
              <p className="text-label font-semibold text-ink">
                <span dir="ltr">{tool.name}</span>
              </p>
              <p className="mt-0.5 text-micro leading-relaxed text-muted-ink">{tool.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* كلمة شخصية */}
      <section className="mt-3 rounded-2xl border border-hair bg-card p-4">
        <p className="text-body-sm leading-relaxed text-sub">
          المنصة مش مشروع شركة ولا حاجة اتبنت في مسابقة. بدأت لأني كنت بدوّر على محاضرة وامتحان في نفس الوقت ولقيتهم
          متفرقين في عشرة أماكن. لو لقيت حاجة غلط، أو عندك اقتراح يخليها أنفع، كلمني على أي لينك فوق.
        </p>
      </section>
    </div>
  );
}
