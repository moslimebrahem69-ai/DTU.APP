/* ── حالة الرسوم لكل إعلان: مكتوبة بالإيد، مش مستنتجة من نص ───────────────
   كل إعلان هنا ليه حالة واحدة صريحة، مقروءة من نص الرسوم بتاعه:
     free    = الإعلان قال إنه مجاني.
     paid    = الإعلان قال إن فيه رسوم (حتى لو المبلغ نفسه مش منشور).
     unknown = الإعلان ساكت عن الرسوم، أو بيقول إنها مش معلنة.
   السبب إن الحالة مكتوبة مش مستنتجة: أي استنتاج من الكلام بيغلط مع أول
   صياغة جديدة («غير مذكورة» مثلاً)، والغلط هنا معناه إن طالب بيدوّر على
   حاجة مجانية يفوّت إعلان مجاني، أو العكس. النص الأصلي بيفضل معروض في
   الشيت كشرح، والحالة دي هي اللي الكارت والفلاتر بيقروا منها. */

export type FeeState = 'free' | 'paid' | 'unknown';

export const FEE_STATES: Record<string, FeeState> = {
  /* ── مجاني ── */
  'seed-depi-round6': 'free', // مجاني بالكامل
  'seed-nti-digital-youth': 'free', // مجاني بالكامل — تمويل ١٠٠٪
  'seed-nestle-production': 'free', // لا توجد رسوم، والبرنامج وظيفة مدفوعة
  'seed-engineers-house-students-initiative-2027': 'free', // التدريب مجاني، الشهادة برسوم
  'seed-egypt-ai-iot-challenge-2027': 'free', // مفيش رسوم تسجيل
  'seed-microsoft-sprints-launchpad-2027': 'free', // مجاني بالكامل
  'seed-creativa-ps-ai-automation': 'free', // البوست قال مجاني بالكامل
  'seed-creativa-ps-ai-architecture': 'free', // البوست قال مجاني بالكامل
  'seed-creativa-ps-machine-learning': 'free', // البوست قال مجاني بالكامل
  'seed-creativa-ps-management-skills': 'free', // البوست قال مجاني بالكامل
  'seed-creativa-ps-hackathon': 'free', // البوست قال مجاني بالكامل
  'seed-innovegypt-winter-2027': 'free', // مجاني بالكامل
  'seed-mcit-ai-literacy': 'free', // مجاني
  'seed-linkedin-cyber-foundations': 'free', // مجاني
  'seed-linkedin-cyber-threats': 'free', // مجاني

  /* ── مدفوع ── */
  'seed-bue-winter-project-management': 'paid', // التقديم مجاني، وبعد القبول رسوم حجز
  'seed-icasge-27': 'paid', // 750 دولار للطالب
  'seed-mate-rov-2027': 'paid', // توجد رسوم تسجيل
  'seed-robocupjunior-2027': 'paid', // 8000 جنيه للفريق
  'seed-itc-egypt-2027': 'paid', // 2500 جنيه للمشارك
  'seed-creativa-ai-video-2027': 'paid', // تدريب مدفوع، الرسوم مش معلنة
  'seed-creativa-cyber-security-2027': 'paid', // تدريب مدفوع، الرسوم مش معلنة

  /* ── الرسوم مش معلنة ── */
  'seed-hitachi-energy-intern': 'unknown', // غير مذكورة في الإعلان
  'seed-hitachi-energy-intern-2027': 'unknown', // مش مذكورة في الإعلان
  'seed-ge-vernova-substation': 'unknown', // غير مذكورة في الإعلان
  'seed-siemens-energy-graduates': 'unknown', // غير مذكورة في الإعلان
  'seed-benha-smart-tourism-hackathon': 'unknown', // غير مذكورة في الإعلان
  'seed-egypt-ai-iot-2027': 'unknown', // غير مذكورة في الإعلان
  'seed-egypes-young-professionals': 'unknown', // غير مذكورة في صفحة البرنامج
  'seed-obour-skills-passport': 'unknown', // مفيش نص رسوم
  'seed-bue-ai-winter-2027': 'unknown', // مش معلنة
  'seed-cbe-evolve-2027': 'unknown', // مش معلنة في الإعلان
  /* صف درايف/سوبابيز: Raya الشتوي — الإعلان مش بيقول رسوم، والوصف بيقول
     إنه مدفوع الأجر، فمفيش رسوم على الطالب بس مفيش نص يصرّح بكده. */
  'f2731a7c-73c7-4c91-8c9b-0371a0d9a907': 'unknown',
};
