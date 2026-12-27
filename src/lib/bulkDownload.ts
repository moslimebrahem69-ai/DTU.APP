/* ── تنزيل كل ماتريال الفرقة والقسم مرة واحدة ────────────────────────────
   الطالب اللي عايز يذاكر من غير نت خالص مش هيدوس «احفظ» على ٤٠٠ ملف.
   الزرار هنا بيجمع كل ملفات الفرقة والقسم من فولدرات درايف ومن ملفات
   المنصة، بيعرض الحجم الكلي والمساحة الفاضية قبل ما يبدأ، وبعدها بينزّل
   ملف ورا ملف في الكاش اللي بنستخدمه أصلًا — فعلامة «محفوظ» على كل صف
   بتتحدّث لوحدها.

   لو النت قطع أو التطبيق اتقفل: القايمة اللي خلصت بتتحفظ في manifest على
   الجهاز، والمرة الجاية بيكمّل من عندها ومش بينزّل حاجة مرتين. */

import { supabase } from './supabase';
import { foldersForScope } from '../data/materialFolders';
import { driveDownloadUrl, fileSize, fileSizes } from './driveFile';
import { askPersistentStorage, isSaved, saveMaterial } from './materialCache';
import { isCacheable } from './platform';

export type BulkFile = { key: string; name: string; url: string; driveId?: string };

export type BulkManifest = {
  scope: string;
  total: number;
  done: string[];
  failed: string[];
  bytes: number;
  bytesTotal: number;
  updatedAt: string;
};

const MANIFEST_KEY = (scope: string) => `dtu-bulk-v1:${scope}`;

export function readManifest(scope: string): BulkManifest {
  try {
    const raw = localStorage.getItem(MANIFEST_KEY(scope));
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as BulkManifest;
    if (!parsed || !Array.isArray(parsed.done)) throw new Error('bad');
    return { ...parsed, failed: Array.isArray(parsed.failed) ? parsed.failed : [] };
  } catch {
    return { scope, total: 0, done: [], failed: [], bytes: 0, bytesTotal: 0, updatedAt: '' };
  }
}

function writeManifest(manifest: BulkManifest) {
  try {
    localStorage.setItem(MANIFEST_KEY(manifest.scope), JSON.stringify(manifest));
  } catch {
    /* التخزين ممتلئ: بنكمل، بس الاستكمال بعد كده هيبدأ من الأول */
  }
}

export function clearManifest(scope: string) {
  try {
    localStorage.removeItem(MANIFEST_KEY(scope));
  } catch {
    /* مش مشكلة */
  }
}

interface DriveEntry {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  entries?: DriveEntry[];
}

const HIDDEN = [/ماتريال\s*قديم/, /محاضرات\s*(ال)?سنة\s*(اللي\s*فاتت|الماضي|السابقة)/, /محاضرات\s*العام\s*الماضي/];
const hidden = (name: string) => HIDDEN.some((re) => re.test(name || ''));

async function folderFiles(folderId: string): Promise<BulkFile[]> {
  try {
    const res = await fetch(`/api/drive-folder?id=${folderId}&depth=2`);
    if (!res.ok) return [];
    const body = (await res.json()) as { ok?: boolean; title?: string; entries?: DriveEntry[] };
    if (!body?.ok || !Array.isArray(body.entries)) return [];
    const out: BulkFile[] = [];
    for (const entry of body.entries) {
      if (entry.kind === 'file' && !hidden(entry.name)) {
        out.push({ key: entry.id, name: entry.name, url: driveDownloadUrl(entry.id), driveId: entry.id });
      }
      for (const child of entry.entries || []) {
        if (child.kind === 'file' && !hidden(child.name)) {
          out.push({ key: child.id, name: child.name, url: driveDownloadUrl(child.id), driveId: child.id });
        }
      }
    }
    return out;
  } catch {
    return [];
  }
}

/** كل ملفات الفرقة والقسم: فولدرات درايف + الملفات المرفوعة على المنصة. */
export async function collectScopeFiles(yearId: string, deptId: string): Promise<BulkFile[]> {
  const folders = foldersForScope({ yearId, deptId });
  const seen = new Set<string>();
  const files: BulkFile[] = [];

  const chunks: typeof folders[] = [];
  for (let i = 0; i < folders.length; i += 6) chunks.push(folders.slice(i, i + 6));
  for (const chunk of chunks) {
    const lists = await Promise.all(chunk.map((folder) => folderFiles(folder.folderId)));
    for (const list of lists) {
      for (const file of list) {
        if (seen.has(file.key)) continue;
        seen.add(file.key);
        files.push(file);
      }
    }
  }

  /* الملفات المرفوعة على المنصة (جدول materials) لنفس الفرقة والقسم */
  try {
    const { data } = await supabase
      .from('materials')
      .select('id,title,file_url')
      .eq('academic_year', yearId)
      .eq('department', deptId);
    for (const row of (data as { id: string; title: string; file_url: string }[]) || []) {
      if (!row?.file_url || !isCacheable(row.file_url) || seen.has(row.id)) continue;
      seen.add(row.id);
      files.push({ key: row.id, name: row.title || 'ملف', url: row.file_url });
    }
  } catch {
    /* الجدول مش مقروء: بنكمل بملفات درايف */
  }

  return files;
}

/** مجموع أحجام الملفات اللي لسه مش محفوظة. */
export async function scopeTotals(files: BulkFile[]): Promise<{ bytes: number; missing: BulkFile[] }> {
  const missing: BulkFile[] = [];
  for (const file of files) {
    if (!(await isSaved(file.url))) missing.push(file);
  }
  const driveIds = missing.filter((f) => f.driveId).map((f) => f.driveId as string);
  const sizes = driveIds.length ? await fileSizes(driveIds) : {};
  let bytes = 0;
  for (const file of missing) {
    if (file.driveId) {
      bytes += sizes[file.driveId] || 0;
    } else {
      const size = await fileSize(file.url);
      bytes += size;
    }
  }
  return { bytes, missing };
}

export type BulkState = 'idle' | 'preparing' | 'ready' | 'running' | 'paused' | 'done';

export type BulkProgress = {
  state: BulkState;
  total: number;
  done: number;
  bytes: number;
  bytesTotal: number;
  failed: number;
};

export type BulkRun = {
  start: () => void;
  pause: () => void;
};

/**
 * بينزّل الملفات الناقصة واحد ورا التاني، وبيسجّل كل ملف خلص في الـmanifest.
 * بيرجع 'paused' لو النت قطع أو المستخدم وقف، و'done' لو خلص كله.
 */
export async function runBulk(
  scope: string,
  files: BulkFile[],
  onProgress: (progress: BulkProgress) => void,
  isCancelled: () => boolean,
): Promise<'done' | 'paused'> {
  const manifest = readManifest(scope);
  manifest.scope = scope;
  manifest.total = files.length;

  const done = new Set(manifest.done);
  const failed = new Set(manifest.failed);

  const emit = () => {
    manifest.updatedAt = new Date().toISOString();
    writeManifest(manifest);
    onProgress({
      state: 'running',
      total: manifest.total,
      done: done.size,
      bytes: manifest.bytes,
      bytesTotal: manifest.bytesTotal,
      failed: failed.size,
    });
  };

  await askPersistentStorage();
  emit();

  for (const file of files) {
    if (isCancelled()) return 'paused';
    if (done.has(file.key)) continue;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'paused';

    try {
      const already = await isSaved(file.url);
      if (!already) {
        const size = await saveMaterial(file.url);
        manifest.bytes += size;
      }
      done.add(file.key);
      failed.delete(file.key);
    } catch {
      failed.add(file.key);
    }
    manifest.done = [...done];
    manifest.failed = [...failed];
    emit();
  }

  onProgress({
    state: 'done',
    total: manifest.total,
    done: done.size,
    bytes: manifest.bytes,
    bytesTotal: manifest.bytesTotal,
    failed: failed.size,
  });
  return 'done';
}
