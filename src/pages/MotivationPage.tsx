import { ArrowRight, BadgeCheck, Link2, Quote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { postOfDay } from '../data/motivation';
import { AuthorAvatar } from '../components/Motivation/AuthorAvatar';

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
   ومصدر البوست واضح في الأول وفي الآخر. البوست بيتغيّر كل يوم (بوست اليوم). */
export function MotivationPage() {
  const navigate = useNavigate();
  const post = postOfDay();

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
        <span className="rounded-md bg-brand-tint px-1.5 py-0.5 text-[10px] font-semibold text-brand">
          بوست اليوم
        </span>
      </div>

      <article className="rounded-3xl border border-hair bg-card p-4 sm:p-6">
        <header className="flex items-center gap-3">
          <AuthorAvatar post={post} size={44} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-body-sm font-bold text-ink">
              {post.author.nameAr}
              <BadgeCheck className="h-3.5 w-3.5 text-brand" />
            </div>
            <div className="text-micro text-muted-ink">{post.author.role}</div>
          </div>
        </header>

        <h1 className="mt-4 text-title font-bold leading-snug text-ink sm:text-head">{post.title}</h1>
        <div className="mt-3 h-px bg-hair" />

        <div className="mt-4 space-y-3.5 text-body-sm leading-[1.95] text-ink sm:text-body">
          {post.paragraphs.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        {post.credentials && post.credentials.length > 0 && (
          <ul className="mt-3.5 space-y-2.5">
            {post.credentials.map((line) => (
              <li key={line} className="flex items-start gap-2 text-body-sm leading-[1.9] text-ink sm:text-body">
                <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <span>{isolateLatin(line)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3.5 space-y-3.5 text-body-sm leading-[1.95] text-ink sm:text-body">
          {post.closing.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <footer className="mt-5 space-y-2 border-t border-hair pt-3.5 text-micro text-muted-ink">
          <div className="flex items-center gap-2">
            <Quote className="h-3.5 w-3.5 shrink-0 text-brand" />
            <span>— {post.author.nameAr}</span>
          </div>
          {/* البوست منشور زي ما هو، فلازم يقول جه منين. */}
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-brand underline decoration-brand/30 underline-offset-2 cursor-pointer"
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              المصدر على {post.site} — {post.author.name}
            </span>
          </a>
        </footer>
      </article>
    </div>
  );
}
