import { useCallback, useEffect, useState } from 'react';
import { NOTIFICATIONS_FEED } from '../data/notificationsFeed';
import { currentScope, fetchDriveMaterials } from './driveFeed';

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
  const read = new Set(readIds());

  const [materials] = await Promise.all([fetchDriveMaterials(currentScope())]);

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

  return [...drive, ...staticFeed].sort(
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
    return () => window.removeEventListener('focus', onFocus);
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
