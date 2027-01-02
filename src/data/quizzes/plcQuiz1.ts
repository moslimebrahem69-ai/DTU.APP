import type { Quiz, MathNode } from './types';

/* ── كويز 1: «PLC Quiz» ─────────────────────────────────────────────────────
   عشرة أسئلة من فورم Google اللي الطالب عمله بالفعل (درجته 7/10).
   مفتاح الإجابة هو اللي الفورم علّمه صح — مش اختياراته الغلط في التلات
   أسئلة اللي خسرها. سؤالين كانوا صور (رموز ladder)، والدايرة المنطقية كانت
   صورة كمان: الرموز بتترسم SVG هنا، والاختيارات اللي أصلها صورة معادلة
   بتترسم بنفس شكل الشرطة اللي فوقها. */

const opt2Q10: MathNode = {
  k: 'bar',
  c: {
    k: 'row',
    c: [
      { k: 'bar', c: { k: 't', s: 'A+BC' } },
      { k: 't', s: ' + ' },
      { k: 'bar', c: { k: 'row', c: [{ k: 't', s: 'A' }, { k: 'bar', c: { k: 't', s: 'B' } }] } },
    ],
  },
};

export const PLC_QUIZ_1: Quiz = {
  id: 'plc-quiz-1',
  title: 'كويز PLC الأول',
  titleEn: 'PLC Quiz 1',
  subtitle: 'عشرة أسئلة على أساسيات الـ PLC والـ ladder',
  subtitleEn: 'Ten questions on PLC basics and ladder logic',
  course: 'المتحكم المنطقي المبرمج (PLC)',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'plc',
  kind: 'quiz',
  courseEn: 'Programmable Logic Controller (PLC)',
  source: 'نفس أسئلة الفورم اللي حليتها (7/10)',
  questions: [
    {
      id: 'q1',
      prompt: 'إيه المكوّنات الأساسية في الـ PLC؟',
      promptEn: 'What are the main components of a PLC?',
      options: [
        'CPU, memory, and input/output modules',
        'Sensors, actuators, and control valves',
        'Motors, gears, and bearings',
        'Pneumatics, hydraulics, and electronics',
      ],
      correct: 0,
      explanation:
        'الـ PLC تلات حاجات أساسية: وحدة المعالجة CPU اللي بتنفّذ البرنامج، والذاكرة اللي شايلة البرنامج والبيانات، ووحدات الدخل والخرج I/O اللي بتستقبل إشارات الحساسات وبتوصّل الأوامر للمشغلات. الحساسات والمشغلات نفسها بتبقى متوصّلة على الـ I/O، مش جزء من الـ PLC.',
      explanationEn:
        'A PLC has three core parts: the CPU that runs the program, memory that holds the program and data, and the I/O modules that read sensors and drive actuators. Sensors and actuators are wired to the I/O, they are not part of the PLC itself.',
    },
    {
      id: 'q2',
      prompt: 'إيه مزايا الـ PLC؟',
      promptEn: 'The advantages of PLC are',
      options: ['Easy maintenance', 'Reliable', 'Rugged', 'All of the above'],
      correct: 3,
      explanation:
        'التلاتة صح مع بعض. الصيانة سهلة لأنك بتغيّر موديول أو تعدّل البرنامج بدل ما تفك أسلاك، والموثوقية عالية لأن مفيش أجزاء متحركة زي الريليهات، والجهاز نفسه مصمم يتحمّل غبار وحرارة واهتزاز في المصنع. عشان كده الإجابة «كل ما سبق».',
      explanationEn:
        'All three. Maintenance is easy because you swap a module or edit the program instead of rewiring, reliability is high because there are no moving contacts like relays, and the unit is built to survive dust, heat and vibration on a factory floor.',
    },
    {
      id: 'q3',
      prompt: 'إيه اللي بيتوصّل على دخل الـ PLC؟',
      promptEn: '………… are connected to the PLC input',
      options: ['Indication Lamps', 'Sensors', 'Both a and b', 'None of the above'],
      correct: 1,
      explanation:
        'الدخل بياخد الإشارة من الحساسات Sensors لأنها هي اللي بتحس بالمتغيّر: وجود جسم، ضغط، مستوى، حرارة. لمبات البيان Indication Lamps بتتحط على الخرج عشان تبيّن حالة المخرج، مش على الدخل.',
      explanationEn:
        'The input takes its signal from sensors, because they are what senses the variable: presence, pressure, level or temperature. Indication lamps sit on the output side to show an output state, not on the input.',
    },
    {
      id: 'q4',
      prompt: 'في مخرج الترانزستور، إيه اللي ممكن يتوصّل على وحدة الخرج؟',
      promptEn: 'For output transistor, ………… can be connected to the output module',
      options: ['only AC loads', 'only DC loads'],
      correct: 1,
      explanation:
        'مخرج الترانزستور بيشتغل على DC بس، لأنه بيوصل ويقطع تيار مستمر. لو الحمل AC بتستخدم مخرج ريلاي أو ترياك. عشان كده الإجابة «أحمال DC بس».',
      explanationEn:
        'A transistor output switches DC only, so it drives DC loads such as solenoids, DC lamps and solid-state relays. AC loads need a triac or a relay output instead.',
    },
    {
      id: 'q5',
      prompt: 'في توصيلة ...........، الطرف المشترك Common في المداخل بيتوصّل بالطرف الموجب للتغذية.',
      promptEn: 'In ………… connection, the inputs common terminal is connected to the positive terminal of the supply',
      options: ['Sink', 'Source'],
      correct: 1,
      explanation:
        'في المحاضرة: لو الكومون بتاع الدخل على الموجب، دي توصيلة Source. خد بالك إن بعض المراجع الأجنبية بتعكس الاسم، فامشي في الامتحان على تعريف المحاضرة: الكومون على الموجب = Source، والكومون على السالب = Sink. إجابتك في الفورم كانت Sink، وعشان كده السؤال ده ضاع.',
      explanationEn:
        'When the common terminal of the inputs is tied to the positive side of the supply, the inputs are sourcing: the module supplies the positive voltage and the sensor switches the return path down to 0V. Sinking is the opposite, with the common tied to 0V.',
    },
    {
      id: 'q6',
      prompt: 'في الـ PLC من النوع Modular، كل أجزاء الـ PLC بتبقى في نفس العلبة. صح ولا غلط؟',
      promptEn: 'In modular type PLC, all parts of PLC are in the same package',
      options: ['True', 'False'],
      correct: 1,
      explanation:
        'غلط. الوصف ده للـ Compact PLC اللي كل حاجة فيه في جسم واحد. الـ Modular بيتقسم موديولات منفصلة (باور، CPU، دخل وخرج) بتتركب على راك، وبتزيد وتقلّ حسب الشغل.',
      explanationEn:
        'False. In a modular PLC each part is its own plug-in module on a rack: power supply, CPU, input modules and output modules. All parts in one package is the compact or brick type.',
    },
    {
      id: 'q7',
      prompt: 'الـ PLC بيتبرمج بإيه؟',
      promptEn: 'The PLC can be programmed with',
      options: ['Ladder logic', 'C++', 'Java', 'None of the above'],
      correct: 0,
      explanation:
        'اللغة الأساسية هي Ladder logic، ومعاها في معيار IEC 61131-3 خمس لغات: LD و FBD و ST و IL و SFC. C++ و Java لغات برمجة عامة، مش لغات برمجة PLC.',
      explanationEn:
        'The PLC is programmed in ladder logic, among other languages such as FBD, ST, IL and SFC. C++ and Java are general-purpose languages, not PLC languages.',
    },
    {
      id: 'q8',
      prompt: 'الرمز ده في مخطط الـ ladder معناه إيه؟',
      promptEn: 'This symbol in a ladder logic diagram',
      visual: 'no-contact',
      options: [
        'is a normally open contact',
        'is a normally closed contact',
        'represents a capacitor',
        'is always at logic 1',
      ],
      correct: 0,
      explanation:
        'ده مالمس مفتوح Normally Open: خطين متوازيين بينهم فراغ. بيمرّر التيار ويقفل الدايرة لما المتغيّر بتاعه يبقى TRUE، وبيفضل مفتوح والتيار واقف لما يبقى FALSE. المالمس المقفول NC بيبان عليه شرطة قطرية.',
      explanationEn:
        'This is a normally open contact: two parallel lines with a gap between them. It passes logic when its operand is TRUE and stays open when the operand is FALSE. A normally closed contact carries a diagonal slash.',
    },
    {
      id: 'q9',
      prompt: 'والرمز ده معناه إيه؟',
      promptEn: 'This symbol in a ladder logic diagram',
      visual: 'coil',
      options: ['Normally open contact', 'Imaginary output coil', 'Latch', 'Sensing device'],
      correct: 1,
      explanation:
        'الأقواس ( ) هي الـ coil: بتحط نتيجة الشرط في المخرج أو في بت داخلي. الـ Latch مش رمز لوحده، هو توصيلة: مالمس NO من الخرج بيتوازى مع زرار التشغيل عشان يفضل الكويل مغذّى بعد ما تسيب الزرار.',
      explanationEn:
        'The parentheses are the coil: it writes the result of the rung to an output or to an internal bit. A latch is not a symbol but a wiring pattern, an NO contact of the output placed in parallel with the start button, so the coil stays energised after the button is released.',
    },
    {
      id: 'q10',
      prompt: 'المعادلة المنطقية للدايرة دي إيه؟',
      promptEn: 'The boolean equation of this logic circuit is',
      visual: 'logic-circuit',
      options: ['1', '2', '3', '4'],
      mathOptions: [
        {
          k: 'bar',
          c: {
            k: 'row',
            c: [
              { k: 't', s: '(A+BC).' },
              { k: 'bar', c: { k: 't', s: '(A+B)' } },
            ],
          },
        },
        opt2Q10,
        {
          k: 'bar',
          c: {
            k: 'row',
            c: [
              { k: 't', s: 'A(' },
              { k: 'bar', c: { k: 't', s: 'BC' } },
              { k: 't', s: '+AB)' },
            ],
          },
        },
        {
          k: 'bar',
          c: {
            k: 'row',
            c: [
              { k: 'bar', c: { k: 't', s: 'A+BC' } },
              { k: 't', s: ' + AB' },
            ],
          },
        },
      ],
      correct: 1,
      explanation:
        'اقرا الدايرة من الآخر للاول. البوابة اللي فوق NOR، مدخلها A ومخرج بوابة AND اللي هو B·C، فمخرجها (A+BC)̄. تحت: بوابة NOT واخدة B، وبوابة NAND واخدة A و B̄، فمخرجها (A·B̄)̄. البوابة الأخيرة NOR بتحط الاتنين دول، فـ Q = [(A+BC)̄ + (A·B̄)̄]̄. وبقانون دي مورجان (x̄ + ȳ)̄ = x·y، يعني Q = (A+BC)·(A·B̄) = A·B̄. وده بالظبط الاختيار التاني: (A+BC)̄ + (A·B̄)̄ اللي فوقهم شرطة. الاختيارات التانية فيها (A+B) أو A·B مكان (A·B̄)، فمش طالعة من الدايرة.',
      explanationEn:
        'Read the circuit from the output backwards. The top gate is a NOR taking A and the output of an AND of B and C, so its output is the complement of (A+BC). Below, a NOT on B and a NAND taking A and the complement of B give the complement of (A.B bar). The final NOR combines both, so Q is the complement of the sum of those two. By De Morgan that equals (A+BC) times (A.B bar), which is A.B bar. That is the second choice. The others put (A+B) or A.B where (A.B bar) belongs, so they do not come from the circuit.',
    },
  ],
};
