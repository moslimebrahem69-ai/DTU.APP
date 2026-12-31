import { useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '../ui/dialog';
import { Check, Lock, Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme, useThemeFamilies } from '../../contexts/ThemeContext';
import { HinkishLookLayer } from './HinkishLook';
import { LOOKS, isLookUnlocked, useLook, writeLook, type LookId } from '../../lib/rewards';
import { LEVELS } from '../../lib/points';

/* ── المظهر وحنكش في مكان واحد ──────────────────────────────────────────
   تابين: «المظهر» فيه العيلات، و«حنكش» فيه أشكاله. كل حاجة بتتفتح بوصول
   المستوى، والمقفول بيقول إيه اللي بيفتحه ومش بيتاخد بالضغط. */

const ar = (n: number) => n.toLocaleString('ar-EG');

export function ThemePicker({ children }: { children: React.ReactNode }) {
  const { setFamily, setMode, mode } = useTheme();
  const { items, level } = useThemeFamilies();
  const currentLook = useLook();
  const [tab, setTab] = useState<'theme' | 'look'>('theme');
  const [look, setLook] = useState<LookId>(currentLook);

  const pickLook = (id: LookId) => {
    if (!isLookUnlocked(id, level.index)) return;
    setLook(id);
    writeLook(id);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="max-h-[88dvh] max-w-[calc(100vw-1.5rem)] gap-3 overflow-y-auto p-4 sm:max-w-[26rem] sm:p-5"
        dir="rtl"
      >
        <div className="pe-6">
          <h2 className="text-title font-bold text-ink">المظهر وحنكش</h2>
          <p className="mt-1 text-label leading-relaxed text-sub">
            كل مستوى بيفتح لونين جداد وشكل لحنكش. النقاط مبتتصرفش، اللي معاك بيفضل معاك.
          </p>
        </div>

        <div className="flex gap-1 rounded-xl border border-hair bg-card p-1">
          {([
            { id: 'theme', label: 'المظهر' },
            { id: 'look', label: 'حنكش' },
          ] as const).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={`h-8 flex-1 rounded-lg text-label font-semibold transition-colors cursor-pointer ${
                tab === id ? 'bg-brand text-brand-ink' : 'text-sub'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'theme' && (
          <>
            <div className="flex gap-1.5 rounded-xl border border-hair bg-card p-1">
              {([
                { id: 'light', label: 'نهاري', Icon: Sun },
                { id: 'dark', label: 'ليلي', Icon: Moon },
              ] as const).map(({ id, label, Icon }) => {
                const active = mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMode(id)}
                    aria-pressed={active}
                    className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-label font-semibold transition-colors cursor-pointer ${
                      active ? 'bg-brand text-brand-ink' : 'text-sub'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.unlocked}
                  onClick={() => item.unlocked && setFamily(item.id)}
                  aria-pressed={item.active}
                  className={`rounded-xl border p-2 text-start transition-colors ${
                    item.active ? 'border-brand bg-brand-tint' : 'border-hair bg-card'
                  } ${item.unlocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                >
                  {/* عينة العيلة: أرضية العيلة، وكارت صغير بسطرين نص، وبلوك
                      بلون العلامة — الشكل اللي الطالب هيشوفه فعلًا. */}
                  <span
                    className="flex h-9 items-stretch gap-1 rounded-lg p-1"
                    style={{ background: item.preview.canvas, border: `1px solid ${item.preview.ink}14` }}
                  >
                    <span
                      className="flex w-[48%] flex-col justify-center gap-1 rounded px-1.5"
                      style={{ background: item.preview.card, border: `1px solid ${item.preview.ink}1A` }}
                    >
                      <span className="h-1 w-full rounded" style={{ background: item.preview.ink, opacity: 0.3 }} />
                      <span className="h-1 w-2/3 rounded" style={{ background: item.preview.ink, opacity: 0.18 }} />
                    </span>
                    <span className="flex-1 rounded" style={{ background: item.preview.brand }} />
                  </span>

                  <span className="mt-1.5 flex items-center justify-between gap-1">
                    <span className={`text-label font-bold ${item.unlocked ? 'text-ink' : 'text-muted-ink'}`}>{item.name}</span>
                    {item.active && <Check className="h-3.5 w-3.5 shrink-0 text-brand" />}
                    {!item.unlocked && <Lock className="h-3 w-3 shrink-0 text-muted-ink" />}
                  </span>

                  <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
                    {item.unlocked
                      ? item.level === 1
                        ? 'متاح للكل'
                        : `اتفتح عند مستوى «${item.levelName}»`
                      : `مستوى «${item.levelName}» · ${ar(item.points)} نقطة`}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'look' && (
          <>
            <p className="text-label leading-relaxed text-sub">
              الشكل اللي تختاره هو اللي حنكش بيلبسه في كل مكان — على الرئيسية، وفي الشات، وفي البابل.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LOOKS.map((item) => {
                const unlocked = isLookUnlocked(item.id, level.index);
                const active = look === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => pickLook(item.id)}
                    aria-pressed={active}
                    className={`rounded-xl border p-2 text-start transition-colors ${
                      active ? 'border-brand bg-brand-tint' : 'border-hair bg-card'
                    } ${unlocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                  >
                    <span className="flex h-16 items-center justify-center">
                      <span className="relative inline-block h-16 w-[3.4rem]">
                        <img
                          src="/hinkish/v2/front_idle.webp"
                          alt=""
                          className={`h-full w-full object-contain ${unlocked ? '' : 'opacity-45 grayscale'}`}
                        />
                        {unlocked && <HinkishLookLayer look={item.id} />}
                      </span>
                    </span>

                    <span className="mt-1 flex items-center justify-between gap-1">
                      <span className={`text-label font-bold ${unlocked ? 'text-ink' : 'text-muted-ink'}`}>{item.name}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-brand" />}
                      {!unlocked && <Lock className="h-3 w-3 shrink-0 text-muted-ink" />}
                    </span>

                    <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
                      {unlocked
                        ? item.id === 'classic'
                          ? 'شكله الأصلي'
                          : `اتفتح عند مستوى «${LEVELS[item.level - 1]?.name ?? ''}»`
                        : `يتفتح عند مستوى «${LEVELS[item.level - 1]?.name ?? ''}» · ${ar(LEVELS[item.level - 1]?.min ?? 0)} نقطة`}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <p className="flex items-center gap-1.5 text-micro leading-relaxed text-muted-ink">
          <Sparkles className="h-3 w-3 shrink-0 text-brand" />
          مستواك دلوقتي «{level.level.name}»
          {level.next ? ` — وفاضل ${ar(level.toNext)} نقطة على «${level.next.name}»` : ' — وصلت أعلى مستوى'}
        </p>

        <DialogClose asChild>
          <button
            type="button"
            className="h-9 w-full rounded-xl bg-brand text-body-sm font-bold text-brand-ink cursor-pointer"
          >
            تمام
          </button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
