import type { Quiz } from './types';

/* ── كويز الهيدروليك السريع: 10 اختيار من متعدد ───────────────────────────
   تمرين خفيف على نفس المنهج، مختلف عن أسئلة الامتحان التدريبي الكامل عشان
   يبقى عنده حاجتين: امتحان بالشكل الكامل، وكويز سريع للمراجعة.
   المصدر: محاضرات 1–7 وبنك الأسئلة الشفوي (الجزء اللي بعد الميد). */

export const HYDRAULICS_QUIZ: Quiz = {
  id: 'hydraulics-mock-2027',
  title: 'مراجعة سريعة على المنهج — هيدروليك',
  titleEn: 'Hydraulics, Quick Syllabus Review',
  subtitle: '10 أسئلة على المنهج، بدرجة لكل سؤال',
  subtitleEn: 'Ten questions across the syllabus, one mark each',
  course: 'تطبيقات الهيدروليك والنيوماتيك',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'pneumatics-hydraulics',
  kind: 'quiz',
  courseEn: 'Applied Hydraulics and Pneumatics',
  source: 'من المحاضرات وبنك الأسئلة في فولدر المادة، 2026/2027',
  marksPerQuestion: 1,
  questions: [
    {
      id: 'q1',
      prompt: 'المشغلات نصف الدوارة (semi-rotary) نوعين، هما',
      promptEn: 'The two semi-rotary actuators used in fluid power are',
      options: [
        'the cylinder and the motor',
        'the vane type and the rack-and-pinion type',
        'the gear type and the vane type',
        'the telescopic type and the ram type',
      ],
      correct: 1,
      explanation:
        'نصف الدوار معناه دوران بزاوية محدودة (أقل من لفة كاملة): مشغل بالريشة (vane) بيدور حاجة زي 270–300°، ومشغل بالترس والجريدة (rack and pinion) بيحوّل حركة الجريدة المستقيمة لدوران. الأسطوانة خطية، والموتور دوّار مستمر.',
      explanationEn:
        'Semi-rotary means rotation through a limited angle, less than one full turn: the vane actuator gives roughly 270–300°, and the rack-and-pinion turns a straight piston movement into rotation. A cylinder is linear and a motor is continuous rotary.',
    },
    {
      id: 'q2',
      prompt: 'الصمام «4/3» معناه',
      promptEn: 'The valve marked "4/3" means',
      options: [
        'four positions and three ways',
        'four ways (ports) and three positions',
        'four coils and three springs',
        'four pressure stages and three flows',
      ],
      correct: 1,
      explanation:
        'الرقم الأول عدد المسارات (ways) اللي هي المنافذ: P و T و A و B. والرقم التاني عدد الأوضاع (positions) اللي الصمام بيتنقل بينها، وكل وضع بيترسم مربع. يعني 4/3 = أربع منافذ وتلات أوضاع.',
      explanationEn:
        'The first number is the number of ways, meaning the ports: P, T, A and B. The second is the number of positions the valve can take, and each position is drawn as one square. So 4/3 is four ports and three positions.',
    },
    {
      id: 'q3',
      prompt: 'في صمام 4/3 بمركز open centre، وضع الحياد بيوصّل',
      promptEn: 'In a 4/3 valve with an open centre, the neutral position connects',
      options: [
        'P و T بس',
        'P و A و B كلهم على التانك',
        'A و B على التانك و P مقفول',
        'كل المنافذ مقفولة',
      ],
      correct: 1,
      explanation:
        'الـopen centre بيفتح P و A و B كلهم على T، فالمضخة بتتفرّغ والأسطوانة بتفضل حرة تقدر تتحرك بالحمل. ده اللي بيتستخدم لما مضخة واحدة بتغذّي أكتر من دايرة، عشان المضخة ما تشتغلش على ضغط عالي وواحدة منهم واقفة.',
      explanationEn:
        'The open centre connects P, A and B all to T, so the pump unloads and the cylinder is left free to be moved by the load. It is used where one pump feeds several circuits, so the pump is not held at high pressure while one of them is idle.',
    },
    {
      id: 'q4',
      prompt: 'التحكم في السرعة بنوع meter-out بيفضّل مع',
      promptEn: 'Meter-out speed control is preferred for',
      options: [
        'الأسطوانات اللي بتشتغل بضغط عالي جداً',
        'الأحمال المعلّقة والأسطوانات اللي ممكن تجري (runaway)، لأن الزيت محبوس في جهة العادم',
        'الدواير اللي فيها أكتر من أسطوانة',
        'المضخات المتغيرة التصرف',
      ],
      correct: 1,
      explanation:
        'في الـmeter-out الخانق على خط العادم، فالزيت اللي خارج من الأسطوانة هو اللي بيتخنق. النتيجة إن الزيت محبوس في الجهة اللي الحمل بيدفع ناحيتها، فالحمل ما يقدرش يجري بالأسطوانة، والحركة تفضل ناعمة ومضبوطة. عشان كده بيتستخدم مع الأحمال المعلّقة والأسطوانات النيوماتيكية.',
      explanationEn:
        'In meter-out the throttle sits on the exhaust line, so the oil leaving the cylinder is what gets throttled. The oil is then trapped on the side the load is pushing towards, so the load cannot run away with the cylinder and the motion stays smooth. That is why it is used for hanging loads and pneumatic cylinders.',
    },
    {
      id: 'q5',
      prompt: 'الحمل المعلّق اللي لازم يفضل واقف مكانه من غير ما ينزل محتاج',
      promptEn: 'A hanging load that must stay where it is without creeping down needs',
      options: [
        'صمام أمان (relief)',
        'صمام موازنة (counterbalance)',
        'صمام تخفيض ضغط (reducing)',
        'فلتر على خط الرجوع',
      ],
      correct: 1,
      explanation:
        'صمام الموازنة بيقفل خط الرجوع ويحمل الحمل بضغط مضبوط أعلى بشوية من ضغط الحمل، وبيفتح بس لما الزيت يتدفع عليه من المضخة عشان ينزّل الحمل بتحكم. من غيره الحمل بينزل بالجاذبية بسرعة ويجري بالأسطوانة.',
      explanationEn:
        'The counterbalance valve closes the return line and holds the load at a setting a little above the load pressure; it opens only when the pump pushes oil against it, so the load is lowered under control. Without it the load drops under gravity and runs away with the cylinder.',
    },
    {
      id: 'q6',
      prompt: 'المثلث الملوّن (المتصل) جوه رمز بيدل على',
      promptEn: 'A filled (solid) triangle inside a symbol means',
      options: [
        'هوا مضغوط',
        'زيت هيدروليكي',
        'خط بايلوت',
        'خط تصريف (drain)',
      ],
      correct: 1,
      explanation:
        'المثلث المتصل = هيدروليكي (سائل)، والمثلث المفتوح (غير ملوّن) = نيوماتيك (غاز). المثلث بيشاور على اتجاه التصرف، ولما تلاقي مثلثين جوه دايرة واحدة يبقى ده مضخة أو موتور قابل للعكس في الاتجاهين.',
      explanationEn:
        'A filled triangle means hydraulic (liquid); an open triangle means pneumatic (gas). The triangle points in the direction of flow, and two triangles inside one circle mean a pump or motor that can work in either direction.',
    },
    {
      id: 'q7',
      prompt: 'رقم رينولدز (Reynolds number) بيعبّر عن',
      promptEn: 'The Reynolds number expresses',
      options: [
        'نسبة قوى القصور الذاتي لقوى اللزوجة',
        'نسبة الضغط للتصرف',
        'نسبة السرعة للضغط',
        'نسبة الوزن النوعي للكثافة',
      ],
      correct: 0,
      explanation:
        'Re = ρvd/μ = vd/ν، وهو نسبة قوى القصور الذاتي (المرتبطة بالسرعة والكثافة) لقوى اللزوجة. لما يبقى صغير (< 2000) القوى اللزجة بتغلب والتدفق laminar؛ ولما يبقى كبير (> 4000) القصور بيغلب والتدفق turbulent.',
      explanationEn:
        'Re = ρvd/μ = vd/ν, the ratio of inertia forces (speed and density) to viscous forces. When it is small (< 2000) viscosity dominates and the flow is laminar; when it is large (> 4000) inertia dominates and the flow is turbulent.',
    },
    {
      id: 'q8',
      prompt: 'الكافيتيشن في المضخة بيحصل لما',
      promptEn: 'Cavitation in a pump happens when',
      options: [
        'الضغط في المخرج يزيد عن ضبط صمام الأمان',
        'الضغط في المدخل يقل لدرجة إن الزيت يتبخّر وتتكوّن فقاعات تنفجر جوه المضخة',
        'لزوجة الزيت تزيد جداً',
        'التصرف يقل عن المطلوب',
      ],
      correct: 1,
      explanation:
        'لو الضغط عند مدخل المضخة نزل تحت ضغط بخار الزيت، بيتكوّن بخار في صورة فقاعات؛ الفقاعات دي بتوصل لمنطقة الضغط العالي وتنفجر، فتحصل ضجة واهتزاز وتآكل في المعدن وفقد في التصرف. العلاج: مدخل واسع وقصير، فلتر نضيف، ارتفاع مناسب للمضخة، وسرعة دوران معقولة.',
      explanationEn:
        'If the pressure at the pump inlet falls below the vapour pressure of the oil, bubbles of vapour form; they reach the high-pressure side and collapse, giving noise, vibration, erosion of the metal and a loss of delivery. The cure is a short wide inlet, a clean strainer, a sensible mounting height and a moderate speed.',
    },
    {
      id: 'q9',
      prompt: 'الحاجز (baffle) جوه خزان الزيت وظيفته',
      promptEn: 'The baffle inside the hydraulic reservoir',
      options: [
        'بيفلتر الزيت',
        'بيفصل المدخل عن الرجوع عشان الزيت يستقر ويفصل الهوا والتراب قبل ما يتسحب تاني',
        'بيبرّد الزيت بالإشعاع',
        'بيحمّل فلتر الهوا (breather)',
      ],
      correct: 1,
      explanation:
        'الحاجز بيقسّم الخزان بحيث الزيت الراجع يعدّي مسافة أطول قبل ما يوصل للمدخل، فالهوا والشوائب تطلع لفوق أو تستقر، والزيت يبرد شوية. كمان فتحة الرجوع بتبقى تحت مستوى الزيت ومقطوعة بـ45° عشان ما تعملش رغوة.',
      explanationEn:
        'The baffle divides the tank so the returning oil travels a longer path before reaching the suction, letting air and dirt rise or settle and the oil cool a little. The return line also ends below the oil level, cut at 45°, so it does not make foam.',
    },
    {
      id: 'q10',
      prompt: 'ليه بنستخدم 24 فولت مستمر في دوائر التحكم الكهربائي للنيوماتيك؟',
      promptEn: 'Why is 24 V DC used for the electrical control of pneumatic circuits?',
      options: [
        'لأنه بيزوّد قوة الأسطوانة',
        'لأنه جهد منخفض آمن على المشغّل، وبيقلل خطر الصعق والحريق',
        'لأنه أسرع من 220 فولت',
        'لأنه بيقلل تصرف الهوا',
      ],
      correct: 1,
      explanation:
        'جهد 24 فولت مستمر جهد تحكم آمن: ما بيعملش صعق مميت لو حد لمسه، وخطر الحريق أقل، وبيشتغل مع الحساسات والصمامات (solenoid) اللي في اللوحة. القوة مش بتيجي من جهد التحكم، بتيجي من ضغط الهوا ومساحة الأسطوانة.',
      explanationEn:
        '24 V DC is a safe control voltage: it will not give a fatal shock, the fire risk is lower, and it suits the sensors and solenoid valves on the panel. The force does not come from the control voltage; it comes from the air pressure and the cylinder area.',
    },
  ],
};
