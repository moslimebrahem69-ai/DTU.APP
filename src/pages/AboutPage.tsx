import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, Github, Linkedin, Facebook, Sparkles, GraduationCap, Phone, MessageCircle } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';

/* الصورة الشخصية: النسخة المعدّلة جاهزة لكن مش منشورة لحد ما يوافق.
   لما يوافق: حطّ الملف في public/moslim-portrait.jpg وبدّل PHOTO_READY لـ true. */
const PHOTO_READY = false;

/* رقم الموبايل: نشره متأكد منه، وهو نفسه واتساب. */
const PHONE_LOCAL = '01017098353';
const PHONE_INTL = '201017098353';

const LINKS = [
  {
    name: 'LinkedIn',
    handle: 'moslim-ebrahim',
    url: 'https://www.linkedin.com/in/moslim-ebrahim',
    Icon: Linkedin,
    tone: 'text-[#0A66C2] dark:text-[#5AA7E8]',
  },
  {
    name: 'Facebook',
    handle: 'Moslim Ebrahim',
    url: 'https://www.facebook.com/share/1F51FLGJFY/',
    Icon: Facebook,
    tone: 'text-[#1877F2] dark:text-[#6BA9F5]',
  },
  {
    name: 'GitHub',
    handle: 'moslimebrahem69-ai',
    url: 'https://github.com/moslimebrahem69-ai',
    Icon: Github,
    tone: 'text-ink',
  },
];

const BUILT = [
  'المنصات التعليمية والكورسات، مفلترة بالقسم',
  'بنك أسئلة من شيتات المادة نفسها',
  'التدريبات والإيفنتس، والدليل التجاري',
  'مشروعي، وخطة المذاكرة، والتايمر',
];

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full max-w-[860px] pb-10">
      {/* الهيرو */}
      <section className="relative overflow-hidden rounded-3xl border border-hair bg-card">
        <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background:radial-gradient(120%_80%_at_80%_0%,#6d5bd0_0%,transparent_60%),radial-gradient(90%_70%_at_10%_100%,#c9a66b_0%,transparent_55%)]" />
        <div className="relative flex flex-col items-center gap-4 p-5 sm:flex-row sm:items-end sm:gap-6 sm:p-7">
          <div className="relative shrink-0">
            <div className="h-28 w-28 overflow-hidden rounded-3xl border border-hair bg-gradient-to-br from-[#3b2f7a] via-[#6d5bd0] to-[#c9a66b] shadow-lg sm:h-36 sm:w-36">
              {PHOTO_READY ? (
                <img src="/moslim-portrait.jpg" alt="مسلم إبراهيم" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center">
                  <span className="text-[44px] font-bold text-white/90 sm:text-[56px]">م</span>
                </div>
              )}
            </div>
            <span className="absolute -bottom-1.5 -end-1.5 grid h-7 w-7 place-items-center rounded-xl border border-hair bg-card text-brand shadow">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="min-w-0 text-center sm:text-start">
            <h1 className="text-head font-bold text-ink">{t('aboutBuilder')}</h1>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-label text-sub sm:justify-start">
              <GraduationCap className="h-3.5 w-3.5 text-brand" />
              طالب ميكاترونكس، سنة تانية، جامعة الدلتا التكنولوجية
            </p>
            <p className="mt-2 max-w-[46ch] text-body-sm leading-relaxed text-sub">
              عملت المنصة دي لزمايلي في الكلية: مكان واحد بدل ما المحاضرات والامتحانات والتدريبات متفرقة بين جروبات
              وملفات ومواقع.
            </p>
          </div>
        </div>
      </section>

      {/* اللينكات */}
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

      {/* اللي بنيته */}
      <section className="mt-3 rounded-2xl border border-hair bg-card p-4">
        <h2 className="text-title font-bold text-ink">اللي في المنصة</h2>
        <p className="mt-1 text-micro text-muted-ink">كل ده مبني على اللي الطلبة بتذاكره فعلاً.</p>
        <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {BUILT.map((b) => (
            <li key={b} className="flex items-start gap-1.5 rounded-xl bg-canvas px-2.5 py-2 text-label text-sub">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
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
