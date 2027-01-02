import { useMemo, useState } from 'react';
import { GraduationCap, Building2, FolderOpen, AlertCircle, CheckCircle2, ChevronDown, Search } from 'lucide-react';
import { buildAcademicTree, MATERIAL_TYPE_NAMES, UNIVERSITIES } from '../../lib/academicTree';

/* ── الهيكل الأكاديمي في لوحة الإدارة ───────────────────────────────────────
   شاشتين: الجامعات، والكليات. البيانات من كتالوج التطبيق نفسه، فكل رقم هنا
   حقيقي: عدد المواد، عدد الفولدرات، وأنواع الماتريال الناقصة لكل مادة. */

const nf = new Intl.NumberFormat('ar-EG');

export function AcademicAdmin() {
  type Tab = 'universities' | 'faculties' | 'years' | 'departments' | 'subjects' | 'materials';
  const [tab, setTab] = useState<Tab>('universities');
  const [query, setQuery] = useState('');
  const [openFaculty, setOpenFaculty] = useState<string | null>('mechatronics');
  const faculties = useMemo(() => buildAcademicTree(), []);

  const totals = useMemo(
    () => ({
      faculties: faculties.length,
      withCatalogue: faculties.filter((f) => f.hasCatalogue).length,
      subjects: faculties.reduce((sum, f) => sum + f.subjects, 0),
      folders: faculties.reduce((sum, f) => sum + f.folders, 0),
      gaps: faculties.reduce(
        (sum, f) => sum + f.years.reduce((s, y) => s + y.semesters.reduce((n, sem) => n + sem.subjects.reduce((k, sub) => k + sub.missing.length, 0), 0), 0),
        0
      ),
    }),
    [faculties]
  );

  /* كل مادة في صف واحد: القسم والفرقة والترم وعدد الفولدرات والناقص.
     دي نفس أرقام شاشة الكليات، بس مسطّحة عشان تتقرأ كجدول واحد. */
  const flat = useMemo(
    () =>
      faculties.flatMap((faculty) =>
        faculty.years.flatMap((year) =>
          year.semesters.flatMap((sem) =>
            sem.subjects.map((subject) => ({
              dept: faculty.name,
              deptId: faculty.id,
              year: year.name,
              yearId: year.id,
              semester: sem.name,
              name: subject.name,
              folders: subject.folders,
              missing: subject.missing,
            }))
          )
        )
      ),
    [faculties]
  );

  const yearRows = useMemo(() => {
    const map = new Map<string, { id: string; name: string; depts: Set<string>; subjects: number; folders: number; gaps: number }>();
    for (const row of flat) {
      const entry = map.get(row.yearId) ?? { id: row.yearId, name: row.year, depts: new Set<string>(), subjects: 0, folders: 0, gaps: 0 };
      entry.depts.add(row.deptId);
      entry.subjects += 1;
      entry.folders += row.folders;
      entry.gaps += row.missing.length;
      map.set(row.yearId, entry);
    }
    return [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
  }, [flat]);

  const shownSubjects = useMemo(() => {
    const term = query.trim();
    if (!term) return flat;
    return flat.filter((row) => row.name.includes(term) || row.dept.includes(term) || row.year.includes(term));
  }, [flat, query]);

  const typeNames = Object.values(MATERIAL_TYPE_NAMES);

  return (
    <section className="rounded-2xl border border-border/60 bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-black text-foreground">
          <GraduationCap className="h-4 w-4 text-primary" />
          الهيكل الأكاديمي
        </h2>
        <div className="flex gap-1 rounded-full border border-border/60 bg-accent/40 p-1">
          {([
            ['universities', 'الجامعات'],
            ['faculties', 'الكليات'],
            ['years', 'السنوات'],
            ['departments', 'الأقسام العلمية'],
            ['subjects', 'المواد'],
            ['materials', 'المحاضرات والماتريال'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'universities' && (
        <div className="space-y-2">
          {UNIVERSITIES.map((uni) => (
            <div key={uni.id} className="rounded-xl border border-border/60 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-foreground">
                    <Building2 className="h-3.5 w-3.5 text-primary" />
                    {uni.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{uni.note}</div>
                </div>
                <div className="shrink-0 text-end">
                  <div className="text-[11px] text-muted-foreground">الكليات</div>
                  <div className="text-sm font-black tabular-nums text-foreground">{nf.format(totals.faculties)}</div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ['كليات ليها مواد', totals.withCatalogue],
                  ['مواد', totals.subjects],
                  ['فولدرات ماتريال', totals.folders],
                  ['أنواع ناقصة', totals.gaps],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg bg-accent/40 px-2 py-1.5">
                    <div className="text-[10px] text-muted-foreground">{label}</div>
                    <div className="text-[13px] font-bold tabular-nums text-foreground">{nf.format(Number(value))}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'faculties' && (
        <div className="space-y-1.5">
          {faculties.map((faculty) => {
            const open = openFaculty === faculty.id;
            return (
              <div key={faculty.id} className="rounded-xl border border-border/60">
                <button
                  type="button"
                  onClick={() => setOpenFaculty(open ? null : faculty.id)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-start"
                >
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold text-foreground">{faculty.name}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {faculty.hasCatalogue
                        ? `${nf.format(faculty.years.length)} فرقة · ${nf.format(faculty.subjects)} مادة · ${nf.format(faculty.folders)} فولدر`
                        : 'مفيش مواد مسجّلة للقسم ده في الكتالوج'}
                    </span>
                  </span>
                  {faculty.hasCatalogue ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
                  )}
                </button>

                {open && faculty.hasCatalogue && (
                  <div className="border-t border-border/60 px-3 py-2">
                    {faculty.years.map((year) => (
                      <div key={year.id} className="mb-2 last:mb-0">
                        <div className="mb-1 text-[11px] font-bold text-muted-foreground">{year.name}</div>
                        {year.semesters.map((sem) => (
                          <div key={sem.id} className="mb-1.5">
                            <div className="mb-0.5 text-[10.5px] text-muted-foreground">{sem.name}</div>
                            <table className="w-full text-[11px]">
                              <thead>
                                <tr className="text-muted-foreground">
                                  <th className="text-start font-normal">المادة</th>
                                  <th className="w-16 text-center font-normal">فولدرات</th>
                                  <th className="text-start font-normal">ناقص</th>
                                </tr>
                              </thead>
                              <tbody>
                                {sem.subjects.map((subject) => (
                                  <tr key={`${sem.id}-${subject.name}`} className="border-t border-border/40">
                                    <td className="py-1 pe-2 text-foreground">{subject.name}</td>
                                    <td className="py-1 text-center tabular-nums">
                                      {/* العدد ممكن يزيد عن خمسة: بعض المواد ليها فولدر
                                          زيادة (ملاحظات أو شيتات منفصلة)، فبنكتب الرقم
                                          نفسه بدل نسبة من خمسة. */}
                                      <span className={subject.missing.length === 0 ? 'text-emerald-600' : 'text-amber-600'}>
                                        {nf.format(subject.folders)}
                                      </span>
                                    </td>
                                    <td className="py-1 text-muted-foreground">
                                      {subject.missing.length === 0 ? '—' : subject.missing.join('، ')}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    ))}
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <FolderOpen className="h-3 w-3" />
                      الأنواع الخمسة: {Object.values(MATERIAL_TYPE_NAMES).join(' · ')}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'years' && (
        <div className="overflow-hidden rounded-xl border border-border/60">
          <table className="w-full text-[11.5px]">
            <thead className="bg-accent/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-normal">الفرقة</th>
                <th className="px-2 py-2 text-center font-normal">أقسام فيها مواد</th>
                <th className="px-2 py-2 text-center font-normal">مواد</th>
                <th className="px-2 py-2 text-center font-normal">فولدرات</th>
                <th className="px-2 py-2 text-center font-normal">أنواع ناقصة</th>
              </tr>
            </thead>
            <tbody>
              {yearRows.map((row) => (
                <tr key={row.id} className="border-t border-border/40">
                  <td className="px-3 py-2 font-bold text-foreground">{row.name}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-foreground">{nf.format(row.depts.size)}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-foreground">{nf.format(row.subjects)}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-foreground">{nf.format(row.folders)}</td>
                  <td className="px-2 py-2 text-center tabular-nums">
                    <span className={row.gaps === 0 ? 'text-emerald-600' : 'text-amber-600'}>{nf.format(row.gaps)}</span>
                  </td>
                </tr>
              ))}
              {['year4'].map((id) => (
                <tr key={id} className="border-t border-border/40 bg-amber-500/5">
                  <td className="px-3 py-2 font-bold text-foreground">الفرقة الرابعة</td>
                  <td className="px-2 py-2 text-center text-muted-foreground" colSpan={4}>
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      مفيش مواد مسجّلة للفرقة دي في الكتالوج
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-border/40 px-3 py-1.5 text-[10px] text-muted-foreground">
            الأرقام من كتالوج التطبيق: {nf.format(flat.length)} مادة في {nf.format(yearRows.length)} فرقة.
          </div>
        </div>
      )}

      {tab === 'departments' && (
        <div className="space-y-1.5">
          {faculties.map((faculty) => {
            const gaps = faculty.years.reduce(
              (sum, year) => sum + year.semesters.reduce((n, sem) => n + sem.subjects.reduce((k, sub) => k + sub.missing.length, 0), 0),
              0
            );
            return (
              <div key={faculty.id} className="flex items-center gap-3 rounded-xl border border-border/60 px-3 py-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/60">
                  <Building2 className="h-4 w-4 text-primary" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-foreground">{faculty.name}</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {faculty.hasCatalogue
                      ? `${nf.format(faculty.years.length)} فرقة · ${nf.format(faculty.subjects)} مادة · ${nf.format(faculty.folders)} فولدر · ${nf.format(gaps)} نوع ناقص`
                      : 'مفيش مواد مسجّلة للقسم ده في الكتالوج'}
                  </span>
                </span>
                {faculty.hasCatalogue ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
                )}
              </div>
            );
          })}
          <div className="px-1 pt-1 text-[10px] text-muted-foreground">
            الأقسام اللي من غير كتالوج بتظهر بقسمها وبحالتها، مش بتتشال من الشاشة.
          </div>
        </div>
      )}

      {tab === 'subjects' && (
        <div className="space-y-2">
          <label className="flex items-center gap-2 rounded-xl border border-border/60 bg-accent/20 px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="دوّر على مادة أو قسم"
              className="w-full bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{nf.format(shownSubjects.length)}</span>
          </label>
          <div className="max-h-[26rem] overflow-y-auto rounded-xl border border-border/60">
            <table className="w-full text-[11.5px]">
              <thead className="sticky top-0 bg-card text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-start font-normal">المادة</th>
                  <th className="px-2 py-2 text-start font-normal">القسم</th>
                  <th className="px-2 py-2 text-start font-normal">الفرقة</th>
                  <th className="px-2 py-2 text-center font-normal">فولدرات</th>
                  <th className="px-2 py-2 text-start font-normal">ناقص</th>
                </tr>
              </thead>
              <tbody>
                {shownSubjects.map((row) => (
                  <tr key={`${row.deptId}-${row.yearId}-${row.name}`} className="border-t border-border/40">
                    <td className="px-3 py-1.5 text-foreground">{row.name}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.dept}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.year}</td>
                    <td className="px-2 py-1.5 text-center tabular-nums">
                      <span className={row.missing.length === 0 ? 'text-emerald-600' : 'text-amber-600'}>{nf.format(row.folders)}</span>
                    </td>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.missing.length === 0 ? '—' : row.missing.join('، ')}</td>
                  </tr>
                ))}
                {shownSubjects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                      مفيش مادة بالاسم ده في الكتالوج.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'materials' && (
        <div className="max-h-[26rem] overflow-auto rounded-xl border border-border/60">
          <table className="w-full text-[11.5px]">
            <thead className="sticky top-0 bg-card text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-normal">المادة</th>
                {typeNames.map((name) => (
                  <th key={name} className="px-1.5 py-2 text-center font-normal">{name}</th>
                ))}
                <th className="px-2 py-2 text-center font-normal">فولدرات</th>
              </tr>
            </thead>
            <tbody>
              {flat.map((row) => (
                <tr key={`${row.deptId}-${row.yearId}-${row.name}`} className="border-t border-border/40">
                  <td className="px-3 py-1.5 text-foreground">
                    {row.name}
                    <span className="ms-1 text-[10px] text-muted-foreground">· {row.dept}</span>
                  </td>
                  {typeNames.map((name) => {
                    const has = !row.missing.includes(name);
                    return (
                      <td key={name} className="px-1.5 py-1.5 text-center">
                        {has ? (
                          <CheckCircle2 className="mx-auto h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <span className="mx-auto block h-1.5 w-1.5 rounded-full bg-amber-500/70" />
                        )}
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-center tabular-nums text-foreground">{nf.format(row.folders)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
