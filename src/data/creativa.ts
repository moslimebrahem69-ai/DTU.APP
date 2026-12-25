// فروع كريتيفا (مراكز إبداع مصر الرقمية) — بيانات محققة، بثلاث درجات ثقة.
//
// الدرجات:
//   1 = من مصدر رسمي: موقع كريتيفا، أو منشور الفرع نفسه بينشر حساباته.
//   2 = حساب اتلقى وتأكدنا من محتواه: اسمه اسم الفرع، ونشاطه برامج كريتيفا،
//       وعنوانه في نفس المحافظة (صفحات فيسبوك الفروع نفسها مش بتتفتح للقراءة
//       من غير حساب، فالتأكد جاي من محتواها المنشور في أماكن بتتقرأ).
//   3 = مش موجود: مفيش حساب رسمي منشور قدرنا نوصله.
//
// القاعدة: مفيش معرّف متخمّن من نمط تسمية. اللي مش متأكدين منه بيتسجل فاضي
// وبس، والفارغ معناه "مش منشور رسمياً" مش "مش موجود".
//
// ترتيب الفروع = ترتيب المستخدم: المنوفية، القاهرة والجيزة، المنصورة،
// الزقازيق، طنطا، المحافظات المجاورة (الغربية/البحيرة/القليوبية)، والباقي.

export type CreativaTier = 1 | 2 | 3;

export interface CreativaBranch {
  id: string;
  nameAr: string;
  govAr: string;
  cityAr: string;
  govEn: string;
  cityEn: string;
  /** درجة الثقة في الحسابات المسجلة للفرع */
  tier: CreativaTier;
  page?: string;
  pageLabel?: string;
  linkedin?: string;
  telegram?: string;
  /** قناة واتساب (whatsapp.com/channel) */
  whatsappChannel?: string;
  /** جروب أو مجتمع واتساب (chat.whatsapp.com) */
  whatsappGroup?: string;
  /** صفحة فيسبوك */
  facebookPage?: string;
  /** مجموعة فيسبوك */
  facebookGroup?: string;
  instagram?: string;
  /** تليفون منشور على صفحة الفرع */
  phone?: string;
  /** العنوان المنشور على صفحة الفرع */
  address?: string;
  /** سطر قصير يوضح حالة الفرع */
  note?: string;
}

export const CREATIVA_BRANCHES: CreativaBranch[] = [
  {
    id: 'menoufia',
    nameAr: 'فرع المنوفية',
    govAr: 'المنوفية',
    cityAr: 'شبين الكوم',
    govEn: 'Menoufia',
    cityEn: 'Shibin El-Kom',
    tier: 1,
    page: 'https://creativa.gov.eg/locations/menoufia/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativa-hub-menofia',
    telegram: 'https://t.me/creativa_hub_menofia',
    whatsappGroup: 'https://chat.whatsapp.com/FffS5DQP8Sg9u9493g93rV',
    facebookPage: 'https://www.facebook.com/creativahubmenoufia',
    facebookGroup: 'https://www.facebook.com/share/g/1AzxMcXZzF/',
    address: 'شبين الكوم — شارع استاد الجامعة الرياضي، أمام الصالة المغطاة، خلف مركز الخدمة العامة',
    note: 'قنواته منشورة من الفرع نفسه: تيليجرام، مجتمع واتساب، ومجموعة فيسبوك. صفحة فيسبوك الفرع مضافة كحساب تواصل، مش كمصدر رسمي',
  },
  {
    id: 'cairo-university',
    nameAr: 'فرع جامعة القاهرة',
    govAr: 'الجيزة',
    cityAr: 'الجيزة',
    govEn: 'Giza',
    cityEn: 'Giza',
    tier: 1,
    page: 'https://creativa.gov.eg/locations/cairo-university/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    note: 'جوه حرم جامعة القاهرة — مفيش حساب فيسبوك أو إنستجرام منشور قدرنا نوصله',
  },
  {
    id: 'mansoura',
    nameAr: 'فرع المنصورة',
    govAr: 'الدقهلية',
    cityAr: 'المنصورة',
    govEn: 'Dakahlia',
    cityEn: 'Mansoura',
    tier: 1,
    page: 'https://creativa.gov.eg/locations/mansoura/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativamansoura',
    telegram: 'https://t.me/Creativa_Hub_Mansoura',
    facebookPage: 'https://www.facebook.com/CreativaManoura/',
    address: 'جامعة المنصورة — بوابة توشكى، أمام كلية فنون جميلة',
    note: 'الفيسبوك والتيليجرام منشورين من قناة الفرع الرسمية',
  },
  {
    id: 'zagazig',
    nameAr: 'فرع الزقازيق',
    govAr: 'الشرقية',
    cityAr: 'الزقازيق',
    govEn: 'Sharqia',
    cityEn: 'Zagazig',
    tier: 2,
    linkedin: 'https://www.linkedin.com/company/creativa-innovation-hub-zagazig',
    note: 'مفيش صفحة للفرع على موقع كريتيفا، ومفيش فيسبوك أو إنستجرام قدرنا نوصله — الحساب المنشور لينكدإن',
  },
  {
    id: 'tanta',
    nameAr: 'فرع طنطا',
    govAr: 'الغربية',
    cityAr: 'طنطا',
    govEn: 'Gharbia',
    cityEn: 'Tanta',
    tier: 2,
    linkedin: 'https://www.linkedin.com/company/creativa-tanta',
    facebookPage: 'https://www.facebook.com/profile.php?id=351916734682408',
    note: 'الفيسبوك متأكد من محتواه (اسم الفرع وبرامج كريتيفا)',
  },
  {
    id: 'damanhour',
    nameAr: 'فرع دمنهور',
    govAr: 'البحيرة',
    cityAr: 'دمنهور',
    govEn: 'Beheira',
    cityEn: 'Damanhour',
    tier: 2,
    page: 'https://icealex.com/programs/creativa-damanhour/',
    pageLabel: 'صفحة الفرع عند المشغّل (icealex)',
    linkedin: 'https://www.linkedin.com/company/creativa-hub-damanhour',
    facebookPage: 'https://www.facebook.com/profile.php?id=435564442969389',
    note: 'بيشغّله icealex',
  },
  {
    id: 'banha',
    nameAr: 'فرع بنها',
    govAr: 'القليوبية',
    cityAr: 'بنها',
    govEn: 'Qalyubia',
    cityEn: 'Banha',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/banha/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativa-hub-benha',
    facebookPage: 'https://www.facebook.com/profile.php?id=193505180520106',
    address: 'مراكز إبداع مصر الرقمية — جانب كلية حاسبات ومعلومات بجامعة بنها',
  },
  {
    id: 'alexandria',
    nameAr: 'فرع الإسكندرية',
    govAr: 'الإسكندرية',
    cityAr: 'الإسكندرية',
    govEn: 'Alexandria',
    cityEn: 'Alexandria',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/alexandria/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativa-hub-alexandria',
    facebookPage: 'https://www.facebook.com/profile.php?id=100717223117494',
    address: '١ شارع محمود سلامة، كوم الدكة غرب، العطارين، الإسكندرية',
  },
  {
    id: 'ismailia',
    nameAr: 'فرع الإسماعيلية',
    govAr: 'الإسماعيلية',
    cityAr: 'الإسماعيلية',
    govEn: 'Ismailia',
    cityEn: 'Ismailia',
    tier: 1,
    linkedin: 'https://www.linkedin.com/company/creativa-innovation-hub-ismailia',
    facebookPage: 'https://www.facebook.com/Creativa.Hub.Ismailia',
    instagram: 'https://www.instagram.com/creativa.ismailia/',
    whatsappGroup: 'https://chat.whatsapp.com/LNibBSDonPz7Mhm3G6Vlae',
    phone: '01068044832',
    address: 'جامعة قناة السويس، الإسماعيلية',
    note: 'الفرع مذكور في قائمة معهد الاتصالات، من غير صفحة على موقع كريتيفا',
  },
  {
    id: 'port-said',
    nameAr: 'فرع بورسعيد',
    govAr: 'بورسعيد',
    cityAr: 'بورسعيد',
    govEn: 'Port Said',
    cityEn: 'Port Said',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/port-said/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativa-innovation-hub-portsaid',
    facebookPage: 'https://www.facebook.com/profile.php?id=195069407028302',
  },
  {
    id: 'damietta',
    nameAr: 'فرع دمياط',
    govAr: 'دمياط',
    cityAr: 'رأس البر',
    govEn: 'Damietta',
    cityEn: 'Ras El-Bar',
    tier: 2,
    linkedin: 'https://www.linkedin.com/company/creativa-innovation-hub-damietta',
    note: 'مذكور في قائمة معهد الاتصالات باسم دمياط (رأس البر) — مفيش فيسبوك أو إنستجرام قدرنا نوصله',
  },
  {
    id: 'bani-suef',
    nameAr: 'فرع بني سويف',
    govAr: 'بني سويف',
    cityAr: 'بني سويف',
    govEn: 'Beni Suef',
    cityEn: 'Beni Suef',
    tier: 1,
    page: 'https://creativa.gov.eg/locations/bani-suef/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    linkedin: 'https://www.linkedin.com/company/creativa-innovation-hub-beni-suef',
    facebookPage: 'https://www.facebook.com/profile.php?id=100643823124932',
    whatsappChannel: 'https://whatsapp.com/channel/0029VazrqryFSAt4dQlxq500',
    phone: '01551421205',
    address: 'كريتيفا — سيلكون واحة، القرية التكنولوجية، بني سويف',
  },
  {
    id: 'fayoum',
    nameAr: 'فرع الفيوم',
    govAr: 'الفيوم',
    cityAr: 'الفيوم',
    govEn: 'Fayoum',
    cityEn: 'Fayoum',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/fayoum/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    facebookPage: 'https://www.facebook.com/profile.php?id=213212291871567',
    address: 'الفيوم — شارع بلال، كلية تربية عام، مدخل كلية تربية',
  },
  {
    id: 'minia',
    nameAr: 'فرع المنيا',
    govAr: 'المنيا',
    cityAr: 'المنيا',
    govEn: 'Minia',
    cityEn: 'Minia',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/minia/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    facebookPage: 'https://www.facebook.com/profile.php?id=106249288367380',
    phone: '01143334811',
    address: 'جامعة المنيا — بوابة الطريق الدائري، بجوار بنزينة وطنية، أمام كلية تربية نوعية',
  },
  {
    id: 'asyut',
    nameAr: 'فرع أسيوط',
    govAr: 'أسيوط',
    cityAr: 'أسيوط',
    govEn: 'Asyut',
    cityEn: 'Asyut',
    tier: 3,
    note: 'مذكور في قائمة معهد الاتصالات، ومفيش صفحة أو حساب رسمي قدرنا نوصله',
  },
  {
    id: 'sohag',
    nameAr: 'فرع سوهاج',
    govAr: 'سوهاج',
    cityAr: 'سوهاج',
    govEn: 'Sohag',
    cityEn: 'Sohag',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/sohag/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    facebookPage: 'https://www.facebook.com/profile.php?id=105307708479844',
    address: 'جامعة سوهاج الجديدة بالكوامل، أمام كلية الهندسة',
  },
  {
    id: 'qena',
    nameAr: 'فرع قنا',
    govAr: 'قنا',
    cityAr: 'قنا',
    govEn: 'Qena',
    cityEn: 'Qena',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/qena/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    facebookPage: 'https://www.facebook.com/profile.php?id=107373271638976',
    phone: '01171262103',
  },
  {
    id: 'aswan',
    nameAr: 'فرع أسوان',
    govAr: 'أسوان',
    cityAr: 'أسوان',
    govEn: 'Aswan',
    cityEn: 'Aswan',
    tier: 2,
    page: 'https://creativa.gov.eg/locations/aswan/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    facebookPage: 'https://www.facebook.com/profile.php?id=106579201658019',
    address: 'جامعة أسوان، صحارى، طريق المطار',
  },
  {
    id: 'new-valley',
    nameAr: 'فرع الوادي الجديد',
    govAr: 'الوادي الجديد',
    cityAr: 'الخارجة',
    govEn: 'New Valley',
    cityEn: 'Kharga',
    tier: 1,
    page: 'https://creativa.gov.eg/locations/new-valley/',
    pageLabel: 'صفحة الفرع على موقع كريتيفا',
    note: 'مفيش حسابات منشورة قدرنا نوصلها',
  },
  {
    id: 'north-sinai',
    nameAr: 'فرع شمال سيناء',
    govAr: 'شمال سيناء',
    cityAr: 'العريش',
    govEn: 'North Sinai',
    cityEn: 'Arish',
    tier: 3,
    note: 'مذكور في قائمة معهد الاتصالات، ومفيش صفحة أو حساب رسمي قدرنا نوصله',
  },
];
