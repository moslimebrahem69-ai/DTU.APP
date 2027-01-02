import { useEffect, useRef, useState } from 'react';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { firstName } from '../../lib/studentProfile';
import { cityById, dayKey, duePrayer, type PrayerTime } from '../../lib/prayerTimes';
import { HankashBubble } from './HankashBubble';

/* تذكير الصلاة: لما يدخل وقت صلاة، حنكش بيقوله مرة واحدة باسمه.
   - المواقيت محسوبة على الجهاز لمدينة الطالب (مفيش نت ولا API).
   - مرة واحدة لكل صلاة في اليوم: لو اتقفل، مش هيرجع تاني لنفس الصلاة.
   - بيقفل لوحده بعد 45 ثانية لو الطالب ما لمسوش، وما بيكررش. */

const CITY_KEY = 'dtu-prayer-city';
const DONE_KEY = 'dtu-prayer-done';
const AUTO_HIDE_MS = 45000;

export function PrayerNudge() {
  const { profile } = useStudentProfile();
  const [prayer, setPrayer] = useState<PrayerTime | null>(null);
  const [shown, setShown] = useState(false);
  const hideTimer = useRef<number | null>(null);

  const name = firstName(profile?.fullName || '');

  /* قفل التذكير: بيتسجل لنفس الصلاة النهاردة، فمش هيرجع تاني */
  const dismiss = () => {
    if (prayer) {
      try {
        localStorage.setItem(DONE_KEY, `${dayKey()}:${prayer.name}`);
      } catch {
        /* مش مشكلة */
      }
    }
    setShown(false);
    window.setTimeout(() => setPrayer(null), 350);
  };

  useEffect(() => {
    const check = () => {
      if (prayer) return;
      let cityId: string | null = null;
      let done = '';
      try {
        cityId = localStorage.getItem(CITY_KEY);
        done = localStorage.getItem(DONE_KEY) || '';
      } catch {
        /* مش قادرين نقرا التخزين */
      }
      const due = duePrayer(cityById(cityId));
      if (!due || done === `${dayKey()}:${due.name}`) return;
      setPrayer(due);
      setShown(true);
    };

    check();
    const id = window.setInterval(check, 45000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prayer]);

  useEffect(() => {
    if (!prayer) return;
    hideTimer.current = window.setTimeout(dismiss, AUTO_HIDE_MS);
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prayer]);

  if (!prayer) return null;

  const greet = name ? `يا ${name}، ` : '';
  return (
    <HankashBubble
      title={`وقت ${prayer.label}`}
      shown={shown}
      lines={[`${greet}أذّن ${prayer.label} خلاص.`, 'قوم صلّي الأول، وأنا مستنيك ترجع تكمّل.']}
      action={{ label: 'قوم صلّي', onClick: dismiss }}
      onClose={dismiss}
    />
  );
}
