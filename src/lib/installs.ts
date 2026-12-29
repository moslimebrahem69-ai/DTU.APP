import { useEffect } from 'react';
import { getSupabase } from './supabaseLazy';
import { ensureSession } from './courseProgress';
import type { StudentProfile } from './studentProfile';

/* ── عدّاد التثبيت ────────────────────────────────────────────────────────
   التطبيق بيقول للسيرفر إنه متثبّت على الجهاز في حالتين:

   ١. المتصفح أطلق حدث appinstalled — دي لحظة التثبيت الحقيقية.
   ٢. التطبيق مفتوح في وضع standalone (يعني اتفتح من الأيقونة على الشاشة،
      مش من تاب في المتصفح). دي بتلقط كل اللي ثبّتوا التطبيق قبل ما الميزة
      تنشر: أول زيارة بعد النشر بتسجّلهم.

   المفتاح اللي بيتخزن عليه الصف: معرّف جلسة الطالب المجهولة (نفس الهوية اللي
   التقدّم والإشعارات بيستخدموها)، ولو مفيش جلسة بنرجع لمعرّف الزائر العشوائي.
   المفتاح ده هو الـprimary key على السيرفر، فمهما فتح الطالب التطبيق ألف مرة
   الصف بيفضل واحد.

   كل حاجة هنا best-effort: أي خطأ بيتبلع في صمت، ومفيش حاجة بتستنى الشبكة. */

const VISITOR_KEY = 'dtu-visitor-v1';
const LAST_SEND_KEY = 'dtu-install-sent-v1';
const RESEND_AFTER_MS = 12 * 60 * 60 * 1000;

type InstallSource = 'event' | 'standalone';

type LastSend = { at: number; year: string; dept: string; section: number; source: InstallSource };

function readVisitorId(): string {
  try {
    const stored = localStorage.getItem(VISITOR_KEY);
    if (stored) return stored;
    const fresh =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(VISITOR_KEY, fresh);
    return fresh;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** التطبيق مفتوح كتطبيق متثبّت (أندرويد/كروم/سفاري على iOS). */
export function isStandalone(): boolean {
  try {
    if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
    if (window.matchMedia?.('(display-mode: fullscreen)').matches) return true;
    return (navigator as unknown as { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

function readLastSend(): LastSend | null {
  try {
    const raw = localStorage.getItem(LAST_SEND_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastSend;
  } catch {
    return null;
  }
}

function writeLastSend(value: LastSend) {
  try {
    localStorage.setItem(LAST_SEND_KEY, JSON.stringify(value));
  } catch {
    /* التخزين مقفول: بنعيد المحاولة في الزيارة الجاية، والسيرفر مش هيكرر الصف */
  }
}

async function deviceKey(): Promise<string> {
  const uid = await ensureSession();
  return uid ? `u:${uid}` : `v:${readVisitorId()}`;
}

/**
 * بيسجّل التثبيت. بيرجع true لو السيرفر قبل الكتابة.
 * `force` بيتخطى التهدئة (بيستخدمه زرار «حدّث» في اللوحة مش هنا، وحدث
 * التثبيت الحقيقي).
 */
export async function recordInstall(
  source: InstallSource,
  profile?: StudentProfile | null,
  force = false
): Promise<boolean> {
  const year = profile?.yearId ?? '';
  const dept = profile?.deptId ?? '';
  const section = profile?.section ?? 0;

  if (!force) {
    const last = readLastSend();
    if (last) {
      const sameProfile = last.year === year && last.dept === dept && last.section === section;
      const fresh = Date.now() - last.at < RESEND_AFTER_MS;
      // نفس البيانات ومبعتناش قريب: مش محتاجين نبعت تاني
      if (sameProfile && fresh) return true;
      // حدث التثبيت الحقيقي بيتبعت مرة واحدة في عمر الجهاز
      if (source === 'event' && last.source === 'event') return true;
    }
  }

  try {
    const supabase = await getSupabase();
    const key = await deviceKey();
    const { error } = await supabase.rpc('record_app_install', {
      p_key: key,
      p_source: source,
      p_standalone: isStandalone(),
      p_platform: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 160) : null,
      p_year: year || null,
      p_dept: dept || null,
      p_section: section || null,
    });
    if (error) return false;
    writeLastSend({ at: Date.now(), year, dept, section, source });
    return true;
  } catch {
    return false;
  }
}

/**
 * بيتركّب مرة واحدة في AppContent. بيسمع حدث التثبيت، وبيسجّل زيارة
 * standalone، وبيكمّل بيانات الفرقة/القسم أول ما الطالب يسجّلها.
 */
export function useInstallTracking(profile: StudentProfile | null) {
  useEffect(() => {
    const onInstalled = () => {
      void recordInstall('event', profile, true);
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.yearId, profile?.deptId, profile?.section]);

  useEffect(() => {
    if (!isStandalone()) return;
    void recordInstall('standalone', profile);
  }, [profile?.yearId, profile?.deptId, profile?.section, profile]);
}
