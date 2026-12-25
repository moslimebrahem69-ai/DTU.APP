import { createClient } from '@supabase/supabase-js';

/* ── مشروعي: مشاريع الطالب ومكوناتها ومهامها ──────────────────────────────
   الجداول في Supabase: projects / project_parts / project_tasks.
   لحد ما سكربت docs/sql/projects.sql يتنفّذ، القراءة بترجع missing=true
   والواجهة بتقول الكلام ده بهدوء بدل ما ترمي error.

   الصلاحيات: كل صف مربوط بـ student_key، والمفتاح بيتولّد في المتصفح أول مرة
   وبيتبعت مع كل طلب في هيدر x-student-key (نفس فكرة ملف الطالب المحلي). */

const PHONE_STORAGE = 'dtu-projects-phone-v1';

/* ── رقم الموبايل هو الهوية ────────────────────────────────────────────────
   مفيش إيميل ولا باسورد ولا كود تحقق: الطالب بيدخل رقمه مرة واحدة، بيتخزن
   في المتصفح، وبيتبعت في هيدر x-student-key. اللي يعرف الرقم بيشوف مشاريع
   صاحبه — ده متفق عليه. */

const AR_DIGITS_PHONE = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS_PHONE = '۰۱۲۳۴۵۶۷۸۹';

function latinDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS_PHONE.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS_PHONE.indexOf(d)));
}

/** أي شكل مصري مقبول → «+201012345678»، أو رسالة عربية لو الرقم مش موبايل مصري. */
export function normalizeEgyptPhone(input: string): { value: string | null; error: string | null } {
  const raw = latinDigits(input).replace(/[\s\-()]/g, '').trim();
  if (!raw) return { value: null, error: 'اكتب رقم الموبايل' };

  let digits = raw;
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('20')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.slice(1);

  if (!/^1[0125]\d{8}$/.test(digits)) {
    return { value: null, error: 'اكتب رقم موبايل مصري صحيح، زي ٠١٠١٢٣٤٥٦٧٨' };
  }
  return { value: `+20${digits}`, error: null };
}

/** الرقم المخزّن (+201012345678) أو null. */
export function getStudentPhone(): string | null {
  try {
    const saved = localStorage.getItem(PHONE_STORAGE);
    return saved && /^\+20\d{10}$/.test(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function setStudentPhone(value: string): void {
  try {
    localStorage.setItem(PHONE_STORAGE, value);
  } catch {
    /* التخزين مقفول: الصفحة هتسأل تاني، مش هتكسر */
  }
}

/** «+201012345678» → «01012345678» للعرض. */
export function phoneDisplay(value: string | null): string {
  if (!value) return '';
  return `0${value.replace(/^\+20/, '')}`;
}

/* عميل واحد بس، بيتعاد بناؤه لما الرقم يتغيّر عشان الهيدر يبقى صح. */
let cachedClient: ReturnType<typeof createClient> | null = null;
let cachedKey = '';

function db() {
  const key = getStudentPhone() ?? '';
  if (!cachedClient || cachedKey !== key) {
    cachedClient = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'dtu-projects-client' },
        global: { headers: { 'x-student-key': key } },
      }
    );
    cachedKey = key;
  }
  return cachedClient;
}

/* ── الأنواع ─────────────────────────────────────────────────────────────── */

export type ProjectKind = 'course' | 'personal' | 'graduation';
export type ProjectStatus = 'idea' | 'active' | 'paused' | 'done';

export interface Project {
  id: string;
  student_key: string;
  title: string;
  kind: ProjectKind;
  course: string | null;
  status: ProjectStatus;
  due_date: string | null;
  description: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectPart {
  id: string;
  project_id: string;
  name: string;
  qty: number;
  unit_price: number;
  store: string | null;
  url: string | null;
  bought: boolean;
  created_at: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  due_date: string | null;
  done: boolean;
  created_at: string;
}

export const KIND_LABELS: Record<ProjectKind, string> = {
  course: 'مشروع مقرر',
  personal: 'مشروع شخصي',
  graduation: 'مشروع تخرج',
};

export const KIND_ORDER: ProjectKind[] = ['course', 'personal', 'graduation'];

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: 'فكرة',
  active: 'شغال',
  paused: 'متوقف',
  done: 'خلص',
};

export const STATUS_ORDER: ProjectStatus[] = ['idea', 'active', 'paused', 'done'];

/* ── الفلوس ──────────────────────────────────────────────────────────────── */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** أي أرقام (عربية أو إنجليزية) و«٫» أو «.» أو «,» → رقم عشري، أو null. */
export function parseMoney(input: string): number | null {
  const cleaned = input
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٬\s]/g, '')
    .replace(/٫/g, '.')
    .trim();
  if (!cleaned) return null;

  // «1,250.50» أو «1.250,50»: الفاصلة الأخيرة هي العلامة العشرية
  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  let normalized = cleaned;
  if (lastDot >= 0 && lastComma >= 0) {
    if (lastComma > lastDot) normalized = cleaned.replace(/\./g, '').replace(',', '.');
    else normalized = cleaned.replace(/,/g, '');
  } else if (lastComma >= 0) {
    normalized = cleaned.replace(/,/g, '.');
  }

  if (!/^\d*(\.\d*)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return value;
}

/** كل الحساب بالقروش (أعداد صحيحة) عشان الجمع مايبقاش فيه كسور غلط. */
export function toPiastres(value: number): number {
  return Math.round(Number(value) * 100);
}

const moneyFmt = new Intl.NumberFormat('ar-EG', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 1527.5 → «١٬٥٢٧٫٥ ج.م» */
export function egp(value: number): string {
  return `${moneyFmt.format(value)} ج.م`;
}

export function egpFromPiastres(piastres: number): string {
  return egp(piastres / 100);
}

export interface PartsTotals {
  total: number;
  boughtTotal: number;
  remainingTotal: number;
  remainingCount: number;
  totalCount: number;
}

/** إجمالي المكونات، اللي اتجاب، وفاضل تجيب — كله من الصفوف نفسها. */
export function partsTotals(parts: Array<Pick<ProjectPart, 'qty' | 'unit_price' | 'bought'>>): PartsTotals {
  let total = 0;
  let boughtTotal = 0;
  let remainingTotal = 0;
  let remainingCount = 0;

  for (const part of parts) {
    const line = toPiastres(Number(part.qty) * Number(part.unit_price));
    total += line;
    if (part.bought) {
      boughtTotal += line;
    } else {
      remainingTotal += line;
      remainingCount += 1;
    }
  }

  return { total, boughtTotal, remainingTotal, remainingCount, totalCount: parts.length };
}

/* ── التواريخ ────────────────────────────────────────────────────────────── */

const shortFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' });
const longMonthFmt = new Intl.DateTimeFormat('ar-EG', { month: 'long' });

/** «٢٥ ديسمبر ٢٠٢٦» — مبنية بالترتيب بإيدينا عشان اليوم والسنة ميتقلبوش في RTL. */
export function longDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
  return `${arNum(d.getDate())} ${longMonthFmt.format(d)} ${arNum(d.getFullYear())}`;
}

export function shortDate(iso: string | null): string {
  if (!iso) return '';
  return shortFmt.format(new Date(`${iso.slice(0, 10)}T00:00:00`));
}

/** فرق الأيام التقويمية بين النهاردة ويوم الميعاد. */
export function daysUntilDate(iso: string | null): number | null {
  if (!iso) return null;
  const target = new Date(`${iso.slice(0, 10)}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** «باقي ٢١ يوم» / «بكرة» / «متأخر ٣ أيام». */
export function dueLabel(iso: string | null): string | null {
  const d = daysUntilDate(iso);
  if (d === null) return null;
  if (d < 0) return `متأخر ${countLabel(Math.abs(d), DAY_FORMS)}`;
  if (d === 0) return 'التسليم النهاردة';
  if (d === 1) return 'التسليم بكرة';
  return `باقي ${countLabel(d, DAY_FORMS)}`;
}

/* ── أرقام عربية للعرض ───────────────────────────────────────────────────── */

const countFmt = new Intl.NumberFormat('ar-EG', { useGrouping: false });

export function arNum(n: number): string {
  return countFmt.format(n);
}

export interface ArForms {
  one: string;
  two: string;
  few: string;
  many: string;
}

export const PART_FORMS: ArForms = { one: 'مكون', two: 'مكونين', few: 'مكونات', many: 'مكون' };
export const TASK_FORMS: ArForms = { one: 'مهمة', two: 'مهمتين', few: 'مهام', many: 'مهمة' };
export const DAY_FORMS: ArForms = { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يوم' };

/** الكلمة بس، من غير الرقم: ١ مكون، ٢ مكونين، ٣ مكونات، ١١ مكون. */
export function countWord(n: number, forms: ArForms): string {
  const abs = Math.abs(n);
  if (abs === 1) return forms.one;
  if (abs === 2) return forms.two;
  if (abs >= 3 && abs <= 10) return forms.few;
  return forms.many;
}

/** الرقم والكلمة مع بعض: «٦ مكونات»، «٢ مهمتين»، «١٤ يوم». */
export function countLabel(n: number, forms: ArForms): string {
  return `${arNum(n)} ${countWord(n, forms)}`;
}

/* ── القراءة والكتابة ────────────────────────────────────────────────────── */

function looksMissing(message: string, code?: string): boolean {
  if (code === 'PGRST205' || code === '42P01') return true;
  if (code === '42501' || code === 'PGRST301') return true;
  return /does not exist|schema cache|relation .* not found|permission denied|row-level security/i.test(
    message
  );
}

export interface LoadResult<T> {
  rows: T[];
  missing: boolean;
  error: string | null;
}

async function read<T>(query: PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>): Promise<LoadResult<T>> {
  const { data, error } = await query;
  if (error) {
    return { rows: [], missing: looksMissing(error.message, error.code), error: error.message };
  }
  return { rows: (data as T[]) ?? [], missing: false, error: null };
}

export async function fetchProjects(): Promise<LoadResult<Project>> {
  return read<Project>(
    db().from('projects').select('*').order('created_at', { ascending: false })
  );
}

/** كل المكونات والمهام للطالب مرة واحدة — صفحة القائمة بتحسب منها الأرقام. */
export async function fetchAllParts(): Promise<LoadResult<Pick<ProjectPart, 'id' | 'project_id' | 'qty' | 'unit_price' | 'bought'>>> {
  return read(
    db().from('project_parts').select('id, project_id, qty, unit_price, bought')
  );
}

export async function fetchAllTasks(): Promise<LoadResult<Pick<ProjectTask, 'id' | 'project_id' | 'done'>>> {
  return read(db().from('project_tasks').select('id, project_id, done'));
}

export async function fetchParts(projectId: string): Promise<LoadResult<ProjectPart>> {
  return read<ProjectPart>(
    db()
      .from('project_parts')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
  );
}

export async function fetchTasks(projectId: string): Promise<LoadResult<ProjectTask>> {
  return read<ProjectTask>(
    db()
      .from('project_tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
  );
}

export async function fetchProject(id: string): Promise<{ row: Project | null; missing: boolean; error: string | null }> {
  const { data, error } = await db().from('projects').select('*').eq('id', id).maybeSingle();
  if (error) {
    return { row: null, missing: looksMissing(error.message, error.code), error: error.message };
  }
  return { row: (data as Project) ?? null, missing: false, error: null };
}

export interface NewProject {
  title: string;
  kind: ProjectKind;
  course: string;
  status: ProjectStatus;
  due_date: string | null;
}

export async function createProject(input: NewProject): Promise<{ row: Project | null; error: string | null }> {
  const { data, error } = await db()
    .from('projects')
    .insert({
      student_key: getStudentPhone() ?? '',
      title: input.title,
      kind: input.kind,
      course: input.course || null,
      status: input.status,
      due_date: input.due_date,
    })
    .select('*')
    .single();
  if (error) return { row: null, error: error.message };
  return { row: data as Project, error: null };
}

export async function updateProject(id: string, patch: Partial<Project>): Promise<string | null> {
  const { error } = await db().from('projects').update(patch).eq('id', id);
  return error ? error.message : null;
}

export async function deleteProject(id: string): Promise<string | null> {
  const { error } = await db().from('projects').delete().eq('id', id);
  return error ? error.message : null;
}

export async function addPart(
  projectId: string,
  input: { name: string; qty: number; unit_price: number; store: string; url: string }
): Promise<{ row: ProjectPart | null; error: string | null }> {
  const { data, error } = await db()
    .from('project_parts')
    .insert({
      project_id: projectId,
      name: input.name,
      qty: input.qty,
      unit_price: input.unit_price,
      store: input.store || null,
      url: input.url || null,
    })
    .select('*')
    .single();
  if (error) return { row: null, error: error.message };
  return { row: data as ProjectPart, error: null };
}

export async function updatePart(id: string, patch: Partial<ProjectPart>): Promise<string | null> {
  const { error } = await db().from('project_parts').update(patch).eq('id', id);
  return error ? error.message : null;
}

export async function deletePart(id: string): Promise<string | null> {
  const { error } = await db().from('project_parts').delete().eq('id', id);
  return error ? error.message : null;
}

export async function addTask(
  projectId: string,
  input: { title: string; due_date: string | null }
): Promise<{ row: ProjectTask | null; error: string | null }> {
  const { data, error } = await db()
    .from('project_tasks')
    .insert({ project_id: projectId, title: input.title, due_date: input.due_date })
    .select('*')
    .single();
  if (error) return { row: null, error: error.message };
  return { row: data as ProjectTask, error: null };
}

export async function updateTask(id: string, patch: Partial<ProjectTask>): Promise<string | null> {
  const { error } = await db().from('project_tasks').update(patch).eq('id', id);
  return error ? error.message : null;
}

export async function deleteTask(id: string): Promise<string | null> {
  const { error } = await db().from('project_tasks').delete().eq('id', id);
  return error ? error.message : null;
}

/* ── تواريخ الإدخال: «١٥/١/٢٠٢٧» ─────────────────────────────────────────── */

/** «١٥/١/٢٠٢٧» أو «15/1/2027» → «2027-01-15». فاضي = null. */
export function parseArabicDate(value: string): { iso: string | null; error: string | null } {
  const raw = value
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .trim()
    .replace(/[.\-]/g, '/')
    .replace(/\s+/g, '');

  if (!raw) return { iso: null, error: null };

  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return { iso: null, error: 'اكتب التاريخ كده: ١٥/١/٢٠٢٧' };

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { iso: null, error: 'التاريخ مش صح.' };
  }

  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return { iso: null, error: 'اليوم ده مش موجود في الشهر.' };
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  return { iso: `${year}-${pad(month)}-${pad(day)}`, error: null };
}

/** «2027-01-15» → «١٥/١/٢٠٢٧» للتعديل (أرقام عربية زي باقي الصفحة). */
export function toArabicDateInput(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${arNum(Number(d))}/${arNum(Number(m))}/${arNum(Number(y))}`;
}
