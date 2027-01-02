/* ── قاعدة الأرقام في التطبيق كله ──────────────────────────────────────────
   كل رقم بيتكتب بأرقام إنجليزي (0-9)، وكل الفواصل والنسب بنفس الشكل في كل
   شاشة. الحاجة دي ما بتتسابش لاجتهاد كل شاشة: القاعدة بتتحقن مرة واحدة عند
   تشغيل التطبيق، فأي `toLocaleString('ar-EG')` أو `Intl.NumberFormat('ar-EG')`
   — قديم أو جديد — بيطلع أرقام إنجليزي برضه.

   كمان `scripts/check-digits.mjs` بيفشّل البناء لو رجع حرف رقم عربي في src،
   فالطريقة الوحيدة إن الرقم العربي يرجع إن حد يعدّل السكربت نفسه.

   ملاحظة: الحروف هنا مكتوبة بـ\u escapes مش حروف عربية، عشان الملف يفضل
   مقروء للقاعدة اللي هو بيحميها. */

const AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
const FA_DIGITS = '\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9';

/** بيحوّل أي أرقام عربية أو فارسية وعلاماتها لأرقام إنجليزي. */
export function toLatinDigits(value: string): string {
  return String(value ?? '')
    .replace(/[\u0660-\u0669]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/\u066A/g, '%')
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',');
}

const LATIN = { numberingSystem: 'latn' } as const;

function dateLocale(locales?: unknown): string {
  const first = Array.isArray(locales) ? String(locales[0] ?? '') : String(locales ?? '');
  if (!first) return 'ar-EG-u-nu-latn';
  if (/^ar\b|^ar-/i.test(first)) return 'ar-EG-u-nu-latn';
  return first.includes('-u-') ? first : `${first}-u-nu-latn`;
}

let installed = false;

/** بتتحقن مرة واحدة في main.tsx قبل أي رسم. */
export function installNumberRule() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  /* 1) الأرقام: أي تنسيق رقمي بيطلع إنجليزي بفواصل إنجليزي. */
  const OrigNumberFormat = Intl.NumberFormat;
  function LatinNumberFormat(
    this: unknown,
    locales?: Intl.LocalesArgument,
    options?: Intl.NumberFormatOptions
  ) {
    void locales;
    return new OrigNumberFormat('en-US', { ...(options ?? {}), ...LATIN });
  }
  LatinNumberFormat.prototype = OrigNumberFormat.prototype;
  LatinNumberFormat.supportedLocalesOf = OrigNumberFormat.supportedLocalesOf;
  Intl.NumberFormat = LatinNumberFormat as unknown as typeof Intl.NumberFormat;

  const origNumberToLocale = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function patchedNumberToLocale(
    _locales?: Intl.LocalesArgument,
    options?: Intl.NumberFormatOptions
  ) {
    return toLatinDigits(origNumberToLocale.call(this, 'en-US', { ...(options ?? {}), ...LATIN }));
  };

  const bigIntProto = BigInt.prototype as unknown as {
    toLocaleString?: (this: bigint, locales?: Intl.LocalesArgument, options?: Intl.NumberFormatOptions) => string;
  };
  const origBigIntToLocale = bigIntProto.toLocaleString;
  if (typeof origBigIntToLocale === 'function') {
    bigIntProto.toLocaleString = function patchedBigInt(
      this: bigint,
      _locales?: Intl.LocalesArgument,
      options?: Intl.NumberFormatOptions
    ) {
      return toLatinDigits(origBigIntToLocale.call(this, 'en-US', { ...(options ?? {}), ...LATIN }));
    };
  }

  /* 2) التواريخ: أسماء عربي زي ما هي، أرقام إنجليزي. */
  const OrigDateTimeFormat = Intl.DateTimeFormat;
  function LatinDateTimeFormat(
    this: unknown,
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions
  ) {
    return new OrigDateTimeFormat(dateLocale(locales), { ...(options ?? {}), ...LATIN });
  }
  LatinDateTimeFormat.prototype = OrigDateTimeFormat.prototype;
  LatinDateTimeFormat.supportedLocalesOf = OrigDateTimeFormat.supportedLocalesOf;
  Intl.DateTimeFormat = LatinDateTimeFormat as unknown as typeof Intl.DateTimeFormat;

  const dateMethods = ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'] as const;
  for (const method of dateMethods) {
    const orig = Date.prototype[method] as (
      this: Date,
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions
    ) => string;
    (Date.prototype as unknown as Record<string, unknown>)[method] = function patchedDate(
      this: Date,
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions
    ) {
      return toLatinDigits(orig.call(this, dateLocale(locales), { ...(options ?? {}), ...LATIN }));
    };
  }
}

/* القاعدة بتتحقن عند تحميل الملف نفسه، مش بس لما حد ينادي installNumberRule:
   فيه ملفات بتعمل Intl.DateTimeFormat وقت التحميل، ولو الحقن اتأخر لحظة
   بتتخلق الفورماتر بالأرقام العربي وتفضل كده. numbers.ts أول import في
   main.tsx، فالحقن بيحصل قبل أي ملف تاني. */
installNumberRule();

/* ── الدوال اللي الكود الجديد بيستخدمها ────────────────────────────────── */

/** 1,234 */
export function num(value: number, options?: Intl.NumberFormatOptions): string {
  return toLatinDigits(new Intl.NumberFormat('en-US', { ...(options ?? {}), ...LATIN }).format(value));
}

/** 74% */
export function percent(part: number, whole: number, digits = 0): string {
  if (!whole) return '0%';
  return `${num((part / whole) * 100, { maximumFractionDigits: digits })}%`;
}

/** تاريخ بأسماء عربي وأرقام إنجليزي: 3 يناير */
export function dateText(date: Date, options?: Intl.DateTimeFormatOptions): string {
  return toLatinDigits(
    new Intl.DateTimeFormat('ar-EG-u-nu-latn', options ?? { day: 'numeric', month: 'long' }).format(date)
  );
}

/** وقت بصيغة 24 ساعة: 14:05 */
export function timeText(date: Date): string {
  return toLatinDigits(
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
  );
}
