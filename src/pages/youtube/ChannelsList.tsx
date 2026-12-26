import { BookOpen, Box, Car, Cpu, Network, Wind, Zap } from 'lucide-react';
import { youtubeChannelsData, youtubeCategories } from '../../data/youtubeChannels';
import { ChannelCard } from './ChannelCard';

const ar = (n: number) => n.toLocaleString('ar-EG');

const CATEGORY_ICONS: Record<string, typeof BookOpen> = {
  mechatronics: Cpu,
  hvac: Wind,
  autotronics: Car,
  manufacturing: Box,
  renewable: Zap,
  it: Network,
  general: BookOpen,
};

const categoryName = (key: string) =>
  (youtubeCategories as Record<string, { name: string }>)[key]?.name ?? '';

/* القنوات بنفس نظام كروت الفيديوهات: شبكة، سطح الكارت، شيب الفئة،
   والاسم بوزن عنوان الفيديو. مفيش صورة للقناة في البيانات، فالمكان
   الداير بياخد أيقونة الفئة بدل ما نختلق صورة. */
export function ChannelsList({ search, category }: { search: string; category: string }) {
  const term = search.trim().toLowerCase();
  const list = youtubeChannelsData.filter((c) => {
    if (category !== 'all' && c.category !== category) return false;
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      c.description.toLowerCase().includes(term) ||
      c.tags.some((t) => t.toLowerCase().includes(term))
    );
  });

  return (
    <div>
      <p className="mb-2 text-micro text-muted-ink">
        {ar(list.length)} قناة من {ar(youtubeChannelsData.length)} قناة متحقق منها
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, index) => {
          const Icon = CATEGORY_ICONS[c.category] ?? BookOpen;
          return (
            <ChannelCard
              key={c.id}
              name={c.name}
              meta={c.language === 'ar' ? 'عربي' : c.language === 'en' ? 'إنجليزي' : 'عربي وإنجليزي'}
              icon={<Icon className="h-5 w-5" />}
              chip={categoryName(c.category) || undefined}
              description={c.description}
              onOpen={() => window.open(c.url, '_blank', 'noopener,noreferrer')}
              index={index}
            />
          );
        })}
      </div>

      {list.length === 0 && (
        <p className="py-8 text-center text-label text-muted-ink">مفيش قنوات مطابقة.</p>
      )}
    </div>
  );
}
