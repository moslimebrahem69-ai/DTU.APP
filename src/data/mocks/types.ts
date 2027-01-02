/* ── الامتحان التدريبي التفاعلي ────────────────────────────────────────────
   نفس ورقة الدكتور بالحرف: عشر اختيار من متعدد بدرجة لكل سؤال، وبعدهم
   سؤالين كل واحد عشر درجات. سؤال 2 مقالي بأجزاء (3 + 3 + 4)، وسؤال 3
   مسألة حسابية بأربع أجزاء (2 + 2 + 3 + 3) = 30 درجة.

   الفرق عن الكويز العادي إن هنا في أجزاء مكتوبة: الطالب يكتب إجابته،
   ونموذج الإجابة ما يفتحش غير لما يكون كتب حاجة، وبعدها هو اللي يدرّج
   نفسه من نموذج الإجابة. الاختيار من متعدد بيتصحح لوحده. */

export type MockMcq = {
  id: string;
  /* نص السؤال بالإنجليزي: ده الأصل، والورقة إنجليزي */
  promptEn: string;
  prompt: string;
  options: string[];
  correct: number;
  explanationEn: string;
  explanation: string;
};

export type MockPart = {
  /* '2-a' و '3-b' … */
  id: string;
  marks: number;
  promptEn: string;
  prompt: string;
  /* نموذج الإجابة: سطر لكل نقطة، والدرجة بتتوزع على النقط */
  modelEn: string[];
  model: string[];
  /* رسمة أو جدول بيتفتح مع نموذج الإجابة */
  figure?: 'meter-out-circuit';
  /* نص تحت النموذج: التنقيط أو الملاحظة */
  rubricEn?: string;
  rubric?: string;
};

export type MockQuestion = {
  id: string;
  titleEn: string;
  title: string;
  marks: number;
  parts: MockPart[];
};

export type Mock = {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  course: string;
  courseEn: string;
  /* id المادة في كتالوج الفرقة/القسم — منه بيتحدد الترم. */
  courseId: string;
  /* إجمالي درجات الورقة ووقتها */
  marks: number;
  minutes: number;
  /* سؤال 1: الاختيار من متعدد */
  mcqTitle: string;
  mcqTitleEn: string;
  mcqs: MockMcq[];
  /* سؤال 2 وسؤال 3 */
  questions: MockQuestion[];
  /* رسمة سؤال الرسم: بتظهر في السؤال نفسه بأرقام، وفي النموذج بأسماء */
  drawingQuestionId: string;
};
