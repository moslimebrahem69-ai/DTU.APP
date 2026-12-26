import type { NotificationType } from '../lib/notificationStore';

export type FeedNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  created_at: string;
};

/* ── خلاصة الإشعارات ────────────────────────────────────────────────────────
   كل إشعار بيتضاف هنا بسطر واحد، وبيتنشر لكل الطلاب مع الديبلوي.
   الترتيب في الصفحة بيبقى بالأحدث أول، فمش مهم ترتيب الكتابة هنا.

   النوع: 'training' تدريب · 'course' كورس · 'update' تحديث
   الرابط: أي مسار جوه التطبيق، زي /exams أو /trainings أو /course */

export const NOTIFICATIONS_FEED: FeedNotification[] = [
  {
    id: 'notif-exams-bank-2026-12-26',
    type: 'update',
    title: 'بنك أسئلة جديد جوه صفحة الاختبارات',
    body: '٢٢٠ سؤال من ملفات المادة نفسها: PLC، اختيار المواد، هيدروليك، ماتلاب، وأساسيات التحكم بالحاسبات. اللي ملفه فيه إجابات بيتصحح فورًا.',
    link: '/exams',
    created_at: '2026-12-26T04:15:00.000Z',
  },
];
