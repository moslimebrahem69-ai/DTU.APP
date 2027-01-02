import {
  Atom,
  FlaskConical,
  ShieldCheck,
  BatteryCharging,
  Banknote,
  Briefcase,
  Brain,
  Compass as CompassIcon,
  HeartHandshake,
  Lightbulb,
  Megaphone,
  Sparkles,
  Timer,
  Users,
  BookOpen,
  Bot,
  Box,
  Braces,
  Car,
  CircuitBoard,
  CodeXml,
  Cog,
  Compass,
  Cpu,
  Cuboid,
  Database,
  DraftingCompass,
  Gauge,
  Globe,
  Languages,
  LayoutTemplate,
  Monitor,
  Network,
  Palette,
  Ruler,
  Sigma,
  Snowflake,
  Sun,
  Terminal,
  Waves,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/* أيقونة المادة: المفتاح هو نفس نص subject اللي في youtubeCourses.json.
   لو ظهرت مادة جديدة من غير مفتاح، بنرجع لأيقونة القسم. */
const SUBJECT_ICONS: Record<string, LucideIcon> = {
  '3D CAD (SolidWorks)': Cuboid,
  'التصميم ثلاثي الأبعاد SolidWorks': Cuboid,
  'Siemens NX': DraftingCompass,
  AutoCAD: Ruler,
  'CNC Technology': Cog,
  Robotics: Bot,
  'التحكم الآلي والكلاسيك كنترول': Gauge,
  'التحكم المنطقي المبرمج (PLC) من الصفر': Cpu,
  'الدوائر الكهربية': CircuitBoard,
  'واجهات التشغيل HMI': Monitor,
  'هيدروليك ونيوماتيك': Waves,
  'برمجة ماتلاب': Sigma,
  'تصميم منظومات الطاقة الشمسية': Sun,
  'التبريد والتكييف': Snowflake,
  'انجليزي لكل الأقسام': Languages,
  'HTML وبناء صفحات الويب': Globe,
  'CSS وتنسيق الواجهات': Palette,
  'تصميم واجهات': LayoutTemplate,
  'C++ (مادة البرمجة)': Braces,
  'Python (مادة البرمجة)': Terminal,
  JavaScript: CodeXml,
  'PHP وقواعد البيانات': Database,
  'كهرباء السيارات': BatteryCharging,
  'ميكانيكا السيارات': Car,
  'ديناميكا المركبات': Gauge,
  'نظام التعليق والهيكل': Wrench,
  'نظام التوجيه': Compass,
  /* قسم المهارات: قسم لوحده جانب الهندسة، وله أيقوناته. */
  'تطوير الذات': Sparkles,
  'مهارات التواصل': Users,
  'إدارة الوقت والإنتاجية': Timer,
  'علم النفس': Brain,
  'التعامل مع البشر': HeartHandshake,
  'التفكير النقدي وحل المشكلات': Lightbulb,
  'السيرة الذاتية والوظائف': Briefcase,
  'الفريلانس والعمل الحر': CompassIcon,
  'التسويق الرقمي': Megaphone,
  'المهارات المالية الشخصية': Banknote,
};

const DEPT_ICONS: Record<string, LucideIcon> = {
  mechatronics: Cpu,
  hvac: Wind,
  autotronics: Car,
  manufacturing: Box,
  renewable: Zap,
  it: Network,
  general: BookOpen,
  skills: Sparkles,
};

/* مطابقة بالكلمات: أي مادة جديدة من غير مفتاح صريح تاخد أيقونة معناها،
   مش أيقونة كتاب عشوائية زي كل الصفوف. الترتيب مهم — الأخص قبل الأعم. */
const KEYWORD_ICONS: [RegExp, LucideIcon][] = [
  [/solidworks|solid works|3d\s*cad|تصميم ثلاثي|كاد ثلاثي/i, Cuboid],
  [/\bnx\b|drafting|رسم هندسي|رسم فني/i, DraftingCompass],
  [/autocad|أوتوكاد/i, Ruler],
  [/matlab|ماتلاب|numerical|طرق عددية/i, Sigma],
  [/\bplc\b|منطقي مبرمج|أتمتة|automation/i, Cpu],
  [/\bhmi\b|واجهات التشغيل/i, Monitor],
  [/hydraul|pneumat|هيدروليك|نيومات|صمام|valve|piston|مكبس/i, Waves],
  [/\bcnc\b|تصنيع|manufactur|اسطمب|تشكيل معادن/i, Cog],
  [/robot|روبوت/i, Bot],
  [/electronic|إلكترون|دوائر كهرب|circuit/i, CircuitBoard],
  [/cyber|سيبراني|أمن المعلومات|security/i, ShieldCheck],
  [/embedded|مدمجة|microcontroller|متحكم/i, Cpu],
  [/programming|برمج|خوارزم|algorithm|هياكل|c\+\+|python|java\b|javascript/i, CodeXml],
  [/english|انجليز|لغة/i, Languages],
  [/\bmath|رياض|تفاضل|جبر|calculus|algebra/i, Sigma],
  [/physic|فيزياء/i, Atom],
  [/chem|كيمياء/i, FlaskConical],
  [/mechanic|ميكانيك|statics|dynamics|استاتيكا|ديناميكا|مقاومة/i, Cog],
  [/thermo|حرار|تبريد|تكييف|\bhvac\b/i, Snowflake],
  [/renewable|شمس|طاقة|solar|\bwind\b/i, Sun],
  [/management|إدارة|economic|اقتصاد|محاسب/i, Briefcase],
  [/database|قواعد بيانات|\bsql\b/i, Database],
  [/\bweb\b|html|css|واجهات|مواقع/i, Globe],
  [/\bcar\b|سيار|مركبات/i, Car],
  [/كهرب/i, Zap],
  [/دين|قرآن|سنة|فقه/i, BookOpen],
];

export function subjectIcon(subject: string, dept: string): LucideIcon {
  const exact = SUBJECT_ICONS[subject];
  if (exact) return exact;
  const keyword = KEYWORD_ICONS.find(([pattern]) => pattern.test(subject));
  if (keyword) return keyword[1];
  return DEPT_ICONS[dept] ?? BookOpen;
}

/** أيقونة القسم نفسه: كل قسم له رمز معناه، مش أيقونة مبنى واحدة للكل. */
export function deptIcon(dept: string): LucideIcon {
  return DEPT_ICONS[dept] ?? BookOpen;
}
