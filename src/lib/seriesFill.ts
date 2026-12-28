/* السلسلة الزمنية جاية من السيرفر بالفترات اللي فيها أحداث بس، فاختيار «٧ أيام»
   بيرسم نقطتين وبيبان كأنه يومين. هنا بنكمّل الفترات الفاضية بأصفار عشان الرسم
   يمثل الفترة كلها، من غير ما نغيّر شكل الرد من السيرفر. */

export type SeriesBucket = {
  bucket: string;
  views: number;
  visitors: number;
  sessions: number;
  single: number;
};

type Group = 'day' | 'week' | 'month';

const MAX_BUCKETS = 400; // نفس الحد اللي السيرفر بيرجعه

function bucketKey(d: Date) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function step(d: Date, group: Group) {
  const n = new Date(d.getTime());
  if (group === 'day') n.setUTCDate(n.getUTCDate() + 1);
  else if (group === 'week') n.setUTCDate(n.getUTCDate() + 7);
  else n.setUTCMonth(n.getUTCMonth() + 1);
  return n;
}

export function fillSeries(
  series: SeriesBucket[],
  from: Date | null,
  group: Group,
  now: Date = new Date()
): SeriesBucket[] {
  if (!from || !series.length) return series;

  // السيرفر بيجمّع بـ date_trunc على UTC، فالمفاتيح تواريخ UTC.
  const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  // لو بداية الفترة في نص اليوم، أول عمود بيكون يوم ناقص — بنسيبه عشان «٧ أيام»
  // تطلع ٧ أعمدة و«اليوم» يطلع عمود واحد. الأرقام الإجمالية مش بتتأثر.
  if (group === 'day' && (from.getUTCHours() || from.getUTCMinutes() || from.getUTCSeconds())) {
    start.setUTCDate(start.getUTCDate() + 1);
  }
  if (group === 'week') {
    const backToMonday = (start.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - backToMonday);
  } else if (group === 'month') {
    start.setUTCDate(1);
  }

  const known = new Map(series.map((b) => [b.bucket, b]));
  const filled: SeriesBucket[] = [];

  for (let d = start, i = 0; d.getTime() <= now.getTime() && i < MAX_BUCKETS; i++) {
    const key = bucketKey(d);
    filled.push(known.get(key) ?? { bucket: key, views: 0, visitors: 0, sessions: 0, single: 0 });
    d = step(d, group);
  }

  // أي فترة راجعة من السيرفر جوه المدى ومش في المحسوب بتتحط زي ما هي.
  // اللي قبل بداية المدى (اليوم الناقص) بتتساب بره عشان عدد الأعمدة يساوي الفترة.
  const startKey = bucketKey(start);
  const seen = new Set(filled.map((b) => b.bucket));
  for (const b of series) if (!seen.has(b.bucket) && b.bucket >= startKey) filled.push(b);

  return filled.sort((a, b) => a.bucket.localeCompare(b.bucket));
}
