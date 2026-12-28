import type { Quiz } from './types';

/* ── كويز ٢: الأسئلة العشرة من فورم تاني ────────────────────────────────────
   كل اختيار من اختياراته اتطابق مع الماتريال في درايفه (ملخص PLC الكامل
   ومحاضرات الـ ladder) قبل ما يتحسب مفتاح إجابة، والشرح مكتوب بالمصري هنا. */

export const PLC_QUIZ_2: Quiz = {
  id: 'plc-quiz-2',
  title: 'كويز PLC التاني',
  subtitle: 'عشرة أسئلة على المكوّنات والـ ladder ولغات البرمجة',
  course: 'المتحكم المنطقي المبرمج (PLC)',
  source: 'الأسئلة العشرة اللي بعتها، ومفتاحها متطابق مع الماتريال',
  questions: [
    {
      id: 'q1',
      prompt: 'إيه وظيفة الـ Power Supply في الـ PLC؟',
      promptEn: 'What is the purpose of the "Power Supply" in a PLC?',
      options: [
        'To provide power to the CPU, I/O modules, and sometimes sensors',
        'To execute the user program',
        'To communicate with other PLCs',
      ],
      correct: 0,
      explanation:
        'مصدر التغذية بياخد 220V AC ويحوّلها لـ 24V DC اللي بتشغّل الـ CPU ووحدات الـ I/O، وساعات بيغذّي الحساسات كمان. تنفيذ البرنامج شغل الـ CPU، والاتصال بـ PLC تاني شغل وحدات الاتصال.',
    },
    {
      id: 'q2',
      prompt: 'الـ Thermal Overload Relay بيشتغل على أساس إيه؟',
      promptEn: 'A thermal overload relay operates based on the principle of:',
      options: ['Bimetallic strip bending due to heat', 'Electromagnetic induction', 'Photoelectric effect'],
      correct: 0,
      explanation:
        'جوه الأوفرلود شريحة ثنائية المعدن Bimetallic: المعدنين بيتمددوا بمعدل مختلف مع الحرارة، فالشريحة تنحني وتفصل نقطة NC (95-96) لما التيار يزيد مدة طويلة. الحماية دي ضد زيادة التيار المستمرة، مش قصر الدايرة اللحظي.',
    },
    {
      id: 'q3',
      prompt: 'إيه الفرق الأساسي بين الـ Contactor والـ Relay؟',
      promptEn: 'What is the main difference between a contactor and a relay?',
      options: [
        'A relay has a coil, but a contactor does not',
        'A contactor has power contacts for high currents, while a relay does not',
        'A contactor only works on DC',
      ],
      correct: 1,
      explanation:
        'الاتنين فيهم كويل، بس الكونتاكتور نقاطه الرئيسية (L1-T1, L2-T2, L3-T3) شايلة تيارات عالية للمحركات، والريلاي بيشتغل في دوائر التحكم بالتيار المنخفض وبيعمل مضاعفة نقاط. والكونتاكتور بيشتغل AC و DC، مش DC بس.',
    },
    {
      id: 'q4',
      prompt: 'أنهي لغة برمجة PLC رسومية؟',
      promptEn: 'Which of the following is a graphical PLC programming language?',
      options: ['Ladder Diagram (LD)', 'Instruction List (IL)', 'Structured Text (ST)'],
      correct: 0,
      explanation:
        'LD رسومية شكلها زي دوائر التحكم الكلاسيكية، و FBD رسومية كمان. أما IL فنصية منخفضة المستوى زي الـ Assembly، و ST نصية عالية المستوى زي C و Pascal.',
    },
    {
      id: 'q5',
      prompt: 'في الـ ladder، المالمس NO بيعمل إيه لما المتغيّر بتاعه يبقى TRUE؟',
      promptEn: 'In a Ladder Diagram, what does a Normally Open (NO) contact do when its associated operand is TRUE?',
      visual: 'no-contact',
      options: [
        'It closes the circuit and enables logic flow',
        'It opens the circuit and blocks logic flow',
        'It has no effect on the circuit',
      ],
      correct: 0,
      explanation:
        'المالمس NO مفتوح في حالته الطبيعية: طول ما المتغيّر FALSE بيفضل مفتوح والتيار مش بيعدّي. لما المتغيّر يبقى TRUE بيقفل الدايرة والمنطق بيكمّل لحد الـ coil. لو عايز العكس، تستخدم مالمس NC.',
    },
    {
      id: 'q6',
      prompt: 'دورة المسح Scan Time بتتكوّن من أنهي تلات خطوات؟',
      promptEn: 'The "Scan Time" of a PLC consists of which three main steps?',
      options: [
        'Write inputs, read outputs, reset CPU',
        'Read inputs, execute program, update outputs',
        'Power on, Program, Power off',
      ],
      correct: 1,
      explanation:
        'الـ PLC بيقرا حالات المداخل ويحطها في صورة داخلية، بعدين ينفّذ البرنامج عليها، وفي الآخر بيحدّث المخارج مرة واحدة. الخطوات دي بتتكرر في دايرة، والزمن الكلي هو الـ Scan Time، وبيبقى أجزاء من المللي ثانية.',
    },
    {
      id: 'q7',
      prompt: 'إيه وظيفة الـ Latch في الـ ladder؟',
      promptEn: 'What is the function of the "Latch" in a relay or ladder diagram?',
      options: [
        'To permanently open the circuit',
        'To reset the timer',
        'To keep the circuit energized after the start button is released',
      ],
      correct: 2,
      explanation:
        'الـ Latch (التعويض) مالمس NO من الخرج بيتوازى مع زرار التشغيل، فأول ما تدوس Start ويسحب الكويل، المالمس ده يقفل ويفضل مغذّي الكويل بعد ما تسيب الزرار. وبيتفصل بس بزرار الإيقاف Stop اللي NC.',
    },
    {
      id: 'q8',
      prompt: 'في الـ ladder، اتجاه سريان الطاقة من فين لفين؟',
      promptEn: 'In a Ladder Diagram, power flow is considered to go from:',
      visual: 'ladder-flow',
      options: ['Right rail to Left rail', 'Left rail to Right rail', 'Top to Bottom'],
      correct: 1,
      explanation:
        'المخطط السلمي بيتقرا من الشريط الشمال (L1 / الموجب) للشريط اليمين (N / السالب)، والرنك الواحد من الشمال لليمين. عشان كده المالمسات بترتّب على المسار من الشمال لليمين، والكويل في آخر الرنك.',
    },
    {
      id: 'q9',
      prompt: 'أنهي لغة برمجة PLC نصية وشبه لغة C؟',
      promptEn: 'Which PLC programming language is text-based and resembles the "C" language?',
      options: ['Ladder Diagram (LD)', 'Structured Text (ST)', 'Function Block Diagram (FBD)'],
      correct: 1,
      explanation:
        'ST نصية عالية المستوى، فيها if و for و while، وشكلها قريب من C و Pascal. LD و FBD رسوميتين مش نصيتين.',
    },
    {
      id: 'q10',
      prompt: 'إيه اللي بيتحسب متطلب بيئي وقت اختيار PLC؟',
      promptEn: 'Which of the following is considered an environmental requirement when selecting a PLC?',
      options: ['Number of I/Os', 'CPU speed', 'Dust, vibration, and temperature'],
      correct: 2,
      explanation:
        'المتطلبات البيئية هي ظروف المكان اللي الجهاز هيشتغل فيه: غبار، اهتزاز، حرارة، رطوبة، تشويش كهرومغناطيسي. عدد المداخل والمخارج وسرعة الـ CPU متطلبات تشغيلية وأداء، مش بيئية.',
    },
  ],
};
