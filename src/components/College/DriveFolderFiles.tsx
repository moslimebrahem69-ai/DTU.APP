import { useEffect, useState } from 'react';
import { FolderOpen, ExternalLink, AlertCircle } from 'lucide-react';
import { openInNewTab } from '../../utils/urlHelper';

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

function folderIdFromUrl(url: string): string | null {
  const match = url.match(/\/folders\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

/** قائمة ملفات أي فولدر درايف من الماتريال: بنقراها من الدالة على السيرفر
 *  (Drive مش بيسمح للبراوزر يقرا الصفحة دي)، ولو القراية فشلت بنسيب
 *  الزرار القديم اللي بيفتح الفولدر ومش بنعرض حاجة.
 *
 *  بنعرض الفولدر زي ما هو: كل فولدر جواه بمجموعة باسمه، والملفات اللي
 *  ملقاهاش فولدر بتتحط في مجموعة باسم الفولدر نفسه. */
export function DriveFolderFiles({ folderUrl }: { folderUrl: string }) {
  const [data, setData] = useState<{ title?: string; entries: DriveEntry[] } | null>(null);

  useEffect(() => {
    const id = folderIdFromUrl(folderUrl);
    if (!id) return;

    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/drive-folder?id=${id}&depth=2`);
        if (!res.ok) throw new Error('bad status');
        const body = (await res.json()) as { ok?: boolean; title?: string; entries?: DriveEntry[] };
        if (cancelled || !body?.ok || !Array.isArray(body.entries)) return;
        setData({ title: body.title, entries: body.entries });
      } catch {
        /* الفشل مش مشكلة: الزرار اللي بيفتح الفولدر بيفضل زي ما هو */
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [folderUrl]);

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

  return (
    <div className="mt-2 space-y-2">
      {visible.map((group) => (
        <div key={group.id}>
          <div className="mb-1.5 flex items-center gap-1.5">
            <FolderOpen className="h-3 w-3 text-muted-ink" />
            <span className="text-[10px] font-semibold text-muted-ink">{group.name}</span>
            {!group.failed && (
              <span className="text-[10px] font-bold tabular-nums text-muted-ink/70">
                {group.files.length.toLocaleString('ar-EG')}
              </span>
            )}
          </div>
          {group.failed ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-hair bg-transparent px-2.5 py-1.5 text-[11px] text-muted-ink">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>مقدرناش نقرا الفولدر ده دلوقتي، افتحه من الرابط فوق</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {group.files.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => openInNewTab(`https://drive.google.com/file/d/${file.id}/view`)}
                  className="group inline-flex w-full items-center gap-1.5 rounded-lg border border-hair tap-44 bg-transparent px-2.5 py-1.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-amber-500/50 hover:bg-amber-500/8 cursor-pointer"
                >
                  <span className="min-w-0 flex-1 truncate text-start">{file.name}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
