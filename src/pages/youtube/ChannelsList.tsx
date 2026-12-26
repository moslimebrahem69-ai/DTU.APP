import { ArrowUpLeft, Youtube } from 'lucide-react';
import { youtubeChannelsData, youtubeCategories } from '../../data/youtubeChannels';

const ar = (n: number) => n.toLocaleString('ar-EG');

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

  const groups = (Object.keys(youtubeCategories) as string[])
    .map((key) => ({
      key,
      name: (youtubeCategories as Record<string, { name: string }>)[key].name,
      items: list.filter((c) => c.category === key),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div>
      <p className="mb-2 text-micro text-muted-ink">{ar(list.length)} قناة من {ar(youtubeChannelsData.length)} قناة متحقق منها</p>
      <div className="space-y-3">
        {groups.map((g) => (
          <section key={g.key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <h2 className="text-body-sm font-bold text-ink">{g.name}</h2>
              <span className="text-micro text-muted-ink">{ar(g.items.length)}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
              {g.items.map((c) => (
                <article key={c.id} className="rounded-2xl border border-hair bg-card p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-body-sm font-bold text-ink">{c.name}</h3>
                    <span className="shrink-0 rounded-full border border-hair px-1.5 py-0.5 text-[9px] font-semibold text-muted-ink">
                      {c.language === 'ar' ? 'عربي' : c.language === 'en' ? 'إنجليزي' : 'الاتنين'}
                    </span>
                  </div>
                  <p className="mt-1 text-label leading-relaxed text-sub">{c.description}</p>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tap-44 mt-2 inline-flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink"
                  >
                    <Youtube className="h-3 w-3" />
                    افتح القناة
                    <ArrowUpLeft className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        ))}
        {groups.length === 0 && <p className="py-8 text-center text-label text-muted-ink">مفيش قنوات مطابقة.</p>}
      </div>
    </div>
  );
}
