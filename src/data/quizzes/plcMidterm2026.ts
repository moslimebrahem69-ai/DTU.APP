import type { Quiz } from './types';

/* ── ميد PLC: ورقة الترم الأول ٢٠٢٦/٢٠٢٧ ────────────────────────────────────
   الورقة الحقيقية اللي الطالب صوّرها (١٥/١١/٢٠٢٦، د. هيثم عزمي، ٦٠ دقيقة).
   عشرة أسئلة اختيار من متعدد على ٢٠ درجة، درجتين للسؤال.
   نص السؤال بالإنجليزي زي الورقة بالظبط، والشرح بالمصري، ومفتاح الإجابة
   متطابق مع الورقة نفسها: ب / ب / ب / أ / أ / ج / أ / ج / ج / ج. */

export const PLC_MIDTERM_2026: Quiz = {
  id: 'plc-midterm-2026-t1',
  title: 'ميد PLC، ترم أول ٢٠٢٦/٢٠٢٧',
  subtitle: 'ورقة الميد الحقيقية: ١٠ أسئلة على ٢٠ درجة',
  course: 'المتحكم المنطقي المبرمج (PLC)',
  source: 'ورقة الميد اللي صوّرتها، ١٥/١١/٢٠٢٦ · د. هيثم عزمي · ٦٠ دقيقة',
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
    },
    {
      id: 'q2',
      prompt: 'إمتى بوابة AND بتطلع خرج 1؟',
      promptEn: 'Under what condition does an AND gate produce an output of 1',
      options: ['When at least one input is 1', 'If both input signals are 1', 'When both inputs are 0'],
      correct: 1,
      explanation:
        'AND زي مالمسين متواليين في دايرة: التيار مش بيعدّي غير لما الاتنين يقفلوا. فخرجها 1 بس لما كل المداخل 1. لو مدخل واحد بس 1 الخرج صفر، وده اللي بيفرّقها عن OR اللي بتكفيها واحدة.',
    },
    {
      id: 'q3',
      prompt: 'خرج بوابة NOR لما الإدخالين يكونوا 0؟',
      promptEn: 'What is the output of a NOR gate when both input signals are 0.',
      options: ['0', '1', 'It depends on the clock signal'],
      correct: 1,
      explanation:
        'NOR هي OR وبعدها NOT. الـ OR لما مدخلينها 0 بتطلع 0، والـ NOT بتحوّلها لـ 1. فالخرج 1. دي أكتر نقطة بيتلخبط فيها الناس: NOR بتطلع 1 لما كل المداخل 0، و0 لما أي مدخل يبقى 1. والبوابات المنطقية مش محتاجة clock.',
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
        'ON Delay معناها: التوقيت يبدأ لما الإشارة توصل، والنقاط بتتغيّر بعد ما الوقت المظبوط يخلص. مش فوراً (ده شغل Instantaneous)، ومش بتفضل مفتوحة للأبد. مثالها في الورقة: تشغيل موتور تاني بعد ٥ ثواني من الأول.',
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
    },
  ],
};
