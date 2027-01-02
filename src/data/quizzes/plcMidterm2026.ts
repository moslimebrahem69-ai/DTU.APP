import type { Quiz } from './types';

/* ── ميد PLC: ورقة الترم الأول 2026/2027 ────────────────────────────────────
   الورقة الحقيقية اللي الطالب صوّرها (15/11/2026، د. هيثم عزمي، 60 دقيقة).
   عشرة أسئلة اختيار من متعدد على 20 درجة، درجتين للسؤال.
   نص السؤال بالإنجليزي زي الورقة بالظبط، والشرح بالمصري، ومفتاح الإجابة
   متطابق مع الورقة نفسها: ب / ب / ب / أ / أ / ج / أ / ج / ج / ج. */

export const PLC_MIDTERM_2026: Quiz = {
  id: 'plc-midterm-2026-t1',
  title: 'ميد PLC، ترم أول 2026/2027',
  titleEn: 'PLC Midterm, Fall 2026/2027',
  subtitle: 'ورقة الميد الحقيقية: 10 أسئلة على 20 درجة',
  subtitleEn: 'The real midterm paper: 10 questions, 20 marks',
  course: 'المتحكم المنطقي المبرمج (PLC)',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'plc',
  kind: 'midterm',
  courseEn: 'Programmable Logic Controller (PLC)',
  source: 'ورقة الميد اللي صوّرتها، 15/11/2026 · د. هيثم عزمي · 60 دقيقة',
  marksPerQuestion: 2,
  questions: [
    {
      id: 'q1',
      prompt: 'خرج بوابة NOT لما الإدخال يكون 1؟',
      promptEn: 'What is the output signal of a NOT gate if the input signal is 1.',
      options: ['1', '0', 'Both 0 and 1 simultaneously', 'Undefined or floating state'],
      correct: 1,
      explanation:
        'الـ NOT عكس على طول: الإدخال 1 يبقى الخرج 0، والإدخال 0 يبقى الخرج 1. مفيش حالة إن الاتنين يطلعوا مع بعض، ومفيش «حالة عائمة» في بوابة منطقية مبنية صح لأن الخرج دايماً محدد. عشان كده الإجابة (ب) صفر.',
      explanationEn:
        'A NOT gate inverts: input 1 gives output 0, and input 0 gives output 1. The two outputs can never appear together, and a properly built logic gate never leaves its output floating.',
    },
    {
      id: 'q2',
      prompt: 'إمتى بوابة AND بتطلع خرج 1؟',
      promptEn: 'Under what condition does an AND gate produce an output of 1',
      options: ['When at least one input is 1', 'If both input signals are 1', 'When both inputs are 0'],
      correct: 1,
      explanation:
        'AND زي مالمسين متواليين في دايرة: التيار مش بيعدّي غير لما الاتنين يقفلوا. فخرجها 1 بس لما كل المداخل 1. لو مدخل واحد بس 1 الخرج صفر، وده اللي بيفرّقها عن OR اللي بتكفيها واحدة.',
      explanationEn:
        'An AND gate behaves like two contacts in series: current flows only when both close. Its output is 1 only when every input is 1. One input at 1 leaves the output at 0, which is what separates it from OR.',
    },
    {
      id: 'q3',
      prompt: 'خرج بوابة NOR لما الإدخالين يكونوا 0؟',
      promptEn: 'What is the output of a NOR gate when both input signals are 0.',
      options: ['0', '1', 'It depends on the clock signal'],
      correct: 1,
      explanation:
        'NOR هي OR وبعدها NOT. الـ OR لما مدخلينها 0 بتطلع 0، والـ NOT بتحوّلها لـ 1. فالخرج 1. دي أكتر نقطة بيتلخبط فيها الناس: NOR بتطلع 1 لما كل المداخل 0، و0 لما أي مدخل يبقى 1. والبوابات المنطقية مش محتاجة clock.',
      explanationEn:
        'NOR is OR followed by NOT. OR of 0 and 0 is 0, and the NOT turns it into 1, so the output is 1. This is the most common trap: NOR outputs 1 when all inputs are 0, and 0 when any input is 1. Logic gates need no clock.',
    },
    {
      id: 'q4',
      prompt: 'إيه الوظيفة الأساسية للكونتاكتور في دوائر التحكم الكلاسيكية؟',
      promptEn: 'What is the primary function of a contactor in classic control systems.',
      options: [
        'To make or break the connection between the load and supply',
        'To perform logical arithmetic calculations like a processor',
        'To permanently store a sequence of programming code',
      ],
      correct: 0,
      explanation:
        'الكونتاكتور مفتاح كهربي بيتحكم فيه بالكويل: لما الكويل يشتغل النقاط الرئيسية تقفل وتوصّل الحمل بالمصدر، ولما يفصل تقطع. مش بيعمل حسابات (ده شغل المعالج) ومش بيخزّن برنامج (ده شغل الذاكرة).',
      explanationEn:
        'A contactor is an electrically controlled switch: when the coil is energised the main contacts close and connect the load to the supply, and they open when the coil drops. It does no arithmetic (that is the processor) and stores no program (that is memory).',
    },
    {
      id: 'q5',
      prompt: 'إيه الوظيفة الأساسية للـ Thermal Overload Relay (OLR) لما يتركّب على دايرة تحكم موتور؟',
      promptEn:
        'What is the core function of a thermal overload relay (OLR) when connected to a motor control circuit?',
      options: [
        'Protects the motor from overload and overheating',
        "Controls the motor's rotational speed",
        'Increases frequency to boost starting torque',
      ],
      correct: 0,
      explanation:
        'الأوفرلود حارس الموتور: بيحس بالتيار الزيادة اللي بتسخّن الموتور، ولما يسخن بيفصل نقطة NC (95-96) فيقطع دايرة الكويل فيفصل الكونتاكتور قبل ما الملفات تحترق. سرعة الموتور مش شغله، وتغيير التردد شغل الـ VFD.',
      explanationEn:
        'The overload relay guards the motor: it senses the excess current that heats the winding and, once it heats up, opens the NC contact (95-96), which breaks the coil circuit and drops the contactor before the windings burn. It does not set speed, and changing frequency is the job of the VFD.',
    },
    {
      id: 'q6',
      prompt: 'سلوك نقاط الـ ON Delay Timer بيتلخّص إزاي؟',
      promptEn: "How is an ON Delay timer's contact behavior summarized.",
      options: [
        'Contacts switch immediately at power-on',
        'Contacts stay open permanently',
        'Contacts switch after a set time delay',
      ],
      correct: 2,
      explanation:
        'ON Delay معناها: التوقيت يبدأ لما الإشارة توصل، والنقاط بتتغيّر بعد ما الوقت المظبوط يخلص. مش فوراً (ده شغل Instantaneous)، ومش بتفضل مفتوحة للأبد. مثالها في الورقة: تشغيل موتور تاني بعد 5 ثواني من الأول.',
      explanationEn:
        'ON delay means the timer starts when the signal arrives and the contacts change only after the set time has elapsed. Not immediate (that is instantaneous), and not open forever. The example in the paper: start a second motor five seconds after the first.',
    },
    {
      id: 'q7',
      prompt:
        'أنهي باراميترات بتتصنّف تحت المتطلبات البيئية (environmental requirements) وقت اختيار مواصفات الـ PLC؟',
      promptEn:
        'Which of the following parameters are categorized under environmental requirements when selecting PLC specifications, often called ______?',
      options: [
        'Dust, vibration, and temperature',
        'CPU speed and clock frequency',
        'Memory capacity and instruction sets',
      ],
      correct: 0,
      explanation:
        'المتطلبات البيئية هي ظروف المكان اللي الجهاز هيشتغل فيه: غبار، اهتزاز، حرارة، رطوبة. سرعة الـ CPU والـ clock دي مواصفات أداء، والذاكرة وحجم التعليمات دي مواصفات قدرة البرنامج. السؤال بيسأل عن ظروف التشغيل مش عن إمكانيات الجهاز.',
      explanationEn:
        'Environmental requirements are the conditions of the place the unit works in: dust, vibration, temperature, humidity. CPU speed and clock are performance specs, and memory and instruction set are program capability. The question asks about the operating environment, not the features of the unit.',
    },
    {
      id: 'q8',
      prompt: 'ليه لازم سرعة الـ CPU في الـ PLC تكون كافية أثناء التشغيل؟',
      promptEn: 'Why must the CPU speed of a PLC be quick enough during operation.',
      options: [
        'Increases memory storage capacity',
        'Alters physical network wiring',
        'Handles more system I/Os efficiently',
      ],
      correct: 2,
      explanation:
        'كل دورة مسح الـ CPU بتقرا المداخل وتنفّذ البرنامج وتحدّث المخارج. لما السرعة تبقى عالية، عدد النقط اللي بتتخدم في نفس الوقت يزيد والتحديث يبقى أسرع، فالاستجابة أدق. السرعة مش بتزوّد سعة الذاكرة، ومش بتغيّر أسلاك الشبكة.',
      explanationEn:
        'Each scan reads the inputs, runs the program and updates the outputs. A faster CPU serves more points in the same time and refreshes them sooner, so the response is tighter. Speed does not add memory and does not rewire the network.',
    },
    {
      id: 'q9',
      prompt:
        'أنهي مكوّنات بتدي الـ PLC إحساس مباشر (sense) أو feedback بحقيقة اللي بيحصل جوه دايرة التحكم؟',
      promptEn:
        'Which components provide the PLC with a direct "sense" or feedback of what is physically happening inside a machine control loop?',
      options: ['Motor starters', 'Output lamps', 'Sensors'],
      correct: 2,
      explanation:
        'الحساسات هي اللي بتحوّل الحالة الفيزيائية (وجود جسم، ضغط، مستوى، حرارة) لإشارة كهربية على مدخل الـ PLC. الموتور استارتر مشغّل على الخرج، ولمبات البيان بتوضّح حالة المخرج، والاتنين بياخدوا أمر، مش بيدّوا إحساس.',
      explanationEn:
        'Sensors turn a physical state (presence, pressure, level, temperature) into an electrical signal on a PLC input. A motor starter is driven on the output and an output lamp shows an output state; both take a command, neither senses.',
    },
    {
      id: 'q10',
      prompt: 'أنهي لغة برمجة PLC اتصممت في الأصل على أساس أجهزة الـ relay logic الفيزيائية؟',
      promptEn:
        'Which PLC language was originally modeled directly from physical relay-logic devices',
      options: ['Structured Text', 'Instruction List', 'Ladder Diagram'],
      correct: 2,
      explanation:
        'Ladder Diagram اتعملت شكلها زي مخطط الريليهات الكلاسيكي: خطين رأسين (L1 و L2) والمنطق بينهم بنقاط وكويلات. عشان كده كهربائيين المصانع قدروا يقرأوها من أول يوم. Structured Text و Instruction List لغات نصية مش من الريليهات.',
      explanationEn:
        'Ladder Diagram was drawn to look like a relay logic schematic: two rails with contacts and coils between them, which is why plant electricians could read it from day one. Structured Text and Instruction List are text languages, not derived from relays.',
    },
  ],
};
