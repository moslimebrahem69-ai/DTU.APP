import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, CalendarDays, ListChecks, ScrollText, Sparkles, Wallet } from 'lucide-react';
import { ServicesCatalog } from './course/ServicesCatalog';
import { PromptLibrary } from './course/PromptLibrary';
import { Checklists } from './course/Checklists';

const DAYS = [
  {
    n: 'اليوم الأول',
    title: 'اوصف الفكرة',
    body: 'ابدأ من مشكلة حقيقية مش من اسم الموقع. حدد العميل أو المستخدم، وإيه المشكلة اللي عنده، وإزاي بيحلها دلوقتي بالدفتر أو الإكسيل أو الواتساب.',
    out: 'آخر اليوم: فكرة مكتوبة في صفحة، وجملة واحدة تقول منتجك بيعمل إيه.',
    points: ['مين العميل أو المستخدم', 'المشكلة عنده بالتفصيل', 'بيحلها إزاي النهارده', 'حلك في جملة واحدة', 'نوع المنتج والأداة اللي هتبني بيها', 'خطر واحد لازم تخلي بالك منه'],
  },
  {
    n: 'اليوم التاني',
    title: 'خطّط واكتب البرومبت',
    body: 'حوّل الفكرة لمتطلبات أداة الـAI تقدر تنفذها. اسأل العميل أسئلة، افصل اللي لازم في أول نسخة عن اللي بعدين، واكتب قصة مستخدم واحدة.',
    out: 'آخر اليوم: برومبت واحد طويل مبني من خانات، واختبارين تقيس بيهم إن الشغل نجح.',
    points: ['أسئلة هتسألها للعميل', 'المهم في أول نسخة مقابل اللي بعدين', 'قصة مستخدم واحدة', 'اختبارين بسيطين للنجاح', 'البرومبت: الدور، المنتج، المستخدمين، الأقسام، الستايل، ممنوع إيه'],
  },
  {
    n: 'اليوم التالت',
    title: 'ابنِ وحسّن واختبر',
    body: 'ابنِ أول نسخة، وبعدها تحسين واحد في المرة: قول إيه اللي ميتغيرش، وشوف المعاينة، واختبر بإيدك على الموبايل واللاب.',
    out: 'آخر اليوم: موقع شغال، تحسينين موثقين ببرومبتهم، وقائمة اختبارات عدّيتها بنفسك.',
    points: ['أول نسخة من البرومبت', 'تحسينين وبرومبت كل واحد', 'رجّع النسخة القديمة لو التغيير خرب حاجة', 'اختبار بإيدك على 390 بكسل', 'بيتش 60 ثانية للعميل'],
  },
];

const TABS = [
  { key: 'days', label: 'الأيام التلاتة', icon: CalendarDays },
  { key: 'catalog', label: 'كتالوج الخدمات', icon: Wallet },
  { key: 'prompts', label: 'مكتبة البرومبتات', icon: Sparkles },
  { key: 'checks', label: 'التشيك ليست', icon: ListChecks },
  { key: 'example', label: 'مثال عملي', icon: BookOpen },
] as const;

type TabKey = (typeof TABS)[number]['key'];

function Days() {
  return (
    <div className="space-y-2.5">
      {DAYS.map((d, i) => (
        <article key={d.n} className="rounded-2xl border border-hair bg-card p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-micro font-bold text-brand-ink">
              {i + 1}
            </span>
            <div>
              <p className="text-micro text-muted-ink">{d.n}</p>
              <h3 className="text-body font-bold text-ink">{d.title}</h3>
            </div>
          </div>
          <p className="mt-2 text-label leading-relaxed text-sub">{d.body}</p>
          <ul className="mt-2 space-y-1">
            {d.points.map((p) => (
              <li key={p} className="flex items-start gap-1.5 text-label text-sub">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 rounded-lg bg-canvas px-2 py-1.5 text-micro leading-relaxed text-muted-ink">{d.out}</p>
        </article>
      ))}
    </div>
  );
}

const CHAIN = [
  { t: 'بريف العميل', b: 'مصر، تطبيق ويب عربي RTL، أهداف: ميزانية واقعية وتشيك ليست ومتابعة مصروف. جمهور: خطيبين من 20 لـ35 سنة وأهلهم.' },
  { t: 'المشكلة', b: 'صعب يقدّروا تكلفة الأجهزة والأثاث، والقوايم متفرقة بين نوتة وإكسيل وشات، ومش عارفين إيه الأساسي وإيه الكمالي.' },
  { t: 'الحل في جملة', b: 'بيتنا تطبيق عربي بيخطط ميزانية الجواز، ويرتب قوايم كل أوضة، ويتابع المصروف في مكان واحد.' },
  { t: 'الخطة', b: 'مهم في أول نسخة: حاسبة ميزانية، تشيك ليست بالأوض، اختيار مستوى الاقتصادي والمتوسط والفاخر، لوحة تقدم. بعدين: تسجيل دخول وقاعدة بيانات حقيقية.' },
  { t: 'قصة المستخدم', b: 'كخطيبين بنجهز بيتنا، عايز أدخل الميزانية الكلية وأدير قائمة الأساسيات في مكان واحد، عشان أعرف أصرف فين وأتجنب التجاوز.' },
  { t: 'اختبارين', b: 'أدخل 200 ألف وأعلّم على صنف مدفوع فيتحدث المصروف والباقي فورًا. الفلترة بالأوض تشتغل، والعربي RTL يظهر على الموبايل بدون سكرول أفقي.' },
];

const FIXES = [
  {
    p: 'كروت ونصوص مش مظبوطة في وضع RTL على شاشة 375 بكسل، وفي سكرول أفقي بسيط.',
    prompt: 'ظبط محاذاة العربي RTL في كل الكروت وشريط التنقل، وخلي كروت ملخص الميزانية تترتب تحت بعض على شاشة 375 بكسل بدون أي سكرول أفقي.',
  },
  {
    p: 'خانة الميزانية كانت بتقبل أرقام سالبة أو فاضية، والباقي مش بيتحدث فورًا عند التعليم على صنف.',
    prompt: 'ضيف تحقق فوري على خانة الميزانية يرفض القيم السالبة والفاضية برسالة خطأ عربية واضحة، وأعد حساب الباقي أوتوماتيك كل ما أضيف صنف أو أعلّم عليه.',
  },
];

function Example() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-2xl border border-hair bg-card p-3">
        <h3 className="text-body font-bold text-ink">بيتنا · مشروع كامل من الفكرة للتسليم</h3>
        <p className="mt-1.5 text-label leading-relaxed text-sub">
          ده مثال عملي كامل من شغلي: بريف، وفكرة، وخطة، وبرومبت، وبناء، وتحسينين، واختبار. نفس السلسلة اللي فوق، بس
          على مشروع واحد من أوله لآخره.
        </p>
      </div>

      <div className="space-y-1.5">
        {CHAIN.map((c, i) => (
          <div key={c.t} className="flex gap-2 rounded-xl border border-hair bg-card p-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10px] font-bold text-brand">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-label font-bold text-ink">{c.t}</p>
              <p className="mt-0.5 text-label leading-relaxed text-sub">{c.b}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-hair bg-card p-3">
        <h4 className="text-body-sm font-bold text-ink">التحسينين اللي عملتهم بعد أول نسخة</h4>
        <p className="mt-1 text-micro text-muted-ink">المشكلة اللي لقيتها، والبرومبت اللي استخدمته لإصلاحها.</p>
        <div className="mt-2 space-y-2">
          {FIXES.map((f, i) => (
            <div key={i} className="rounded-xl bg-canvas p-2.5">
              <p className="text-label text-sub">
                <span className="font-semibold text-ink">المشكلة: </span>
                {f.p}
              </p>
              <p className="mt-1.5 text-micro leading-relaxed text-muted-ink" dir="rtl">
                <span className="font-semibold text-ink">البرومبت: </span>
                {f.prompt}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-hair bg-card p-3">
        <h4 className="text-body-sm font-bold text-ink">نتيجة الاختبار السريع</h4>
        <ul className="mt-1.5 space-y-1">
          {['كل الأزرار واللينكات شغالة', 'الفورم بيظهر أخطاء', 'شكله كويس على الموبايل بدون سكرول أفقي', 'النص سهل يتقرأ', 'مفيش تقييمات أو أرقام مختلقة'].map((t) => (
            <li key={t} className="flex items-center gap-1.5 text-label text-sub">
              <span className="text-brand">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-hair bg-card p-3">
        <h4 className="text-body-sm font-bold text-ink">قبل ما أسلمه لعميل حقيقي</h4>
        <p className="mt-1 text-label leading-relaxed text-sub">
          أوصل قاعدة بيانات وتسجيل دخول (Supabase) عشان الخطيبين يحفظوا خطتهم ويشاركوها، وأستبدل أسعار العينة بنطاقات
          موثقة من تجار، وأعمل اختبار استخدام مع خطيبين فعلاً. ونفس البريف اتنفذ في أداتين مختلفتين للمقارنة، والاتنين
          طلعوا نفس الخمس أقسام.
        </p>
      </div>
    </div>
  );
}

export function CoursePage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>('days');

  return (
    <div className="pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">{t('vibeCourse')}</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          من الفكرة لموقع بيتباع: تلات أيام، وكتالوج خدمات، وبرومبتات جاهزة، وتشيك ليست، ومثال كامل.
        </p>
      </header>

      <div className="-mx-1 mb-3 flex flex-wrap gap-1.5 px-1 pb-1">
        {TABS.map((x) => {
          const Icon = x.icon;
          return (
            <button
              key={x.key}
              type="button"
              onClick={() => setTab(x.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-micro font-semibold cursor-pointer ${
                tab === x.key ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-sub'
              }`}
            >
              <Icon className="h-3 w-3" />
              {x.label}
            </button>
          );
        })}
      </div>

      {tab === 'days' && <Days />}
      {tab === 'catalog' && <ServicesCatalog />}
      {tab === 'prompts' && <PromptLibrary />}
      {tab === 'checks' && <Checklists />}
      {tab === 'example' && <Example />}

      <p className="mt-4 flex items-center gap-1.5 text-micro text-muted-ink">
        <ScrollText className="h-3 w-3 shrink-0" />
        المحتوى مبني على مواد تدريب Vibe Coding for Freelancers، ومكتوب بصوت التطبيق.
      </p>
    </div>
  );
}
