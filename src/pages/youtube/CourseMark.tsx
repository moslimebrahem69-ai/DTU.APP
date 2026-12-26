import { useState } from 'react';
import { IconCircle } from './IconCircle';
import { subjectIcon } from './subjectIcon';

/* علامة الكورس: صورة القناة اللي الكورس جاي منها، ولو مفيش صورة أو فشلت
   في التحميل بترجع لأيقونة المادة. الحجم واحد في الكارت وفي الشيت. */
export function CourseMark({
  avatar,
  subject,
  dept,
  priority = false,
}: {
  avatar?: string;
  subject: string;
  dept: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (avatar && !failed) {
    return (
      <img
        src={avatar}
        alt=""
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="h-14 w-14 shrink-0 rounded-full border border-hair object-cover"
      />
    );
  }
  return <IconCircle Icon={subjectIcon(subject, dept)} />;
}
