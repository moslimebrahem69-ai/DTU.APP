import type { Training } from '../lib/trainings';

/* ── تدريبات منزّلة مع التطبيق ───────────────────────────────────────
   الصفحة بتقرأ من جدول trainings في Supabase، والصفوف اللي هنا بتتضاف
   عليه. الفايدة إن التدريب يظهر للطلبة من غير ما حد يفتح لوحة الأدمن.
   starts_at فاضي معناها: مفيش موعد بدء معلن، والكارت بيقول كده صريح. */

/* رواد مصر الرقمية (DEPI) — الدورة السادسة. القيم المعلنة بالحرف:
   مفيش تاريخ بدء ولا آخر ميعاد معلن، فمفيش حاجة مخترعة هنا. */
const DEPI_ROUND6: Training = {
  id: 'seed-depi-round6',
  title: 'مبادرة رواد مصر الرقمية (DEPI) — الدورة السادسة',
  description:
    'منحة تدريبية مجانية بالكامل لطلبة وخريجي الجامعات والمعاهد العليا المصرية، فيها 26 مسار وظيفي في 6 مجالات: تطوير البرمجيات، الذكاء الاصطناعي وعلوم البيانات، تحليل البيانات، البنية التحتية والأمن السيبراني، التسويق الرقمي والفنون، وإدارة الأعمال وERP. التدريب بالإنجليزي بنظام هجين: جلستين أونلاين وجلسة حضورية كل أسبوعين في مركز محافظتك. وشهادة إتمام معتمدة من وزارة الاتصالات بعد استيفاء الحضور ومتطلبات المسار.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: null,
  application_url: 'https://www.depi.gov.eg/login',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-28T01:45:00.000Z',
  provider: 'وزارة الاتصالات وتكنولوجيا المعلومات — مبادرة رواد مصر الرقمية',
  duration: '14 أسبوع دراسي — 3 جلسات أسبوعياً (9 ساعات مجدولة + 3 ساعات تمارين ومشاريع)',
  mode: 'هجين — جلستين أونلاين وجلسة حضورية كل أسبوعين في مركز محافظتك',
  certificate: 'شهادة إتمام معتمدة من وزارة الاتصالات بعد استيفاء الحضور ومتطلبات المسار',
  fee: 'مجاني بالكامل',
  free: true,
  deadlineNote: 'التسجيل مفتوح — القبول بأولوية التسجيل والأماكن محدودة',
  deadlineNoteTone: 'open',
};

/* مبادرة شباب مصر الرقمية — المعهد القومي للاتصالات (NTI). القيم المعلنة
   بالحرف؛ مفيش تاريخ بدء ولا آخر ميعاد معلن. */
const NTI_DIGITAL_YOUTH: Training = {
  id: 'seed-nti-digital-youth',
  title: 'مبادرة شباب مصر الرقمية — برامج تطوير المهارات',
  description:
    'برامج تدريب مسائية في 8 مجالات تقنية: الشبكات والأمن السيبراني والمحاكاة الافتراضية، الأنظمة المدمجة والذكاء الاصطناعي وإنترنت الأشياء، الحوسبة السحابية، تكنولوجيا المعلومات، الألياف الضوئية، الاتصالات اللاسلكية وشبكات الجيل الخامس، والتطوير المهني. كل وحدة 12 ساعة أسبوعياً، والوحدات 60 و72 و120 ساعة، بمحتوى عملي من إعداد المعهد مع شركات القطاع.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: null,
  application_url: 'https://www.nti.sci.eg/dey/catev.php',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-28T01:50:00.000Z',
  provider: 'المعهد القومي للاتصالات (NTI) — وزارة الاتصالات وتكنولوجيا المعلومات',
  duration: 'وحدات من 60 و72 و120 ساعة — 12 ساعة أسبوعياً',
  mode: 'مسائي — أونلاين جلسات مباشرة تفاعلية، أو حضوري في فروع المعهد ومراكز إبداع مصر الرقمية في المحافظات',
  certificate: 'شهادة من المعهد القومي للاتصالات بعد كل وحدة + شهادات أكاديمية من شركات عالمية',
  eligibility: 'مصري، طالب في السنة النهائية أو خريج بمؤهل مناسب، اجتياز اختبار القبول، حضور 75% على الأقل',
  fee: 'مجاني بالكامل — تمويل 100% لتكاليف التدريب',
  free: true,
  deadlineNote: 'التسجيل مفتوح — المقاعد محدودة',
  deadlineNoteTone: 'open',
};

const BUE_WINTER: Training = {
      id: 'seed-bue-winter-project-management',
      title: 'تدريب شتوي في إدارة المشروعات الهندسية',
      description:
        'تدريب عملي في إدارة المشروعات الهندسية، جوه حرم الجامعة البريطانية في إجازة نصف العام.',
      kind: 'training',
      starts_at: null,
      ends_at: null,
      location:
        'الجامعة البريطانية في مصر، مدينة الشروق، طريق مصر الإسماعيلية الصحراوي، أو أونلاين',
      application_url: 'https://lms.impact-edu.net/ProgectManagmentBUE',
      deadline: null,
      academic_year: 'all',
      department: 'all',
      is_active: true,
      created_at: '2026-12-26T14:00:00.000Z',
      provider:
        'كلية التعليم المستمر – الجامعة البريطانية في مصر، بالتعاون مع مركز أبحاث فاروق الباز ومنصة إيمباكت للعلوم والتكنولوجيا',
      duration: 'أسبوع – إجازة نصف العام 2027',
      mode: 'ميداني أو أونلاين، وفيه سكن للقادمين من خارج القاهرة، وبيتحددوا بعد القبول مش في التقديم',
      eligibility: 'طلاب وخريجي كليات الهندسة على مستوى الجمهورية',
      certificate:
        'شهادة معتمدة ومختومة من الجامعة البريطانية بتوقيع عميد الهندسة وعميد التعليم المستمر، وجواب إفادة من إيمباكت بحضورك',
      supervisor: 'أ.د. تامر عادل – وكيل كلية الهندسة بالجامعة البريطانية',
      fee: 'التقديم مجاني. بعد القبول رسوم حجز بكود فوري أو فيزا أو تحويل بنكي، والمبلغ مش معلن.',
      dateNote: 'موعد التدريب وتعليمات الانضمام بيتبعتوا على الرسائل بعد القبول.',
      deadlineNote: 'التقديم مفتوح دلوقتي، ومفيش آخر موعد معلن.',
      deadlineNoteTone: 'open',
    };

/* إعلانات اتفتحت لينكاتها واتأكدت في 26 ديسمبر 2026 */
const RESEARCHED: Training[] = [
  
  {
    id: "seed-ge-vernova-substation",
    title: "تدريب أتمتة وحماية محطات الكهرباء في جي إي فيرنوفا",
    description: "تدريب بدوام كامل في القاهرة على أنظمة أتمتة المحطات ولوحات الحماية والتحكم في محطات الجهد العالي والفائق. مخصص لحديثي التخرج في الكهرباء والإلكترونيات والتحكم والاتصالات.",
    kind: "internship",
    starts_at: null,
    ends_at: null,
    location: "القاهرة",
    application_url: "https://careers.gevernova.com/substation-automation-and-protection-intern/job/R5057289",
    deadline: null,
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "GE Vernova",
    duration: "التزام بدوام كامل 48 ساعة أسبوعيًا، ومدة التدريب غير مذكورة",
    eligibility: "حديث تخرج بدرجة بكالوريوس (5 سنوات) في هندسة الكهرباء أو الإلكترونيات أو التحكم أو الاتصالات. العمل من المكتب والمواقع، وإجادة العربية والإنجليزية.",
    mode: "حضوري",
    fee: "غير مذكورة في الإعلان",
    dateNote: "مفيش موعد بدء معلن، والتقديم على لينك الإعلان.",
    deadlineNote: "لا يوجد موعد إغلاق منشور. الإعلان منشور بتاريخ 4 نوفمبر 2026.",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-siemens-energy-graduates",
    title: "برنامج سيمنز إنرجي للخريجين – المسار الهندسي",
    description: "برنامج تدريب خريجين لمدة سنة في سيمنز إنرجي بمواقع القاهرة والإسكندرية وبني سويف، لمهندسي الميكانيكا والكهرباء والإلكتروميكانيك من دفعتي 2025 و2026.",
    kind: "training",
    starts_at: null,
    ends_at: null,
    location: "القاهرة، الإسكندرية، بني سويف",
    application_url: "https://jobs.siemens-energy.com/en_US/jobs/FolderDetail/Future-Energy-Graduates-Program-Technical-Egypt-27/307676",
    deadline: null,
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "Siemens Energy",
    duration: "12 شهرًا",
    eligibility: "خريج 2025 أو 2026 بدرجة بكالوريوس في الميكانيكا أو الكهرباء أو الإلكتروميكانيك، مع نشاط طلابي أو مشروعات خلال الدراسة.",
    mode: "حضوري",
    fee: "غير مذكورة في الإعلان",
    dateNote: "مفيش موعد بدء معلن، والتقديم على لينك الإعلان.",
    deadlineNote: "لا يوجد موعد إغلاق منشور، والإعلان ما زال معروضًا في قائمة وظائف سيمنز إنرجي.",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-nestle-production",
    title: "برنامج نستله للخريجين – مسار الإنتاج",
    description: "برنامج تدريب خريجين لمدة 24 شهرًا داخل مصانع نستله بالقاهرة يبدأ بتعيين دائم، لتخصصات الميكانيكا والكهرباء والأتمتة والهندسة الصناعية والإنتاج والكيمياء.",
    kind: "training",
    starts_at: null,
    ends_at: null,
    location: "القاهرة",
    application_url: "https://jobdetails.nestle.com/job/Cairo-NesTalent-Trainee-Production/1417720333/",
    deadline: null,
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "Nestlé",
    duration: "24 شهرًا",
    eligibility: "خريج جديد بخبرة محدودة، بكالوريوس في الميكانيكا أو الكهرباء والأتمتة أو الهندسة الصناعية أو الإنتاج أو الكيمياء أو علوم الأغذية، بمعدل تراكمي جيد جدًا وإجادة الإنجليزية.",
    mode: "حضوري (مع خيار العمل الهجين حسب الإعلان)",
    fee: "لا توجد رسوم، والبرنامج وظيفة مدفوعة",
    dateNote: "مفيش موعد بدء معلن، والتقديم على لينك الإعلان.",
    deadlineNote: "لا يوجد موعد إغلاق منشور، والإعلان ما زال مفتوحًا للتقديم على صفحة نستله.",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-icasge-27",
    title: "المؤتمر الدولي السابع لهندسة الإنشاءات والجيوتقنية ICASGE'27",
    description: "مؤتمر تنظمه جامعة طنطا في الغردقة من 19 إلى 22 أبريل 2027، ويضم جلسات عن تقنيات الإنشاءات والجيوتقنية مع رسوم مخفضة للطلاب.",
    kind: "event",
    starts_at: "2027-04-19T00:00:00+02:00",
    ends_at: "2027-04-22T00:00:00+02:00",
    location: "الغردقة، البحر الأحمر",
    application_url: "https://icasge.tanta.edu.eg/authors/registration-fees",
    deadline: "2027-01-15T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "قسم هندسة الإنشاءات، كلية الهندسة، جامعة طنطا",
    duration: "4 أيام",
    eligibility: "مفتوح للباحثين والمهندسين والطلاب؛ خانة الطالب في جدول الرسوم مخصصة للطلاب.",
    mode: "حضوري",
    fee: "750 دولارًا للطالب قبل 15 يناير 2027، و850 دولارًا حتى 1 أبريل 2027، وتشمل الإقامة 4 أيام و3 ليالٍ والإعاشة.",
    deadlineNote: "15 يناير 2027 لسعر التسجيل المخفض، و1 أبريل 2027 آخر موعد للتسجيل مع الإقامة.",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-mate-rov-2027",
    title: "مسابقة MATE ROV Egypt 2027 للروبوتات البحرية",
    description: "مسابقة لتصميم وبناء وتشغيل روبوتات بحرية تحت الماء ينظمها مركز المعلومات الإقليمي بالأكاديمية العربية في الإسكندرية من 21 إلى 24 أبريل 2027. التسجيل مفتوح والرسوم المخفضة تُدفع حتى 15 يناير 2027.",
    kind: "competition",
    starts_at: "2027-04-21T00:00:00+02:00",
    ends_at: "2027-04-24T00:00:00+02:00",
    location: "أبو قير، الإسكندرية",
    application_url: "https://www.materoveg.com/registration",
    deadline: "2027-01-15T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "الأكاديمية العربية للعلوم والتكنولوجيا والنقل البحري – مركز المعلومات الإقليمي",
    duration: "4 أيام",
    eligibility: "فرق من طلاب الجامعات في فئة EXPLORER حسب قواعد مسابقة MATE.",
    mode: "حضوري",
    fee: "توجد رسوم تسجيل، والمبلغ غير منشور على صفحة تسجيل 2027.",
    deadlineNote: "15 يناير 2027 لدفع رسوم التسجيل المخفضة",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-robocupjunior-2027",
    title: "RoboCupJunior Egypt 2027 – المسارات الجامعية",
    description: "مسابقة روبوتات للفرق الجامعية من سن 16 عامًا في مساري @Home Education وRMRC، تُقام في نادي الزهور بمدينة نصر من 1 إلى 3 أبريل 2027.",
    kind: "competition",
    starts_at: "2027-04-01T00:00:00+02:00",
    ends_at: "2027-04-03T00:00:00+02:00",
    location: "نادي الزهور، مدينة نصر، القاهرة",
    application_url: "https://www.rcjegypt.org/registration",
    deadline: "2026-12-31T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "RoboCupJunior Egypt – الأكاديمية العربية للعلوم والتكنولوجيا والنقل البحري",
    duration: "3 أيام",
    eligibility: "فرق من 2 إلى 6 طلاب مع مدرب واحد، والسن 16 عامًا أو أكثر بحلول 1 يوليو 2027 في المسارات الجامعية.",
    mode: "حضوري",
    fee: "8000 جنيه للفريق في التسجيل المبكر و10000 جنيه في المتأخر، و4000 و6000 جنيه لمسابقات Soccer Entry Level وThe BotCup.",
    certificate: "شهادات تصدر للفرق المشاركة حسب سياسة التسجيل على الموقع",
    deadlineNote: "31 ديسمبر 2026 للتسجيل المبكر، و30 يناير 2027 للتسجيل المتأخر.",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-benha-smart-tourism-hackathon",
    title: "هاكاثون السياحة الذكية والتراث الثقافي – جامعة بنها",
    description: "هاكاثون تنظمه جامعة بنها لفرق من فردين إلى خمسة أفراد لتطوير حلول تقنية للسياحة والتراث، بجوائز مالية للمراكز الثلاثة الأولى. التسجيل حتى 31 ديسمبر 2026 والفعالية في فبراير 2027.",
    kind: "competition",
    starts_at: null,
    ends_at: null,
    location: "بنها",
    application_url: "https://hackathon.bu.edu.eg/en",
    deadline: "2026-12-31T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "جامعة بنها",
    eligibility: "فرق من 2 إلى 5 أفراد من المطورين والمصممين والمهتمين بالسياحة والتراث.",
    mode: "حضوري",
    fee: "غير مذكورة في الإعلان",
    dateNote: "مفيش موعد بدء معلن، والتقديم على لينك الإعلان.",
    deadlineNote: "31 ديسمبر 2026",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-egypt-ai-iot-2027",
    title: "تحدي مصر للذكاء الاصطناعي وإنترنت الأشياء 2027",
    description: "برنامج مسابقة واحتضان وطني لمشروعات الذكاء الاصطناعي وإنترنت الأشياء، مفتوح لطلاب السنوات النهائية بالجامعات والشركات الناشئة. التسجيل من 25 نوفمبر 2026 إلى 28 فبراير 2027.",
    kind: "competition",
    starts_at: null,
    ends_at: null,
    location: "مصر (برنامج على مستوى المحافظات)",
    application_url: "https://egypt.arabiotai.org/",
    deadline: "2027-02-28T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "Egypt AI & IoT Challenge",
    eligibility: "طلاب السنوات النهائية بالجامعات وطلاب مدارس STEM والشركات الناشئة.",
    fee: "غير مذكورة في الإعلان",
    dateNote: "مفيش موعد بدء معلن، والتقديم على لينك الإعلان.",
    deadlineNote: "28 فبراير 2027",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-itc-egypt-2027",
    title: "المؤتمر الدولي السابع للاتصالات ITC-Egypt 2027",
    description: "مؤتمر اتصالات دولي في الأكاديمية العسكرية بالقاهرة من 26 إلى 29 يوليو 2027، ويقبل تسجيل المشاركين غير الباحثين إلى جانب الباحثين.",
    kind: "event",
    starts_at: "2027-07-26T00:00:00+02:00",
    ends_at: "2027-07-29T00:00:00+02:00",
    location: "الأكاديمية العسكرية، القاهرة",
    application_url: "https://itc-egypt-adc.org/registration",
    deadline: "2027-06-01T00:00:00+02:00",
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "ITC-Egypt (مؤتمر الاتصالات الدولي)",
    duration: "4 أيام",
    eligibility: "مفتوح للباحثين والمشاركين غير الباحثين؛ لا يوجد شرط تخصص منشور للمشارك غير الباحث.",
    mode: "حضوري",
    fee: "2500 جنيه للمشارك غير الباحث المقيم في مصر إذا كان عضو IEEE و3000 جنيه لغير العضو، أو 50 و60 دولارًا على الترتيب.",
    deadlineNote: "1 يونيو 2027 للتسجيل المبكر",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-egypes-young-professionals",
    title: "برنامج الشباب في معرض مصر للطاقة EGYPES 2027",
    description: "برنامج مخصص لطلاب الهندسة والمهنيين الشباب داخل معرض مصر للطاقة 2027 بمركز مصر للمعارض الدولية من 30 مارس إلى 1 أبريل 2027، ويشمل تحديات وورش عمل وجولات داخل المعرض.",
    kind: "event",
    starts_at: "2027-03-30T00:00:00+02:00",
    ends_at: "2027-04-01T00:00:00+02:00",
    location: "مركز مصر للمعارض الدولية، القاهرة",
    application_url: "https://www.egypes.com/features/young-professionals/",
    deadline: null,
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T15:00:00.000Z",
    provider: "Egypt Energy Show (EGYPES) – dmg events",
    duration: "3 أيام",
    eligibility: "طلاب الجامعات والمهنيون الشباب في مجال الطاقة.",
    mode: "حضوري",
    fee: "غير مذكورة في صفحة البرنامج",
    deadlineNote: "لا يوجد موعد إغلاق منشور؛ التسجيل عبر youth@egypes.com",
    deadlineNoteTone: "info",
  },
  {
    id: "seed-engineers-house-students-initiative-2027",
    title: "مبادرة الطلاب 2027 — تدريب مجاني 4 أسابيع في أوتوكاد وريفيت وأساسيات MEP",
    description:
      "تدريب أونلاين مجاني لطلاب هندسة الميكانيكا: أساسيات AutoCAD، وقراءة اللوحات الهندسية، ومقدمة عن BIM وأساسيات Revit، ومحاضرات تفاعلية عن مجالات MEP. ومعاه 20 منحة كاملة لكورس من دبلومة MEP بسحب علني، والاحتفال يوم 1 يوليو 2027.",
    kind: "training",
    starts_at: "2027-01-29T00:00:00+02:00",
    ends_at: null,
    location: "أونلاين",
    application_url: "https://engineershouse.org/students-initiative-2027/",
    deadline: null,
    academic_year: "all",
    department: "all",
    is_active: true,
    created_at: "2026-12-26T21:20:00.000Z",
    provider: "بيت المهندسين للتدريب والاستشارات والدعم الفني (Engineers House)",
    duration: "4 أسابيع",
    eligibility:
      "طلاب هندسة ميكانيكا بجميع تخصصاتها، والجامعات والكليات التكنولوجية، من الفرقة الأولى تخصص حتى التخرج.",
    mode: "أونلاين، محاضرات تفاعلية",
    fee: "التدريب مجاني بالكامل. شركة تدريب خاصة، والشهادة برسوم.",
    free: true,
    dateNote: "يبدأ 29 يناير 2027 ومدته 4 أسابيع، والاحتفال يوم 1 يوليو 2027.",
    deadlineNote: "التقديم مفتوح، ومفيش آخر موعد معلن.",
    deadlineNoteTone: "open",
  },
];

/* مبادرة «عبور» — اتعلنت 30 نوفمبر 2026 في مقر وزارة الشباب والرياضة بالعاصمة الإدارية.
   الأرقام والمسارات والباقة والجواز من بيان المنظمين والتغطية الصحفية.
   اللي مش في البيان الرسمي مش مكتوب هنا: مفيش خط موبايل مجاني، ومفيش اشتراك
   6 شهور على المنتور، ومفيش سن أو شروط أهلية معلنة، ومفيش آخر موعد. */
const OBour: Training = {
  id: "seed-obour-skills-passport",
  title: "مبادرة «عبور» — جواز السفر المهاري للشباب",
  description:
    "مبادرة من وزارة الشباب والرياضة واتصالات مصر ومنصة المنتور، اتعلنت في 30 نوفمبر 2026 في مقر الوزارة بالعاصمة الإدارية. المرحلة الأولى مستهدفة 30 ألف شاب في كل المحافظات باستثمار إجمالي 90 مليون جنيه. أكتر من 50 مسار مهني: الذكاء الاصطناعي، تحليل البيانات، التسويق الرقمي، التصميم الإبداعي، خدمة العملاء، الموارد البشرية، إدارة المشروعات، ومهارات العمل الحر. رحلة التعلم على منصة المنتور: اكتشاف الميول، بعدها تدريب متخصص، وبعدها تجهيز للتوظيف أو العمل الحر أو الشغل عن بُعد. كل مشارك بياخد باقة إنترنت بـ 170 جنيه مجانًا لمدة 3 شهور، و«جواز مهارات رقمي» بيسجل المهارات والشهادات والتقدم.",
  kind: "training",
  starts_at: null,
  ends_at: null,
  location: "أونلاين — التعلم على منصة المنتور",
  application_url: "https://www.etisalat.com.eg/StaticFiles/registrationForm/#/?type=obour",
  deadline: null,
  academic_year: "all",
  department: "all",
  is_active: true,
  created_at: "2026-12-27T19:10:00.000Z",
  provider: "وزارة الشباب والرياضة واتصالات مصر ومنصة المنتور",
  mode: "أونلاين",
  certificate: "جواز مهارات رقمي بيسجل المهارات والشهادات والتقدم في المسار.",
  dateNote: "الإعلان اتعلن يوم 30 نوفمبر 2026، ومفيش موعد بدء معلن.",
  deadlineNote: "مفيش آخر موعد معلن.",
  deadlineNoteTone: "info",
};

/* تحدي مصر للذكاء الاصطناعي وإنترنت الأشياء — النسخة 11 (2026/2027).
   كل حاجة هنا من الموقع الرسمي: صفحة مصر (مواعيد خريطة الطريق والعدّاد)،
   والأسئلة الشائعة على الموقع الإقليمي (الفوائد، حد الفريق 10، مفيش رسوم
   ومفيش حصة ملكية)، واستمارة التقديم لمشروعات التخرج شغالة فعلًا.
   اللي مش مكتوب على الموقع مش مكتوب هنا. */
const EGYPT_AI_IOT: Training = {
  id: "seed-egypt-ai-iot-challenge-2027",
  title: "تحدي مصر للذكاء الاصطناعي وإنترنت الأشياء — النسخة 11",
  description:
    "برنامج وطني لبناء القدرات والاحتضان المبدئي، بيمشي في 6 مراحل من التسجيل لحد المعرض النهائي في سبتمبر 2027. تلات مسارات: مشروعات تخرج طلاب الفرقة الأخيرة، والشركات الناشئة، وطلاب مدارس STEM. الفريق في مسار مشروعات التخرج لحد 10 أفراد. المراحل: معسكر أفكار وإرشاد أعمال، بعدها تسليم كيتات هاردوير وتدريب عليها للمشروعات المختارة، وبعدها هاكاثون وتصنيع في معامل، وبعدها عرض المشروع وإرشاد تقني، وبعدها تحكيم، والنهائي معرض وحفل. الفائزين في التصفيات المحلية بيمثلوا مصر في النهائي الإقليمي اللي بيتعمل جوه مؤتمر IEEE GCAIoT في دبي في ديسمبر. مجالات المشروعات: النقل الذكي، الرياضة، البيوت الذكية، المدن الذكية، المباني الذكية، الزراعة الذكية، التجارة الإلكترونية، الصحة، التكنولوجيا المالية، الطاقة، والتعليم.",
  kind: "competition",
  starts_at: null,
  ends_at: null,
  location: "مصر — تصفيات محلية، والنهائي الإقليمي في دبي جوه مؤتمر IEEE GCAIoT",
  application_url: "https://register.arabiotai.org/egypt-graduation-project/",
  deadline: "2027-02-28",
  academic_year: "all",
  department: "all",
  is_active: true,
  created_at: "2026-12-27T20:10:00.000Z",
  provider:
    "برنامج وطني بيتنفّذ باتحاد جهات حكومية وجامعات وشركات في كل بلد. الشركاء المعروضين على موقع تحدي مصر: وزارة التربية والتعليم والتعليم الفني، وزارة الاتصالات وتكنولوجيا المعلومات، TIEC، كرياتيفا، وجهات ابتكار وتمويل تانية. وأكاديمية البحث العلمي والتكنولوجيا (ASRT) من شركاء البرنامج في نسخ سابقة.",
  duration: "6 مراحل من نوفمبر 2026 لحد 12 سبتمبر 2027",
  mode: "أونلاين في التدريب والإرشاد، وحضوري في معسكر الأفكار والهاكاثون والتصنيع",
  eligibility:
    "مسار مشروعات التخرج لطلاب الفرقة الأخيرة في الجامعات، وفريق لحد 10 أفراد. وفيه كمان مسار للشركات الناشئة ومسار لطلاب مدارس STEM. الفكرة لازم تكون في الذكاء الاصطناعي أو إنترنت الأشياء.",
  /* الشهادة والرسوم جايين من صفحة FAQ مش من صفحة تسجيل 2027، فمش مكتوبين
     هنا. اللي مش مؤكد على صفحة التسجيل ما بيتقالش. */
  prep: "فكرة مشروع في AI أو IoT، فريق مكتمل، وبيانات المشرف. الاستمارة بتسأل على الجامعة والكلية واسم الفريق ووصف المشروع بالعربي والإنجليزي.",
  dateNote:
    "التسجيل من 25 نوفمبر 2026 لحد 28 فبراير 2027. معسكر الأفكار 15–28 فبراير 2027، إرشاد الأعمال 17 فبراير – 8 مارس، تسليم الكيتات 8–22 مارس، الهاكاثون والتصنيع 20–27 أبريل، العرض والإرشاد التقني 4–11 مايو، التحكيم 1–11 سبتمبر، والمعرض النهائي 12 سبتمبر 2027.",
  deadlineNote: "التقديم مفتوح لحد 28 فبراير 2027 — التسجيل على موقع التحدي الرسمي.",
  deadlineNoteTone: "open",
};

/* البرنامج الشتوي لكلية التعليم المستمر بالجامعة البريطانية — القيم زي ما
   هي معلنة بالحرف، واللي مش معلن مكتوب «مش معلنة» بدل خانة فاضية. */
const BUE_AI_WINTER: Training = {
  id: 'seed-bue-ai-winter-2027',
  title: 'البرنامج التدريبي الشتوي في أساسيات وتطبيقات الذكاء الاصطناعي',
  description:
    'برنامج تدريبي شتوي في أساسيات الذكاء الاصطناعي وتطبيقاته، بشهادة من كلية التعليم المستمر بالجامعة البريطانية في مصر. التقديم أونلاين، وبعد القبول بتوصلك تفاصيل التدريب وطريقة الاشتراك.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'مش معلنة',
  application_url: 'https://reg.mdxl.xyz/f/33',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-28T01:35:00.000Z',
  provider:
    'كلية التعليم المستمر — الجامعة البريطانية في مصر، بالتعاون مع منصة إيمباكت للعلوم والتكنولوجيا',
  duration: 'مش معلنة',
  fee: 'مش معلنة',
  deadlineNote: 'مفتوح — مفيش آخر ميعاد معلن',
  deadlineNoteTone: 'open',
};

/* كريتيفا هب المنوفية — برنامجين أونلاين، الرسوم مدفوعة ومش معلنة في الإعلان.
   المواعيد والمحتوى من إعلان الجهة، ولينك التقديم فورم الجهة نفسه. */
const CREATIVA_AI_VIDEO: Training = {
  id: 'seed-creativa-ai-video-2027',
  title: 'تدريب AI Video Generation & Creative Production (Round 2) من كريتيفا هب المنوفية',
  description:
    'تدريب أونلاين على إنتاج الفيديو بالذكاء الاصطناعي، من الفكرة والسيناريو وتقسيم المشاهد، لتصميم الصور والشخصيات والحفاظ على تفاصيلها، وتحويل الصور الثابتة لمشاهد متحركة، والتحكم في حركة الكاميرا والتفاصيل السينمائية، والتعليق الصوتي والمؤثرات والموسيقى بالـAI، والمونتاج على CapCut. وفي الآخر مشروع شخصي بفيديو من 30 لـ60 ثانية.',
  kind: 'training',
  starts_at: '2027-01-06T19:30:00+02:00',
  ends_at: '2027-02-01T00:00:00+02:00',
  location: 'أونلاين',
  application_url: 'https://forms.gle/Q7UZLBSn6SC5ZmLi9',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-29T14:05:00.000Z',
  provider: 'كريتيفا هب المنوفية (Creativa Hub Menofia)',
  duration: '11 سيشن أونلاين: 7 سيشنز فيديو بالـAI و4 سيشنز فريلانس',
  mode: 'أونلاين',
  eligibility:
    'صناع المحتوى والسوشيال ميديا، والمسوقين، ومصممي الجرافيك ومحرري الفيديو، والفريلانسرز، ورواد الأعمال، وأي حد مهتم بصناعة المحتوى بالـAI.',
  /* الرسوم مش معلنة في الإعلان، فمفيش أي وصف للرسوم هنا. */
  fee: null,
  dateNote:
    'سيشنز الفيديو بالـAI: أيام 6 و10 و11 و17 و18 و24 و25 يناير من 7:30 لـ10:30 بالليل. سيشنز الفريلانس: أيام 27 و28 و30 و31 يناير من 6:30 لـ10:00 بالليل.',
  deadlineNote: 'التقديم مفتوح على فورم الجهة، ومفيش آخر ميعاد معلن.',
  deadlineNoteTone: 'open',
};

/* كريتيفا الفيوم: برنامج تعريفية أربعة أيام، بدأ 2 يناير. اللي مش مذكور على
   صفحة البرنامج (رسوم، شهادة، شروط) مش مكتوب هنا. */
const CREATIVA_FAYOUM_AI_CAREER: Training = {
  id: 'seed-creativa-fayoum-ai-career-2027',
  priority: 2,
  title: 'برنامج الاستعداد الوظيفي بالذكاء الاصطناعي – كريتيفا الفيوم (الدفعة الثالثة)',
  description:
    'برنامج تعريفي من أربعة أيام في أساسيات الذكاء الاصطناعي وريادة الأعمال والتطوير المهني والعمل الحر، من 2 إلى 10 يناير 2027. ينتهي بوضع خطة تعلم شخصية للمشارك.',
  kind: 'training',
  starts_at: '2027-01-02T10:00:00+02:00',
  ends_at: '2027-01-10T13:30:00+02:00',
  location: 'الفيوم',
  application_url: 'https://athareg.com/CreativaProject/r/AICR-Fayoum-or?group=946&hub=1',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-02T11:00:00.000Z',
  provider: 'مركز إبداع مصر الرقمية (كريتيفا) – الفيوم، وزارة الاتصالات وتكنولوجيا المعلومات',
  duration: 'أربعة أيام (2 و3 و9 و10 يناير)، من 10:00 إلى 1:30',
  mode: 'حضوري في مركز كريتيفا الفيوم',
  dateNote: 'بدأ 2 يناير، فالدخول متاح من اليوم التاني.',
  deadlineNote: 'مفيش آخر ميعاد معلن.',
  deadlineNoteTone: 'open',
};

/* كريتيفا المنيا: سلسلة احترف، جلستان في الأسبوع. المدة بالتواريخ زي ما هي
   على الصفحة — الصفحة بتقول «تمانية أسابيع» والتواريخ 3–26 يناير، والتواريخ
   هي اللي مكتوبة. */
const CREATIVA_MINYA_DIGITAL_MARKETING: Training = {
  id: 'seed-creativa-minya-digital-marketing-2027',
  priority: 1,
  title: 'برنامج التسويق الرقمي المتقدم – كريتيفا المنيا (سلسلة احترف)',
  description:
    'برنامج في التسويق الرقمي، جلستان أسبوعيًا، من 3 إلى 26 يناير 2027، ضمن سلسلة احترف بمنحة من وزارة الاتصالات. يعمل المشاركون على حالة عمل حقيقية ويبنون دراسة حالة لمحفظتهم.',
  kind: 'training',
  starts_at: '2027-01-03T00:00:00+02:00',
  ends_at: '2027-01-26T00:00:00+02:00',
  location: 'المنيا',
  application_url: 'https://athareg.com/CreativaProject/r/Advanced-Digital-FB?hub=2',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-02T11:05:00.000Z',
  provider: 'مركز إبداع مصر الرقمية (كريتيفا) – المنيا، وزارة الاتصالات وتكنولوجيا المعلومات',
  duration: 'جلستان أسبوعيًا، من 3 إلى 26 يناير 2027',
  mode: 'حضوري في مركز كريتيفا المنيا',
  deadlineNote: 'مفيش آخر ميعاد معلن.',
  deadlineNoteTone: 'open',
};

const CREATIVA_CYBER_SECURITY: Training = {
  id: 'seed-creativa-cyber-security-2027',
  priority: 0,
  title: 'تدريب Cyber Security مع مسار Freelancing من كريتيفا هب المنوفية',
  description:
    'تدريب أونلاين في الأمن السيبراني: أساسيات الأمن والشبكات، ولينكس ونظم التشغيل، وتحليل الشبكات وتقييم الثغرات، والاختراق الأخلاقي واختبار الاختراق، وأمن تطبيقات الويب وOWASP Top 10، ومركز عمليات الأمن والاستجابة للحوادث، مع لابز عملية ومشروع نهائي يتحط على GitHub والبورتفوليو. وبعده مسار فريلانس في تحديد الخدمات ومنصات العمل الحر وتجهيز البورتفوليو والتقديم على المشاريع والتعامل مع العملاء.',
  kind: 'training',
  starts_at: '2027-01-08T18:30:00+02:00',
  ends_at: '2027-01-25T00:00:00+02:00',
  location: 'أونلاين',
  application_url: 'https://forms.gle/BsYGkJUMw4CFbJ85A',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-29T14:06:00.000Z',
  provider: 'كريتيفا هب المنوفية (Creativa Hub Menofia)',
  duration: '14 سيشن أونلاين: 10 سيشنز أمن سيبراني و4 سيشنز فريلانس',
  mode: 'أونلاين',
  fee: 'تدريب مدفوع. الرسوم مش معلنة في الإعلان، وبتتأكد من الجهة قبل الدفع.',
  dateNote:
    'سيشنز الأمن السيبراني: أيام 8 و9 و10 و11 و12 و15 و16 و17 و18 و19 يناير. سيشنز الفريلانس: أيام 21 و22 و23 و24 يناير. كلها من 6:30 لـ10:00 بالليل.',
  deadlineNote: 'التقديم مفتوح على فورم الجهة، ومفيش آخر ميعاد معلن.',
  deadlineNoteTone: 'open',
};

/* منحة Sprints مع مايكروسوفت: مجانية بالكامل، آخر ميعاد 31 ديسمبر 2026.
   القيم من صفحة المنحة الرسمية، واللي مش مذكور عليها مش مكتوب هنا. */
const MICROSOFT_SPRINTS_SCHOLARSHIP: Training = {
  id: 'seed-microsoft-sprints-launchpad-2027',
  title: 'منحة Microsoft × Sprints Career Launchpad',
  description:
    'منحة ممولة بالكامل من Sprints بالتعاون مع مايكروسوفت، أونلاين وبدراسة ذاتية، في 7 مسارات: AI & Machine Learning، وDigital Marketing، وUI & UX، وFull-stack، وMobile App Development، وProduct Management، وData Analysis. تلات مستويات: SprintUP حوالي 40 ساعة في 3 إلى 4 أسابيع، وEmployability Programs من 150 لـ200 ساعة في 8 إلى 12 أسبوع، وMasterclasses حوالي 60 ساعة في 3 إلى 4 أسابيع. مفيش رسوم في أي مرحلة، ومش مطلوب خبرة سابقة، والشهادة من مايكروسوفت وSprints بعد استكمال متطلبات البرنامج.',
  kind: 'course',
  starts_at: null,
  ends_at: null,
  location: 'أونلاين',
  application_url: 'https://sprints.ai/en-us/futurepass',
  deadline: '2026-12-31T00:00:00+02:00',
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-29T14:07:00.000Z',
  provider: 'Sprints بالتعاون مع Microsoft',
  duration: 'من 3 أسابيع لـ12 أسبوع حسب المستوى والمسار',
  mode: 'أونلاين، دراسة ذاتية',
  eligibility: 'مفتوحة للمبتدئين من غير خبرة سابقة. التقديم أونلاين، والقبول بعد مراجعة الطلبات.',
  certificate: 'شهادة من Microsoft وSprints بعد استكمال متطلبات البرنامج',
  fee: 'مجاني بالكامل، مفيش رسوم في أي مرحلة',
  free: true,
  dateNote: 'التسجيل مفتوح دلوقتي، والدراسة بتبدأ بعد القبول وبتمشي على وتيرتك.',
  deadlineNote: 'التقديم بيقفل 31 ديسمبر 2026، والمقاعد محدودة، والتقديم مش معناه قبول.',
  deadlineNoteTone: 'info',
};

/* البنك المركزي المصري — EVOLVE 2027. كل حاجة هنا من إعلان الوظيفة نفسه
   على بوابة البنك (التاريخ 29-12-2026، والإعلان بيتقفل 4-1-2027). */
const CBE_EVOLVE_2027: Training = {
  id: 'seed-cbe-evolve-2027',
  title: 'برنامج EVOLVE 2027 لتدريب حديثي التخرج من البنك المركزي المصري',
  description:
    'برنامج تدريب لحديثي التخرج جوه البنك المركزي المصري، بيمشي على 5 مراحل: جلسة تعريفية بدور البنك ووظائفه الأساسية، ثم المسار التقني بتدريب على الشغل داخل قطاعات محددة، ثم أساسيات العمل المصرفي بتدريب مكثف من معهد البنك المركزي المصري (EBI)، ثم أسبوع تطوير مهارات فيه توجيه مهني ودوائر تواصل وجلسات مع بنوك مركزية، وفي الآخر يوم عرض المشاريع وحفل الختام.',
  kind: 'internship',
  starts_at: null,
  ends_at: null,
  location: 'المركز الرئيسي، القاهرة',
  application_url:
    'https://cbe.taleo.net/careersection/cbe_ex/jobdetail.ftl?job=2600006Z&tz=GMT%2B02%3A00&tzname=Africa%2FCairo',
  deadline: '2027-01-04T23:59:00+02:00',
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2026-12-29T16:10:00.000Z',
  provider: 'البنك المركزي المصري (Central Bank of Egypt)',
  duration: '6 شهور، من يناير ليونيو 2027',
  mode: 'حضوري في المركز الرئيسي',
  eligibility:
    'حديثي التخرج دفعات 2025 و2026 بس، مش لطلبة لسه في الكلية. الجنسية المصرية، وتقدير جيد جدًا على الأقل. التخصصات المطلوبة: تجارة ومحاسبة ومالية وموارد بشرية، ومعلوماتية الأعمال، واقتصاد، وعلوم حاسب، وعلم بيانات، ورياضيات وإحصاء، وقانون، وتسويق، وهندسة (اتصالات، حاسب، كهرباء قوى، إنشاءات، ميكانيكا).',
  prep: 'شهادة التخرج، والسيرة الذاتية، وصورة بطاقة الرقم القومي، وفيش جنائي.',
  fee: 'مش معلنة في الإعلان.',
  dateNote: 'البرنامج بيبدأ يناير 2027 ومدته 6 شهور لحد يونيو 2027.',
  deadlineNote: 'آخر ميعاد للتقديم الاثنين 4 يناير 2027، والتقديم على بوابة وظائف البنك المركزي.',
  deadlineNoteTone: 'info',
};

/* ── كريتيفا بورسعيد — يناير 2027 ────────────────────────────────────
   الخمسة من بوست واحد للجهة: التدريبات مجانية بالكامل وشهادتها معتمدة من
   ITIDA و TIEC. البوست مش بيقول مواعيد؛ بيقول إن المواعيد جوه فورم التسجيل،
   فمفيش تاريخ مخترع هنا. اللينكات المختصرة اتفكّت لأجووب فورمز حقيقية
   (اتأكدنا إنها شغالة) وحطينا اللينك المباشر. */
const CREATIVA_PS_JAN2027 = {
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T17:00:00.000Z',
  provider: 'كريتيفا بورسعيد — مراكز إبداع مصر الرقمية',
  certificate: 'شهادة معتمدة من ITIDA و TIEC',
  free: true,
  dateNote: 'المواعيد جوه فورم التسجيل — مفيش موعد معلن في البوست',
} as const;

const CREATIVA_PS_AI_AUTOMATION: Training = {
  ...CREATIVA_PS_JAN2027,
  id: 'seed-creativa-ps-ai-automation',
  title: 'AI Automation Bootcamp — كريتيفا بورسعيد',
  description:
    'تدريب مجاني من كريتيفا بورسعيد في يناير 2027: تتعلم تبني حلول ذكية وتستخدم الأتمتة في تنفيذ المهام وتطوير المشاريع. المواعيد جوه فورم التسجيل.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'كريتيفا بورسعيد',
  application_url: 'https://forms.gle/VBMiQCVkYWMBAJoT9',
  deadline: null,
};

const CREATIVA_PS_AI_ARCH: Training = {
  ...CREATIVA_PS_JAN2027,
  id: 'seed-creativa-ps-ai-architecture',
  title: 'AI in Architecture — كريتيفا بورسعيد',
  description:
    'تدريب مجاني من كريتيفا بورسعيد في يناير 2027: اكتشف إمكانيات الذكاء الاصطناعي في العمارة والتصميم، ووسّع أدواتك الإبداعية. المواعيد جوه فورم التسجيل.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'كريتيفا بورسعيد',
  application_url: 'https://forms.gle/TREHXc11CUwxsDt67',
  deadline: null,
};

const CREATIVA_PS_ML: Training = {
  ...CREATIVA_PS_JAN2027,
  id: 'seed-creativa-ps-machine-learning',
  title: 'Machine Learning — كريتيفا بورسعيد',
  description:
    'تدريب مجاني من كريتيفا بورسعيد في يناير 2027: ابدأ رحلتك في عالم تعلّم الآلة وافهم واحدة من أهم تقنيات المستقبل. المواعيد جوه فورم التسجيل.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'كريتيفا بورسعيد',
  application_url: 'https://forms.gle/rL29zcBz3EKmcn8BA',
  deadline: null,
};

const CREATIVA_PS_MANAGEMENT: Training = {
  ...CREATIVA_PS_JAN2027,
  id: 'seed-creativa-ps-management-skills',
  title: 'Management Skills — كريتيفا بورسعيد',
  description:
    'تدريب مجاني من كريتيفا بورسعيد في يناير 2027: طوّر طريقة تفكيرك ومهاراتك في الإدارة وحل المشكلات واتخاذ القرارات. المواعيد جوه فورم التسجيل.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'كريتيفا بورسعيد',
  application_url: 'https://forms.gle/1nB1p6n6VzgtsNjG6',
  deadline: null,
};

/* الهاكاثون مسابقة مش تدريب: ليه جزئية في تاب المسابقات، والجايزة مكتوبة. */
const CREATIVA_PS_HACKATHON: Training = {
  ...CREATIVA_PS_JAN2027,
  id: 'seed-creativa-ps-hackathon',
  title: 'هاكاثون كريتيفا بورسعيد — جوائز تصل لـ 50 ألف جنيه',
  description:
    'لو عندك شركة ناشئة جاهزة تشارك في الهاكاثون تقدر تسجل معانا، وتنافس على جوائز تصل إلى 50,000 جنيه. التسجيل من كريتيفا بورسعيد في يناير 2027.',
  kind: 'competition',
  starts_at: null,
  ends_at: null,
  location: 'كريتيفا بورسعيد',
  application_url: 'https://forms.gle/wQeQUbon5VgPWbuq5',
  deadline: null,
};

/* InnovEgypt شتاء 2027 — TIEC. مجاني بالكامل، 45 ساعة تدريب منها 25
   ورشة تفاعلية، بنظام هجين (حضوري وأونلاين)، لطلبة وخريجي كل التخصصات. */
const INNOVEGYPT_WINTER_2027: Training = {
  id: 'seed-innovegypt-winter-2027',
  title: 'InnovEgypt — شتاء 2027 (TIEC)',
  description:
    'برنامج مجاني بالكامل من مركز الإبداع التكنولوجي وريادة الأعمال (TIEC)، مفتوح لطلبة وخريجي كل التخصصات: 45 ساعة تدريب، منها 25 ساعة ورش تفاعلية وأنشطة عملية. المحتوى: التفكير الإبداعي وحل المشكلات، و Design Thinking، وأساسيات الابتكار وريادة الأعمال، وتحويل الفكرة لمشروع قابل للتنفيذ. التدريب بنظام هجين: حضوري وأونلاين.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'هجين — حضوري وأونلاين',
  application_url: 'https://forms.gle/KE8AbYjUYK7BYeVJ6',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T17:00:00.000Z',
  provider: 'TIEC — مركز الإبداع التكنولوجي وريادة الأعمال',
  duration: '45 ساعة تدريب، منها 25 ساعة ورش تفاعلية وأنشطة عملية',
  mode: 'هجين — حضوري وأونلاين',
  certificate: 'شهادة معتمدة من TIEC بعد إتمام البرنامج',
  eligibility: 'طلبة وخريجو كل التخصصات',
  fee: 'مجاني بالكامل',
  free: true,
  dateNote: 'المواعيد بتتحدد بعد التسجيل — مفيش موعد معلن في الإعلان',
};

/* ── مبادرة وزارة الاتصالات للوعي بالذكاء الاصطناعي ────────────────────
   اللينك الرسمي اللي في المقال بيوصل لصفحة إعلان الوزارة نفسها، فالكارت
   بيفتح على الوزارة مش على موقع وسيط. مجانية، ومن غير شروط، وفيها شهادة. */
const MCIT_AI_LITERACY: Training = {
  id: 'seed-mcit-ai-literacy',
  title: 'مبادرة رفع الوعي بالذكاء الاصطناعي — وزارة الاتصالات',
  description:
    'مبادرة قومية من وزارة الاتصالات وتكنولوجيا المعلومات بمشاركة Microsoft و Fast Lane، لرفع الوعي بالذكاء الاصطناعي. مفتوحة للطلبة والمدرسين والمهنيين والسيدات وأصحاب الهمم والقطاع الحكومي وأي حد عايز يطوّر نفسه — مفيش شروط للتقديم، وفي شهادة في الآخر.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: null,
  application_url: 'https://mcit.gov.eg/ar/Media_Center/Latest_News/Announcement/98989',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T17:30:00.000Z',
  provider: 'وزارة الاتصالات وتكنولوجيا المعلومات — بمشاركة Microsoft و Fast Lane',
  eligibility: 'الطلبة والمدرسين والمهنيين والسيدات وأصحاب الهمم والقطاع الحكومي — من غير شروط',
  certificate: 'شهادة بعد إتمام المبادرة',
  fee: 'مجاني',
  free: true,
  dateNote: 'التسجيل مفتوح — مفيش مواعيد معلنة في إعلان الوزارة',
  deadlineNote: 'التسجيل مفتوح',
  deadlineNoteTone: 'open',
};

/* كورسين قصيرين من LinkedIn Learning، مجانيين وشهادتهم بعد الاختبار.
   المدة مكتوبة على الكارت لأنها أهم حاجة فيهم. */
const LINKEDIN_CYBER_FOUNDATIONS: Training = {
  id: 'seed-linkedin-cyber-foundations',
  title: 'Cybersecurity Foundations — LinkedIn Learning',
  description:
    'كورس مجاني قصير من LinkedIn Learning في أساسيات الأمن السيبراني، بينتهي باختبار وشهادة.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'أونلاين — بتتعلم في وقتك',
  application_url:
    'https://www.linkedin.com/learning/cybersecurity-foundations-22006082/understanding-the-cybersecurity-framework',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T17:30:00.000Z',
  provider: 'LinkedIn Learning',
  duration: '3 ساعات',
  mode: 'أونلاين',
  certificate: 'شهادة بعد اختبار الكورس',
  fee: 'مجاني',
  free: true,
  dateNote: 'كورس بيتعلم في وقتك — مفيش موعد بدء',
};

const LINKEDIN_CYBER_THREATS: Training = {
  id: 'seed-linkedin-cyber-threats',
  title: 'The Cybersecurity Threat Landscape — LinkedIn Learning',
  description:
    'كورس مجاني قصير من LinkedIn Learning في مشهد تهديدات الأمن السيبراني، بينتهي باختبار وشهادة.',
  kind: 'training',
  starts_at: null,
  ends_at: null,
  location: 'أونلاين — بتتعلم في وقتك',
  application_url:
    'https://www.linkedin.com/learning/the-cybersecurity-threat-landscape-18018064/examine-the-cybersecurity-threat',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T17:30:00.000Z',
  provider: 'LinkedIn Learning',
  duration: '44 دقيقة',
  mode: 'أونلاين',
  certificate: 'شهادة بعد اختبار الكورس',
  fee: 'مجاني',
  free: true,
  dateNote: 'كورس بيتعلم في وقتك — مفيش موعد بدء',
};

/* Hitachi Energy — إنترنشيب ميداني في مصنع المحولات بالعاشر من رمضان.
   اللينك المختصر اتفكّل لصفحة الوظيفة على موقع هيتاشي نفسها (JID3-233951)،
   ورقم الطلب اللي في الصفحة R0151565 هو نفسه اللي كان في إدخال قديم اتشال،
   فهو نفس الإعلان مش إعلانين.
   الإعلان مش بيقول رسوم ولا آخر ميعاد، فالاتنين مش مذكورين هنا. */
const HITACHI_ENERGY_INTERN: Training = {
  id: 'seed-hitachi-energy-intern-2027',
  title: 'Hitachi Energy — إنترنشيب قسم المحولات (العاشر من رمضان)',
  description:
    'إنترنشيب في قسم المحولات في هيتاشي إنرجي، حضوري في المصنع طول الفترة. بتشتغل على مشاريع ومهام هندسية حقيقية، مع إرشاد من متخصصين، وخبرة عملية جوه مصنع. المطلوب: إنجليزي كلام وكتابة، تواصل وعمل جماعي، مبادرة ورغبة في التعلم، واستعداد للحضور في الموقع طول الفترة.',
  kind: 'internship',
  starts_at: null,
  ends_at: null,
  location: 'العاشر من رمضان، الشرقية — حضوري في المصنع',
  application_url: 'https://www.hitachienergy.com/careers/open-jobs/details/JID3-233951',
  deadline: null,
  academic_year: 'all',
  department: 'all',
  is_active: true,
  created_at: '2027-01-01T18:00:00.000Z',
  provider: 'Hitachi Energy Egypt',
  eligibility:
    'طلبة هندسة في الفرقة النهائية بس (Senior) — كهرباء قوى، ميكانيكا، ميكاترونكس، أو أوتوميشن',
  mode: 'حضوري في المصنع طول الفترة',
  notice: 'الفرقة النهائية بس · مصنع',
  dateNote: 'مفيش موعد بدء معلن في الإعلان',
};

export const SEED_TRAININGS: Training[] = [
  CBE_EVOLVE_2027,
  BUE_AI_WINTER,
  DEPI_ROUND6,
  NTI_DIGITAL_YOUTH,
  EGYPT_AI_IOT,
  OBour,
  BUE_WINTER,
  ...RESEARCHED,
  CREATIVA_AI_VIDEO,
  CREATIVA_FAYOUM_AI_CAREER,
  CREATIVA_MINYA_DIGITAL_MARKETING,
  CREATIVA_CYBER_SECURITY,
  MICROSOFT_SPRINTS_SCHOLARSHIP,
  CREATIVA_PS_AI_AUTOMATION,
  CREATIVA_PS_AI_ARCH,
  CREATIVA_PS_ML,
  CREATIVA_PS_MANAGEMENT,
  CREATIVA_PS_HACKATHON,
  INNOVEGYPT_WINTER_2027,
  MCIT_AI_LITERACY,
  LINKEDIN_CYBER_FOUNDATIONS,
  LINKEDIN_CYBER_THREATS,
  HITACHI_ENERGY_INTERN,
];
