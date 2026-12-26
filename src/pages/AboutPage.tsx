import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, Github, Linkedin, Facebook, Phone, MessageCircle } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';

/* الصورة: نسخة المستر الخارجية. الفلاج ده بيتقفل لحد ما يوافق على الريتندر. */
const PHOTO_READY = true;

const PHONE_LOCAL = '01017098353';
const PHONE_INTL = '201017098353';

const LINKS = [
  { name: 'GitHub', url: 'https://github.com/moslimebrahem69-ai', Icon: Github },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/moslim-ebrahim', Icon: Linkedin },
  { name: 'Facebook', url: 'https://www.facebook.com/1F51FLGJFY', Icon: Facebook },
];

/* صفحة المساهم في مجلة، مش لوحة بيانات: صورة طويلة على الحرف، والاسم هو الصفحة. */
export function AboutPage() {
  const { t } = useTranslation();

  const linkClass =
    'group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-ink transition-colors hover:text-ink hover:underline underline-offset-[6px] decoration-1 cursor-pointer';

  return (
    <div className="relative -mx-4 -mt-4 min-h-[calc(100vh-3.5rem)] pb-16 sm:-mx-6 lg:-mx-8">
      {/* سطح الصفحة: بيغطي شريط الرجوع كمان، عشان مفيش خط بين الرمادي والدافي */}
      <div className="pointer-events-none absolute inset-x-0 -top-14 bottom-0 bg-[#f7f3ea] dark:bg-[#0c0c0d]" />

      <div className="relative grid lg:grid-cols-[1fr_40%]">
        {/* الصورة: طويلة، من غير كارت ولا إطار، وبتمس حرف الشاشة */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#e9e3d6] lg:col-start-2 lg:row-start-1 lg:max-w-[548px] lg:justify-self-end dark:bg-[#171614]">
          {PHOTO_READY ? (
            <img
              src="/moslim-portrait.png"
              alt="مسلم إبراهيم"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="text-[64px] font-bold text-[#b9ae99] dark:text-[#3a3730]">م</span>
            </div>
          )}
        </div>

        {/* الكلام */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 sm:py-16 lg:col-start-1 lg:row-start-1 lg:px-16 lg:py-20 xl:px-24">
          <h1 className="text-[42px] font-bold leading-[1.04] text-ink sm:text-[58px] lg:text-[76px] xl:text-[80px]">
            {t('aboutBuilder')}
          </h1>

          <p className="mt-6 max-w-[32ch] text-[16px] leading-[1.9] text-muted-ink sm:mt-7 sm:text-[17px]">
            بنيت المنصة دي لزمايلي، عشان المحاضرات والامتحانات متبقاش متفرقة.
          </p>

          <div className="mt-10 flex flex-col items-start gap-1 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-2">
            {LINKS.map(({ name, url, Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => openSmartLink(url, name, () => window.open(url, '_blank', 'noopener'))}
                className={`${linkClass} py-2 sm:py-0`}
              >
                <Icon className="h-[14px] w-[14px] shrink-0 opacity-70" />
                {name}
                <ArrowUpLeft className="h-[11px] w-[11px] opacity-0 transition-opacity group-hover:opacity-60" />
              </button>
            ))}

            <a href={`tel:+${PHONE_INTL}`} className={`${linkClass} py-2 sm:py-0`}>
              <Phone className="h-[14px] w-[14px] shrink-0 opacity-70" />
              <span dir="ltr">{PHONE_LOCAL}</span>
            </a>

            <button
              type="button"
              onClick={() =>
                openSmartLink(`https://wa.me/${PHONE_INTL}`, 'واتساب', () =>
                  window.open(`https://wa.me/${PHONE_INTL}`, '_blank', 'noopener')
                )
              }
              className={`${linkClass} py-2 sm:py-0`}
            >
              <MessageCircle className="h-[14px] w-[14px] shrink-0 opacity-70" />
              واتساب
            </button>
          </div>

          <p className="mt-12 text-[12.5px] leading-relaxed text-muted-ink/70 sm:mt-14">
            أي غلط أو اقتراح؟ كلمني.
          </p>
        </div>
      </div>
    </div>
  );
}
