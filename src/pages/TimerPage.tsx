import { useTranslation } from 'react-i18next';
import { StudyTimer } from '../components/Timer/StudyTimer';
import { HinkishTimer } from '../components/Timer/HinkishTimer';

export function TimerPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-3 pb-32 pt-1 sm:pb-8">
      <div>
        <h1 className="text-[19px] font-bold leading-tight text-ink sm:text-2xl">{t('studyTimer')}</h1>
        <p className="mt-0.5 text-[11.5px] text-sub">
          عدّاد للدراسة بوضع بومودورو، وشاشة تركيز كاملة، وخمس نغمات تنبيه
        </p>
      </div>

      <StudyTimer />
      <HinkishTimer />
    </div>
  );
}
