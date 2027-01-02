import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  SECTION_NUMBERS,
  departmentsFor,
  isValidName,
  nameWords,
  validateProfile,
  yearsWithContent,
  type StudentProfile,
} from '../../lib/studentProfile';

interface ProfileFormProps {
  initial?: StudentProfile | null;
  submitLabel: string;
  onSubmit: (profile: StudentProfile) => void;
}

function chipClass(selected: boolean, extra = '') {
  return `rounded-xl border px-2 text-label font-medium transition-colors cursor-pointer ${extra} ${
    selected
      ? 'border-brand bg-brand-tint font-semibold text-brand'
      : 'border-hair bg-card text-sub hover:border-brand/40'
  }`;
}

export function ProfileForm({ initial, submitLabel, onSubmit }: ProfileFormProps) {
  const years = useMemo(() => yearsWithContent(), []);
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [yearId, setYearId] = useState(initial?.yearId ?? '');
  const [deptId, setDeptId] = useState(initial?.deptId ?? '');
  const [section, setSection] = useState<number>(initial?.section ?? 0);
  const [touchedName, setTouchedName] = useState(false);

  const departments = departmentsFor(yearId);
  const draft: StudentProfile = {
    v: 1,
    fullName,
    yearId,
    deptId,
    section,
    savedAt: initial?.savedAt ?? '',
  };
  const error = validateProfile(draft);
  const nameError = touchedName && !isValidName(fullName);

  const pickYear = (id: string) => {
    setYearId(id);
    const options = departmentsFor(id);
    // لو الفرقة فيها قسم واحد متاح، نختاره بدل ما الطالب يدوس تاني.
    setDeptId(options.length === 1 ? options[0].id : options.some((d) => d.id === deptId) ? deptId : '');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (error) {
      setTouchedName(true);
      return;
    }
    onSubmit(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* الاسم الثلاثي */}
      <div>
        <label htmlFor="profile-full-name" className="mb-1.5 block text-label font-semibold text-ink">
          الاسم الثلاثي
        </label>
        <input
          id="profile-full-name"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          onBlur={() => setTouchedName(true)}
          placeholder="اكتب اسمك الثلاثي"
          autoComplete="name"
          className={`h-11 w-full rounded-xl border bg-card px-3 text-body text-ink placeholder:text-muted-ink focus:outline-none ${
            nameError ? 'border-destructive' : 'border-hair focus:border-brand'
          }`}
        />
        <p className={`mt-1 text-micro leading-relaxed ${nameError ? 'text-destructive' : 'text-muted-ink'}`}>
          {nameError
            ? 'الاسم لازم يكون ثلاثي — تلات كلمات على الأقل.'
            : `${nameWords(fullName).length.toLocaleString('ar-EG')} من 3 كلمات · الاسم واسم الأب واسم الجد.`}
        </p>
      </div>

      {/* الفرقة */}
      <fieldset>
        <legend className="mb-1.5 block text-label font-semibold text-ink">الفرقة</legend>
        <div className="flex flex-wrap gap-1.5">
          {years.map((year) => (
            <button
              key={year.id}
              type="button"
              onClick={() => pickYear(year.id)}
              aria-pressed={yearId === year.id}
              className={chipClass(yearId === year.id, 'h-11 min-w-[6.5rem] flex-1')}
            >
              {year.name}
            </button>
          ))}
        </div>
      </fieldset>

      {/* القسم */}
      <fieldset>
        <legend className="mb-1.5 block text-label font-semibold text-ink">القسم</legend>
        {!yearId ? (
          <p className="rounded-xl border border-dashed border-hair px-3 py-3 text-micro text-muted-ink">
            اختار الفرقة الأول عشان نعرض أقسامها.
          </p>
        ) : departments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-hair px-3 py-3 text-micro text-muted-ink">
            مفيش أقسام متاحة في الفرقة دي لسه.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-1.5">
            {departments.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => setDeptId(dept.id)}
                aria-pressed={deptId === dept.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-3 text-start transition-colors cursor-pointer ${
                  deptId === dept.id
                    ? 'border-brand bg-brand-tint'
                    : 'border-hair bg-card hover:border-brand/40'
                }`}
              >
                <span className={`text-body ${deptId === dept.id ? 'font-semibold text-brand' : 'font-medium text-ink'}`}>
                  {dept.name}
                </span>
                {deptId === dept.id && <Check className="h-4 w-4 shrink-0 text-brand" />}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      {/* السكشن */}
      <fieldset>
        <legend className="mb-1.5 flex w-full items-baseline justify-between text-label font-semibold text-ink">
          <span>السكشن</span>
          <span className="text-micro font-normal text-muted-ink">1 – 13 زي جدول الكلية</span>
        </legend>
        <div className="grid grid-cols-7 gap-1.5">
          {SECTION_NUMBERS.map((number) => (
            <button
              key={number}
              type="button"
              onClick={() => setSection(number)}
              aria-pressed={section === number}
              className={`h-10 rounded-lg border text-body font-semibold transition-colors cursor-pointer tnum ${
                section === number
                  ? 'border-brand bg-brand text-brand-ink'
                  : 'border-hair bg-card text-sub hover:border-brand/40'
              }`}
            >
              {number.toLocaleString('ar-EG')}
            </button>
          ))}
        </div>
      </fieldset>

      {error && (
        <p className="text-micro text-muted-ink">
          {isValidName(fullName) ? error : 'كمّل الاسم الثلاثي والفرقة والقسم والسكشن.'}
        </p>
      )}

      <button
        type="submit"
        disabled={!!error}
        className="h-11 w-full rounded-xl bg-brand text-body font-semibold text-brand-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        {submitLabel}
      </button>
    </form>
  );
}
