import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Square, RotateCcw, Clock, Volume2, Target, Maximize2, Timer as TimerIcon, ArrowLeft, Check, ChevronDown } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useTimer, TIMER_SOUNDS } from '../../hooks/useTimer';
import { FlipClock } from './FlipClock';
import { useTheme } from '../../contexts/ThemeContext';

export function StudyTimer() {
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [mode, setMode] = useState<'timer' | 'clock'>('timer');
  /* مكتبة النغمات مقفولة على خمس سطور، والزرار اللي تحت بيفتح الباقي في مكانه. */
  const [soundsOpen, setSoundsOpen] = useState(false);
  const soundListRef = useRef<HTMLDivElement | null>(null);
  const soundCardRef = useRef<HTMLDivElement | null>(null);
  const savedScrollRef = useRef(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  const {
    timeLeft,
    isRunning,
    isPaused,
    settings,
    currentSession,
    sessionCount,
    saveSettings,
    startTimer,
    pauseTimer,
    resetTimer,
    playSound,
    stopSound,
    isRinging,
  } = useTimer();

  /* المختارة لازم تفضل باينة وهي مقفولة: لو مكانها بعد الخمسة بنجيبها ونحطها
     مكان الخامسة، عشان تفضل ظاهرة من غير ما الطالب يفتح القايمة. */
  const visibleSounds = useMemo(() => {
    const head = TIMER_SOUNDS.slice(0, 5) as unknown as { id: string; file: string }[];
    if (soundsOpen) return TIMER_SOUNDS as unknown as { id: string; file: string }[];
    const selIdx = TIMER_SOUNDS.findIndex((snd) => snd.id === settings.soundType);
    if (selIdx < 5) return head;
    return [...head.slice(0, 4), TIMER_SOUNDS[selIdx] as unknown as { id: string; file: string }];
  }, [soundsOpen, settings.soundType]);

  /* مفيش صوت يفضل شغال بعد ما الكارت يخرج من الشاشة أو الصفحة تتقفل. */
  useEffect(() => {
    const node = soundCardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.every((entry) => !entry.isIntersecting)) stopSound();
      },
      { threshold: 0 }
    );
    io.observe(node);
    return () => {
      io.disconnect();
      stopSound();
    };
  }, [stopSound]);

  useEffect(() => {
    const event = new CustomEvent('dtu_timer_fullscreen', { detail: { isFullscreen } });
    window.dispatchEvent(event);
  }, [isFullscreen]);

  /* شاشة التركيز: بنقفل السكرول على html و body، وإلا الصفحة اللي ورا بتفضل بتتحرك
     تحت الطبقة السودة، وشريط السكرول بيفضل مكشوف في الجناب. */
  useEffect(() => {
    if (!isFullscreen) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [isFullscreen]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && mode === 'timer' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        if (isRunning) pauseTimer();
        else startTimer();
      } else if (e.key.toLowerCase() === 'r' && mode === 'timer' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        resetTimer();
      } else if (e.key.toLowerCase() === 'f') {
        setIsFullscreen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, startTimer, pauseTimer, resetTimer, mode]);

  const getTimerDigits = () => {
    const validSeconds = Math.max(0, timeLeft || 0);
    const hours = Math.floor(validSeconds / 3600);
    const minutes = Math.floor((validSeconds % 3600) / 60);
    const secs = validSeconds % 60;

    if (hours > 0) {
      return {
        part1: hours.toString().padStart(2, '0'),
        part2: minutes.toString().padStart(2, '0'),
        part3: secs.toString().padStart(2, '0'),
        hasHours: true
      };
    }
    return {
      part1: minutes.toString().padStart(2, '0'),
      part2: secs.toString().padStart(2, '0'),
      part3: '00',
      hasHours: false
    };
  };

  const getClockDigits = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return {
      hours: hours.toString().padStart(2, '0'),
      minutes,
      seconds,
      ampm
    };
  };

  const updateSettings = (key: string, value: any) => {
    saveSettings({ ...settings, [key]: value });
  };

  const calculateProgress = () => {
    const total = settings.pomodoroMode 
      ? (currentSession === 'work' ? settings.workDuration : settings.breakDuration) * 60 
      : settings.hours * 3600 + settings.minutes * 60 + settings.seconds;
    if (total <= 0) return 0;
    return Math.min(100, Math.max(0, ((total - timeLeft) / total) * 100));
  };

  const timerDigits = getTimerDigits();
  const clockDigits = getClockDigits(currentTime);

  /* مقاس ساعة شاشة التركيز: بيتحسب من العرض المتاح والارتفاع المتاح مع بعض.
     vw لوحدها كانت بتسيب الساعة 62px على الموبايل — نفس مقاس الساعة الصغيرة جوه الصفحة.
     كل رقم عرضه 0.68 من المقاس، والفواصل بينهم 0.14em، فبنقسم المساحة على مجموعهم. */
  const focusDigits = mode === 'clock' || timerDigits.hasHours ? 6 : 4;
  const focusFactor = focusDigits * 0.68 + (focusDigits - 2) * 0.112 + 0.08;
  const focusSize = `min(calc((100vw - 40px) / ${focusFactor.toFixed(2)}), calc(100vh - 244px), 196px)`;

  return (
    <>
      {/* Fullscreen Flip Clock Ambient Mode */}
      {createPortal(
        <AnimatePresence>
          {isFullscreen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] m-0 overflow-hidden bg-black text-white select-none"
              dir="ltr"
            >
              {/* الشريط اللي فوق — ملزوق في حرف الشاشة، مش بيزحزح الساعة */}
              <div className="absolute inset-x-0 top-0 z-10 p-4 sm:p-6 [@media(max-height:500px)]:p-2.5">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between rounded-2xl border border-zinc-900 bg-zinc-950/80 px-4 py-3">
                  <button
                    onClick={() => setIsFullscreen(false)}
                    className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>الوضع العادي</span>
                  </button>

                  <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900 p-1 shadow-inner">
                    <button
                      onClick={() => setMode('timer')}
                      className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${mode === 'timer' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                    >
                      التايمر
                    </button>
                    <button
                      onClick={() => setMode('clock')}
                      className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${mode === 'clock' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                    >
                      الساعة
                    </button>
                  </div>
                </div>
              </div>

              {/* الساعة الورقية في نص الشاشة بالظبط */}
              <div className="absolute inset-0 grid place-items-center px-4">
                <FlipClock
                  value={
                    mode === 'clock'
                      ? `${clockDigits.hours}:${clockDigits.minutes}:${clockDigits.seconds}`
                      : timerDigits.hasHours
                        ? `${timerDigits.part1}:${timerDigits.part2}:${timerDigits.part3}`
                        : `${timerDigits.part1}:${timerDigits.part2}`
                  }
                  className="fc-clock-solid"
                  style={{ '--fc-size': focusSize } as React.CSSProperties}
                />
              </div>

              {/* الأزرار تحت */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6 [@media(max-height:500px)]:p-2.5">
                <div className="mx-auto flex w-full max-w-md flex-col space-y-2.5">
                  {mode === 'timer' && (
                    <>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-zinc-500 transition-all duration-300"
                          style={{ width: `${calculateProgress()}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        <Button
                          dir="rtl"
                          onClick={isRunning ? pauseTimer : startTimer}
                          className="h-12 flex-1 gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-bold text-white hover:bg-zinc-700 sm:text-sm cursor-pointer"
                        >
                          {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          {isRunning ? 'إيقاف مؤقت' : (isPaused ? 'استكمال' : 'ابدأ التركيز')}
                        </Button>
                        <Button
                          dir="rtl"
                          onClick={resetTimer}
                          variant="outline"
                          className="h-12 flex-1 gap-1.5 rounded-xl border-zinc-800 bg-transparent text-xs font-bold text-zinc-400 hover:bg-zinc-900 hover:text-white sm:text-sm cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" /> إعادة ضبط
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
      {/* الواجهة العادية: لوحة واحدة، وخطوط شعرية بين الأقسام */}
      <div className="mx-auto w-full max-w-3xl">
        <div className="overflow-hidden rounded-2xl border border-hair bg-card">
          {/* الشاشة */}
          <div className="border-b border-hair px-4 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded-lg border border-hair bg-accent/40 p-0.5">
                {(['timer', 'clock'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-md px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      mode === m ? 'bg-card text-ink' : 'text-sub hover:text-ink'
                    }`}
                  >
                    {m === 'timer' ? 'التايمر' : 'الساعة'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-hair px-2.5 py-1.5 text-[11.5px] font-semibold text-sub transition-colors hover:border-brand/40 hover:text-brand cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                شاشة كاملة
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center">
              <FlipClock
                value={
                  mode === 'clock'
                    ? `${clockDigits.hours}:${clockDigits.minutes}:${clockDigits.seconds}`
                    : timerDigits.hasHours
                      ? `${timerDigits.part1}:${timerDigits.part2}:${timerDigits.part3}`
                      : `${timerDigits.part1}:${timerDigits.part2}`
                }
                style={
                  {
                    /* الحجم بيعتمد على عدد الخانات: ساعتين ودقيقتين وثواني
                       محتاجة أصغر من 01:00 عشان ماتطلعش برة الكارت. */
                    '--fc-size':
                      mode === 'clock'
                        ? 'clamp(56px, 17vw, 92px)'
                        : timerDigits.hasHours
                          ? 'clamp(64px, 20vw, 104px)'
                          : 'clamp(80px, 26vw, 128px)',
                  } as React.CSSProperties
                }
              />

              {mode === 'timer' && settings.pomodoroMode && (
                <div className="mt-3 flex items-center gap-2 text-[11.5px] text-sub">
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent/50 px-2 py-0.5 font-semibold text-ink">
                    <Target className="h-3 w-3" />
                    {t(currentSession === 'work' ? 'workSession' : 'breakSession')}
                  </span>
                  <span className="tabular-nums">
                    {sessionCount} {t('sessions')}
                  </span>
                </div>
              )}

              {mode === 'clock' && (
                <p className="mt-3 text-[11.5px] text-sub">قوم ذااكر ي صحبي و ملكش دعوه بالساعة</p>
              )}
            </div>

            {mode === 'timer' && (
              <>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Button
                    onClick={isRunning ? pauseTimer : startTimer}
                    className="min-w-[9rem] rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-4 w-4 ml-1.5" /> {t('pause')}
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 ml-1.5" /> {isPaused ? t('resume') : t('start')}
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={resetTimer}
                    className="rounded-xl border-hair px-4 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 ml-1.5" /> {t('reset')}
                  </Button>
                </div>

                <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-accent/60">
                  <div
                    className="h-full rounded-full bg-brand transition-[width] duration-300"
                    style={{ width: `${calculateProgress()}%` }}
                  />
                </div>
              </>
            )}
          </div>

          {mode === 'timer' && (
            <div className="divide-y divide-hair">
              {/* الوقت وبومودورو */}
              <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-6">
                <div>
                  <div className="mb-2 text-[10px] font-semibold text-muted-ink">{t('studyTimer')}</div>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      ['hours', t('hours'), 23],
                      ['minutes', t('minutes'), 59],
                      ['seconds', t('seconds'), 59],
                    ] as const).map(([key, label, max]) => (
                      <div key={key}>
                        <label className="mb-1 block text-[10px] font-semibold text-muted-ink">{label}</label>
                        <Input
                          type="number"
                          min="0"
                          max={max}
                          value={settings[key]}
                          onChange={(e) => updateSettings(key, parseInt(e.target.value) || 0)}
                          className="h-12 rounded-xl px-1 text-center text-[22px] font-black tabular-nums"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11.5px] font-semibold text-ink">{t('pomodoroMode')}</span>
                    <Switch
                      checked={settings.pomodoroMode}
                      onCheckedChange={(checked) => updateSettings('pomodoroMode', checked)}
                    />
                  </div>
                  {settings.pomodoroMode ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-muted-ink">
                          {t('workTime')} ({t('minutes')})
                        </label>
                        <Input
                          type="number"
                          min="1"
                          max="120"
                          value={settings.workDuration}
                          onChange={(e) => updateSettings('workDuration', parseInt(e.target.value) || 25)}
                          className="h-12 rounded-xl px-1 text-center text-[22px] font-black tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-muted-ink">
                          {t('breakTime')} ({t('minutes')})
                        </label>
                        <Input
                          type="number"
                          min="1"
                          max="60"
                          value={settings.breakDuration}
                          onChange={(e) => updateSettings('breakDuration', parseInt(e.target.value) || 5)}
                          className="h-12 rounded-xl px-1 text-center text-[22px] font-black tabular-nums"
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-ink">
                      الجلسة بتشتغل بالوقت اللي فوق، من غير فترات راحة.
                    </p>
                  )}
                </div>
              </div>

              {/* المنبّه رنّ: زرار كبير يوقفه، وشكل الشاشة كلها بتقول إنه بيرن */}
              {isRinging && (
                <div className="mx-4 mt-4 flex flex-col gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 sm:mx-6">
                  <p className="text-center text-[13px] font-bold text-rose-700 dark:text-rose-300">
                    المنبّه شغال
                  </p>
                  <button
                    type="button"
                    onClick={stopSound}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 text-[15px] font-bold text-white transition-colors hover:bg-rose-700"
                  >
                    <Square className="h-5 w-5 fill-current" />
                    إيقاف المنبّه
                  </button>
                  <p className="text-center text-[10.5px] text-rose-700/80 dark:text-rose-300/80">
                    بيسكت لوحده بعد دقيقة لو سبت الموبايل.
                  </p>
                </div>
              )}

              {/* مكتبة النغمات */}
              <div className="px-4 py-4 sm:px-6" ref={soundCardRef}>
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                    <Volume2 className="h-3.5 w-3.5 text-muted-ink" />
                    {t('soundLibrary')}
                  </div>
                  <button
                    type="button"
                    onClick={stopSound}
                    className="text-[11px] font-semibold text-muted-ink hover:text-ink cursor-pointer"
                  >
                    إيقاف الصوت
                  </button>
                </div>

                {/* سطر لكل نغمة: اللمس بيشغّلها ويختارها في نفس الوقت،
                    والمختارة عليها علامة صح. القايمة كلها في سكرول جوّه الكارت
                    عشان الصفحة ماتنطش وهي بتفتح. */}
                <div
                  ref={soundListRef}
                  className={`tone-scroll grid gap-1 ${soundsOpen ? 'max-h-[260px] overflow-y-auto overflow-x-hidden overscroll-contain pe-1' : ''}`}
                >
                  {visibleSounds.map((sound) => {
                    const active = settings.soundType === sound.id;
                    return (
                      <button
                        key={sound.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          updateSettings('soundType', sound.id);
                          playSound({ soundId: sound.id });
                        }}
                        className={`flex h-10 w-full items-center gap-2 rounded-lg border px-2.5 text-start transition-colors cursor-pointer ${
                          active
                            ? 'border-brand/40 bg-brand-tint'
                            : 'border-hair bg-transparent hover:border-brand/30'
                        }`}
                      >
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                            active ? 'border-brand bg-brand text-brand-ink' : 'border-hair'
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">
                          {t(`sound_${sound.id}`)}
                        </span>
                        <Volume2
                          className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-brand' : 'text-muted-ink/50'}`}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-expanded={soundsOpen}
                  onClick={() => {
                    savedScrollRef.current = soundListRef.current?.scrollTop ?? 0;
                    setSoundsOpen((open) => !open);
                    requestAnimationFrame(() => {
                      if (soundListRef.current) soundListRef.current.scrollTop = savedScrollRef.current;
                    });
                  }}
                  className="mt-2 flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-hair bg-canvas px-3 text-start transition-colors hover:border-brand/40 active:bg-brand-tint cursor-pointer"
                >
                  <span className="text-[11.5px] font-bold text-ink tnum">
                    {t('allTones')} · {TIMER_SOUNDS.length}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-ink transition-transform duration-200 ${
                      soundsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div className="mt-3 flex items-center gap-3">
                  <span className="shrink-0 text-[10px] font-semibold text-muted-ink">{t('volume')}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round((settings.soundVolume ?? 1) * 100)}
                    onChange={(e) => updateSettings('soundVolume', Number(e.target.value) / 100)}
                    className="h-1.5 w-full cursor-pointer accent-[var(--brand)]"
                    aria-label={t('volume')}
                  />
                  <span className="w-11 shrink-0 text-left text-[12.5px] font-bold tabular-nums text-muted-ink">
                    {Math.round((settings.soundVolume ?? 1) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
