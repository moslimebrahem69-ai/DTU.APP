import { useCallback, useEffect, useState } from 'react';
import { getSupabase } from './supabaseLazy';
import { loadProfile } from './studentProfile';
import { MATERIAL_FOLDER_INDEX, foldersForScope } from '../data/materialFolders';

/* ── ماتريال جديد من مراقب Drive ────────────────────────────────────────────
   المصدر هو جدول drive_seen_files: صف واحد لكل ملف اتشاف مرة، وفيه اسم
   الملف والفولدر وأول مرة اتشاف. ده الصف الدائم، أما push_outbox فصفوفه
   بتتبعت وتتقفل (وممكن تبقى إشعار واحد مجمّع لثمانية ملفات) فمينفعش يبقى
   مصدر قايمة بتتقري في التطبيق.

   القراءة عن طريق دالة drive_feed (docs/sql/drive-feed.sql): الجداول كلها
   RLS والطالب مش مسموح له يقرا الجدول مباشرة، فالدالة دي بترجّع صفوف
   الفولدرات اللي التطبيق بيطلبها بس، ومفيش فيها أي بيانات تانية.

   لو الدالة لسه ما اتنفذتش في قاعدة البيانات، القراءة بترجع فاضي والتطبيق
   بيكمل عادي — مفيش شاشة مكسورة. */

export type DriveMaterial = {
  id: string;
  fileId: string;
  folderId: string;
  fileName: string;
  courseName: string;
  materialName: string;
  firstSeenAt: string;
  link: string;
};

/* ملفات أقدم من كده مش «جديد»؛ القايمة بتتقفل عند 40 أحدث ملف. */
const WINDOW_DAYS = 60;
const LIMIT = 40;

type FeedRow = { file_id: string; folder_id: string; name: string; first_seen_at: string };

export async function fetchDriveMaterials(scope: {
  yearId?: string | null;
  deptId?: string | null;
}): Promise<DriveMaterial[]> {
  const folders = foldersForScope(scope);
  if (!folders.length) return [];

  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc('drive_feed', {
    p_folders: folders.map((folder) => folder.folderId),
    p_limit: LIMIT,
  });
  if (error || !Array.isArray(data)) return [];

  const cutoff = Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000;
  /* بنتحقق من الفرقة والقسم هنا كمان، مش بس في الطلب: لو الدالة رجّعت
     فولدر مش من فولدرات الطالب لأي سبب، ما يتعرضش. */
  const allowed = new Set(folders.map((folder) => folder.folderId));
  const items: DriveMaterial[] = [];

  for (const row of data as FeedRow[]) {
    if (!allowed.has(row.folder_id)) continue;
    const folder = MATERIAL_FOLDER_INDEX.get(row.folder_id);
    if (!folder || !row.file_id || !row.name) continue;
    const seen = new Date(row.first_seen_at).getTime();
    if (!Number.isFinite(seen) || seen < cutoff) continue;
    items.push({
      id: `drive:${row.file_id}`,
      fileId: row.file_id,
      folderId: row.folder_id,
      fileName: row.name,
      courseName: folder.courseName,
      materialName: folder.materialName,
      firstSeenAt: row.first_seen_at,
      link: `https://drive.google.com/file/d/${row.file_id}/view`,
    });
  }

  return items.sort((a, b) => new Date(b.firstSeenAt).getTime() - new Date(a.firstSeenAt).getTime()).slice(0, LIMIT);
}

/** الفرقة والقسم من ملف الطالب المحفوظ على الجهاز. بنقرا الملف مباشرة بدل
 *  الـcontext عشان الهيدر (فيه جرس الإشعارات) يشتغل في أي مكان في التطبيق. */
/* ── دفعة فحص عند فتح التطبيق ──────────────────────────────────────────────
   الجدولة على Vercel يومية بس (خطة Hobby)، فلو استنيناها الإشعار ممكن يتأخر
   يوم. كل فتح للتطبيق بيدفع ثلاث فولدرات بالدور — نفس الطابور اللي الجدولة
   بتستخدمه — وأول ما ملف جديد يتشاف، الصف بيتكتب في drive_seen_files
   والإشعار بيظهر في الجرس على طول. مفيش نداء أكتر من مرة كل عشر دقايق
   على نفس الجهاز، والفشل بيسكت. */
const KICK_KEY = 'dtu-drive-kick-at';
const KICK_EVERY_MS = 10 * 60 * 1000;

export function kickDriveScan(): void {
  try {
    const last = Number(localStorage.getItem(KICK_KEY) || 0);
    if (Date.now() - last < KICK_EVERY_MS) return;
    localStorage.setItem(KICK_KEY, String(Date.now()));
    void fetch('/api/scan-drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'client' }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* التخزين مقفول؟ بنسكت ومش بنكسر الصفحة */
  }
}

export function currentScope() {
  const profile = loadProfile();
  return { yearId: profile?.yearId ?? null, deptId: profile?.deptId ?? null };
}

export function useDriveMaterials() {
  const [items, setItems] = useState<DriveMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await fetchDriveMaterials(currentScope());
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    /* الفحص الأول، وبعدين القراءة — عشان لو فيه ملف جديد يبان في نفس الفتح. */
    kickDriveScan();
    const timer = window.setTimeout(() => void refresh(), 2500);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  return { items, loading, refresh };
}
