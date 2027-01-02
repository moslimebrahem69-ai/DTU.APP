import { useCallback, useEffect, useState } from 'react';
import { NOTIFICATIONS_FEED } from '../data/notificationsFeed';
import { currentScope, fetchDriveMaterials } from './driveFeed';
import { KIND_LABELS, fetchActiveTrainings } from './trainings';
import { getSupabase } from './supabaseLazy';
import { dueReminders, subscribeReminders } from './reminders';

export type NotificationType = 'training' | 'course' | 'update' | 'material';

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  created_at: string;
  read_at: string | null;
};

/* ── إشعارات الطلاب ─────────────────────────────────────────────────────────
   مصدرين مع بعض:
   · إعلانات وكورسات وتدريبات من ملف في الريبو (data/notificationsFeed.ts)،
     بتتنشر مع الديبلوي.
   · ماتريال جديد من مراقب Drive، بيتقري لحظياً من قاعدة البيانات عن طريق
     drive_feed (lib/driveFeed.ts) — من غير ديبلوي لكل ملف.
   حالة «مقروء» بتتحفظ على الجهاز في localStorage للاتنين. */

const READ_KEY = 'dtu-notif-read-v1';

/* ── إشعارات التدريبات والفرص ─────────────────────────────────────────────
   كل فرصة بتتنشر في القسم بتظهر في الجرس من غير أي خطوة زيادة: الصف اللي
   بيتحفظ من لوحة الأدمن، والصف اللي بينزل مع الديبلوي في data/trainingsSeed.ts،
   الاتنين بيقروا من نفس الدالة. الترتيب بالتاريخ، وبناخد أحدث ستة بس وكلهم
   من آخر أسبوعين، عشان الطالب الجديد ما يلاقيش عشرين إشعار قديم مرة واحدة،
   والفرصة القديمة ما تفضلش معلّقة للأبد. التعديل على فرصة موجودة مش بيعمل
   إشعار جديد لأننا بنقرا created_at بس. */
const TRAININGS_NOTICE_LIMIT = 6;
const TRAININGS_NOTICE_DAYS = 14;

/** عنوان الإشعار: «تدريب جديد» مذكر و«مسابقة جديدة» مؤنث، فالجنس متكتب لكل نوع. */
const NOTICE_TITLES: Record<string, string> = {
  training: 'تدريب جديد',
  internship: 'تدريب جديد',
  event: 'إيفنت جديد',
  competition: 'مسابقة جديدة',
  course: 'كورس جديد',
};

/** سطر واحد قصير تحت العنوان؛ التفاصيل الكاملة في صفحة التدريبات. */
function noticeBody(provider: string | null | undefined, mode: string | null | undefined, description: string | null): string | null {
  const detail = [provider, mode].filter(Boolean).join(' · ');
  const text = detail || description || '';
  if (!text) return null;
  return text.length > 110 ? `${text.slice(0, 108).trimEnd()}…` : text;
}

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(READ_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(ids.slice(-300)));
  } catch {
    /* ignore */
  }
}

export async function fetchNotifications(): Promise<AppNotification[]> {
  const supabase = await getSupabase();
  const read = new Set(readIds());

  /* إعلانات الأدمن: هي المصدر الحقيقي للجرس. أي إعلان بيتنشر من اللوحة بيظهر
     هنا كإشعار غير مقروء، فالجرس بيرنّ من غير ما نعمل ديبلوي. */
  const [materials, announcements, trainings] = await Promise.all([
    fetchDriveMaterials(currentScope()),
    supabase
      .from('announcements')
      .select('id, title, message, action_url, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(30),
    fetchActiveTrainings(),
  ]);

  const drive: AppNotification[] = materials.map((item) => ({
    id: item.id,
    type: 'material',
    title: `ماتريال جديد: ${item.fileName}`,
    body: `${item.courseName} · ${item.materialName}`,
    link: item.link,
    created_at: item.firstSeenAt,
    read_at: read.has(item.id) ? 'read' : null,
  }));

  const staticFeed: AppNotification[] = NOTIFICATIONS_FEED.map((n) => ({
    ...n,
    read_at: read.has(n.id) ? 'read' : null,
  }));

  const fromAdmin: AppNotification[] = (announcements.data ?? []).map((row) => {
    const ann = row as { id: string; title: string; message: string | null; action_url: string | null; created_at: string };
    return {
      id: `ann-${ann.id}`,
      type: 'update',
      title: ann.title,
      body: ann.message,
      link: ann.action_url || '/updates',
      created_at: ann.created_at,
      read_at: read.has(`ann-${ann.id}`) ? 'read' : null,
    };
  });

  const cutoff = Date.now() - TRAININGS_NOTICE_DAYS * 86_400_000;
  const fromTrainings: AppNotification[] = (trainings.missing ? [] : trainings.rows)
    .filter((t) => {
      const created = Date.parse(t.created_at);
      return t.is_active !== false && Number.isFinite(created) && created >= cutoff;
    })
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, TRAININGS_NOTICE_LIMIT)
    .map((t) => {
      const id = `training-${t.id}`;
      const kindTitle = NOTICE_TITLES[t.kind] ?? `فرصة (${KIND_LABELS[t.kind] ?? 'جديدة'})`;
      return {
        id,
        type: 'training' as const,
        title: `${kindTitle}: ${t.title}`,
        body: noticeBody(t.provider, t.mode, t.description),
        link: '/trainings',
        created_at: t.created_at,
        read_at: read.has(id) ? 'read' : null,
      };
    });

  /* منبّهات الإعلانات اللي الطالب فعّلها: بتظهر في نفس الجرس، مش في نظام
     تاني. الـid بيبدأ بـrem- عشان «مقروء» يبقى ليه مفتاح مستقل. */
  const fromReminders: AppNotification[] = dueReminders().map((r) => {
    const id = `rem-${r.trainingId}-${r.lead}`;
    const when = r.lead === 'day' ? 'فاضل 1 يوم' : 'فاضل 1 ساعة';
    const what = r.dueKind === 'deadline' ? 'على آخر ميعاد التقديم' : 'على البداية';
    return {
      id,
      type: 'training' as const,
      title: `${when} ${what}: ${r.title}`,
      body: r.dueKind === 'deadline' ? 'آخر ميعاد التقديم قرب.' : 'الإعلان بيبدأ قريب.',
      link: '/trainings',
      created_at: r.remindAt,
      read_at: read.has(id) ? 'read' : null,
    };
  });

  return [...fromAdmin, ...drive, ...fromReminders, ...fromTrainings, ...staticFeed].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  const ids = readIds();
  if (!ids.includes(id)) writeIds([...ids, id]);
}

export async function markAllNotificationsRead(ids: string[]): Promise<void> {
  if (!ids.length) return;
  writeIds([...new Set([...readIds(), ...ids])]);
}

export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await fetchNotifications();
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    /* منبّه اتحاد أو اتشال: الجرس يتحدّث فورًا من غير reload. */
    const unsubscribe = subscribeReminders(() => void refresh());
    return () => {
      window.removeEventListener('focus', onFocus);
      unsubscribe();
    };
  }, [refresh]);

  const markRead = useCallback(async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? 'read' } : n)));
    await markNotificationRead(id);
  }, []);

  const markAllRead = useCallback(async () => {
    const unread = items.filter((n) => !n.read_at).map((n) => n.id);
    if (!unread.length) return;
    setItems((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: 'read' })));
    await markAllNotificationsRead(unread);
  }, [items]);

  const unread = items.filter((n) => !n.read_at).length;

  return { items, unread, loading, refresh, markRead, markAllRead };
}
