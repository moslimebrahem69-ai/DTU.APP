import { useState, useRef, useEffect, useCallback } from 'react';
import { addFocusMinutes } from '../lib/focusLog';

export interface TimerSettings {
  hours: number;
  minutes: number;
  seconds: number;
  soundType: string;
  soundVolume: number;
  pomodoroMode: boolean;
  workDuration: number;
  breakDuration: number;
}

/** خمسة عشر نغمة حقيقية، كل واحدة ملف صوتي مختلف في الطبقة والإيقاع والظرف —
 *  مش نفس الصفارة باسم تاني. */
export const TIMER_SOUNDS = [
  { id: 'classic', file: '/sounds/classic.mp3' },
  { id: 'digital', file: '/sounds/digital.mp3' },
  { id: 'chime', file: '/sounds/chime.mp3' },
  { id: 'sweep', file: '/sounds/sweep.mp3' },
  { id: 'pulse', file: '/sounds/pulse.mp3' },
  { id: 'bell', file: '/sounds/bell.mp3' },
  { id: 'marimba', file: '/sounds/marimba.mp3' },
  { id: 'arpeggio', file: '/sounds/arpeggio.mp3' },
  { id: 'gong', file: '/sounds/gong.mp3' },
  { id: 'tick', file: '/sounds/tick.mp3' },
  { id: 'fall', file: '/sounds/fall.mp3' },
  { id: 'wood', file: '/sounds/wood.mp3' },
  { id: 'glass', file: '/sounds/glass.mp3' },
  { id: 'thump', file: '/sounds/thump.mp3' },
  { id: 'bird', file: '/sounds/bird.mp3' },
] as const;

const SOUND_FILE: Record<string, string> = Object.fromEntries(
  TIMER_SOUNDS.map((sound) => [sound.id, sound.file])
);

export function useTimer() {
  const [settings, setSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem('dtu-timer-settings');
    return saved
      ? JSON.parse(saved)
      : {
          hours: 0,
          minutes: 25,
          seconds: 0,
          soundType: 'classic',
          soundVolume: 1,
          pomodoroMode: true,
          workDuration: 25,
          breakDuration: 5,
        };
  });

  const [currentSession, setCurrentSession] = useState<'work' | 'break'>('work');
  const [sessionCount, setSessionCount] = useState(0);

  // حساب الوقت الكلي بالثواني بناءً على وضع البومودورو أو العادي
  const calculateTotalSeconds = useCallback(
    (s: TimerSettings, session: 'work' | 'break') => {
      if (s.pomodoroMode) {
        const minutes = session === 'work' ? s.workDuration : s.breakDuration;
        return (minutes || 0) * 60;
      }
      return (s.hours || 0) * 3600 + (s.minutes || 0) * 60 + (s.seconds || 0);
    },
    []
  );

  const [timeLeft, setTimeLeft] = useState<number>(() => calculateTotalSeconds(settings, currentSession));
  const [isRunning, setIsRunning] = useState(false);

  const [isPaused, setIsPaused] = useState(false);

  const workerRef = useRef<Worker | null>(null);

  // تحديث الوقت المتبقي عند تغيير الإعدادات إذا لم يكن العداد يعمل
  useEffect(() => {
    if (finishedRef.current) return;
    if (!isRunning && !isPaused) {
      setTimeLeft(calculateTotalSeconds(settings, currentSession));
    }
  }, [settings, currentSession, isRunning, isPaused, calculateTotalSeconds]);

  const saveSettings = useCallback((newSettings: TimerSettings) => {
    setSettings(newSettings);
    localStorage.setItem('dtu-timer-settings', JSON.stringify(newSettings));
  }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  /* المنبّه بيرن لحد ما الطالب يوقفه، وبعد دقيقة بيسكت لوحده — عشان لو
     ساب الموبايل وقفل الشاشة مايفضلش يرن للصبح. */
  const [isRinging, setIsRinging] = useState(false);
  /* خلص التايمر: الساعة تفضل على 00:00 لحد ما الطالب يبدأ أو يعيد،
     مش ترجع لمدة الجلسة كأنها ما اشتغلتش. */
  const finishedRef = useRef(false);

  /** بيشغّل نغمة من الملفات: صوت حقيقي مسجّل، بمستوى الصوت اللي اختاره،
   *  وبيعيد من غير ما يقصّ. المعاينة مرة واحدة، والمنبّه بيفضل يرن. */
  const playSound = useCallback(
    (options?: { loop?: boolean; soundId?: string }) => {
      const src = SOUND_FILE[options?.soundId ?? settings.soundType] || SOUND_FILE.classic;
      try {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        const audio = new Audio(src);
        audio.volume = Math.min(1, Math.max(0, settings.soundVolume ?? 1));
        audio.loop = options?.loop === true;
        void audio.play().catch(() => {
          /* المتصفح رافض يشغّل صوت قبل أي لمسة — بنسكت ومش بنكسر التايمر */
        });
        audioRef.current = audio;
        if (options?.loop) setIsRinging(true);
      } catch {
        /* مفيش صوت؟ التايمر بيكمل شغله عادي */
      }
    },
    [settings.soundType, settings.soundVolume]
  );

  const stopSound = useCallback(() => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsRinging(false);
  }, []);

  /* قافل الصفحة أو راح لصفحة تانية: الصوت يقف معاه، مايفضلش يرن في الخلفية */
  useEffect(() => () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const showNotification = useCallback((message: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('DTU Study Timer', {
        body: message,
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-mono-96.png',
      });
    }
  }, []);

  const startTimer = useCallback(() => {
    finishedRef.current = false;
    stopSound();
    let targetTime = timeLeft;

    // إصلاح المشكلة الأساسية: إذا كان الوقت 0 يتم حسابه محلياً فوراً
    if (targetTime <= 0) {
      targetTime = calculateTotalSeconds(settings, currentSession);
      if (targetTime <= 0) return; // عدم البدء إذا كانت المدة صفرية
      setTimeLeft(targetTime);
    }

    setIsRunning(true);
    setIsPaused(false);

    try {
      window.dispatchEvent(new CustomEvent('dtu-timer-start'));
    } catch {
      /* مش مشكلة */
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    if (!workerRef.current) {
      const workerBlob = new Blob(
        [
          `
        let intervalId = null;
        let timeLeft = 0;

        self.onmessage = function(e) {
          const { type, time } = e.data;
          
          if (type === 'start') {
            if (intervalId) clearInterval(intervalId);
            timeLeft = time;
            intervalId = setInterval(() => {
              timeLeft--;
              self.postMessage({ type: 'tick', timeLeft });
              
              if (timeLeft <= 0) {
                clearInterval(intervalId);
                self.postMessage({ type: 'finished' });
              }
            }, 1000);
          } else if (type === 'pause') {
            if (intervalId) clearInterval(intervalId);
          } else if (type === 'reset') {
            if (intervalId) clearInterval(intervalId);
            timeLeft = 0;
          }
        };
      `,
        ],
        { type: 'application/javascript' }
      );

      workerRef.current = new Worker(URL.createObjectURL(workerBlob));

      workerRef.current.onmessage = (e) => {
        const { type, timeLeft: newTimeLeft } = e.data;

        if (type === 'tick') {
          setTimeLeft(newTimeLeft);
        } else if (type === 'finished') {
          finishedRef.current = true;
          setTimeLeft(0);
          setIsRunning(false);
          setIsPaused(false);
          playSound({ loop: true });
          /* حنكش على التايمر بيسمع الحدثين دول: بدأ / خلص */
          try {
            window.dispatchEvent(new CustomEvent('dtu-timer-finish'));
          } catch {
            /* مش مشكلة */
          }
          if (stopTimerRef.current !== null) window.clearTimeout(stopTimerRef.current);
          stopTimerRef.current = window.setTimeout(() => {
            if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
              audioRef.current = null;
            }
            setIsRinging(false);
          }, 60_000);

          // جلسة شغل خلصت: سجّل دقايقها عشان الرئيسية تعرض تقدم اليوم
          if (currentSession === 'work') {
            addFocusMinutes(Math.max(1, Math.round(calculateTotalSeconds(settings, 'work') / 60)));
          }

          if (settings.pomodoroMode) {
            setCurrentSession((prevSession) => {
              const nextSession = prevSession === 'work' ? 'break' : 'work';
              if (nextSession === 'work') {
                setSessionCount((prev) => prev + 1);
              }
              showNotification(`${nextSession === 'work' ? 'Work' : 'Break'} session finished!`);
              return nextSession;
            });
          } else {
            showNotification('Timer finished!');
          }
        }
      };
    }

    // إرسال targetTime المضمون بدلاً من timeLeft القديم
    workerRef.current.postMessage({ type: 'start', time: targetTime });
  }, [timeLeft, settings, currentSession, calculateTotalSeconds, playSound, showNotification, stopSound]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
    setIsPaused(true);
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'pause' });
    }
  }, []);

  const resetTimer = useCallback(() => {
    finishedRef.current = false;
    stopSound();
    setIsRunning(false);
    setIsPaused(false);
    try {
      window.dispatchEvent(new CustomEvent('dtu-timer-reset'));
    } catch {
      /* مش مشكلة */
    }
    const total = calculateTotalSeconds(settings, currentSession);
    setTimeLeft(total);
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'reset' });
    }
  }, [calculateTotalSeconds, settings, currentSession]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // تجنب تداخل الاختصارات أثناء الكتابة في مدخلات الأرقام
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (isRunning) {
          pauseTimer();
        } else {
          startTimer();
        }
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        resetTimer();
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        setSettings((prev) => {
          const updated = { ...prev, pomodoroMode: !prev.pomodoroMode };
          localStorage.setItem('dtu-timer-settings', JSON.stringify(updated));
          return updated;
        });
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isRunning, startTimer, pauseTimer, resetTimer]);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // قفل الشاشة: طول ما الجلسة شغالة الشاشة مش بتنطفي، عشان المنبّه يلاقي
  // الصفحة حية. بيتفك أول ما الجلسة تقف أو تتوقف مؤقتاً أو تخلص.
  useEffect(() => {
    if (!isRunning || isPaused) return;
    let lock: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    const wakeLock = (navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    }).wakeLock;
    const acquire = async () => {
      if (!wakeLock) return;
      try {
        const held = await wakeLock.request('screen');
        if (cancelled) {
          void held.release();
          return;
        }
        lock = held;
      } catch {
        /* المتصفح رفض القفل، الجلسة بتكمل عادي */
      }
    };
    void acquire();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !lock) void acquire();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      if (lock) void lock.release();
    };
  }, [isRunning, isPaused]);

  return {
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
  };
}