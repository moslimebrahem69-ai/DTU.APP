import type { Mock } from './types';

/* ── امتحان الهيدروليك النهائي: نموذج تفاعلي ───────────────────────────────
   الشكل من ورقة الميد اللي معاه: 10 اختيار من متعدد (درجة لكل سؤال) +
   سؤال 2 مقالي 10 درجات (3 + 3 + 4) + سؤال 3 مسألة 10 درجات (2 + 2 + 3 + 3)
   = 30 درجة في ساعة.

   المحتوى كله من مادته هو: محاضرات 1–7، شيتات 2 و3 و4، وبنك الأسئلة
   الشفوي (الجزء اللي قبل الميد والجزء اللي بعده). مفيش حاجة من كتاب برّه. */

export const HYDRAULICS_FINAL_MOCK: Mock = {
  id: 'hydraulics-final-mock-2027',
  title: 'هيدروليك، امتحان تدريبي كامل',
  titleEn: 'Hydraulics, Full Practice Exam',
  subtitle: '30 درجة · 10 اختيار + سؤالين مقاليين · زي ورقة الميد بالحرف',
  subtitleEn: '30 marks · 10 MCQ + two written questions · same shape as the midterm',
  course: 'تطبيقات الهيدروليك والنيوماتيك',
  courseEn: 'Applied Hydraulics and Pneumatics',
  courseId: 'pneumatics-hydraulics',
  marks: 30,
  minutes: 60,
  mcqTitle: 'السؤال 1 — اختيار من متعدد',
  mcqTitleEn: 'Question 1 — Multiple choice',
  drawingQuestionId: '2-c',

  mcqs: [
    {
      id: 'q1',
      promptEn:
        'A three-stage telescopic cylinder is supplied at a constant flow. The last (smallest) stage',
      prompt: 'أسطوانة تلسكوبية تلات مراحل والتصرف ثابت. المرحلة الأخيرة (أصغر مرحلة)',
      options: [
        'moves slowest and needs the lowest pressure',
        'moves fastest and needs the highest pressure',
        'moves fastest and needs the lowest pressure',
        'moves at the same speed as the first stage',
      ],
      correct: 1,
      explanationEn:
        'Speed is Q/A and pressure is F/A, so both follow the area. The smallest stage has the smallest area: the same flow fills it quickest (fastest) and the same load over a smaller area needs the highest pressure. That is why a telescopic cylinder starts slow and strong, and finishes fast and weak.',
      explanation:
        'السرعة Q/A والضغط F/A، والاتنين ماشيين مع المساحة. أصغر مرحلة عندها أصغر مساحة: نفس التصرف بيملاها أسرع (أسرع حركة)، ونفس الحمل على مساحة أصغر بيحتاج أعلى ضغط. عشان كده التلسكوبي بيبدأ بطيء وقوي، ويخلص سريع وضعيف.',
    },
    {
      id: 'q2',
      promptEn:
        'The real force of a pneumatic cylinder is taken as about 60–70 % of the theoretical force because',
      prompt: 'القوة الحقيقية للأسطوانة النيوماتيكية بتتحسب حوالي 60–70% من القوة النظرية لأن',
      options: [
        'air is incompressible',
        'part of the force is lost in friction, and part must be kept as a reserve so the cylinder does not stall',
        'the piston area is smaller than the calculated area',
        'the pressure used in the equation is the absolute pressure',
      ],
      correct: 1,
      explanationEn:
        'The theoretical force p·A assumes no losses. In practice the seal and gland friction eat part of it, and the working load is chosen well below the theoretical force so the cylinder still moves when the load rises or the pressure drops. The usual figure is a working load of about 60–70 % of the theoretical force.',
      explanation:
        'القوة النظرية p·A مفترضة مفيش فيها فقد. عملياً احتكاك الحشوات بياكل جزء، والحمل الشغّال بيتختار أقل من القوة النظرية بكتير عشان الأسطوانة تفضل ماشية لو الحمل زاد أو الضغط قل. الرقم المتعارف عليه إن الحمل الشغّال حوالي 60–70% من القوة النظرية.',
    },
    {
      id: 'q3',
      promptEn:
        'A poppet valve is preferred to a spool valve in a circuit where a load must be held without creep because',
      prompt:
        'صمام البوبيت (poppet) بيفضّل على صمام البكرة (spool) في دايرة محتاجة تمسك الحمل من غير زحف لأن',
      options: [
        'it is cheaper to make',
        'its seat closes metal to metal and seals tight, so there is no internal leakage',
        'it has more positions than a spool valve',
        'it can only be operated by a solenoid',
      ],
      correct: 1,
      explanationEn:
        'A spool valve works on a clearance fit: oil always leaks past the lands, so a load held on a spool valve slowly creeps down. A poppet closes on a seat, metal to metal, and shuts the line completely. That is why load-holding valves (check, pilot-operated check, counterbalance) are poppet type.',
      explanation:
        'صمام البكرة شغال بخلوص: الزيت دايماً بيتسرب من جنب البكرة، فالحمل الممسوك بيه بيزحف لتحت ببطء. البوبيت بيقفل على قعده معدن على معدن وبيقفل الخط خالص. عشان كده صمامات مسك الحمل (check، pilot-operated check، counterbalance) كلها من نوع البوبيت.',
    },
    {
      id: 'q4',
      promptEn: 'In a 4/3 directional control valve with a tandem centre, the neutral position',
      prompt: 'في صمام تحكم في الاتجاه 4/3 بمركز tandem، وضع الحياد',
      options: [
        'blocks P, A and B together',
        'connects the pump P to the tank T, while A and B are blocked',
        'connects all four ports P, T, A and B to the tank',
        'connects A and B to the tank while P is blocked',
      ],
      correct: 1,
      explanationEn:
        'Tandem means the pump is unloaded to the tank (P→T) while the two cylinder lines are held shut (A and B blocked). The pump therefore works against almost no pressure while the cylinder stays locked. Open centre sends P, A and B all to the tank; closed blocks everything; float blocks P and connects A and B to the tank.',
      explanation:
        'الـtandem معناه إن المضخة بتتفرّغ على التانك (P→T) وخطين الأسطوانة مقفولين (A و B مقفولين). يعني المضخة شغالة على ضغط صفر تقريباً والأسطوانة واقفة مقفولة. الـopen centre بيودّي P و A و B على التانك، والـclosed بيقفل كل حاجة، والـfloat بيقفل P وبيوصل A و B بالتانك.',
    },
    {
      id: 'q5',
      promptEn:
        'A cylinder reaches the end of its stroke and stops, but the pump keeps delivering full flow. The pressure is limited by',
      prompt:
        'الأسطوانة وصلت لآخر المشوار ووقفت، والمضخة لسه بتضخ التصرف كامل. الضغط بيتحدد بـ',
      options: [
        'the suction strainer',
        'the relief valve, which opens at its set pressure and passes the flow to the tank',
        'the check valve in the line',
        'the flow control valve',
      ],
      correct: 1,
      explanationEn:
        'A positive displacement pump always delivers, so when the actuator stops the oil has nowhere to go and the pressure climbs until something gives. The relief valve is the path that opens at its setting and dumps the flow to the tank, holding the pressure there. Without it, a hose or seal fails.',
      explanation:
        'المضخة الإزاحية دايماً بتضخ، فلما المشغل يقف الزيت ملقاش فين يروح والضغط بيطلع لحد ما حاجة تضرب. صمام الأمان (relief) هو المسار اللي بيفتح عند الضغط المضبوط عليه ويصبّ التصرف على التانك، فالضغط يثبت عنده. من غيره خرطوم أو حشوة بتضرب.',
    },
    {
      id: 'q6',
      promptEn: 'A sequence valve in an A-then-B circuit must be set',
      prompt: 'صمام التسلسل (sequence) في دايرة A وبعدين B لازم يتضبط',
      options: [
        'below the pressure the first cylinder needs',
        'above the pressure the first cylinder needs, and below the relief valve setting',
        'exactly equal to the relief valve setting',
        'at the maximum pressure the pump can give',
      ],
      correct: 1,
      explanationEn:
        'The sequence valve must stay shut while cylinder A is working, so its setting is above A\'s working pressure; and it must open before the relief valve does, otherwise the oil would go over the relief and B would never move. Hence: A pressure < sequence setting < relief setting.',
      explanation:
        'صمام التسلسل لازم يفضل مقفول والأسطوانة A شغالة، فضبطه أعلى من ضغط شغل A؛ ولازم يفتح قبل صمام الأمان، وإلا الزيت هيروح على الـrelief و B مش هتتحرك أبداً. يعني: ضغط A < ضبط التسلسل < ضبط الأمان.',
    },
    {
      id: 'q7',
      promptEn: 'The safety rule for a bladder accumulator is that',
      prompt: 'قاعدة الأمان في الأكيوميوليتور (accumulator) الغشائي إن',
      options: [
        'it must be mounted horizontally',
        'it is precharged with oil, not with gas',
        'the oil side must be discharged to zero pressure before any work on it, and the gas side is never opened',
        'it must be fitted above the pump',
      ],
      correct: 2,
      explanationEn:
        'The accumulator stores energy: a charged gas bladder keeps pressure on the oil even with the pump stopped. Before touching it, the oil side is drained to zero and the pressure gauge checked. The gas side is filled only with nitrogen, never oxygen or air, and is never opened. Ignoring this is how people get hurt.',
      explanation:
        'الأكيوميوليتور مخزّن طاقة: الغاز المشحون بيفضل ضاغط على الزيت حتى والمضخة واقفة. قبل أي شغل عليه، جهة الزيت بتتفرّغ لصفر ويتراجع على الجيج. جهة الغاز بتتملى نيتروجين بس، مش أكسجين ولا هوا، وعمرها ما بتتفتح. اللي بيتجاهل ده هو اللي بيتصاب.',
    },
    {
      id: 'q8',
      promptEn: 'In an FRL unit the air passes through the three elements in the order',
      prompt: 'في وحدة الـFRL الهوا بيعدّي على التلات عناصر بالترتيب',
      options: [
        'lubricator, filter, regulator',
        'filter, regulator, lubricator',
        'regulator, filter, lubricator',
        'filter, lubricator, regulator',
      ],
      correct: 1,
      explanationEn:
        'Filter first: dirt and water are removed before anything else, because dirt would damage the regulator and the lubricator. Then the regulator sets the working pressure. The lubricator is last, so the oil mist goes straight to the components instead of being trapped in the filter.',
      explanation:
        'الفلتر الأول: التراب والمية بيتشالوا قبل أي حاجة، لأن التراب بيبوّظ المنظّم والمزيّت. بعد كده المنظّم بيحدد ضغط الشغل. المزيّت آخر واحد عشان رزاز الزيت يروح على المكونات على طول بدل ما يتجمّع في الفلتر.',
    },
    {
      id: 'q9',
      promptEn: 'The air dryer that reaches the lowest dew point is',
      prompt: 'مجفّف الهوا اللي بيوصل لأقل نقطة ندى (dew point) هو',
      options: [
        'the aftercooler',
        'the refrigerated dryer',
        'the deliquescent dryer',
        'the desiccant (adsorption) dryer',
      ],
      correct: 3,
      explanationEn:
        'The aftercooler only takes the heat out and condenses some water. A refrigerated dryer cools the air to about 2–5 °C, giving a dew point around there. A desiccant dryer adsorbs the moisture on a drying agent and reaches dew points far below zero, which is why it is used where the air must be really dry (instrument air, outdoor lines in winter).',
      explanation:
        'الـaftercooler بيشيل الحرارة وبيتكثّف شوية مية بس. المجفّف التبريدي بيبرّد الهوا لحوالي 2–5 °م، فنقطة الندى حوالين الرقم ده. المجفّف بالديسيكانت (adsorption) بيمتص الرطوبة على مادة مجففة وبيوصل لنقطة ندى تحت الصفر بكتير، عشان كده بيتستخدم لما الهوا لازم يبقى ناشف جداً (هوا الأجهزة، وخطوط بره في الشتا).',
    },
    {
      id: 'q10',
      promptEn: 'In a hydraulic system, the pressure is created by',
      prompt: 'في النظام الهيدروليكي، الضغط بيتكوّن بـ',
      options: [
        'the pump alone, even with its outlet open',
        'the resistance of the load to the flow the pump delivers',
        'the tank breather cap',
        'the speed of the electric motor',
      ],
      correct: 1,
      explanationEn:
        'A pump produces flow, not pressure. With the outlet open to the tank the pump delivers its full flow at almost no pressure. Pressure appears only when that flow meets resistance, and it rises until the load moves or the relief valve opens. The pump\'s job is to keep the flow coming.',
      explanation:
        'المضخة بتنتج تصرف، مش ضغط. لو المخرج مفتوح على التانك، المضخة بتضخ تصرفها كامل تقريباً بضغط صفر. الضغط بيظهر لما التصرف ده يلاقي مقاومة، وبيفضل يطلع لحد ما الحمل يتحرك أو صمام الأمان يفتح. شغل المضخة إنها تفضل تدّي تصرف.',
    },
  ],

  questions: [
    {
      id: 'q2',
      titleEn: 'Question 2 — Short answers',
      title: 'السؤال 2 — إجابات قصيرة',
      marks: 10,
      parts: [
        {
          id: '2-a',
          marks: 3,
          promptEn:
            'Why does a double-acting cylinder retract faster but with less force than it extends at the same pump pressure and flow? Write the speed ratio, and say what happens to the speed and the force of each direction if the rod is made thicker.',
          prompt:
            'ليه الأسطوانة مزدوجة المفعول بترجع أسرع وبقوة أقل من وهي طالعة، وبنفس ضغط وتصرف المضخة؟ اكتب نسبة السرعة، وقول بيحصل إيه لسرعة وقوة كل اتجاه لو الذراع اتخنّت.',
          modelEn: [
            'Extension: the oil enters the cap side and acts on the full piston area A = πD²/4.',
            'Retraction: the oil enters the rod side and acts on the annular area A − a = π(D² − d²)/4, which is smaller because the rod takes up part of the piston.',
            'Speed comes from v = Q/A: with the same flow on a smaller area the piston moves faster, so retraction is faster.',
            'Force comes from F = p·A: with the same pressure on a smaller area the force is smaller, so retraction pushes less.',
            'Speed ratio = A/(A − a) = D²/(D² − d²), always greater than 1; retraction is faster by exactly this factor.',
            'Thicker rod: a rises, so A − a falls. Retraction gets even faster and even weaker; extension speed and force do not change, because A does not change.',
          ],
          model: [
            'في الطلوع: الزيت بيدخل جهة الغطاء وبيأثر على مساحة الكباس كاملة A = πD²/4.',
            'في الرجوع: الزيت بيدخل جهة الذراع وبيأثر على المساحة الحلقية A − a = π(D² − d²)/4، وهي أصغر لأن الذراع واخد جزء من الكباس.',
            'السرعة من v = Q/A: نفس التصرف على مساحة أصغر = حركة أسرع، فالرجوع أسرع.',
            'القوة من F = p·A: نفس الضغط على مساحة أصغر = قوة أقل، فالرجوع بيشيل أقل.',
            'نسبة السرعة = A/(A − a) = D²/(D² − d²)، ودايماً أكبر من 1؛ الرجوع أسرع بنفس النسبة دي بالظبط.',
            'لو الذراع اتخنّت: a بتزيد، فـ A − a بتقل. الرجوع يبقى أسرع وأضعف أكتر، والطلوع سرعته وقوته ما بيتغيروش لأن A ما اتغيرتش.',
          ],
          rubricEn:
            '1 mark for the two areas and why retraction acts on the smaller one · 1 mark for speed from Q/A and force from p·A · 1 mark for the ratio and the thicker-rod effect.',
          rubric:
            'درجة للمساحتين وليه الرجوع بيشتغل على الأصغر · درجة للسرعة من Q/A والقوة من p·A · درجة للنسبة وتأثير تخنين الذراع.',
        },
        {
          id: '2-b',
          marks: 3,
          promptEn:
            'Explain the difference between direct and indirect control of a pneumatic cylinder, and give one case where indirect control is necessary.',
          prompt:
            'اشرح الفرق بين التحكم المباشر والتحكم غير المباشر في أسطوانة نيوماتيكية، وادّي حالة واحدة التحكم غير المباشر فيها ضروري.',
          modelEn: [
            'Direct control: the valve that feeds the cylinder is operated by hand or foot directly (a 3/2 or 5/2 valve with a lever or pedal), and it sits at the cylinder. Air goes from that valve straight into the cylinder.',
            'Indirect control: a small signal valve (pushbutton, limit switch, small 3/2 valve) sends a pilot signal to a larger power valve, and the power valve feeds the cylinder. The control line is separate from the power line.',
            'Why indirect: the power valve needs a force a hand button cannot give (large valve, high flow); or the cylinder is far from the operator and long power lines would be slow and wasteful; or several signals must be combined (AND / OR logic, two-hand safety control); or the control point must be small and cheap at the panel while the power valve stays near the cylinder.',
          ],
          model: [
            'التحكم المباشر: الصمام اللي بيغذّي الأسطوانة بيتشغّل بالإيد أو الرجل على طول (صمام 3/2 أو 5/2 بذراع أو بدّال)، وبيبقى عند الأسطوانة. الهوا بيمشي من الصمام ده على الأسطوانة مباشرة.',
            'التحكم غير المباشر: صمام إشارة صغير (زرار، ليمت سويتش، 3/2 صغير) بيبعت إشارة بايلوت لصمام قدرة أكبر، وصمام القدرة هو اللي بيغذّي الأسطوانة. خط التحكم منفصل عن خط القدرة.',
            'ليه غير مباشر: صمام القدرة محتاج قوة زرار الإيد ما يقدرش يدّيها (صمام كبير، تصرف عالي)؛ أو الأسطوانة بعيدة عن المشغّل وخطوط القدرة الطويلة هتبقى بطيئة ومهدرة؛ أو محتاج تجميع أكتر من إشارة (منطق AND / OR، تحكم أمان بإيدين)؛ أو نقطة التحكم لازم تبقى صغيرة ورخيصة على اللوحة وصمام القدرة يفضل عند الأسطوانة.',
          ],
          rubricEn:
            '1 mark for direct control · 1 mark for indirect control with the pilot stage · 1 mark for a valid case where indirect control is necessary.',
          rubric:
            'درجة للتحكم المباشر · درجة للتحكم غير المباشر مع مرحلة البايلوت · درجة لحالة صحيحة يكون فيها غير المباشر ضروري.',
        },
        {
          id: '2-c',
          marks: 4,
          promptEn:
            'The drawing below is a speed-control circuit for a double-acting cylinder. Name components 1 to 6, state the function of each in one line, then explain what happens when the valve is shifted to extend the cylinder and why the exhaust is throttled instead of the supply.',
          prompt:
            'الرسمة اللي تحت دايرة تحكم في السرعة لأسطوانة مزدوجة المفعول. سمّي المكونات من 1 لـ 6، وقول وظيفة كل واحد في سطر، وبعدين اشرح بيحصل إيه لما الصمام يتنقل عشان الأسطوانة تطلع، وليه بيتخنق العادم مش التغذية.',
          modelEn: [
            '1 — Reservoir (tank): holds the oil, lets it settle and gives up its heat.',
            '2 — Pump with its electric motor: gives the flow; the motor drives it. It makes flow, not pressure.',
            '3 — Pressure relief valve, on a branch off the pressure line and closed at rest: opens at its set pressure and returns the surplus oil to the tank, so the system pressure cannot exceed the setting.',
            '4 — 4/3 directional control valve (lever operated, spring return): sends the pump flow to the cap side or the rod side, and returns the other side to the tank.',
            '5 — One-way flow control valve (throttle with a parallel check valve), fitted on the exhaust line from the rod end: throttles the oil leaving the cylinder and lets it pass freely when it flows the other way.',
            '6 — Double-acting hydraulic cylinder: converts the pressure into force and motion, both ways.',
            'To extend: the valve is shifted so P→A and B→T. Oil enters the cap side and pushes the piston out; the oil leaving the rod side passes through the one-way flow control valve, which throttles it.',
            'Because the exhaust is throttled, the flow out of the cylinder is limited, so the piston speed is limited; the pump keeps its full pressure and the surplus goes over the relief valve. Meter-out is chosen because the oil is trapped on the exhaust side, so a load that pushes the cylinder cannot run away, and the movement stays smooth and controlled.',
          ],
          model: [
            '1 — الخزان (التانك): بيحتفظ بالزيت، وبيسمح له يستقر ويبرد.',
            '2 — المضخة مع الموتور الكهربائي: هي اللي بتدّي التصرف، والموتور بيشغّلها. المضخة بتنتج تصرف مش ضغط.',
            '3 — صمام الأمان (relief) مركّب على فرع من خط الضغط، ومقفول في الوضع العادي: بيفتح عند الضغط المضبوط عليه ويرجّع الزيت الزيادة على التانك، فضغط النظام ما يزيدش عن الضبط.',
            '4 — صمام تحكم في الاتجاه 4/3 (بذراع، وترجيع بسوسته): بيودّي تصرف المضخة لجهة الغطاء أو جهة الذراع، ويرجّع الجهة التانية على التانك.',
            '5 — صمام تحكم في التصرف باتجاه واحد (خانق مع صمام لا رجوع على التوازي)، مركّب على خط العادم من جهة الذراع: بيخنق الزيت الخارج من الأسطوانة وبيسمح له يعدّي حر في الاتجاه التاني.',
            '6 — أسطوانة هيدروليكية مزدوجة المفعول: بتحوّل الضغط لقوة وحركة في الاتجاهين.',
            'عشان تطلع: الصمام بيتنقل بحيث P→A و B→T. الزيت بيدخل جهة الغطاء وبيزق الكباس لبرّه، والزيت الخارج من جهة الذراع بيعدّي على صمام التحكم في التصرف اللي بيخنقه.',
            'بسبب خنق العادم، التصرف الخارج من الأسطوانة بيتحدد، فسرعة الكباس بتتحدد؛ والمضخة بتفضل على ضغطها الكامل والزيادة بتروح على صمام الأمان. والـmeter-out بيتختار لأن الزيت محبوس في جهة العادم، فأي حمل بيزق الأسطوانة ما يقدرش يجري بيها، والحركة تفضل ناعمة ومضبوطة.',
          ],
          figure: 'meter-out-circuit',
          rubricEn:
            '2 marks for the six components (about a third of a mark each) · 1 mark for the extension path P→A and B→T · 1 mark for why the exhaust is throttled and why meter-out is chosen.',
          rubric:
            'درجتين للمكونات الستة (حوالي ثلث درجة لكل واحد) · درجة لمسار الطلوع P→A و B→T · درجة لخنق العادم وليه اتختار الـmeter-out.',
        },
      ],
    },
    {
      id: 'q3',
      titleEn: 'Question 3 — Calculation',
      title: 'السؤال 3 — مسألة',
      marks: 10,
      parts: [
        {
          id: '3-a',
          marks: 2,
          promptEn:
            'A double-acting hydraulic cylinder has a bore of 100 mm and a piston rod of 56 mm. The pump supplies 45 L/min at 140 bar, and the pressure on the return side is negligible. Find the extension speed in m/min.',
          prompt:
            'أسطوانة هيدروليكية مزدوجة المفعول قطرها الداخلي 100 مم وقطر ذراعها 56 مم. المضخة بتدّي 45 لتر/دقيقة عند 140 بار، والضغط في جهة الرجوع مهمل. احسب سرعة الطلوع بالمتر/دقيقة.',
          modelEn: [
            'Piston area A = πD²/4 = π(0.100)²/4 = 7.854 × 10⁻³ m² = 78.54 cm².',
            'v(ext) = Q/A = (45 × 10⁻³ m³/min) / (7.854 × 10⁻³ m²) = 5.73 m/min.',
          ],
          model: [
            'مساحة الكباس A = πD²/4 = π(0.100)²/4 = 7.854 × 10⁻³ م² = 78.54 سم².',
            'سرعة الطلوع v = Q/A = (45 × 10⁻³ م³/دقيقة) ÷ (7.854 × 10⁻³ م²) = 5.73 م/دقيقة.',
          ],
          rubricEn: '1 mark for the area with the unit conversion · 1 mark for the speed.',
          rubric: 'درجة للمساحة مع تحويل الوحدات · درجة للسرعة.',
        },
        {
          id: '3-b',
          marks: 2,
          promptEn: 'For the same cylinder and pump, find the retraction speed in m/min.',
          prompt: 'لنفس الأسطوانة والمضخة، احسب سرعة الرجوع بالمتر/دقيقة.',
          modelEn: [
            'Rod area a = πd²/4 = π(0.056)²/4 = 2.463 × 10⁻³ m² = 24.63 cm².',
            'Annular area A − a = 78.54 − 24.63 = 53.91 cm² = 5.391 × 10⁻³ m².',
            'v(ret) = Q/(A − a) = (45 × 10⁻³) / (5.391 × 10⁻³) = 8.35 m/min. Retraction is 1.46 times faster.',
          ],
          model: [
            'مساحة الذراع a = πd²/4 = π(0.056)²/4 = 2.463 × 10⁻³ م² = 24.63 سم².',
            'المساحة الحلقية A − a = 78.54 − 24.63 = 53.91 سم² = 5.391 × 10⁻³ م².',
            'سرعة الرجوع v = Q/(A − a) = (45 × 10⁻³) ÷ (5.391 × 10⁻³) = 8.35 م/دقيقة، يعني الرجوع أسرع 1.46 مرة.',
          ],
          rubricEn: '1 mark for the annular area · 1 mark for the speed.',
          rubric: 'درجة للمساحة الحلقية · درجة للسرعة.',
        },
        {
          id: '3-c',
          marks: 3,
          promptEn:
            'Find the extension force and the retraction force in kN at 140 bar, and the flow of oil returning to the tank during extension in L/min.',
          prompt:
            'احسب قوة الطلوع وقوة الرجوع بالكيلونيوتن عند 140 بار، وتصرف الزيت الراجع للتانك أثناء الطلوع باللتر/دقيقة.',
          modelEn: [
            'F(ext) = p·A = (140 × 10⁵) × (7.854 × 10⁻³) = 109,956 N ≈ 110.0 kN.',
            'F(ret) = p·(A − a) = (140 × 10⁵) × (5.391 × 10⁻³) = 75,474 N ≈ 75.5 kN.',
            'Return flow during extension q = (A − a) × v(ext) = 5.391 × 10⁻³ × 5.73 = 0.0309 m³/min ≈ 30.9 L/min. It is less than the 45 L/min supplied, because the rod takes up part of the piston.',
          ],
          model: [
            'قوة الطلوع F = p·A = (140 × 10⁵) × (7.854 × 10⁻³) = 109,956 نيوتن ≈ 110.0 كيلونيوتن.',
            'قوة الرجوع F = p·(A − a) = (140 × 10⁵) × (5.391 × 10⁻³) = 75,474 نيوتن ≈ 75.5 كيلونيوتن.',
            'التصرف الراجع أثناء الطلوع q = (A − a) × v = 5.391 × 10⁻³ × 5.73 = 0.0309 م³/دقيقة ≈ 30.9 لتر/دقيقة، أقل من الـ45 لتر/دقيقة الداخلة لأن الذراع واخد جزء من الكباس.',
          ],
          rubricEn: '1 mark for each force · 1 mark for the return flow with the reason it is smaller.',
          rubric: 'درجة لكل قوة · درجة للتصرف الراجع مع سبب إنه أقل.',
        },
        {
          id: '3-d',
          marks: 3,
          promptEn:
            'When fully extended the rod has a free length of 1.2 m. Taking K = 1 and E = 200 GPa, check the rod against buckling for a required safety factor of 3. State whether it is safe.',
          prompt:
            'والأسطوانة مفرودة لآخرها، الطول الحر للذراع 1.2 متر. خد K = 1 و E = 200 جيجا باسكال، واتأكد إن الذراع آمن ضد الانبعاج بمعامل أمان مطلوب 3. وقول آمن ولا لأ.',
          modelEn: [
            'I = πd⁴/64 = π(0.056)⁴/64 = 4.827 × 10⁻⁷ m⁴.',
            'Euler load F(cr) = π²EI/(KL)² = (π² × 200 × 10⁹ × 4.827 × 10⁻⁷) / (1 × 1.2)² = 661,700 N ≈ 661.7 kN.',
            'Safe load = F(cr)/S.F. = 661.7/3 = 220.6 kN. The extension force is 110.0 kN, which is below 220.6 kN, so the rod is safe; the actual factor of safety is 661.7/110.0 ≈ 6.0, twice what is required.',
          ],
          model: [
            'عزم القصور الذاتي I = πd⁴/64 = π(0.056)⁴/64 = 4.827 × 10⁻⁷ م⁴.',
            'حمل أويلر F(cr) = π²EI/(KL)² = (π² × 200 × 10⁹ × 4.827 × 10⁻⁷) ÷ (1 × 1.2)² = 661,700 نيوتن ≈ 661.7 كيلونيوتن.',
            'الحمل الآمن = F(cr) ÷ معامل الأمان = 661.7 ÷ 3 = 220.6 كيلونيوتن. وقوة الطلوع 110.0 كيلونيوتن، أقل من 220.6، فالذراع آمن؛ ومعامل الأمان الفعلي 661.7 ÷ 110.0 ≈ 6.0، يعني ضعف المطلوب.',
          ],
          rubricEn: '1 mark for I · 1 mark for the Euler load · 1 mark for the safe load and the verdict.',
          rubric: 'درجة لـ I · درجة لحمل أويلر · درجة للحمل الآمن والحكم.',
        },
      ],
    },
  ],
};
