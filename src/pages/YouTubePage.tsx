import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { SearchAndFilter } from '../components/Common/SearchAndFilter';
import { UniversalViewerModal } from '../components/Common/UniversalViewerModal';
import { youtubeChannelsData, youtubeCategories } from '../data/youtubeChannels';
import { useTheme } from '../contexts/ThemeContext';
import { openSmartLink } from '../utils/urlHelper';

const LANGUAGE_LABEL: Record<string, string> = {
  ar: 'عربي',
  en: 'إنجليزي',
  both: 'عربي وإنجليزي',
};

/** أغلفة بلون مختلف لكل تصنيف عشان الشبكة تبان زي شبكة فيديوهات مش مربعات فاضية. */
const COVERS = [
  { bg: 'bg-[#EDEFFF] dark:bg-[#1E2033]', ink: 'text-[#4F46E5]/25 dark:text-[#9C97FF]/30', chip: 'text-[#4F46E5] dark:text-[#9C97FF]' },
  { bg: 'bg-[#E9F7F4] dark:bg-[#152A26]', ink: 'text-[#0F766E]/25 dark:text-[#5ED3C3]/30', chip: 'text-[#0F766E] dark:text-[#5ED3C3]' },
  { bg: 'bg-[#FFF4E8] dark:bg-[#2B2113]', ink: 'text-[#B45309]/25 dark:text-[#F0B26B]/30', chip: 'text-[#B45309] dark:text-[#F0B26B]' },
  { bg: 'bg-[#FDECF3] dark:bg-[#2B1620]', ink: 'text-[#BE185D]/25 dark:text-[#F58BB4]/30', chip: 'text-[#BE185D] dark:text-[#F58BB4]' },
  { bg: 'bg-[#EAF3FF] dark:bg-[#14202E]', ink: 'text-[#1D4ED8]/25 dark:text-[#74B4F7]/30', chip: 'text-[#1D4ED8] dark:text-[#74B4F7]' },
  { bg: 'bg-[#F1EDFF] dark:bg-[#211A33]', ink: 'text-[#6D28D9]/25 dark:text-[#BFA0F7]/30', chip: 'text-[#6D28D9] dark:text-[#BFA0F7]' },
];

const categoryName = (key: string) => {
  const category = (youtubeCategories as Record<string, { name: string }>)[key];
  return category?.name ?? key;
};

export function YouTubePage() {
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('both');
  const [selectedItem, setSelectedItem] = useState<{ url: string; title: string } | null>(null);

  const filteredChannels = useMemo(() => {
    return youtubeChannelsData.filter((channel) => {
      const matchesSearch =
        channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        channel.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        channel.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || channel.category === categoryFilter;
      const matchesLanguage =
        languageFilter === 'both' || channel.language === languageFilter || channel.language === 'both';
      return matchesSearch && matchesCategory && matchesLanguage;
    });
  }, [searchTerm, categoryFilter, languageFilter]);

  return (
    <div className="pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">{t('youtubeChannels')}</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          قنوات يوتيوب تعليمية في كل التخصصات. اضغط على أي قناة تفتحها في يوتيوب.
        </p>
      </header>

      <SearchAndFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        category={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={youtubeCategories}
        showLanguageFilter={true}
        languageFilter={languageFilter}
        onLanguageFilterChange={setLanguageFilter}
      />

      <div className="mt-3 grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredChannels.map((channel, index) => {
          const initial = (channel.name.trim()[0] ?? '؟').toUpperCase();
          return (
            <motion.button
              key={channel.id}
              type="button"
              onClick={() => openSmartLink(channel.url, channel.name, setSelectedItem)}
              initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: animationsEnabled ? Math.min(index * 0.015, 0.3) : 0 }}
              className="group text-start cursor-pointer"
            >
              {/* الغلاف — نفس شكل مصغّرة الفيديو */}
              <div
                className={`relative aspect-video overflow-hidden rounded-xl border border-hair ${
                  COVERS[index % COVERS.length].bg
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute inset-0 grid place-items-center select-none text-[64px] font-black ${
                    COVERS[index % COVERS.length].ink
                  }`}
                >
                  {initial}
                </span>
                <span
                  className={`absolute start-1.5 top-1.5 max-w-[70%] truncate rounded bg-white/75 px-1.5 py-0.5 text-[9px] font-semibold dark:bg-white/10 ${
                    COVERS[index % COVERS.length].chip
                  }`}
                >
                  {categoryName(channel.category)}
                </span>
                <span className="absolute bottom-1.5 start-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/90 shadow-sm transition-transform group-hover:scale-105">
                  <Play className="ms-0.5 h-3 w-3 fill-brand text-brand" />
                </span>
                <span className="absolute bottom-1.5 end-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                  قناة
                </span>
              </div>

              {/* بيانات زي كارت الفيديو في يوتيوب */}
              <div className="mt-2 flex items-start gap-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-tint text-micro font-bold text-brand">
                  {initial}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-body font-semibold leading-snug text-ink">
                    {channel.name}
                  </span>
                  <span className="mt-0.5 block truncate text-micro text-muted-ink" title={LANGUAGE_LABEL[channel.language]}>
                    {channel.description.length > 46 ? `${channel.description.slice(0, 46).trim()}…` : channel.description}
                  </span>
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {filteredChannels.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-label text-muted-ink">مفيش قنوات مطابقة للبحث.</p>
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
