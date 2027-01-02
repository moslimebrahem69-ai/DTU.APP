import type { Quiz } from './types';

/* ── ميد الهيدروليك والنيوماتيك: نموذج تدريبي ──────────────────────────────
   مبني من مادة الدكتور نفسه: نماذج الميد اللي في فولدر «امتحانات سابقه»
   (Model 1 → 9 + ميد 23)، وبنك الـMCQ اللي في «مراجعات»، ونفس شكل الورقة
   (10 اختيار من متعدد، درجة لكل سؤال). الأسئلة والأرقام هنا جديدة، لكن
   كلها من نفس المنهج وبنفس أسلوب الورقة. */

export const PNEUMATICS_MOCK: Quiz = {
  id: 'pneumatics-mock-2027',
  title: 'هيدروليك ونيوماتيك، نموذج تدريبي',
  titleEn: 'Hydraulics and Pneumatics, Practice Model',
  subtitle: '10 أسئلة على المنهج، بدرجة لكل سؤال',
  subtitleEn: 'Ten questions across the syllabus, one mark each',
  course: 'تطبيقات النيوماتيك والهيدروليك',
  /* المادة والترم من كتالوج الفرقة والقسم، مش من الاسم. */
  courseId: 'pneumatics-hydraulics',
  kind: 'quiz',
  courseEn: 'Applied Hydraulics and Pneumatics',
  source: 'من نماذج الميد وبنك الأسئلة في فولدر المادة، 2026/2027',
  marksPerQuestion: 1,
  questions: [
    {
      id: 'q1',
      prompt: 'سائل ساكن تماماً: إجهاد القص (shear stress) على أي مستو جواه بيساوي كام؟',
      promptEn: 'In a fluid at rest, the shear stress acting on any plane inside the fluid is always equal to',
      options: ['Zero', 'The hydrostatic pressure', 'The weight of the fluid above the plane', 'It depends on the viscosity'],
      correct: 0,
      explanation:
        'السائل الساكن مفيهوش طبقات بتزحف على بعض، فمفيش مقاومة للقص. القص بيظهر بس لما السائل يتحرك (لزوجة). الضغط الهيدروستاتيكي عمودي على المستوى، ومش إجهاد قص.',
      explanationEn:
        'A fluid at rest has no layers sliding over one another, so nothing resists shear. Shear only appears once the fluid moves (viscosity). Hydrostatic pressure acts normal to the plane, not as shear.',
    },
    {
      id: 'q2',
      prompt: 'مقياس تفريغ (vacuum gauge) على خزان بيقرا 30 kPa، والضغط الجوي 100 kPa. الضغط المطلق جوه الخزان كام؟',
      promptEn:
        'A vacuum gauge connected to a chamber reads 30 kPa where the local atmospheric pressure is 100 kPa. The absolute pressure inside the chamber equals',
      options: ['130 kPa', '70 kPa', '30 kPa', '−70 kPa'],
      correct: 1,
      explanation:
        'قراية التفريغ معناها إن الضغط أقل من الجوي بمقدار القراية: p(abs) = p(atm) − p(vac) = 100 − 30 = 70 kPa. الضغط المطلق عمره ما يبقى سالب.',
      explanationEn:
        'A vacuum reading means the pressure is below atmospheric by that amount: p(abs) = p(atm) − p(vac) = 100 − 30 = 70 kPa. Absolute pressure is never negative.',
    },
    {
      id: 'q3',
      prompt: 'زيت هيدروليكي كثافته النوعية S = 0.88. كثافته ووزنه النوعي كام؟',
      promptEn:
        'If a mineral hydraulic oil has a specific gravity S = 0.88, its density and specific weight are, respectively',
      options: [
        '880 kg/m3 and 8633 N/m3',
        '88 kg/m3 and 863.3 N/m3',
        '8800 kg/m3 and 86.33 N/m3',
        '0.88 kg/m3 and 8.63 N/m3',
      ],
      correct: 0,
      explanation:
        'الكثافة = S × كثافة الماء = 0.88 × 1000 = 880 kg/m³. والوزن النوعي = ρ × g = 880 × 9.81 = 8633 N/m³. لو ضربت في 10 أو قسّمت على 10 يبقى غلط في مكان الفاصلة.',
      explanationEn:
        'Density = S × water density = 0.88 × 1000 = 880 kg/m3. Specific weight = ρ × g = 880 × 9.81 = 8633 N/m3. The wrong options are the same numbers with the decimal point moved.',
    },
    {
      id: 'q4',
      prompt: 'لما درجة حرارة الزيت تزيد من 20 لـ 70 °C، اللزوجة الحركية بتعمل إيه؟',
      promptEn:
        'When the operating temperature of hydraulic oil rises from 20 °C to 70 °C, its kinematic viscosity',
      options: [
        'increases significantly',
        'decreases, which can lead to internal leakage',
        'remains completely constant',
        'becomes equal to zero',
      ],
      correct: 1,
      explanation:
        'الزيت بيبقى أرق مع الحرارة، فاللزوجة تقل. اللزوجة القليلة معناها تسريب داخلي أكتر وفقد في الكفاءة، واللزوجة الزيادة معناها مقاومة وسخونة. عشان كده للزيت درجة تشغيل مناسبة.',
      explanationEn:
        'Oil thins as it warms, so viscosity drops. Low viscosity means more internal leakage and lost efficiency, while too high viscosity means resistance and heat. That is why oil has a design temperature range.',
    },
    {
      id: 'q5',
      prompt: 'ماسورة قطرها الداخلي اتقسم للنص (D2 = 0.5 D1) والتصرف ثابت. سرعة التصرف بقت كام؟',
      promptEn:
        'For steady flow of an incompressible liquid through a circular pipe whose internal diameter is halved (D2 = 0.5 D1), the average flow velocity V2 becomes',
      options: ['half of V1', 'twice V1', 'four times V1', 'unchanged'],
      correct: 2,
      explanation:
        'من معادلة الاستمرارية Q = A·V ثابت. المساحة بتتناسب مع مربع القطر، فلما القطر يبقى نص، المساحة تبقى الربع، والسرعة تبقى 4 أمثال عشان Q يفضل ثابت.',
      explanationEn:
        'Continuity gives Q = A·V constant. Area scales with the square of diameter, so halving the diameter quarters the area and the velocity becomes four times V1 to keep Q the same.',
    },
    {
      id: 'q6',
      prompt: 'سريان رقائقي (laminar) في خطوط الزيت بيبقى لما رقم رينولدز يكون إيه؟',
      promptEn:
        'Most hydraulic oil lines operate in the laminar flow regime, which occurs when the Reynolds number (Re = V D / ν) is',
      options: ['greater than 4000', 'between 2300 and 4000', 'less than 2300', 'equal to infinity'],
      correct: 2,
      explanation:
        'Re < 2300 رقائقي، و2300–4000 منطقة انتقال، وأكبر من 4000 مضطرب. الزيت لزوجته عالية وسرعته معقولة، فمعظم الخطوط بتفضل رقائقية.',
      explanationEn:
        'Re below 2300 is laminar, 2300 to 4000 is transitional, and above 4000 is turbulent. Oil is viscous and moves at moderate speed, so most lines stay laminar.',
    },
    {
      id: 'q7',
      prompt: 'صمام بيقول فرق ضغط 3 bar عند تصرف 20 L/min. لو التصرف بقى 40 L/min، فرق الضغط يبقى كام؟',
      promptEn:
        'A directional control valve produces a pressure drop of 3 bar at a flow rate of 20 L/min; if the flow rate doubles to 40 L/min, the new pressure drop equals',
      options: ['3 bar', '6 bar', '12 bar', '1.5 bar'],
      correct: 2,
      explanation:
        'فرق الضغط على الصمام بيتناسب مع مربع التصرف: Δp2 = Δp1 × (Q2/Q1)² = 3 × 4 = 12 bar. مضاعفة التصرف بتضاعف السرعة أربع مرات في الفقد.',
      explanationEn:
        'Pressure drop across a valve goes with the square of flow: Δp2 = Δp1 × (Q2/Q1)² = 3 × 4 = 12 bar. Doubling the flow quadruples the loss.',
    },
    {
      id: 'q8',
      prompt: 'خط خرج طلمبة إزاحية (positive displacement) اتقفل تماماً ومفيش صمام أمان. الضغط بيعمل إيه؟',
      promptEn:
        'If the outlet line of a running positive-displacement hydraulic pump is completely blocked without a relief valve, the outlet pressure',
      options: [
        'remains at zero bar',
        'drops to atmospheric pressure',
        'rises rapidly until a component ruptures',
        'equals the tank suction pressure',
      ],
      correct: 2,
      explanation:
        'الطلمبة الإزاحية بتحقن حجم ثابت في كل لفة، والسائل شبه غير قابل للانضغاط، فلو الخط اتقفل الضغط يطلع بسرعة لحد ما خرطوم أو وصلة أو سيل تنفجر. عشان كده صمام الأمان إجباري.',
      explanationEn:
        'A positive-displacement pump pushes a fixed volume per revolution and the liquid is nearly incompressible, so a blocked line makes pressure climb until a hose, fitting or seal bursts. That is why a relief valve is mandatory.',
    },
    {
      id: 'q9',
      prompt: 'مكبس هيدروليكي لمكبس ثقيل على 350–450 bar وكفاءة 85–95% ومتغير الإزاحة: أنهي نوع طلمبة؟',
      promptEn:
        'The hydraulic pump type best suited for heavy presses operating at 350-450 bar with variable displacement and the highest overall efficiency (85-95%) is the',
      options: ['external gear pump', 'centrifugal pump', 'axial piston pump', 'diaphragm pump'],
      correct: 2,
      explanation:
        'طلمبة المكابس المحورية (axial piston) هي اللي بتشتغل على ضغوط عالية جداً بإزاحة متغيرة وكفاءة عالية. الجير والريشة للضغوط المتوسطة، والطلمبات الطاردة مش بتستخدم أصلاً في الهيدروليك.',
      explanationEn:
        'The axial piston pump is the one that reaches very high pressure with variable displacement and the best efficiency. Gear and vane pumps cover medium pressure, and centrifugal pumps are not used in hydraulics at all.',
    },
    {
      id: 'q10',
      prompt: 'في النظام النيوماتيكي، وحدة FRL اللي بتيجي قبل صمامات التحكم بتعمل إيه؟',
      promptEn:
        'In a pneumatic system, the unit installed immediately upstream of control valves to filter, regulate pressure, and lubricate is the',
      options: ['FRL unit', 'relief valve', 'accumulator', 'heat exchanger'],
      correct: 0,
      explanation:
        'FRL = Filter + Regulator + Lubricator: بيفلتر الهواء من الشوائب والمية، ويظبط الضغط على القيمة المطلوبة، وبيزيّت الهواء لأجزاء الحركة. ده أشهر سؤال نيوماتيك في النماذج.',
      explanationEn:
        'FRL stands for Filter, Regulator, Lubricator: it cleans the air of dirt and water, sets the working pressure, and adds oil mist for moving parts. It is the classic pneumatics question in the models.',
    },
  ],
};
