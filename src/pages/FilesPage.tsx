import { useMemo, useState } from 'react';
import { Download, FileText, FolderOpen, Info } from 'lucide-react';
import { COURSE_FILES, formatFileSize, type CourseFile } from '../data/courseFiles';

const ar = (n: number) => n.toLocaleString('ar-EG');

function dateLabel(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
}

/* ── قسم الملفات: كل ملفات الكورسات في مكان واحد ───────────────────────────
   الملفات نفسها بتتخدم من نفس التطبيق (public/files)، فالتنزيل بيشتغل على
   النت الضعيف ومن غير أي صلاحية درايف. لو الملف مش موجود على الجهاز،
   المتصفح بينزّله؛ ولو موجود، بيحفظه. */

export function FilesPage() {
  const [course, setCourse] = useState<string>('all');

  const courses = useMemo(() => {
    const unique: string[] = [];
    for (const f of COURSE_FILES) if (!unique.includes(f.course)) unique.push(f.course);
    return unique;
  }, []);

  const visible = useMemo(
    () => (course === 'all' ? COURSE_FILES : COURSE_FILES.filter((f) => f.course === course)),
    [course]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, CourseFile[]>();
    for (const file of visible) {
      const list = map.get(file.course) ?? [];
      list.push(file);
      map.set(file.course, list);
    }
    return [...map.entries()];
  }, [visible]);

  return (
    <div className="mx-auto w-full max-w-[760px] pb-10" dir="rtl">
      <header className="mb-3">
        <div className="mb-1 flex items-center gap-1.5 text-micro font-semibold text-brand">
          <FolderOpen className="h-3 w-3" />
          <span>ملفات الكورسات</span>
        </div>
        <h1 className="text-head font-bold leading-tight text-ink">الملفات</h1>
        <p className="mt-1 text-label leading-relaxed text-muted-ink">
          كل الملفات اللي بتنزل من هنا: امتحانات تجريبية، ورق تلخيص، وكويزات بالحل. اضغط على الملف وهو ينزل على تليفونك.
        </p>
      </header>

      {courses.length > 1 && (
        <div className="mb-3 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setCourse('all')}
            className={`rounded-lg px-2 py-1 text-micro font-semibold transition-colors cursor-pointer ${
              course === 'all' ? 'bg-brand text-brand-ink' : 'text-muted-ink'
            }`}
          >
            كل الملفات ({ar(COURSE_FILES.length)})
          </button>
          {courses.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setCourse(name)}
              className={`rounded-lg px-2 py-1 text-micro font-semibold transition-colors cursor-pointer ${
                course === name ? 'bg-brand text-brand-ink' : 'text-muted-ink'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {grouped.map(([courseName, files]) => (
        <section key={courseName} className="mb-4">
          <h2 className="mb-1.5 px-1 text-micro font-semibold text-muted-ink">{courseName}</h2>
          <div className="divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-card">
            {files.map((file) => (
              <a
                key={file.id}
                href={file.url}
                download
                className="tap-44 flex items-start gap-3 px-3 py-3 transition-colors hover:bg-brand-tint/40"
              >
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
                  <FileText className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-sm font-bold leading-snug text-ink">{file.title}</span>
                  <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">{file.note}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-ink tnum">
                    <span className="rounded border border-hair bg-canvas px-1.5 py-0.5 font-semibold">PDF</span>
                    <span>{formatFileSize(file.sizeBytes)}</span>
                    <span>·</span>
                    <span>{dateLabel(file.addedAt)}</span>
                  </span>
                </span>
                <span className="mt-0.5 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-hair bg-canvas px-2 py-1.5 text-micro font-semibold text-ink">
                  <Download className="h-3.5 w-3.5" />
                  نزّل
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}

      {visible.length === 0 && (
        <div className="rounded-2xl border border-hair bg-card px-3 py-8 text-center">
          <p className="text-label text-muted-ink">مفيش ملفات في القسم ده لسه.</p>
        </div>
      )}

      <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro leading-relaxed text-muted-ink">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        الملفات دي بتفتح على أي جهاز من غير تطبيق. لو النت قطع، الملف اللي نزّلته قبل كده بيفضل على تليفونك.
      </p>
    </div>
  );
}
