// بيانات الطالب — أول حاجة المنصة بتسألها، وكل صفحة بعد كده بتقرأ منها.
// مفيش باك إند في المشروع، فالتخزين محلي في المتصفح بمخطط مرقّم (v) عشان
// أي تغيير في الشكل يبقى له ترحيل واضح بدل ما بيانات الطالب تضيع.

import { collegeData, type Department, type Year } from '../data/collegeData';

export const PROFILE_KEY = 'dtu-student-profile-v1';
export const PROFILE_VERSION = 1;

/** أرقام السكاشن الحقيقية في جدول الكلية (1 - 13). */
export const SECTION_NUMBERS = Array.from({ length: 13 }, (_, i) => i + 1);

export const MIN_NAME_WORDS = 3;

export interface StudentProfile {
  /** نسخة المخطط — تترقّى في migrate() */
  v: number;
  fullName: string;
  yearId: string;
  deptId: string;
  section: number;
  savedAt: string;
  /** ذكر/أنثى — مش موجود = بنكلمه بصيغة المذكر زي باقي نصوص التطبيق */
  gender?: 'male' | 'female' | null;
}

export function nameWords(fullName: string): string[] {
  return fullName
    .trim()
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 2);
}

export function isValidName(fullName: string): boolean {
  return nameWords(fullName).length >= MIN_NAME_WORDS;
}

export function firstName(fullName: string): string {
  return nameWords(fullName)[0] ?? '';
}

export function findYear(yearId: string | null | undefined): Year | null {
  if (!yearId) return null;
  return collegeData.find((year) => year.id === yearId) ?? null;
}

export function findDept(yearId: string | null | undefined, deptId: string | null | undefined): Department | null {
  const year = findYear(yearId);
  if (!year || !deptId) return null;
  return year.departments.find((dept) => dept.id === deptId) ?? null;
}

/** الأقسام اللي فيها مواد فعلاً — الباقي معروض في صفحة الكلية كـ«قريباً». */
export function departmentsFor(yearId: string | null | undefined): Department[] {
  const year = findYear(yearId);
  return year ? year.departments.filter((dept) => dept.enabled) : [];
}

export function yearsWithContent(): Year[] {
  return collegeData.filter((year) => year.enabled && year.departments.some((dept) => dept.enabled));
}

/** رسالة الخطأ الوحيدة المعروضة، أو null لو البيانات كاملة. */
export function validateProfile(profile: Partial<StudentProfile> | null | undefined): string | null {
  if (!profile) return 'البيانات ناقصة';
  if (!isValidName(profile.fullName ?? '')) return 'اكتب الاسم الثلاثي كامل';
  if (!findYear(profile.yearId)) return 'اختر الفرقة';
  const dept = findDept(profile.yearId, profile.deptId);
  if (!dept || !dept.enabled) return 'اختر القسم';
  if (!SECTION_NUMBERS.includes(Number(profile.section))) return 'اختر السكشن';
  return null;
}

/** يرجّع بيانات صالحة أو null — أي حاجة مش مفهومة بترجّع الطالب للـonboarding. */
function migrate(raw: unknown): StudentProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Record<string, unknown>;
  const version = Number(source.v ?? 0);

  // نسخة أحدث من اللي التطبيق فاهمها: منلمسش البيانات، منعرضش الـgate كأنها ضايعة.
  if (version > PROFILE_VERSION) return null;

  // v1 هي النسخة الحالية. v0 = مفاتيح قديمة، بتترحّل في fromLegacyKeys.
  const candidate: StudentProfile = {
    v: PROFILE_VERSION,
    fullName: String(source.fullName ?? '').trim(),
    yearId: String(source.yearId ?? ''),
    deptId: String(source.deptId ?? ''),
    section: Number(source.section ?? 0),
    savedAt: String(source.savedAt ?? new Date().toISOString()),
  };

  return validateProfile(candidate) ? null : candidate;
}

/** الترحيل من v0: الاسم والسنة والسكشن كانوا متفرقين في 3 مفاتيح ومفيش قسم. */
function fromLegacyKeys(): StudentProfile | null {
  try {
    const fullName = localStorage.getItem('dtu-student-name') ?? '';
    const yearId = localStorage.getItem('dtu-student-year') ?? '';
    const section = Number(localStorage.getItem('dtu-student-section') ?? 0);
    if (!fullName || !yearId || !section) return null;

    // من غير ما نختار القسم بالنيابة عن الطالب: نرحّل بس لو الفرقة فيها قسم واحد متاح.
    const departments = departmentsFor(yearId);
    if (departments.length !== 1) return null;

    return migrate({
      v: 1,
      fullName,
      yearId,
      deptId: departments[0].id,
      section,
      savedAt: new Date().toISOString(),
    });
  } catch {
    return null;
  }
}

export function loadProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    /* بيانات بايظة = طالب جديد */
  }

  const legacy = fromLegacyKeys();
  if (legacy) writeProfile(legacy);
  return legacy;
}

function writeProfile(profile: StudentProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* التخزين مقفول (private mode) — التطبيق يكمل بالحالة في الذاكرة */
  }
}

export function saveProfile(profile: StudentProfile): StudentProfile {
  const saved: StudentProfile = {
    ...profile,
    fullName: nameWords(profile.fullName).join(' '),
    v: PROFILE_VERSION,
    savedAt: new Date().toISOString(),
  };
  writeProfile(saved);

  // منسيبش المفاتيح القديمة تتعارض مع البيانات الجديدة.
  try {
    localStorage.removeItem('dtu-student-name');
    localStorage.setItem('dtu-student-year', saved.yearId);
    localStorage.setItem('dtu-student-section', String(saved.section));
  } catch {
    /* ignore */
  }
  return saved;
}

export function clearProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* ignore */
  }
}

export function describeProfile(profile: StudentProfile | null): string {
  if (!profile) return '';
  const year = findYear(profile.yearId);
  const dept = findDept(profile.yearId, profile.deptId);
  return [year?.name, dept?.name, `سكشن ${profile.section}`].filter(Boolean).join(' · ');
}
