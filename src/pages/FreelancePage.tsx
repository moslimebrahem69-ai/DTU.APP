import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, Banknote, Clock, GraduationCap, Megaphone, UserRound, Wallet } from 'lucide-react';
import { openSmartLink } from '../utils/urlHelper';

type Platform = {
  name: string;
  url: string;
  good: string;
  payout: string;
  beginner: string;
  arabic?: boolean;
};

const PLATFORMS: Platform[] = [
  {
    name: 'خمسات',
    url: 'https://khamsat.com',
    good: 'أصغر خدمة بتتباع لوحدها: رسمة CAD، تحويل ملف، مونتاج قصير. السوق عربي والعميل بيكتب عربي.',
    payout: 'السحب لبنك مصري أو محفظة إلكترونية بعد ما الرصيد يوصل الحد الأدنى، والمنصة بتاخد عمولة على كل عملية بيع.',
    beginner: 'أسهل باب للبداية: الخدمة بتبدأ بسعر صغير والعملاء بيقيسوا التقييم الأول قبل السعر.',
    arabic: true,
  },
  {
    name: 'مستقل',
    url: 'https://mostaql.com',
    good: 'مشاريع أطول وميزانيات أكبر: تصميم كامل، برمجة PLC لمشروع تخرج، ترجمة ملفات هندسية.',
    payout: 'سحب على البنك أو Payoneer، والفلوس بتتحجز في الضمان لحد التسليم.',
    beginner: 'أصعب من خمسات في البداية لأن العميل بيدور على بورتفوليو، بس العائد على المشروع أعلى.',
    arabic: true,
  },
  {
    name: 'Fiverr',
    url: 'https://www.fiverr.com',
    good: 'خدمات محددة بعنوان واضح في سوق عالمي بيدفع بالدولار: تحويل SolidWorks، موديل للطباعة، رسم لوحة كهربائية.',
    payout: 'سحب على Payoneer أو تحويل بنكي، والفلوس بتتحرر بعد اكتمال الطلب وفترة انتظار قصيرة.',
    beginner: 'المنافسة عالية جداً في الخدمات العامة، وبينجح فيها اللي عنده خدمة ضيقة ومحددة.',
  },
  {
    name: 'Upwork',
    url: 'https://www.upwork.com',
    good: 'عقود بالساعة ومشاريع هندسية حقيقية: تحليل بيانات، أتمتة، رسم فني، دعم فني.',
    payout: 'Payoneer أو تحويل بنكي مباشر، والعقد بيمشي بجلسات مسجلة للوقت.',
    beginner: 'محتاج بروفايل قوي وأول تقييم، فالأفضل تدخله بعد ما يكون عندك شغل حقيقي توريه.',
  },
  {
    name: 'Freelancer',
    url: 'https://www.freelancer.com',
    good: 'مسابقات (contests) بتديك فرصة تكسب مشروع كامل من غير ما تتفق مع عميل، مفيدة لأول أعمال.',
    payout: 'Payoneer أو تحويل بنكي أو محافظ إلكترونية حسب البلد.',
    beginner: 'مناسب لو عايز تبني بورتفوليو بسرعة، بس خد بالك من عدد العروض على كل مشروع.',
  },
];

const SKILLS = [
  { name: 'الرسم الهندسي و CAD', test: 'ارسم قطعة عندك في البيت بمقاساتها الحقيقية في SolidWorks أو Fusion، ولو طلعت drawing بمساقط وأبعاد صح، عندك مهارة بتتباع.', time: '٤ إلى ٨ أسابيع للوصول لمستوى يتباع' },
  { name: 'برمجة PLC', test: 'اكتب لادر منطقي بسيط (سير ماكينة، تحكم في طلمبة) واختبره على محاكي زي Factory I/O أو محاكي TIA Portal، ولو شغال وبتشرحه، تقدر تسلمه.', time: '٦ إلى ١٢ أسبوع' },
  { name: 'الطباعة ثلاثية الأبعاد والمودلنج', test: 'صمّم جزء وظيفي (مش حامل موبايل) واطبعه واختبره، لأن العميل بيسأل عن التسامحات والخامة.', time: '٤ أسابيع للمودلنج + خبرة ماكينة' },
  { name: 'الترجمة التقنية', test: 'ترجم صفحة من كتالوج قطعة أو داتاشيت وورّيها لمهندس شغال يسألك: مفهوم؟ لو أيوه، ابدأ بملفات صغيرة.', time: 'أسبوع للتدريب على المصطلحات' },
  { name: 'المونتاج وإدخال البيانات', test: 'المونتاج: اعمل فيديو دقيقة من مواد خام وقارنه بفيديو احترافي بنفس الأسلوب. إدخال البيانات: اختبر سرعتك ودقتك في ملف ٢٠٠ صف.', time: 'أيام للتعلم، والطلب عليه ثابت' },
];

const MARKETING = [
  { name: 'مهارات من Google', url: 'https://learndigital.withgoogle.com/maharatgoogle', what: 'مسارات عربية مجانية في التسويق الرقمي والتجارة الإلكترونية، بشهادة في آخر كل مسار.' },
  { name: 'Google Digital Garage', url: 'https://learndigital.withgoogle.com/digitalgarage', what: 'نفس المحتوى بالإنجليزي مع مسارات أوسع في الإعلانات والتحليلات، مفيد لو هتشتغل لعميل أجنبي.' },
];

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
          <Wallet className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">منصات فريلانس</h2>
        </div>
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          {PLATFORMS.map((p) => (
            <article key={p.name} className="rounded-2xl border border-hair bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-body font-bold text-ink">{p.name}</h3>
                {p.arabic && (
                  <span className="rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">عربي</span>
                )}
              </div>
              <p className="mt-1.5 text-body-sm leading-relaxed text-sub">{p.good}</p>
              <div className="mt-2 flex items-start gap-1.5 text-label text-muted-ink">
                <Banknote className="mt-0.5 h-3 w-3 shrink-0" />
                <span>{p.payout}</span>
              </div>
              <div className="mt-1 flex items-start gap-1.5 text-label text-muted-ink">
                <UserRound className="mt-0.5 h-3 w-3 shrink-0" />
                <span>{p.beginner}</span>
              </div>
              <button
                type="button"
                onClick={() => openSmartLink(p.url, p.name, () => window.open(p.url, '_blank', 'noopener'))}
                className="tap-44 mt-2.5 flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink cursor-pointer"
              >
                زيارة
                <ArrowUpLeft className="h-3 w-3" />
              </button>
            </article>
          ))}
        </div>
      </section>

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
            في الترم خد بلوكين ثابتين في الأسبوع للشغل، مش ساعة هنا وساعة هنا: مثلاً يومين بعد المحاضرات من ٨ لـ ١١،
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
            العرض بيتكتب في ٤ سطور: اللي فهمته من المشكلة، اللي هتعمله، المدة، والسعر. مفيش «أنا شغوف ومتحمس»
            ولا نسخ ولصق، لأن العميل بيقرأ ٣٠ عرض زي بعض.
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
