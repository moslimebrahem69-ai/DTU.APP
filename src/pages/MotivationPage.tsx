import { ArrowRight, BadgeCheck, Quote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  MOTIVATION_SOURCE,
  MOTIVATION_CLOSING,
  MOTIVATION_CREDENTIALS,
  MOTIVATION_PARAGRAPHS,
  MOTIVATION_TITLE,
} from '../data/motivation';

/* الأقواس اللاتينية زي (Cisco Certified) لازم تفضل كتلة واحدة،
   ما تتقطعش نصها في سطر ونصها في سطر تاني وسط الكلام العربي. */
function isolateLatin(text: string) {
  return text.split(/(\([A-Za-z][^)]*\))/g).map((part, i) =>
    /^\([A-Za-z]/.test(part) ? (
      <span key={i} dir="ltr" className="inline-block whitespace-nowrap align-baseline">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/* بوست التحفيز: صفحة قراية مش صفحة بيانات. عرض محدود، سطور مريحة،
   ومصدر البوست (علاء حامد) واضح في الأول وفي الآخر. */
export function MotivationPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-3 pb-10">
      <div className="flex items-center gap-2 px-1 pt-1">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="رجوع"
          className="grid h-8 w-8 place-items-center rounded-full border border-hair bg-card text-sub cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <span className="text-micro font-semibold text-muted-ink">تحفيز</span>
      </div>

      <article className="rounded-3xl border border-hair bg-card p-4 sm:p-6">
        <header className="flex items-center gap-3">
          <img
            src={MOTIVATION_SOURCE.avatar}
            alt={MOTIVATION_SOURCE.name}
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full border border-hair object-cover"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-body-sm font-bold text-ink">
              {MOTIVATION_SOURCE.name}
              <BadgeCheck className="h-3.5 w-3.5 text-brand" />
            </div>
            <div className="text-micro text-muted-ink">{MOTIVATION_SOURCE.role}</div>
          </div>
        </header>

        <h1 className="mt-4 text-title font-bold leading-snug text-ink sm:text-head">{MOTIVATION_TITLE}</h1>
        <div className="mt-3 h-px bg-hair" />

        <div className="mt-4 space-y-3.5 text-body-sm leading-[1.95] text-ink sm:text-body">
          {MOTIVATION_PARAGRAPHS.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <ul className="mt-3.5 space-y-2.5">
          {MOTIVATION_CREDENTIALS.map((line) => (
            <li key={line} className="flex items-start gap-2 text-body-sm leading-[1.9] text-ink sm:text-body">
              <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-brand" />
              <span>{isolateLatin(line)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3.5 space-y-3.5 text-body-sm leading-[1.95] text-ink sm:text-body">
          {MOTIVATION_CLOSING.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <footer className="mt-5 flex items-center gap-2 border-t border-hair pt-3.5 text-micro text-muted-ink">
          <Quote className="h-3.5 w-3.5 text-brand" />
          <span>— {MOTIVATION_SOURCE.name}</span>
        </footer>
      </article>
    </div>
  );
}
