import { useEffect, useState } from 'react';
import { FolderOpen, ExternalLink } from 'lucide-react';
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
}

function folderIdFromUrl(url: string): string | null {
  const match = url.match(/\/folders\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

/** قائمة ملفات فولدر الامتحانات من Drive: بنقراها من الدالة على السيرفر
 *  (Drive مش بيسمح للبراوزر يقرا الصفحة دي)، ولو القراية فشلت بنسيب
 *  الزرار القديم اللي بيفتح الفولدر ومش بنعرض حاجة. */
export function ExamFiles({ folderUrl }: { folderUrl: string }) {
  const [groups, setGroups] = useState<DriveEntry[] | null>(null);

  useEffect(() => {
    const id = folderIdFromUrl(folderUrl);
    if (!id) return;

    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/drive-folder?id=${id}&depth=2`);
        if (!res.ok) throw new Error('bad status');
        const data = (await res.json()) as { ok?: boolean; entries?: DriveEntry[] };
        if (cancelled || !data?.ok || !Array.isArray(data.entries)) return;
        setGroups(data.entries);
      } catch {
        /* الفشل مش مشكلة: الزرار اللي بيفتح الفولدر بيفضل زي ما هو */
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [folderUrl]);

  if (!groups || groups.length === 0) return null;

  const visibleGroups = groups
    .filter((g) => !hidden(g.name))
    .map((g) => ({
      ...g,
      entries: (g.entries || []).filter((f) => !hidden(f.name)),
    }))
    .filter((g) => g.entries.length > 0);

  if (visibleGroups.length === 0) return null;

  return (
    <div className="mt-2 space-y-2">
      {visibleGroups.map((group) => (
        <div key={group.id}>
          <div className="mb-1.5 flex items-center gap-1.5">
            <FolderOpen className="h-3 w-3 text-muted-ink" />
            <span className="text-[10px] font-semibold text-muted-ink">{group.name}</span>
            <span className="text-[10px] font-bold tabular-nums text-muted-ink/70">
              {group.entries.length.toLocaleString('ar-EG')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {group.entries.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => openInNewTab(`https://drive.google.com/file/d/${file.id}/view`)}
                className="group inline-flex w-full items-center gap-1.5 rounded-lg border border-hair bg-transparent px-2.5 py-1.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-amber-500/50 hover:bg-amber-500/8 cursor-pointer"
              >
                <span className="min-w-0 flex-1 truncate text-start">{file.name}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
