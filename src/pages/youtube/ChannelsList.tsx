import { useMemo, useState } from 'react';
import { BookOpen, Box, Car, Cpu, Network, Play, SlidersHorizontal, X, Zap } from 'lucide-react';
import youtubeFeed from '../../data/youtubeVideos.json';
import { CHANNEL_NOTES } from './channelNotes';

/* ── دليل القنوات ───────────────────────────────────────────────────────────
   القايمة بتتبني من الفيديوهات اللي عندنا فعلاً في المنصة، مش من لوجوهات.
   كل قناة ليها سطرين: بتعلّم إيه، والطالب يستفيد منها في إيه — والسطرين
   متبنيين على عناوين الفيديوهات نفسها. القناة اللي مش عندنا منها فيديوهات
   مش بتظهر، ومفيش عدد وهمي: العدد المكتوب هو عدد الفيديوهات المتاحة هنا. */

type FeedVideo = { videoId: string; title: string; published: string; views: number | null; thumbnail?: string };
type FeedChannel = {
  id: string;
  name: string;
  url: string;
  channelId: string;
  avatar?: string;
  category?: string;
  language?: string;
  videos: FeedVideo[];
};

const CATEGORY_ICONS: Record<string, typeof BookOpen> = {
  mechatronics: Cpu,
  hvac: SlidersHorizontal,
  autotronics: Car,
  manufacturing: Box,
  renewable: Zap,
  it: Network,
  general: BookOpen,
};

const CATEGORY_NAMES: Record<string, string> = {
  mechatronics: 'ميكاترونكس',
  hvac: 'تبريد وتكييف',
  autotronics: 'أوتوترونكس',
  manufacturing: 'تصنيع وCAD',
  renewable: 'طاقة متجددة',
  it: 'تكنولوجيا المعلومات',
  general: 'علوم ورياضة',
};

const FEED = ((youtubeFeed as { channels?: FeedChannel[] }).channels ?? []).filter(
  (c) => Array.isArray(c.videos) && c.videos.length > 0 && CHANNEL_NOTES[c.channelId]
);

const ar = (n: number) => n.toLocaleString('ar-EG');

export function ChannelsList({ search, category }: { search: string; category: string }) {
  const [open, setOpen] = useState<FeedChannel | null>(null);
  const [playing, setPlaying] = useState<FeedVideo | null>(null);

  const term = search.trim().toLowerCase();
  const list = useMemo(
    () =>
      FEED.filter((c) => {
        if (category !== 'all' && c.category !== category) return false;
        if (!term) return true;
        const note = CHANNEL_NOTES[c.channelId];
        return (
          c.name.toLowerCase().includes(term) ||
          note.what.toLowerCase().includes(term) ||
          note.use.toLowerCase().includes(term) ||
          c.videos.some((v) => v.title.toLowerCase().includes(term))
        );
      }),
    [category, term]
  );

  return (
    <div>
      <p className="mb-2 text-label font-semibold text-ink">
        {ar(list.length)} قناة في الدليل
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {list.map((c) => {
          const note = CHANNEL_NOTES[c.channelId];
          const Icon = CATEGORY_ICONS[c.category ?? ''] ?? BookOpen;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setOpen(c)}
              className="flex items-start gap-2.5 rounded-xl border border-hair bg-card p-2.5 text-start transition-colors hover:border-brand/40 active:scale-[0.99] cursor-pointer"
            >
              {c.avatar ? (
                <img src={c.avatar} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full border border-hair object-cover" />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
                  <Icon className="h-4 w-4" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{c.name}</span>
                  <span className="shrink-0 rounded-full bg-brand-tint px-1.5 py-px text-[10px] font-semibold text-brand">
                    {CATEGORY_NAMES[c.category ?? ''] ?? 'عام'}
                  </span>
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-sub">{note.what}</span>
                <span className="mt-0.5 line-clamp-1 block text-[11px] text-muted-ink">{note.use}</span>
                <span className="mt-1 flex items-center gap-1 text-[10.5px] font-semibold text-brand">
                  <Play className="h-2.5 w-2.5 fill-brand text-brand" />
                  افتح القناة
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {list.length === 0 && <p className="py-8 text-center text-label text-muted-ink">مفيش قنوات مطابقة.</p>}

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={() => { setOpen(null); setPlaying(null); }}>
          <div
            className="max-h-[85vh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-card p-3 sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-body font-bold text-ink">{open.name}</div>
                <div className="mt-0.5 text-[11px] text-muted-ink">
                  {CHANNEL_NOTES[open.channelId].what} · {ar(open.videos.length)} فيديو متاح هنا
                </div>
              </div>
              <button type="button" onClick={() => { setOpen(null); setPlaying(null); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hair text-muted-ink cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {playing ? (
              <div className="mb-2 overflow-hidden rounded-xl bg-black">
                <iframe
                  key={playing.videoId}
                  src={`https://www.youtube.com/embed/${playing.videoId}?autoplay=1&rel=0`}
                  title={playing.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="aspect-video w-full"
                />
              </div>
            ) : null}

            <ul className="space-y-1">
              {open.videos.map((v) => (
                <li key={v.videoId}>
                  <button
                    type="button"
                    onClick={() => setPlaying(v)}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-start transition-colors cursor-pointer ${
                      playing?.videoId === v.videoId ? 'border-brand/50 bg-brand-tint' : 'border-hair hover:border-brand/30'
                    }`}
                  >
                    {v.thumbnail ? (
                      <img src={v.thumbnail} alt="" loading="lazy" className="h-9 w-14 shrink-0 rounded object-cover" />
                    ) : null}
                    <span className="line-clamp-2 min-w-0 flex-1 text-[11.5px] font-semibold text-ink">{v.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
