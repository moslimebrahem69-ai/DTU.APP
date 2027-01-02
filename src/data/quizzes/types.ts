/* ── الكويزات التفاعلية: الشكل اللي بيتقرا منه المشغّل ──────────────────────
   كل سؤال اختيار من متعدد بمفتاح واحد، والشرح بالمصري بيظهر بعد الإجابة بس.
   الأسئلة اللي أصلها صورة (رموز الـ ladder والدواير المنطقية) ليها visual،
   وبتترسم SVG جوه التطبيق بدل ما تتحمّل صورة. */

export type MathNode =
  | { k: 't'; s: string }
  | { k: 'bar'; c: MathNode }
  | { k: 'row'; c: MathNode[] };

export type QuizVisual =
  | 'no-contact'
  | 'nc-contact'
  | 'coil'
  | 'logic-circuit'
  | 'ladder-flow'
  | 'scan-cycle';

export type QuizQuestion = {
  id: string;
  /* نص السؤال بالعربي، والمصطلحات التقنية بالإنجليزي زي ما هي */
  prompt: string;
  /* نص السؤال الأصلي زي ما جه في الفورم */
  promptEn: string;
  visual?: QuizVisual;
  options: string[];
  /* للاختيارات اللي أصلها صورة معادلة (سؤال الدايرة المنطقية) */
  mathOptions?: MathNode[];
  correct: number;
  explanation: string;
  /* نفس الشرح بالإنجليزي: ده اللي بيظهر في وضع الإنجليزي (الأساس)،
     والعربي بيظهر لما الطالب يفتح «ترجمة». */
  explanationEn?: string;
};

export type Quiz = {
  id: string;
  title: string;
  subtitle: string;
  course: string;
  /* id المادة في كتالوج الفرقة/القسم — منه بيتحدد الترم، مش من الاسم.
     وkind بيقول السيت ده إيه عشان يترتب في مكانه: كويز، ميد، تدريب محاضرة، فاينل. */
  courseId: string;
  kind: 'quiz' | 'midterm' | 'lecture' | 'final';
  source: string;
  /* نفس العنوان والكورس بالإنجليزي، لوضع الإنجليزي في المشغّل */
  titleEn?: string;
  subtitleEn?: string;
  courseEn?: string;
  /* درجة كل سؤال، للكويزات اللي أصلها ورقة امتحان بدرجات (الميد 20 درجة) */
  marksPerQuestion?: number;
  /* وقت الورقة لو معروف من المادة. لو مش موجود، المؤقت التدريبي بيحسب
     دقيقة لكل سؤال. */
  minutes?: number;
  /* اللغة اللي الكويز بيفتح بيها. الكويزات الجديدة بتفتح عربي، والقديمة
     بتفضل على اختيار الطالب المحفوظ. */
  defaultLang?: 'ar' | 'en';
  questions: QuizQuestion[];
};
