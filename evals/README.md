# مجموعة اختبار حنكش

119 سؤال متخزنين في `questions.json`، وبيتشغلوا على أي نسخة من التطبيق بعد أي تعديل في القاعدة أو البرومبت.

```bash
node evals/run.mjs                                   # على الموقع المنشور
EVAL_BASE=http://localhost:3000 node evals/run.mjs   # على نسخة محلية
EVAL_LIMIT=20 node evals/run.mjs                     # أول 20 سؤال بس
EVAL_CONCURRENCY=2 node evals/run.mjs                # لو الموديل بيرجع 429
```

## أنواع الأسئلة
`direct` · `dialect` · `typo` · `ambiguous` · `two-sources` · `per-university` · `no-answer` · `recent` · `wrong-premise` · `study` · `app` · `followup`

## إزاي بنحسب
- **accuracy**: كل سؤال ليه كلمات متوقعة في الإجابة. السؤال يتحسب صح لو 60% منها ظهرت، أو لو كان سؤال «معلومة مش منشورة» والموديل رفض بشكل صادق، أو لو كان غامض والموديل سأل سؤال توضيحي واحد.
- **groundedness**: نسبة الأرقام في الإجابة اللي موجودة فعلًا في المقتطفات المسترجعة (التطبيق بيرجّع أرقام المقتطفات في `debug`).
- **source attribution**: هل الإجابة ذكرت مصدرها.
- **retrieval relevance**: هل القطعة المتوقعة للسؤال كانت ضمن المسترجع.
- **hallucination rate**: نسبة الإجابات اللي فيها رقم مش موجود في المقتطفات.
- **context retention**: دقة أسئلة المتابعة اللي بتعتمد على رسالة سابقة.
- **clarity**: طول مناسب وإجابة مفيدة من غير أعذار.
- **correct abstention**: نسبة الرفض الصحيح في أسئلة «مش منشور».
- **false refusal**: نسبة الرفض في أسئلة ليها إجابة.

الرفض الصحيح نجاح مش فشل. التفاصيل الكاملة لكل سؤال بتتكتب في `last-run.json`.
