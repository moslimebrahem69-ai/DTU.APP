import { useMemo } from 'react';
import { Info, Sparkles } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '../ui/dialog';
import { computePoints, levelFor, LEVELS } from '../../lib/points';

/* ── المستوى والنقاط: الشارة في الهيرو + الشرح جنبها ──────────────────────
   الرقم بيتقرا من اللي التطبيق مسجله على الجهاز، والقواعد مكتوبة بالعربي
   في نفس المكان: الطالب ما يحتاجش يخمّن رقمه زاد ليه. */

const ar = (n: number) => n.toLocaleString('ar-EG');

export function LevelBadge() {
  const state = useMemo(() => computePoints(), []);
  const level = levelFor(state.total);

  return (
    <div className="mt-1.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(198,160,60,0.34)] bg-[rgba(198,160,60,0.14)] px-2.5 py-0.5 text-micro font-bold text-[#E3C87F]">
          <Sparkles className="h-3 w-3" />
          المستوى {ar(level.index + 1)} · {level.level.name}
        </span>
        <span className="tnum text-label font-bold text-[#F4EFE1]">{ar(state.total)} نقطة</span>

      </div>

      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(244,239,225,0.16)]">
        <span
          className="block h-full rounded-full bg-[#C6A03C]"
          style={{ width: `${Math.round(level.progress * 100)}%` }}
        />
      </div>
      <div className="mt-1">
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="inline-flex items-baseline gap-1 text-[0.6875rem] font-semibold leading-tight text-[#F4EFE1]/70 cursor-pointer"
            >
              <span>
                {level.next
                  ? `فاضل ${ar(level.toNext)} نقطة على «${level.next.name}»`
                  : 'وصلت أعلى مستوى في التطبيق'}
              </span>
              <Info className="h-3 w-3 shrink-0 translate-y-0.5 text-[#E3C87F]" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[86dvh] max-w-[calc(100vw-1.5rem)] gap-2 overflow-y-auto p-4 sm:max-w-[24rem] sm:p-5" dir="rtl">
            <div className="pe-6">
              <h2 className="text-title font-bold text-ink">النقاط والمستويات</h2>
              <p className="mt-1.5 text-body-sm leading-relaxed text-sub">
                النقاط بتتحسب من اللي عملته في التطبيق، وبتتقرا من السجل المحفوظ على جهازك — من أول يوم استخدمت فيه،
                مش من النهاردة. ومبتنقصش أبداً.
              </p>
            </div>

            <ul className="mt-3 divide-y divide-hair border-y border-hair">
              {state.lines.map((line) => (
                <li key={line.id} className="flex items-start justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="text-body-sm font-bold text-ink">{line.label}</p>
                    <p className="text-label leading-relaxed text-muted-ink">
                      {line.rule} · {line.countLabel}
                    </p>
                  </div>
                  <span
                    className={`tnum shrink-0 pt-0.5 text-body-sm font-bold ${
                      line.points > 0 ? 'text-brand' : 'text-muted-ink'
                    }`}
                  >
                    {ar(line.points)} نقطة
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-3">
              <h3 className="text-label font-semibold text-ink">المستويات</h3>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {LEVELS.map((lvl, i) => {
                  const current = i === level.index;
                  return (
                    <span
                      key={lvl.name}
                      className={`inline-flex items-baseline gap-1 rounded-full border px-2.5 py-1 text-micro ${
                        current
                          ? 'border-brand bg-brand-tint font-bold text-brand'
                          : 'border-hair text-muted-ink'
                      }`}
                    >
                      {lvl.name}
                      <span className="tnum opacity-70">{ar(lvl.min)}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            <p className="mt-2.5 text-micro leading-relaxed text-muted-ink">
              حضور المحاضرات مش متسجل في التطبيق، فمفيش نقاط عليه.
            </p>

            <DialogClose asChild>
              <button
                type="button"
                className="mt-3.5 h-9 w-full rounded-xl bg-brand text-body-sm font-bold text-brand-ink cursor-pointer"
              >
                تمام
              </button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
