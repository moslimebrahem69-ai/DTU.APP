import type { Quiz } from './types';

/* ── كويز ٢: الأسئلة العشرة من فورم تاني ────────────────────────────────────
   كل اختيار من اختياراته اتطابق مع الماتريال في درايفه (ملخص PLC الكامل
   ومحاضرات الـ ladder) قبل ما يتحسب مفتاح إجابة، والشرح مكتوب بالمصري هنا. */

export const PLC_QUIZ_2: Quiz = {
  id: 'plc-quiz-2',
  title: 'كويز PLC التاني',
  titleEn: 'PLC Quiz 2',
  subtitle: 'عشرة أسئلة على المكوّنات والـ ladder ولغات البرمجة',
  subtitleEn: 'Ten questions on components, ladder and programming languages',
  course: 'المتحكم المنطقي المبرمج (PLC)',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'plc',
  kind: 'quiz',
  courseEn: 'Programmable Logic Controller (PLC)',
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
      explanationEn:
        'The supply takes 220V AC and converts it to the 24V DC that runs the CPU and the I/O modules, and sometimes feeds the sensors. Running the program is the job of the CPU, and talking to other PLCs is the job of the communication module.',
    },
    {
      id: 'q2',
      prompt: 'الـ Thermal Overload Relay بيشتغل على أساس إيه؟',
      promptEn: 'A thermal overload relay operates based on the principle of:',
      options: ['Bimetallic strip bending due to heat', 'Electromagnetic induction', 'Photoelectric effect'],
      correct: 0,
      explanation:
        'جوه الأوفرلود شريحة ثنائية المعدن Bimetallic: المعدنين بيتمددوا بمعدل مختلف مع الحرارة، فالشريحة تنحني وتفصل نقطة NC (95-96) لما التيار يزيد مدة طويلة. الحماية دي ضد زيادة التيار المستمرة، مش قصر الدايرة اللحظي.',
      explanationEn:
        'Inside the relay is a bimetallic strip: two metals expand at different rates with heat, so the strip bends and opens the NC contact (95-96) when the current stays high for too long. It protects against a sustained overload, not an instantaneous short circuit.',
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
      explanationEn:
        'Both have a coil, but the main contacts of the contactor (L1-T1, L2-T2, L3-T3) carry the high currents of a motor, while a relay works in low-current control circuits and multiplies contacts. Contactors switch AC and DC, not DC only.',
    },
    {
      id: 'q4',
      prompt: 'أنهي لغة برمجة PLC رسومية؟',
      promptEn: 'Which of the following is a graphical PLC programming language?',
      options: ['Ladder Diagram (LD)', 'Instruction List (IL)', 'Structured Text (ST)'],
      correct: 0,
      explanation:
        'LD رسومية شكلها زي دوائر التحكم الكلاسيكية، و FBD رسومية كمان. أما IL فنصية منخفضة المستوى زي الـ Assembly، و ST نصية عالية المستوى زي C و Pascal.',
      explanationEn:
        'LD is graphical and looks like classic control circuits, and FBD is graphical too. IL is a low-level text language like assembly, and ST is high-level text like C or Pascal.',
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
      explanationEn:
        'A normally open contact is open in its normal state: while the operand is FALSE it stays open and logic does not flow. When the operand becomes TRUE it closes the rung and logic reaches the coil. Use an NC contact for the inverse.',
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
      explanationEn:
        'Each scan reads the inputs, executes the program, then updates the outputs. That order is what keeps one scan consistent: the program works on one frozen image of the inputs.',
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
      explanationEn:
        'A latch keeps the rung energised after the start button is released: an NO contact of the output is wired in parallel with the start button, so the coil feeds itself until a stop contact breaks the path.',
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
      explanationEn:
        'Ladder power flow is drawn from the left rail (L1) to the right rail (L2 or neutral). Logic reads left to right.',
    },
    {
      id: 'q9',
      prompt: 'أنهي لغة برمجة PLC نصية وشبه لغة C؟',
      promptEn: 'Which PLC programming language is text-based and resembles the "C" language?',
      options: ['Ladder Diagram (LD)', 'Structured Text (ST)', 'Function Block Diagram (FBD)'],
      correct: 1,
      explanation:
        'ST نصية عالية المستوى، فيها if و for و while، وشكلها قريب من C و Pascal. LD و FBD رسوميتين مش نصيتين.',
      explanationEn:
        'Structured Text is the text language that reads like C: assignments, IF/THEN/ELSE, loops. LD and FBD are graphical.',
    },
    {
      id: 'q10',
      prompt: 'إيه اللي بيتحسب متطلب بيئي وقت اختيار PLC؟',
      promptEn: 'Which of the following is considered an environmental requirement when selecting a PLC?',
      options: ['Number of I/Os', 'CPU speed', 'Dust, vibration, and temperature'],
      correct: 2,
      explanation:
        'المتطلبات البيئية هي ظروف المكان اللي الجهاز هيشتغل فيه: غبار، اهتزاز، حرارة، رطوبة، تشويش كهرومغناطيسي. عدد المداخل والمخارج وسرعة الـ CPU متطلبات تشغيلية وأداء، مش بيئية.',
      explanationEn:
        'Dust, vibration and temperature are the conditions of the place the unit runs in. Number of I/Os and CPU speed are capability specs, not environment.',
    },
  ],
};
