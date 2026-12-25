export interface YouTubeChannel {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  subcategory?: string;
  language: 'ar' | 'en' | 'both';
  tags: string[];
  iconName?: string;
}

export const youtubeCategories = {
  mechatronics: {
    name: 'ميكاترونكس والروبوتكس',
    iconName: 'Cpu'
  },
  hvac: {
    name: 'تبريد وتكييف',
    iconName: 'Wind'
  },
  autotronics: {
    name: 'أوتوترونكس وسيارات',
    iconName: 'Car'
  },
  manufacturing: {
    name: 'اسطمبات وتصنيع (CNC و CAD)',
    iconName: 'Box'
  },
  renewable: {
    name: 'طاقة متجددة',
    iconName: 'Zap'
  },
  it: {
    name: 'تكنولوجيا المعلومات والبرمجة',
    iconName: 'Network'
  },
  general: {
    name: 'لكل الأقسام: إنجليزي ورياضيات ومهارات',
    iconName: 'BookOpen'
  },
};

export const youtubeChannelsData: YouTubeChannel[] = [
  {
    id: '2',
    name: 'GreatScott!',
    description: 'مشاريع إلكترونيات تخصصية، اختبار المكونات، وتصميم الدوائر الكهربائية عملياً.',
    url: 'https://www.youtube.com/@greatscottlab',
    category: 'mechatronics',
    language: 'en',
    tags: ['electronics', 'diy', 'hardware', 'circuits'],
    iconName: 'Zap'
  },
  {
    id: '3',
    name: 'PLC بالعربي',
    description: 'شرح برمجة PLC بالعربي على TIA Portal: المؤقتات، العدادات، Data Blocks، وAnalog Input بتطبيقات عملية.',
    url: 'https://www.youtube.com/@PLCinArabic',
    category: 'mechatronics',
    language: 'ar',
    tags: ['plc', 'tia-portal', 'automation', 'siemens'],
    iconName: 'Cpu'
  },
  {
    id: '4',
    name: 'How To Mechatronics',
    description: 'شرح تفاعلي ممتاز لآليات حركة الروبوتات، الأردوينو، الـ 3D Printing، والـ Stepper Motors.',
    url: 'https://www.youtube.com/@HowToMechatronics',
    category: 'mechatronics',
    language: 'en',
    tags: ['arduino', 'robotics', 'mechanisms', '3d-printing'],
    iconName: 'Bot'
  },
  {
    id: '5',
    name: 'ElectroBOOM',
    description: 'تبسيط الفيزياء والدوائر الكهربائية والأنظمة الإلكترونية بأسلوب كوميدي وتطبيقي.',
    url: 'https://www.youtube.com/@ElectroBOOM',
    category: 'mechatronics',
    language: 'en',
    tags: ['electronics', 'physics', 'circuits'],
    iconName: 'Zap'
  },
  {
    id: '6',
    name: 'هيدروليكي بالعربي',
    description: 'أنواع الصمامات والمضخات الهيدروليكية وطريقة بناء نظام هيدروليكي، بشرح مبسط ورسوم متحركة.',
    url: 'https://www.youtube.com/@HydraulicsArabic',
    category: 'mechatronics',
    language: 'ar',
    tags: ['hydraulics', 'valves', 'pumps', 'industrial'],
    iconName: 'Wrench'
  },
  {
    id: '7',
    name: 'HVAC School',
    description: 'أفضل مرجع عالمي لشرح أساسيات ومشاكل دورات التبريد والتكييف وصيانة الضواغط.',
    url: 'https://www.youtube.com/@HVACS',
    category: 'hvac',
    language: 'en',
    tags: ['hvac', 'refrigeration', 'compressor', 'maintenance'],
    iconName: 'Snowflake'
  },
  {
    id: '8',
    name: 'Engineering Mindset',
    description: 'رسومات متحركة فائقة الجودة تشرح Chilled Water Systems وChillers ودورات التبريد.',
    url: 'https://www.youtube.com/@EngineeringMindset',
    category: 'hvac',
    language: 'en',
    tags: ['chillers', 'hvac', 'thermodynamics', 'pumps'],
    iconName: 'Snowflake'
  },
  {
    id: '9',
    name: 'بالعربي Hvac',
    description: 'أساسيات التبريد والتكييف: انتقال الحرارة، الشيلرات، الضواغط، ووحدات مناولة الهواء.',
    url: 'https://www.youtube.com/@hvacbl3raby',
    category: 'hvac',
    language: 'ar',
    tags: ['hvac', 'chillers', 'compressors', 'refrigeration'],
    iconName: 'Snowflake'
  },
  {
    id: '10',
    name: 'AC Service Tech LLC',
    description: 'فيديوهات تطبيقية لفحص وسائط التبريد (Freon)، الصمامات، والدوائر الكهربية للتكييف.',
    url: 'https://www.youtube.com/@acservicetechchannel',
    category: 'hvac',
    language: 'en',
    tags: ['ac', 'refrigerant', 'charging', 'electrical'],
    iconName: 'Snowflake'
  },
  {
    id: '11',
    name: 'Titans of CNC Instructional',
    description: 'أكبر قناة لتعليم تشغيل ماكينات الـ CNC، برمجة الـ G-Code، وتصنيع القوالب والاسطمبات.',
    url: 'https://www.youtube.com/@TITANSofCNC',
    category: 'manufacturing',
    language: 'en',
    tags: ['cnc', 'gcode', 'milling', 'lathe', 'cad-cam'],
    iconName: 'Wrench'
  },
  {
    id: '13',
    name: 'NYC CNC',
    description: 'تعليم برنامج Fusion 360، الـ CAM Milling، واستراتيجيات التشغيل الميكانيكي.',
    url: 'https://www.youtube.com/@nyccnc',
    category: 'manufacturing',
    language: 'en',
    tags: ['fusion360', 'cam', 'machining', 'cnc'],
    iconName: 'Wrench'
  },
  {
    id: '14',
    name: 'MOHAMED ABOUSALAH',
    description: 'تعلّم الماستركام (Mastercam) بالعربي: الخراطة، الـ 5 axis، وتعويض الأدوات خطوة بخطوة.',
    url: 'https://www.youtube.com/@cncprosolutions',
    category: 'manufacturing',
    language: 'ar',
    tags: ['cnc', 'mastercam', 'lathe', '5-axis'],
    iconName: 'Wrench'
  },
  {
    id: '15',
    name: 'ScannerDanner',
    description: 'المرجع الأول في تشخيص أعطال كهرباء السيارات وتتبع إشارات الحساسات بـ Oscilloscope.',
    url: 'https://www.youtube.com/@ScannerDanner',
    category: 'autotronics',
    language: 'en',
    tags: ['diagnostics', 'sensors', 'obd2', 'oscilloscope'],
    iconName: 'Car'
  },
  {
    id: '16',
    name: 'كهرباء السيارات مع علاء',
    description: 'أعطال كهرباء السيارات الحقيقية: لمبة التشيك، حساسات الكامة، VVT، وتسريب الكهرباء.',
    url: 'https://www.youtube.com/@AlaaAutoElectric',
    category: 'autotronics',
    language: 'ar',
    tags: ['automotive', 'electrics', 'diagnostics', 'sensors'],
    iconName: 'Car'
  },
  {
    id: '17',
    name: 'WeberAuto',
    description: 'شرح تفصيلي ومفكك لأجزاء السيارات الكهربائية الهجينة (EV/Hybrid) وبنوك البطاريات.',
    url: 'https://www.youtube.com/@WeberAuto',
    category: 'autotronics',
    language: 'en',
    tags: ['ev', 'hybrid', 'inverter', 'electric-cars'],
    iconName: 'Zap'
  },
  {
    id: '18',
    name: 'South Main Auto Repair LLC',
    description: 'خطوات عمل تشخيصية واقعية لأعطال الضفائر الكهربية والكنترولات في ورشة عمل.',
    url: 'https://www.youtube.com/@SouthMainAuto',
    category: 'autotronics',
    language: 'en',
    tags: ['wiring', 'mechanic', 'troubleshooting'],
    iconName: 'Car'
  },
  {
    id: '19',
    name: 'Solar Energy International (SEI)',
    description: 'دروس معتمدة لشرح طاقة الخلايا الشمسية (PV Systems)، الإنفرترات، والربط بالشبكة.',
    url: 'https://www.youtube.com/@solarenergyvideo',
    category: 'renewable',
    language: 'en',
    tags: ['solar', 'pv', 'inverters', 'renewable'],
    iconName: 'Sun'
  },
  {
    id: '20',
    name: 'م. عبدالكريم أبوسل | الطاقة الشمسية',
    description: 'كورس PVsyst من الصفر: اختيار موقع المشروع، زاوية الميلان، وتصميم منظومة الطاقة الشمسية.',
    url: 'https://www.youtube.com/@abdalkareemabusal',
    category: 'renewable',
    language: 'ar',
    tags: ['solar', 'pvsyst', 'design', 'renewable'],
    iconName: 'Sun'
  },
  {
    id: '21',
    name: 'Wind Energy Institute',
    description: 'شرح مبادئ توربينات الرياح، المحولات، وديناميكا الهواء لتوليد الطاقة الكهربائية.',
    url: 'https://www.youtube.com/@WindEnergyTech',
    category: 'renewable',
    language: 'en',
    tags: ['wind', 'turbine', 'green-energy'],
    iconName: 'Sun'
  },
  {
    id: '22',
    name: 'NetworkChuck',
    description: 'طريقة ممتعة وتطبيقية لتعلم الشبكات (CCNA)، اللينكس (Linux)، والسيبراني.',
    url: 'https://www.youtube.com/@NetworkChuck',
    category: 'it',
    language: 'en',
    tags: ['ccna', 'networking', 'linux', 'python'],
    iconName: 'Server'
  },
  {
    id: '23',
    name: 'شبكات بالعربي',
    description: 'سلسلة نشأة الشبكات وتطورها: الإنترنت من الكابل للشاشة، الراوتر من الداخل، وARP.',
    url: 'https://www.youtube.com/@Shabakat.Belarabi',
    category: 'it',
    language: 'ar',
    tags: ['networking', 'internet', 'routers', 'protocols'],
    iconName: 'Server'
  },
  {
    id: '24',
    name: 'David Bombal',
    description: 'تطبيقات شبكات عملي، استخدام Packet Tracer, GNS3, وإتقان أوامر الشبكات.',
    url: 'https://www.youtube.com/@DavidBombal',
    category: 'it',
    language: 'en',
    tags: ['gns3', 'cisco', 'python', 'security'],
    iconName: 'Server'
  },
  {
    id: '26',
    name: '3Blue1Brown',
    description: 'أفضل قناة لتخيل الجبر الخطي، التفاضل والتكامل، والرياضيات بمرئيات ثلاثية الأبعاد.',
    url: 'https://www.youtube.com/@3blue1brown',
    category: 'general',
    language: 'en',
    tags: ['calculus', 'linear-algebra', 'visual-math'],
    iconName: 'Calculator'
  },
  {
    id: '28',
    name: 'The Organic Chemistry Tutor',
    description: 'مساعد الامتحانات الأول في حل المسائل خطوة بخطوة للفيزياء، الرياضيات، والكيمياء.',
    url: 'https://www.youtube.com/@TheOrganicChemistryTutor',
    category: 'general',
    language: 'en',
    tags: ['physics', 'algebra', 'chemistry', 'step-by-step'],
    iconName: 'Calculator'
  },
  {
    id: '29',
    name: 'Physics Girl',
    description: 'تجارب ورسومات تفاعلية تشرح مفاهيم الكهرومغناطيسية والفيزياء التطبيقية.',
    url: 'https://www.youtube.com/@physicsgirl',
    category: 'general',
    language: 'en',
    tags: ['physics', 'experiments', 'science'],
    iconName: 'Calculator'
  },
  {
    id: '30',
    name: 'Elzero Web School',
    description: 'الأولى عربياً في تعليم البرمجة، تطوير المواقع، وتأسيس علوم الحاسب.',
    url: 'https://www.youtube.com/@ElzeroWebSchool',
    category: 'it',
    language: 'ar',
    tags: ['programming', 'javascript', 'html', 'css', 'python'],
    iconName: 'Code'
  },
  {
    id: '31',
    name: 'freeCodeCamp.org',
    description: 'كورسات كاملة بالساعات لجميع لغات البرمجة والذكاء الاصطناعي مجاناً.',
    url: 'https://www.youtube.com/@freecodecamp',
    category: 'it',
    language: 'en',
    tags: ['programming', 'free', 'courses', 'full-course'],
    iconName: 'Code'
  },
  {
    id: '32',
    name: 'Edu Box',
    description: 'قناة تعليمية شاملة لمهارات البرمجة، التكنولوجيا، ومشاريع الطلاب.',
    url: 'https://youtube.com/@edubox-education?si=4D-kchpjhIjf5H2Y',
    category: 'it',
    language: 'ar',
    tags: ['programming', 'education', 'technology'],
    iconName: 'Code'
  },
  {
    id: '33',
    name: 'Traversy Media',
    description: 'شروحات واضحة لتطوير الـ Frontend وBackend وبناء المشاريع.',
    url: 'https://www.youtube.com/@TraversyMedia',
    category: 'it',
    language: 'en',
    tags: ['web', 'fullstack', 'tutorials'],
    iconName: 'Code'
  },
  {
    id: '34',
    name: 'The Net Ninja',
    description: 'قوائم تشغيل مرتبة ومقسمة لتعلم اللغات والإطارات البرمجية الحديثة.',
    url: 'https://www.youtube.com/@NetNinja',
    category: 'it',
    language: 'en',
    tags: ['web', 'javascript', 'tutorials'],
    iconName: 'Code'
  },
  {
    id: '35',
    name: 'Fireship',
    description: 'شرح التقنيات واللغات في 100 ثانية بأسلوب سريع وممتع جداً للمبرمجين.',
    url: 'https://www.youtube.com/@Fireship',
    category: 'it',
    language: 'en',
    tags: ['code', 'quick', 'tech'],
    iconName: 'Code'
  },
  {
    id: '36',
    name: 'Hesham Ahmed',
    description: 'كورس SolidWorks 2026 بالعربي من الصفر: النمذجة، الأنماط، والمرايا مع تمارين محلولة.',
    url: 'https://www.youtube.com/@enghesham2011',
    category: 'manufacturing',
    language: 'ar',
    tags: ['solidworks', 'cad', '3d-modeling', 'exercises'],
    iconName: 'Layers'
  },
  {
    id: '37',
    name: 'Autodesk AutoCAD Learning',
    description: 'دورة الرسم الهندسي والمعماري للـ 2D والـ 3D باستخدام AutoCAD.',
    url: 'https://www.youtube.com/@autocad',
    category: 'manufacturing',
    language: 'en',
    tags: ['autocad', '2d', 'drawing', 'engineering'],
    iconName: 'Layers'
  },
  {
    id: '38',
    name: 'BlenderGuru',
    description: 'احتراف النمذجة وإخراج التصاميم ثلاثية الأبعاد والإضاءة.',
    url: 'https://www.youtube.com/@blenderguru',
    category: 'manufacturing',
    language: 'en',
    tags: ['blender', '3d', 'render', 'design'],
    iconName: 'Layers'
  },
  {
    id: '39',
    name: 'Ali Abdaal',
    description: 'استراتيجيات مثبتة علمياً للمذاكرة الفعالة، تنظيم الوقت، والإنتاجية الدراسية.',
    url: 'https://www.youtube.com/@aliabdaal',
    category: 'general',
    language: 'en',
    tags: ['study', 'productivity', 'time-management'],
    iconName: 'GraduationCap'
  },
  {
    id: '40',
    name: 'دروس أونلاين - Ahmed Abou Zaid',
    description: 'نصائح مذاكرة، تعلم اللغة الإنجليزية، وإدارة وقتك خلال سنوات الكلية.',
    url: 'https://www.youtube.com/@DroosOnline4u',
    category: 'general',
    language: 'ar',
    tags: ['study', 'english', 'productivity'],
    iconName: 'GraduationCap'
  },
  {
    id: '41',
    name: 'Thomas Frank',
    description: 'نصائح تنظيم المذاكرة باستخدام Notion، تحسين التركيز، والتغلب على التسويف.',
    url: 'https://www.youtube.com/@Thomasfrank',
    category: 'general',
    language: 'en',
    tags: ['notion', 'study-habits', 'focus'],
    iconName: 'GraduationCap'
  },
  {
    id: '42',
    name: 'zAmericanEnglish',
    description: 'أشهر قناة لتعليم واستيعاب اللغة الإنجليزية للتقارير والأبحاث للطلاب.',
    url: 'https://www.youtube.com/@zAmericanEnglish',
    category: 'general',
    language: 'ar',
    tags: ['english', 'learning', 'speaking'],
    iconName: 'GraduationCap'
  },
  {
    id: '100',
    name: 'NeuroMech',
    description: 'ميكاترونكس بالعربي مع أحمد حسن: الإلكترونيات من الصفر، الدايود والمقاومة، ومسار تعلّم الميكاترونكس.',
    url: 'https://www.youtube.com/@NeuroMech-d2j',
    category: 'mechatronics',
    language: 'ar',
    tags: ['mechatronics', 'electronics', 'basics', 'arabic'],
    iconName: 'Cpu'
  },
  {
    id: '101',
    name: 'KroNton Robotics & AI',
    description: 'روبوتكس بالعربي: ROS 2 من البداية، بناء الخرائط بـ SLAM، والتنقّل الذاتي مع Nav2.',
    url: 'https://www.youtube.com/@KroNtonRobotics',
    category: 'mechatronics',
    language: 'ar',
    tags: ['robotics', 'ros2', 'slam', 'navigation'],
    iconName: 'Bot'
  },
  {
    id: '102',
    name: 'أردوينو تينكركاد بالعربي',
    description: 'مشاريع أردوينو بالعربي: دراجة ذاتية التوازن، عجلة رد الفعل، ومحاكاة Tinkercad خطوة بخطوة.',
    url: 'https://www.youtube.com/@ArduinoTinkercad',
    category: 'mechatronics',
    language: 'ar',
    tags: ['arduino', 'tinkercad', 'embedded', 'projects'],
    iconName: 'Cpu'
  },
  {
    id: '103',
    name: 'ميكانيكا ببساطة',
    description: 'ميكانيكا التصميم بالعربي: الإنكودر والتغذية الراجعة، الحركة، وأعطال الماكينات بشرح مبسّط.',
    url: 'https://www.youtube.com/@mecha-basata',
    category: 'mechatronics',
    language: 'ar',
    tags: ['mechanics', 'encoders', 'design', 'machines'],
    iconName: 'Cog'
  },
  {
    id: '104',
    name: 'Arabic Developer',
    description: 'إلكترونيات وتحكم بالعربي: ESP32، المحركات الخطوية، ومشاريع روبوتات عملية.',
    url: 'https://www.youtube.com/@ArabicDeveloper',
    category: 'mechatronics',
    language: 'ar',
    tags: ['embedded', 'esp32', 'steppers', 'robotics'],
    iconName: 'Cpu'
  }
];