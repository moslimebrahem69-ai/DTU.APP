import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { enterTransition } from '../lib/motion';
import { ArrowUpLeft, Bot, ChevronLeft, FileText, PlayCircle, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SearchAndFilter } from '../components/Common/SearchAndFilter';
import { SiteLogo } from '../components/Common/SiteLogo';
import { UniversalViewerModal } from '../components/Common/UniversalViewerModal';
import { learningPlatformsData, learningPlatformCategories } from '../data/learningPlatforms';
import { ETH_COURSES } from '../data/ethz';
import { useTheme } from '../contexts/ThemeContext';
import { openSmartLink } from '../utils/urlHelper';

const LANGUAGE_LABEL: Record<string, string> = {
  ar: 'عربي',
  en: 'إنجليزي',
  both: 'عربي وإنجليزي',
};

/** جمع عربي بسيط: ٣–١٠ جمع، وغيره مفرد. */
const count = (v: number, singular: string, plural: string) =>
  `${v.toLocaleString('ar-EG')} ${v >= 3 && v <= 10 ? plural : singular}`;

const categoryName = (key: string) => {
  const category = (learningPlatformCategories as Record<string, { name: string }>)[key];
  return category?.name ?? key;
};

export function LearningPlatformsPage() {
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('both');
  const [paidFilter, setPaidFilter] = useState('both');
  const [selectedItem, setSelectedItem] = useState<{ url: string; title: string } | null>(null);

  const filteredPlatforms = useMemo(() => {
    return learningPlatformsData.filter((platform) => {
      const matchesSearch =
        platform.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        platform.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        platform.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || platform.category === categoryFilter;
      const matchesLanguage =
        languageFilter === 'both' || platform.language === languageFilter || platform.language === 'both';
      const matchesPaid =
        paidFilter === 'both' ||
        (paidFilter === 'free' && !platform.paid) ||
        (paidFilter === 'paid' && platform.paid);
      return matchesSearch && matchesCategory && matchesLanguage && matchesPaid;
    });
  }, [searchTerm, categoryFilter, languageFilter, paidFilter]);

  return (
    <div className="pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">{t('learningPlatforms')}</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          منصات تعلّم محلية وعالمية، بلوجوها وكل حاجة عنها في مكان واحد.
        </p>
      </header>

      {/* ── قسم ETH Zürich: كورسات المجموعة اللي مادتها منشورة، ومفتوحة هنا ── */}
      <section className="mb-3 overflow-hidden rounded-2xl border border-brand-hair bg-card">
        <div className="flex items-center justify-between border-b border-hair bg-brand-tint px-3.5 py-2.5">
          <div>
            <h2 className="text-label font-bold text-ink">ETH Zürich</h2>
            <p className="mt-0.5 text-micro text-sub">
              كورسات المجموعة اللي محاضراتها وسلايداتها منشورة، مفتوحة هنا.
            </p>
          </div>
          <span className="shrink-0 rounded-md bg-brand/12 px-1.5 py-0.5 text-[9px] font-bold text-brand">
            جديد
          </span>
        </div>
        <div className="divide-y divide-hair">
          <Link
            to="/course/robot-learning"
            className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
              <Bot className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span dir="ltr" className="block truncate text-right text-body-sm font-bold text-ink">
                Robot Learning
              </span>
              <span className="mt-0.5 block truncate text-micro text-sub">تعلّم الروبوتات</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[10px] font-semibold text-muted-ink">
                <span className="inline-flex items-center gap-0.5">
                  <PlayCircle className="h-3 w-3" /> ١١ محاضرة
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <FileText className="h-3 w-3" /> سلايدات وأوراق
                </span>
                <span>٤ دروس عملية</span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 text-brand" />
          </Link>

          {ETH_COURSES.map((course) => {
            const sessions = course.sessions?.length ?? 0;
            const recorded = course.sessions?.filter((session) => session.video).length ?? 0;
            const papers = course.papers?.length ?? 0;
            return (
              <Link
                key={course.slug}
                to={`/course/ethz/${course.slug}`}
                className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-canvas text-sub">
                  {course.kind === 'seminar' ? <Users className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span dir="ltr" className="block truncate text-right text-body-sm font-bold text-ink">
                    {course.title}
                  </span>
                  <span className="mt-0.5 block truncate text-micro text-sub">{course.titleAr}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[10px] font-semibold text-muted-ink">
                    {sessions > 0 && <span>{count(sessions, 'جلسة', 'جلسات')}</span>}
                    {recorded > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-brand">
                        <PlayCircle className="h-3 w-3" /> {count(recorded, 'مسجّلة', 'مسجّلة')}
                      </span>
                    )}
                    {papers > 0 && <span>{count(papers, 'ورقة', 'أوراق')}</span>}
                  </span>
                </span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink" />
              </Link>
            );
          })}
        </div>
      </section>

      <SearchAndFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        category={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={learningPlatformCategories}
        showLanguageFilter={true}
        languageFilter={languageFilter}
        onLanguageFilterChange={setLanguageFilter}
        showPaidFilter={true}
        paidFilter={paidFilter}
        onPaidFilterChange={setPaidFilter}
      />

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPlatforms.map((platform, index) => (
          <motion.article
            key={platform.id}
            initial={animationsEnabled && index < 12 ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={animationsEnabled && index < 12 ? enterTransition(index) : { duration: 0 }}
            className="flex flex-col rounded-2xl border border-hair bg-card p-3"
            /* الصفحة فيها ٢٦٨ منصة: الكروت اللي بره الشاشة مش بتترسم ولا
               بتتحسب، فالنزول والفلترة يفضلوا سريعين. */
            style={{ contentVisibility: 'auto', containIntrinsicSize: '132px' }}
          >
            <div className="flex items-start gap-2.5">
              <SiteLogo url={platform.url} name={platform.name} size={40} />
              <div className="min-w-0 flex-1">
                {/* العنوان بيتقرا كامل: سطرين بحد أقصى، ومفيش قطع من الأول
                    زي ما كان بيحصل مع العناوين الإنجليزية في سياق عربي. */}
                <h2 dir="auto" className="line-clamp-2 break-words text-body font-bold leading-snug text-ink">
                  {platform.name}
                </h2>
                <p className="mt-0.5 truncate text-micro text-muted-ink">{categoryName(platform.category)}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                  platform.paid ? 'bg-amber-500/12 text-amber-700' : 'bg-emerald-500/12 text-emerald-700'
                }`}
              >
                {platform.paid ? 'مدفوع' : 'مجاني'}
              </span>
            </div>

            <p className="mt-2 line-clamp-2 text-label leading-relaxed text-sub">{platform.description}</p>

            <div className="mt-2.5 flex items-center gap-1.5 border-t border-hair pt-2.5">
              <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[9px] font-medium text-muted-ink">
                {LANGUAGE_LABEL[platform.language] ?? platform.language}
              </span>
              <button
                type="button"
                onClick={() => openSmartLink(platform.url, platform.name, setSelectedItem)}
                className="ms-auto flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink cursor-pointer"
              >
                زيارة
                <ArrowUpLeft className="h-3 w-3" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {filteredPlatforms.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-label text-muted-ink">مفيش منصات مطابقة للبحث.</p>
        </div>
      )}

      {selectedItem && (
        <UniversalViewerModal
          url={selectedItem.url}
          title={selectedItem.title}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
