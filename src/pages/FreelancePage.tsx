import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, Banknote, Clock, GraduationCap, Megaphone, UserRound, Sparkles } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';
import { PlatformList } from './freelance/PlatformList';

const SKILLS = [
  { name: 'الرسم الهندسي و CAD', test: 'ارسم قطعة عندك في البيت بمقاساتها الحقيقية في SolidWorks أو Fusion، ولو طلعت drawing بمساقط وأبعاد صح، عندك مهارة بتتباع.', time: '4 إلى 8 أسابيع للوصول لمستوى يتباع' },
  { name: 'برمجة PLC', test: 'اكتب لادر منطقي بسيط (سير ماكينة، تحكم في طلمبة) واختبره على محاكي زي Factory I/O أو محاكي TIA Portal، ولو شغال وبتشرحه، تقدر تسلمه.', time: '6 إلى 12 أسبوع' },
  { name: 'الطباعة ثلاثية الأبعاد والمودلنج', test: 'صمّم جزء وظيفي (مش حامل موبايل) واطبعه واختبره، لأن العميل بيسأل عن التسامحات والخامة.', time: '4 أسابيع للمودلنج + خبرة ماكينة' },
  { name: 'الترجمة التقنية', test: 'ترجم صفحة من كتالوج قطعة أو داتاشيت وورّيها لمهندس شغال يسألك: مفهوم؟ لو أيوه، ابدأ بملفات صغيرة.', time: 'أسبوع للتدريب على المصطلحات' },
  { name: 'المونتاج وإدخال البيانات', test: 'المونتاج: اعمل فيديو دقيقة من مواد خام وقارنه بفيديو احترافي بنفس الأسلوب. إدخال البيانات: اختبر سرعتك ودقتك في ملف 200 صف.', time: 'أيام للتعلم، والطلب عليه ثابت' },
];

const MARKETING = [
  { name: 'مهارات من Google', url: 'https://learndigital.withgoogle.com/maharatgoogle', what: 'مسارات عربية مجانية في التسويق الرقمي والتجارة الإلكترونية، بشهادة في آخر كل مسار.' },
  { name: 'Google Digital Garage', url: 'https://learndigital.withgoogle.com/digitalgarage', what: 'نفس المحتوى بالإنجليزي مع مسارات أوسع في الإعلانات والتحليلات، مفيد لو هتشتغل لعميل أجنبي.' },
];


/* ── فرص تأهيل للعمل الحر ────────────────────────────────────────────
   البرامج اللي بتأهّل للشغل الحر (مش منصات)، والقيم هنا هي المعلنة بالحرف:
   اللي مش معلن زي مكان الورش مش مكتوب، مش مخمّن. */
const ITIDA_GIGS = {
  name: 'مبادرة ITIDA Gigs — الدورة الثانية (برنامج التأهيل للعمل الحر)',
  provider:
    'هيئة تنمية صناعة تكنولوجيا المعلومات (إيتيدا) — وزارة الاتصالات وتكنولوجيا المعلومات، بالتعاون مع Sprints',
  description:
    'برنامج مجاني 3 شهور بيأهلك للعمل الحر على المنصات العالمية. بيبدأ من أساسيات العمل الحر وإزاي تحضّر عرضك وتقدّمه، وبيشتغل على الذكاء الاصطناعي التوليدي في شغلك، بندوات مباشرة أونلاين وورش عمل حضورية في مراكز إبداع مصر الرقمية ومتابعة أسبوعية مع خبراء لحد ما تنفّذ أول مشروع مدفوع. في الآخر بتاخد شهادة إتمام وبطاقة Freelancer ID.',
  status: 'التسجيل مفتوح',
  deadline: 'مفتوح — مفيش آخر ميعاد معلن',
  duration: '3 شهور — 12 ندوة أونلاين + 6 ورش حضورية',
  fee: 'مجاني بالكامل',
  url: 'https://sprints.ai/en-us/itida-gigs/apply',
  terms: [
    'إنجليزي B1 على الأقل',
    'اختبار تقني متوسط، أو شهادة من برنامج تقني لوزارة الاتصالات أو إيتيدا أو ITI أو NTI',
    'دخل من العمل الحر أقل من 1200 دولار في آخر سنة',
    'اللي اتقبل في دورة سابقة مش بيتقبل تاني',
  ],
};

function OpportunityCard() {
  const o = ITIDA_GIGS;
  return (
    <article className="rounded-2xl border border-hair bg-card p-3.5">
      <h3 className="text-body font-bold leading-snug text-ink">{o.name}</h3>
      <p className="mt-1 text-micro leading-relaxed text-muted-ink">{o.provider}</p>
      <p className="mt-2 text-body-sm leading-relaxed text-sub">{o.description}</p>

      <dl className="mt-2.5 space-y-1.5 rounded-xl bg-canvas px-2.5 py-2">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-micro text-muted-ink">الحالة</dt>
          <dd className="text-micro font-semibold text-emerald-600 dark:text-emerald-400">{o.status}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-micro text-muted-ink">آخر ميعاد</dt>
          <dd className="text-micro font-semibold text-ink">{o.deadline}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-micro text-muted-ink">المدة</dt>
          <dd className="text-micro font-semibold text-ink">{o.duration}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-micro text-muted-ink">الرسوم</dt>
          <dd className="text-micro font-semibold text-ink">{o.fee}</dd>
        </div>
      </dl>

      <div className="mt-2.5">
        <p className="text-micro font-semibold text-ink">شروط القبول</p>
        <ul className="mt-1 space-y-1">
          {o.terms.map((term) => (
            <li key={term} className="flex items-start gap-1.5 text-micro leading-relaxed text-sub">
              <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand" />
              <span>{term}</span>
            </li>
          ))}
        </ul>
      </div>

      <a
        href={o.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] bg-brand px-3 text-body-sm font-semibold text-brand-ink transition-opacity hover:opacity-90"
      >
        <ArrowUpLeft className="h-3.5 w-3.5" />
        قدّم من هنا
      </a>
    </article>
  );
}

export function FreelancePage() {
  const { t } = useTranslation();

  return (
    <div className="pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">{t('freelance')}</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          شغل بمهارة عندك بالفعل أو تقدر تتعلمها في أسابيع، وإزاي توفقه مع الكلية.
        </p>
      </header>

      <section className="mb-4">
        <div className="mb-2 flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">فرص تأهيل للعمل الحر</h2>
        </div>
        <OpportunityCard />
      </section>

      <PlatformList />

      <section className="mb-4">
        <div className="mb-2 flex items-center gap-1.5">
          <GraduationCap className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">إزاي تختار المهارة</h2>
        </div>
        <div className="space-y-2.5">
          {SKILLS.map((s) => (
            <article key={s.name} className="rounded-2xl border border-hair bg-card p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <h3 className="text-body font-bold text-ink">{s.name}</h3>
                <span className="text-micro text-muted-ink">{s.time}</span>
              </div>
              <p className="mt-1 text-body-sm leading-relaxed text-sub">{s.test}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">إزاي توفق بين الدراسة والشغل</h2>
        </div>
        <div className="rounded-2xl border border-hair bg-card p-3 text-body-sm leading-relaxed text-sub">
          <p>
            في الترم خد بلوكين ثابتين في الأسبوع للشغل، مش ساعة هنا وساعة هنا: مثلاً يومين بعد المحاضرات من 8 لـ 11،
            والعميل يبقى عارف إنك مش متاح قبل كده. لو خدت مشروع كبير في وقت الامتحانات هتخسّر الاتنين.
          </p>
          <p className="mt-2">
            في الترم خد شغل صغير ومتكرر (خدمة على خمسات، رسمة، تعديل ملف) بمشروع واحد أو اتنين في الشهر.
            في الإجازة خد مشروع كامل بمدة أسبوعين، ده اللي بيبني بورتفوليو ويجيب تقييم.
          </p>
          <p className="mt-2">
            قبيل الامتحانات بسّط: اقفل الخدمات الجديدة، كمّل اللي في إيدك، وابعت للعميل قبلها بأسبوع تقوله هسلّم قبل
            الامتحانات أو بعدها بيومين. العميل بيتقبل الكلام الواضح، ومش بيتقبل الغياب.
          </p>
        </div>
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-center gap-1.5">
          <UserRound className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">البراندنج الشخصي</h2>
        </div>
        <div className="rounded-2xl border border-hair bg-card p-3 text-body-sm leading-relaxed text-sub">
          <p>
            البايو مش سيرة ذاتية: «طالب ميكاترونكس في DTU، برسم قطع للتصنيع وأشتغل PLC على TIA Portal» أوضح من
            «مهندس طموح بيحب التحديات». اكتب اللي بتعمله فعلاً والأداة اللي بتستخدمها.
          </p>
          <p className="mt-2">
            من غير عملاء، البورتفوليو يبقى شغلك على حاجة حقيقية: قطعة من مشروع تخرج، لوحة تحكم رسمتها، ماكينة صغيرة
            برمجتها واختبرتها. كل قطعة بصورة + وصف قصير: المشكلة، اللي عملته، الأداة، والنتيجة.
          </p>
          <p className="mt-2">
            صوّر الشغل وهو شغال مش على الشاشة بس. صورة الماكينة بتشتغل أو القطعة بعد التصنيع بتقنع أكتر من render لامع.
          </p>
        </div>
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-center gap-1.5">
          <Banknote className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">أول عميل</h2>
        </div>
        <div className="rounded-2xl border border-hair bg-card p-3 text-body-sm leading-relaxed text-sub">
          <p>
            أول عميل بييجي من أقرب دايرة: ورشة قريبة، مكتب هندسي، زميل في سنة أعلى بيعمل مشروع، أو حد في جروب الكلية.
            قوله اللي بتعمله بالظبط وعرض سعر أقل من السوق في أول شغلانة، بس متبقاش مجاني.
          </p>
          <p className="mt-2">
            العرض بيتكتب في 4 سطور: اللي فهمته من المشكلة، اللي هتعمله، المدة، والسعر. مفيش «أنا شغوف ومتحمس»
            ولا نسخ ولصق، لأن العميل بيقرأ 30 عرض زي بعض.
          </p>
          <p className="mt-2">
            أخطاء بتخلي المبتدئ يتطنّش: تسليم من غير ملفات مصدر، سعر من غير تحديد عدد المراجعات، وقبول تعديلات
            بلا حدود. اتفق على المراجعات في الأول: مراجعتين داخلين في السعر.
          </p>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center gap-1.5">
          <Megaphone className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">كورسات ماركتنج وتسويق إلكتروني</h2>
        </div>
        <div className="space-y-2.5">
          {MARKETING.map((m) => (
            <article key={m.name} className="rounded-2xl border border-hair bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-body font-bold text-ink">{m.name}</h3>
                <span className="rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">مجاني</span>
              </div>
              <p className="mt-1 text-body-sm leading-relaxed text-sub">{m.what}</p>
              <button
                type="button"
                onClick={() => openSmartLink(m.url, m.name, () => window.open(m.url, '_blank', 'noopener'))}
                className="tap-44 mt-2.5 flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink cursor-pointer"
              >
                زيارة
                <ArrowUpLeft className="h-3 w-3" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
