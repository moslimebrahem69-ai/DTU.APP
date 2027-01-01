import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, AlertCircle, Download, Check } from 'lucide-react';
import { FileRow } from '../Materials/FileRow';
import { MaterialViewer } from '../Materials/MaterialViewer';
import {
  announceSavedChange,
  askPersistentStorage,
  formatBytes,
  isSaved,
  removeMaterial,
  saveMaterial,
} from '../../lib/materialCache';
import { downloadMaterial } from '../../lib/download';
import { batchSave, sizeLabel, type BatchFile } from '../../lib/batchSave';
import { cachedSize, driveDownloadUrl, fileSize, fileSizes } from '../../lib/driveFile';

/** أسماء الماتريال اللي مش عايزينها تظهر: القديم ومحاضرات السنة اللي فاتت. */
const HIDDEN = [/ماتريال\s*قديم/, /محاضرات\s*(ال)?سنة\s*(اللي\s*فاتت|الماضي|السابقة)/, /محاضرات\s*العام\s*الماضي/];

function hidden(name: string): boolean {
  return HIDDEN.some((re) => re.test(name));
}

interface DriveEntry {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  entries?: DriveEntry[];
  failed?: boolean;
}

type FolderBody = { title?: string; entries: DriveEntry[] };

function folderIdFromUrl(url: string): string | null {
  const match = url.match(/\/folders\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

const LIST_KEY = 'dtu-drive-list-v1:';

function readCachedList(folderId: string): FolderBody | null {
  try {
    const raw = localStorage.getItem(LIST_KEY + folderId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FolderBody;
    return Array.isArray(parsed?.entries) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedList(folderId: string, body: FolderBody) {
  try {
    localStorage.setItem(LIST_KEY + folderId, JSON.stringify(body));
  } catch {
    /* التخزين ممتلئ: القايمة هتتقري من الشبكة المرة الجاية */
  }
}

/**
 * قائمة ملفات أي فولدر درايف من الماتريال: بنقراها من الدالة على السيرفر
 * (Drive مش بيسمح للبراوزر يقرا الصفحة دي)، وبنحتفظ بنسخة منها على الجهاز
 * عشان القايمة تفضل ظاهرة من غير نت — الملف المحفوظ بيتفتح، والباقي بيتعلّم
 * إنه محتاج شبكة.
 *
 * كل ملف ليه أزراره لوحده: افتح، نزّل، واحفظه للمذاكرة. الحفظ والتشغيل
 * بيقروا بايتات الملف من رابط التحميل المباشر في درايف (CORS مفتوح)، مش من
 * صفحة العرض.
 */
export function DriveFolderFiles({
  folderUrl,
  onFiles,
}: {
  folderUrl: string;
  onFiles?: (files: BatchFile[]) => void;
}) {
  const [data, setData] = useState<FolderBody | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, number>>({});
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [viewer, setViewer] = useState<{ id: string; name: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  type Bulk = { phase: 'idle' | 'confirm' | 'running' | 'done'; done: number; total: number; failed: BatchFile[] };
  const [bulk, setBulk] = useState<Record<string, Bulk>>({});
  /* المجموعة الظاهرة جوه الفولدر: ملفات الفولدر نفسه أو واحد من فولدراته. */
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  useEffect(() => {
    const id = folderIdFromUrl(folderUrl);
    if (!id) return;

    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/drive-folder?id=${id}&depth=2`);
        if (!res.ok) throw new Error('bad status');
        const body = (await res.json()) as { ok?: boolean; title?: string; entries?: DriveEntry[] };
        if (!body?.ok || !Array.isArray(body.entries)) throw new Error('bad body');
        if (cancelled) return;
        const clean = { title: body.title, entries: body.entries };
        setData(clean);
        writeCachedList(id, clean);
      } catch {
        /* مفيش نت أو الدالة وقعت: بنعرض النسخة المحفوظة بدل ما نختفي */
        if (cancelled) return;
        const cached = readCachedList(id);
        if (cached) setData(cached);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [folderUrl]);

  const fileIds = useMemo(() => {
    if (!data) return [] as string[];
    const out: string[] = [];
    for (const entry of data.entries) {
      /* فولدر مخفي (ماتريال قديم / محاضرات سنة فاتت) مش بيتعرض، فملفاته
         مش بتتحسب ولا بتظهر في أي عدّاد. */
      if (hidden(entry.name)) continue;
      if (entry.kind === 'file') out.push(entry.id);
      for (const child of entry.entries || []) {
        if (child.kind === 'file' && !hidden(child.name)) out.push(child.id);
      }
    }
    return out;
  }, [data]);

  /* حالة الحفظ لكل ملف: بنقراها مرة بعد ما القايمة توصل */
  useEffect(() => {
    let alive = true;
    (async () => {
      const entries = await Promise.all(
        fileIds.map(async (id) => [id, await isSaved(driveDownloadUrl(id))] as const),
      );
      if (!alive) return;
      setSaved(Object.fromEntries(entries));
    })();
    return () => {
      alive = false;
    };
  }, [fileIds]);

  /* الأحجام: اللي في الكاش بيظهر فورًا، والباقي في طلب واحد للدالة */
  useEffect(() => {
    if (!fileIds.length) return;
    let alive = true;
    const known: Record<string, number> = {};
    for (const id of fileIds) {
      const size = cachedSize(driveDownloadUrl(id));
      if (size) known[id] = size;
    }
    setSizes(known);

    void fileSizes(fileIds).then((sizes) => {
      if (alive) setSizes((prev) => ({ ...prev, ...sizes }));
    });

    return () => {
      alive = false;
    };
  }, [fileIds]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* `onFiles` بيتبني جديد مع كل رسم عند الأب، فلو حطيناه في الاعتماديات
     النداء بيحصل كل رسم → الأب يعمل setState → رسم جديد → نداء تاني.
     ده كان بيخلّي صفحة المادة تقفل على الموبايل. بنقراه من مرجع، والاعتماد
     بيبقى على البيانات نفسها. */
  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;

  useEffect(() => {
    const cb = onFilesRef.current;
    if (!cb || !data) return;
    const all: BatchFile[] = [];
    for (const entry of data.entries) {
      if (hidden(entry.name)) continue;
      if (entry.kind === 'file') all.push({ id: entry.id, name: entry.name });
      for (const child of entry.entries || []) {
        if (child.kind === 'file' && !hidden(child.name)) all.push({ id: child.id, name: child.name });
      }
    }
    cb(all);
  }, [data]);

  const setBulkPhase = (id: string, patch: Partial<Bulk>) =>
    setBulk((prev) => ({ ...prev, [id]: { ...(prev[id] || { phase: 'idle', done: 0, total: 0, failed: [] }), ...patch } }));

  const runGroup = useCallback(async (groupId: string, files: BatchFile[]) => {
    setBulkPhase(groupId, { phase: 'running', done: 0, total: files.length, failed: [] });
    const res = await batchSave(files, (done, total) => setBulkPhase(groupId, { done, total }));
    const failedIds = new Set(res.failed.map((f) => f.id));
    setSaved((prev) => {
      const next = { ...prev };
      for (const f of files) if (!failedIds.has(f.id)) next[f.id] = true;
      return next;
    });
    setBulkPhase(groupId, { phase: 'done', done: files.length - res.failed.length, total: files.length, failed: res.failed });
    setToast(
      res.failed.length
        ? `اتحفظ ${res.saved + res.skipped} من ${files.length}، و${res.failed.length} فشلوا.`
        : `اتحفظ ${files.length} ملف. بيفتحوا من غير نت.`,
    );
  }, []);

  const toggleSave = useCallback(
    async (id: string, name: string) => {
      const url = driveDownloadUrl(id);
      if (saved[id]) {
        await removeMaterial(url);
        setSaved((prev) => ({ ...prev, [id]: false }));
        announceSavedChange();
        setToast('اتشال من الجهاز.');
        return;
      }

      const size = sizes[id] || (await fileSize(url));
      try {
        const estimate = await navigator.storage?.estimate?.();
        if (estimate?.quota && estimate?.usage != null && size > 0) {
          const free = estimate.quota - estimate.usage;
          if (size > free * 0.95) {
            setToast(
              `مساحة الجهاز مش كفاية للملف ده (${formatBytes(size)}). امسح ملف قديم من المحفوظ وجرّب تاني.`,
            );
            return;
          }
        }
      } catch {
        /* مش قادرين نقيس المساحة: بنكمل الحفظ عادي */
      }

      setSaving((prev) => ({ ...prev, [id]: 0.01 }));
      try {
        await askPersistentStorage();
        const bytes = await saveMaterial(url, (received, total) => {
          const ratio = total > 0 ? received / total : 0.5;
          setSaving((prev) => ({ ...prev, [id]: Math.min(0.99, ratio) }));
        });
        setSaved((prev) => ({ ...prev, [id]: true }));
        setSizes((prev) => ({ ...prev, [id]: bytes }));
        announceSavedChange();
        setToast(`اتحفظ على الجهاز — ${formatBytes(bytes)}. بيفتح من غير نت.`);
      } catch {
        setToast(`مش قادرين نحفظ «${name}» دلوقتي. جرّب تاني وانت على شبكة.`);
      } finally {
        setSaving((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [saved, sizes],
  );

  const download = useCallback(async (id: string, name: string) => {
    const outcome = await downloadMaterial(driveDownloadUrl(id), name, name);
    if (outcome === 'needs-update') {
      setToast('التنزيل على الجهاز محتاج نسخة أحدث من التطبيق. حدّث التطبيق الأول.');
    } else if (outcome === 'failed') {
      setToast('الملف مش محفوظ ومفيش نت. احفظه للمذاكرة أول ما تلاقي شبكة.');
    } else {
      setToast('الملف اتنزّل على جهازك.');
    }
  }, []);

  if (!data) return null;

  const rootFiles = data.entries.filter((e) => e.kind === 'file' && !hidden(e.name));
  const folders = data.entries.filter((e) => e.kind === 'folder' && !hidden(e.name));

  const groups = folders
    .map((folder) => ({
      id: folder.id,
      name: folder.name,
      failed: folder.failed === true,
      files: (folder.entries || []).filter((f) => f.kind === 'file' && !hidden(f.name)),
    }))
    .filter((g) => g.failed || g.files.length > 0);

  const rootGroup =
    rootFiles.length > 0
      ? [{ id: 'root', name: data.title || 'ملفات الفولدر', failed: false, files: rootFiles }]
      : [];

  const visible = [...rootGroup, ...groups];
  if (visible.length === 0) return null;

  /* فولدر واحد بيطلع منه أكتر من مجموعة (ملفات الفولدر نفسه + الفولدرات اللي
     جواه). بدل ما نكوّمهم تحت بعض — وده اللي كان بيطوّل الصفحة — بنعرضهم
     كشرايط اختيار، وواحدة بس ملفاتها ظاهرة. */
  const active = visible.find((group) => group.id === activeGroupId) ?? visible[0];
  const activeFiles: BatchFile[] = active.files.map((f) => ({ id: f.id, name: f.name }));

  /* تنزيل المجموعة الظاهرة كلها في ضغطة: بيقول المقاس قبل ما يبدأ. */
  const bulkButton = () => {
    const state = bulk[active.id]?.phase ?? 'idle';
    const bytes = active.files.reduce((sum, f) => sum + (sizes[f.id] || 0), 0);
    const allSaved = active.files.length > 0 && active.files.every((f) => saved[f.id] === true);
    const size = sizeLabel(bytes);

    if (state === 'running') {
      const done = bulk[active.id]?.done ?? 0;
      return (
        <span className="shrink-0 text-[10px] font-semibold tabular-nums text-brand">
          جارٍ {done.toLocaleString('ar-EG')}/{active.files.length.toLocaleString('ar-EG')}
        </span>
      );
    }
    if (allSaved && state !== 'confirm') {
      return (
        <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
          <Check className="h-3 w-3" />
          محفوظ
        </span>
      );
    }
    const failed = bulk[active.id]?.failed ?? [];
    if (state === 'done' && failed.length > 0) {
      return (
        <button
          type="button"
          onClick={() => void runGroup(active.id, failed)}
          className="shrink-0 cursor-pointer rounded-md px-1 py-0.5 text-[10px] font-semibold text-amber-600 underline-offset-2 hover:underline dark:text-amber-400"
        >
          فشل {failed.length.toLocaleString('ar-EG')} · جرّب تاني
        </button>
      );
    }
    const confirming = state === 'confirm';
    return (
      <button
        type="button"
        onClick={() => {
          if (confirming) void runGroup(active.id, activeFiles);
          else {
            setBulkPhase(active.id, { phase: 'confirm', total: active.files.length });
            window.setTimeout(() => {
              setBulk((prev) =>
                prev[active.id]?.phase === 'confirm'
                  ? { ...prev, [active.id]: { ...prev[active.id], phase: 'idle' } }
                  : prev,
              );
            }, 5000);
          }
        }}
        className={`flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
          confirming ? 'border-brand bg-brand-tint text-brand' : 'border-hair text-sub hover:border-brand/40 hover:text-brand'
        }`}
        aria-label={`نزّل ${active.name} (${active.files.length} ملف)`}
      >
        <Download className="h-3 w-3" />
        {confirming ? `${size || `${active.files.length.toLocaleString('ar-EG')} ملف`} — تنزّل؟` : 'تنزيل'}
      </button>
    );
  };

  return (
    <div className="mt-1.5">
      <div className="flex items-center gap-1">
        {visible.length > 1 ? (
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {visible.map((group) => {
              const on = group.id === active.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroupId(group.id)}
                  aria-pressed={on}
                  className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    on
                      ? 'border-brand/40 bg-brand-tint text-brand'
                      : 'border-hair text-sub hover:border-brand/40 hover:text-ink'
                  }`}
                >
                  {group.failed ? (
                    <AlertCircle className="h-3 w-3 shrink-0" />
                  ) : (
                    <FolderOpen className="h-3 w-3 shrink-0" />
                  )}
                  <span className="max-w-[8.5rem] truncate">{group.name}</span>
                  {!group.failed && (
                    <span className="shrink-0 text-[10px] tabular-nums opacity-70">
                      {group.files.length.toLocaleString('ar-EG')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <FolderOpen className="h-3 w-3 shrink-0 text-muted-ink" />
            <span className="min-w-0 truncate text-[10px] font-semibold text-muted-ink">{active.name}</span>
            <span className="shrink-0 text-[10px] font-bold tabular-nums text-muted-ink/80">
              {active.files.length.toLocaleString('ar-EG')}
            </span>
          </div>
        )}
        {!active.failed && bulkButton()}
      </div>

      {active.failed ? (
        <div className="mt-1 flex items-center gap-1.5 rounded-lg border border-hair bg-transparent px-2.5 py-1.5 text-[11px] text-muted-ink">
          <AlertCircle className="h-3 w-3 shrink-0" />
          <span>مقدرناش نقرا الفولدر ده دلوقتي، افتحه من الرابط فوق</span>
        </div>
      ) : (
        <div className="mt-1 grid gap-1 md:grid-cols-2 xl:grid-cols-3">
          {active.files.map((file) => (
            <FileRow
              key={file.id}
              name={file.name}
              size={sizes[file.id] || 0}
              saved={saved[file.id] === true}
              progress={saving[file.id]}
              onOpen={() => setViewer({ id: file.id, name: file.name })}
              onDownload={() => void download(file.id, file.name)}
              onToggleSave={() => void toggleSave(file.id, file.name)}
            />
          ))}
        </div>
      )}

      {viewer && (
        <MaterialViewer
          url={driveDownloadUrl(viewer.id)}
          name={viewer.name}
          title={viewer.name}
          onClose={() => setViewer(null)}
          onDownload={() => void download(viewer.id, viewer.name)}
        />
      )}

      {toast && (
        <div className="fixed inset-x-3 bottom-24 z-[90] mx-auto max-w-md rounded-xl border border-hair bg-card px-3 py-2 text-center text-[11px] font-semibold text-ink shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
