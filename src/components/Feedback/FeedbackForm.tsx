import { useMemo, useRef, useState } from 'react';
import { Star, MessageCircle, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { openSmartLink } from '../../utils/urlHelper';

const SUPPORT_INTL = '201017098353';

/* رقم الجهاز: مفتاح عشوائي بيتخزن على الجهاز نفسه، وبيستخدم بس عشان
   المنصة تمنع نفس الجهاز يبعت عشرات الرسائل في الساعة. مش معرّف شخصي. */
function deviceId() {
  const key = 'dtu-device-id-v1';
  try {
    const saved = localStorage.getItem(key);
    if (saved) return saved;
    const made =
      (crypto.randomUUID && crypto.randomUUID().replace(/-/g, '')) ||
      Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(key, made);
    return made;
  } catch {
    return '';
  }
}

type Status = 'idle' | 'sending' | 'done' | 'failed';

const STARS = [1, 2, 3, 4, 5];

/* الفيدباك: كارت واحد في صفحة «عن المنصة». التقييم بالنجوم هو الأساس،
   والرسالة مطلوبة، والاسم ووسيلة التواصل اختياريين. النتيجة بتتقال بصراحة:
   وصل أو ما وصلش، ومن غير ما الصفحة تسكت. */
export function FeedbackForm() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [showExtras, setShowExtras] = useState(false);
  const starsRef = useRef<HTMLDivElement | null>(null);

  const shown = hovered || rating;
  const canSend = rating > 0 && message.trim().length > 0 && status !== 'sending';
  const ratingWord = useMemo(() => {
    if (!rating) return '';
    return ['', 'ضعيف', 'مقبول', 'كويس', 'حلو', 'ممتاز'][rating];
  }, [rating]);

  async function submit() {
    if (!canSend) return;
    setStatus('sending');
    setError('');
    const payload = {
      rating,
      message: message.trim(),
      name: name.trim() || null,
      contact: contact.trim() || null,
      page: window.location.pathname.slice(0, 120),
      device_id: deviceId() || null,
    };
    const { error: err } = await supabase.from('app_feedback').insert(payload);
    if (err) {
      setStatus('failed');
      // الرسالة اللي بتيجي من قاعدة البيانات إنجليزي؛ بنترجمها للسبب اللي يهمه.
      const code = (err as { code?: string }).code ?? '';
      if (code === '42501' || /policy|permission/i.test(err.message)) {
        setError('مش قادرين نسجّل الفيدباك دلوقتي. جرّب تاني بعد شوية.');
      } else if (/limit|feedback_within_limit/i.test(err.message)) {
        setError('وصلتنا رسائل كتير من الجهاز ده في وقت قصير. جرّب بعد ساعة.');
      } else {
        setError('الإرسال ما كملش. اتأكد من النت وجرّب تاني.');
      }
      return;
    }
    setStatus('done');
    setMessage('');
    setName('');
    setContact('');
    setRating(0);
    setShowExtras(false);
  }

  function onStarKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    // الصفحة RTL: السهم الشمال بيزوّد، واليمين بيقلّل.
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? 1 : -1;
    setRating((r) => Math.min(5, Math.max(1, (r || 1) + step)));
  }

  return (
    <section className="mx-auto w-full max-w-[34rem] rounded-2xl border border-hair bg-card">
      <div className="flex items-start justify-between gap-2 border-b border-hair px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="text-label font-semibold text-ink">قولنا رأيك</div>
          <p className="mt-0.5 text-micro text-muted-ink">رأيك بيوصل لمسلم على طول، والمنصة بتتحسن بيه.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            openSmartLink(`https://wa.me/${SUPPORT_INTL}`, 'واتساب', () =>
              window.open(`https://wa.me/${SUPPORT_INTL}`, '_blank', 'noopener')
            )
          }
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] border border-hair px-2.5 text-micro font-semibold text-sub hover:border-brand/40 hover:text-ink cursor-pointer"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          الدعم الفني
        </button>
      </div>

      <div className="p-3.5">
        {/* النجوم: خمس أزرار حقيقية، بتتعبى بالسحب أو بالكيبورد */}
        <div
          ref={starsRef}
          role="radiogroup"
          aria-label="تقييم المنصة من خمسة"
          tabIndex={0}
          onKeyDown={onStarKey}
          className="flex w-fit items-center gap-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          {STARS.map((value) => {
            const on = value <= shown;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} من 5`}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHovered(value)}
                onMouseLeave={() => setHovered(0)}
                className="grid h-9 w-9 place-items-center rounded-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <Star
                  className={`h-7 w-7 transition-colors ${on ? 'fill-brand text-brand' : 'text-hair'}`}
                  strokeWidth={on ? 1.5 : 1.75}
                />
              </button>
            );
          })}
          <span className="ms-1.5 min-w-12 text-micro font-semibold text-sub">{ratingWord}</span>
        </div>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="اكتب اللي في دماغك: حاجة ناقصة، غلط، أو عجبتك."
          className="mt-3 w-full resize-y rounded-xl border border-hair bg-canvas px-3 py-2.5 text-body-sm text-ink outline-none placeholder:text-muted-ink focus:border-brand/50"
        />

        {showExtras ? (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="اسمك (اختياري)"
              className="h-10 rounded-xl border border-hair bg-canvas px-3 text-body-sm text-ink outline-none placeholder:text-muted-ink focus:border-brand/50"
            />
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              maxLength={120}
              dir="ltr"
              placeholder="تليفون أو إيميل (اختياري)"
              className="h-10 rounded-xl border border-hair bg-canvas px-3 text-body-sm text-ink outline-none placeholder:text-muted-ink focus:border-brand/50"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowExtras(true)}
            className="mt-2 text-micro font-semibold text-brand hover:underline cursor-pointer"
          >
            عايز نرد عليك؟ سيب اسمك ووسيلة تواصل
          </button>
        )}

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-body-sm font-semibold text-brand-ink hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            {status === 'sending' ? 'بيتبعت…' : 'ابعت الفيدباك'}
          </button>
          {!rating && <span className="text-micro text-muted-ink">اختار تقييم الأول</span>}
        </div>

        {status === 'done' && (
          <p className="mt-2.5 flex items-center gap-1.5 text-micro font-semibold text-brand">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            وصلنا فيدباكك، شكرًا. هنقراه.
          </p>
        )}
        {status === 'failed' && (
          <div className="mt-2.5 flex items-start gap-1.5 text-micro font-semibold text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {error}
              <button type="button" onClick={submit} className="ms-1.5 underline cursor-pointer">
                حاول تاني
              </button>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
