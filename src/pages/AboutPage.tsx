import { useTranslation } from 'react-i18next';
import { ChevronLeft, Github, Linkedin, Facebook, Phone, MessageCircle } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';
import { FeedbackForm } from '../components/Feedback/FeedbackForm';

const PHONE_LOCAL = '01017098353';
const PHONE_INTL = '201017098353';

/* اللينكات: الحساب الحقيقي لكل واحد، والمعرّف مكتوب على الصف نفسه عشان
   الطالب يشوف هو رايح فين. اللي مالوش حساب بيتكتب «لم يتم الإضافة» وما
   بيتضغطش، مش صف فاضي بشيفرون ميت. */
const LINKS: { name: string; url: string | null; handle: string; Icon: typeof Github }[] = [
  { name: 'GitHub', url: 'https://github.com/moslimebrahem69-ai', handle: '@moslimebrahem69-ai', Icon: Github },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/moslim-ebrahim', handle: 'in/moslim-ebrahim', Icon: Linkedin },
  { name: 'Facebook', url: 'https://www.facebook.com/1F51FLGJFY', handle: 'moslim.ebrahim', Icon: Facebook },
];

/* صفحة عادية من صفحات التطبيق: نفس العنوان ونفس الكروت ونفس عرض الحاوية،
   والصورة جوه كارت صغير — مش صفحة شخصية بتصميم لوحدها. */
export function AboutPage() {
  const { t } = useTranslation();

  const rowClass =
    'flex w-full items-center gap-2.5 border-b border-hair px-3.5 py-2.5 text-start transition-colors last:border-b-0 hover:bg-canvas/60 cursor-pointer';

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4 lg:max-w-5xl">
      <div>
        <h1 className="text-head font-bold text-ink">عن المنصة</h1>
        <p className="mt-0.5 text-label text-sub">
          مكان واحد بيجمع محاضرات الكلية وامتحاناتها وملفاتها، عشان متبقاش متفرقة بين جروبات ودرايفات.
        </p>
      </div>

      {/* كارت التعريف: الصورة صغيرة جوه الكارت، والكلام هو اللي بيقود */}
      <section className="rounded-2xl border border-hair bg-card p-3.5">
        <div className="flex items-center gap-3.5">
          <img
            src="/moslim-portrait.png"
            alt="مسلم إبراهيم"
            className="h-[132px] w-[132px] shrink-0 rounded-full object-cover object-top sm:h-[168px] sm:w-[168px]"
          />
          <div className="min-w-0 flex-1">
            <div className="text-title font-bold leading-snug text-ink">{t('aboutBuilder')}</div>
            <div className="mt-0.5 text-micro text-muted-ink">طالب ميكاترونكس</div>
            <p className="mt-2 text-micro text-muted-ink sm:hidden">لو المنصة عجبتك أو استفدت منها، دعوة حلوة لأخوكم مسلم.</p>
          </div>

          {/* على الديسكتوب الكارت بيستخدم عرضه زي صفوف الإعدادات: الكلام في الأول والملاحظة في الآخر */}
          <p className="hidden shrink-0 self-end pb-1 text-micro text-muted-ink sm:block">
            لو المنصة عجبتك أو استفدت منها، دعوة حلوة لأخوكم مسلم.
          </p>
        </div>
      </section>

      <FeedbackForm />

      {/* اللينكات: صفوف زي باقي صفحات التطبيق */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2 text-label font-semibold text-ink">تقدر تلاقيني على</div>

        {LINKS.map(({ name, url, handle, Icon }) =>
          url ? (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={rowClass}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body-sm font-semibold text-ink">{name}</span>
                <span className="block truncate text-[11px] text-muted-ink" dir="ltr">
                  {handle}
                </span>
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink" />
            </a>
          ) : (
            <div
              key={name}
              className="flex w-full items-center gap-2.5 border-b border-hair px-3.5 py-2.5 last:border-b-0 opacity-60"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-canvas text-muted-ink">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1 text-body-sm font-semibold text-muted-ink">{name}</span>
              <span className="shrink-0 text-[11px] text-muted-ink">لم يتم الإضافة</span>
            </div>
          )
        )}

        <a href={`tel:+${PHONE_INTL}`} className={rowClass}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
            <Phone className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1 text-body-sm font-semibold text-ink">تليفون</span>
          <span className="shrink-0 text-micro text-muted-ink tnum" dir="ltr">
            {PHONE_LOCAL}
          </span>
        </a>

        <a
          href={`https://wa.me/${PHONE_INTL}`}
          target="_blank"
          rel="noopener noreferrer"
          className={rowClass}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
            <MessageCircle className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body-sm font-semibold text-ink">واتساب</span>
            <span className="block text-[11px] text-muted-ink tnum" dir="ltr">
              {PHONE_LOCAL}
            </span>
          </span>
          <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink" />
        </a>
      </section>

      {/* تواصل سريع: نفس أزرار دليل الموردين */}
      <section className="rounded-2xl border border-hair bg-card p-3.5">
        <div className="text-label font-semibold text-ink">محتاج حاجة في المنصة؟</div>
        <p className="mt-0.5 text-micro text-muted-ink">ابعت لي على واتساب وأنا برد على طول.</p>
        <div className="mt-2.5 flex items-center gap-1.5">
          <a
            href={`tel:+${PHONE_INTL}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-brand px-2 text-body-sm font-semibold text-brand-ink hover:opacity-90"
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
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-hair px-2 text-body-sm font-semibold text-sub hover:border-brand/40 hover:text-ink cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            واتساب
          </button>
        </div>
      </section>
    </div>
  );
}
