import { BookOpen, Box, Car, Cpu, Network, Wind, Zap } from 'lucide-react';
import { youtubeChannelsData, youtubeCategories } from '../../data/youtubeChannels';
import youtubeFeed from '../../data/youtubeVideos.json';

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

type FeedChannel = {
  name: string;
  avatar: string;
  videos: unknown[];
};

/* القنوات اللي في الفيد بتاع يوتيوب عندها صورة وعدد فيديوهات؛ الباقي
   عندنا اسمه ولغته بس. بنطابق بالاسم عشان البلاطة تبقى واحدة في الشكل. */
const FEED: FeedChannel[] = ((youtubeFeed as { channels?: FeedChannel[] }).channels ?? []).map((c) => ({
  name: c.name,
  avatar: c.avatar,
  videos: Array.isArray(c.videos) ? c.videos : [],
}));

const feedFor = (name: string) =>
  FEED.find((f) => f.name.trim().toLowerCase() === name.trim().toLowerCase());

/* بلاطة القناة: صورة دايرة كبيرة، الاسم بوزن حقيقي، وسطر تاني هادي.
   مفيش وصف ولا زرار جوه — البلاطة كلها بتتضغط. */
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

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {list.map((c) => {
          const Icon = CATEGORY_ICONS[c.category] ?? BookOpen;
          const feed = feedFor(c.name);
          /* الصورة والعدد: اللي في داتا القناة الأول، وبعده الفيد. */
          const avatar = c.avatar ?? feed?.avatar;
          const count = c.videoCount ?? (feed && feed.videos.length > 0 ? feed.videos.length : null);
          const meta = count
            ? `${ar(count)} فيديو`
            : c.language === 'ar'
            ? 'عربي'
            : c.language === 'en'
            ? 'إنجليزي'
            : 'عربي وإنجليزي';

          return (
            <button
              key={c.id}
              type="button"
              onClick={() => window.open(c.url, '_blank', 'noopener,noreferrer')}
              title={c.name}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-hair bg-card px-1.5 pb-2.5 pt-3 text-center transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:border-brand/40 active:scale-[0.97] active:duration-[120ms] cursor-pointer"
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt=""
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-full border border-hair object-cover"
                />
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-brand-hair bg-brand-tint text-brand">
                  <Icon className="h-6 w-6" />
                </span>
              )}

              <span className="line-clamp-2 min-h-[2.1em] text-[12px] font-semibold leading-snug text-ink">
                {c.name}
              </span>
              <span className="text-[10px] text-muted-ink">{meta}</span>
            </button>
          );
        })}
      </div>

      {list.length === 0 && (
        <p className="py-8 text-center text-label text-muted-ink">مفيش قنوات مطابقة.</p>
      )}
    </div>
  );
}
