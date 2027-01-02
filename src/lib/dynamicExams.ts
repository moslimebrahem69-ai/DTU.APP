import { supabase } from './supabase';
import type { CourseSet, SetKind } from './examSets';

/* ── الاختبارات اللي بتتعمل من لوحة الإدارة ────────────────────────────────
   دي صفوف في جدول exams على السيرفر: كل صف فيه المادة والترم ونوع الاختبار
   (محاضرة/ميد/فاينل/كويز)، ومحتواه إما HTML مضمّن أو لينك. الصفحة الجديدة
   كانت بتقرا الاختبارات المبنية في الكود بس، فاختبارات لوحة الإدارة اختفت
   من عين الطالب وهي موجودة. الدالة دي بترجّعها بنفس شكل السيتات عشان تتحط
   تحت مادتها وترمها زي أي اختبار تاني. */

export interface DynamicExamRow {
  id: string;
  title: string;
  description: string | null;
  course_id: string;
  semester: 'first' | 'second' | string;
  exam_type: 'lecture' | 'midterm' | 'final' | 'quiz';
  lecture_number: number | null;
  question_count: number | null;
  duration_minutes: number | null;
  source_type: 'html' | 'link';
  html_code: string | null;
  exam_url: string | null;
  is_ai_generated: boolean | null;
  views_count: number | null;
  created_at?: string;
}

const KIND: Record<string, SetKind> = {
  quiz: 'quiz',
  lecture: 'lecture',
  midterm: 'midterm',
  final: 'final',
};

export function toCourseSet(row: DynamicExamRow): CourseSet {
  const chips: string[] = [];
  if (row.question_count) chips.push(`${row.question_count.toLocaleString('ar-EG')} سؤال`);
  if (row.duration_minutes) chips.push(`${row.duration_minutes.toLocaleString('ar-EG')} دقيقة`);
  if (!chips.length) chips.push(row.source_type === 'html' ? 'اختبار إلكتروني' : 'اختبار بلينك');
  return {
    id: `dyn-${row.id}`,
    kind: KIND[row.exam_type] ?? 'quiz',
    title: row.title,
    subtitle: row.description ?? '',
    chips,
    route: `/exams/embed/${row.id}`,
  };
}

/** كل اختبارات الترم لمواد الفرقة والقسم، مجموعة على معرّف المادة. */
export async function fetchDynamicExams(
  courseIds: string[],
  semester: 'first' | 'second'
): Promise<Record<string, CourseSet[]>> {
  if (!courseIds.length) return {};
  try {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .in('course_id', courseIds)
      .eq('semester', semester)
      .order('created_at', { ascending: true });
    if (error || !data) return {};
    const out: Record<string, CourseSet[]> = {};
    for (const row of data as DynamicExamRow[]) {
      const key = row.course_id;
      out[key] = out[key] ?? [];
      out[key].push(toCourseSet(row));
    }
    return out;
  } catch {
    return {};
  }
}

export async function fetchDynamicExam(id: string): Promise<DynamicExamRow | null> {
  try {
    const { data, error } = await supabase.from('exams').select('*').eq('id', id).maybeSingle();
    if (error || !data) return null;
    return data as DynamicExamRow;
  } catch {
    return null;
  }
}

export function trackExamOpen(id: string) {
  try {
    void supabase.rpc('increment_exam_views', { row_id: id });
  } catch {
    /* العدّاد مش شرط */
  }
}
