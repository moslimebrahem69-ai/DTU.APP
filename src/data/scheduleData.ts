// جدول المحاضرات والسكاشن الحقيقي (الفرقة الثانية - ميكاترونكس).
// مستخرج من SchedulePage عشان الرئيسية تحسب «المحاضرة القادمة» من نفس المصدر.

export interface PeriodTime {
  period: number;
  time: string;
}

export const PERIODS: PeriodTime[] = [
  { period: 1, time: '09:00 - 10:30' },
  { period: 2, time: '10:40 - 12:10' },
  { period: 3, time: '12:30 - 02:00' },
  { period: 4, time: '02:00 - 03:30' },
  { period: 5, time: '03:30 - 05:00' },
];

export interface ScheduleItem {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';
  periods: number[];
  course: string;
  type: 'lecture' | 'section';
  instructor?: string;
  location?: string;
  sections?: number[];
}

export const DAYS_MAP = [
  { key: 'Monday', label: 'الأثنين' },
  { key: 'Tuesday', label: 'الثلاثاء' },
  { key: 'Wednesday', label: 'الأربعاء' },
  { key: 'Thursday', label: 'الخميس' },
] as const;

// الداتا الخاصة بالجدول
export const SCHEDULE_DATA: ScheduleItem[] = [
  // ... (نفس الداتا اللي كانت في الكود بتاعك زي ما هي بالضبط)
  { id: 'mon-lec-1', day: 'Monday', periods: [2], course: 'التحكم بالحاسبات', type: 'lecture', instructor: 'د/ حامد حميدة', location: 'مدرج م4' },
  { id: 'mon-sec-1', day: 'Monday', periods: [1], course: 'التحكم بالحاسبات', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [1,2] },
  { id: 'mon-sec-2', day: 'Monday', periods: [1], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [3] },
  { id: 'mon-sec-3', day: 'Monday', periods: [4], course: 'التحكم بالحاسبات', type: 'section', instructor: 'د/ تقى', location: 'ق الاختبارات', sections: [3,4] },
  { id: 'mon-sec-4-1', day: 'Monday', periods: [3], course: 'هيدروليك', type: 'section', instructor: 'م/ سيد', location: 'معمل الهيدروليك', sections: [4] },
  { id: 'mon-sec-4-2', day: 'Monday', periods: [1], course: 'PLC', type: 'section', instructor: 'م/ عبد القادر', location: 'معمل الميكاترونيات', sections: [4] },
  { id: 'mon-sec-5', day: 'Monday', periods: [4], course: 'PLC', type: 'section', instructor: 'م/ عبد القادر', location: 'معمل الميكاترونيات', sections: [5] },
  { id: 'mon-sec-6', day: 'Monday', periods: [3], course: 'PLC', type: 'section', instructor: '', location: 'معمل الميكاترونيات', sections: [6] },
  { id: 'mon-sec-7-1', day: 'Monday', periods: [4], course: 'Matlab', type: 'section', instructor: 'م/ سيد', location: 'معمل حاسب 1', sections: [7] },
  { id: 'mon-sec-7-2', day: 'Monday', periods: [1], course: 'PLC', type: 'section', instructor: 'م/ محمد رمضان', location: 'معمل PLC', sections: [7] },
  { id: 'mon-sec-9', day: 'Monday', periods: [1], course: 'التحكم بالحاسبات', type: 'section', instructor: 'د/ تقى', location: 'ق الاختبارات', sections: [9,10] },
  { id: 'mon-sec-12', day: 'Monday', periods: [4], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [12] },
  { id: 'mon-sec-13-1', day: 'Monday', periods: [1], course: 'Matlab', type: 'section', instructor: 'م/ سيد', location: 'معمل ت حاسب 1', sections: [13,12] },
  { id: 'mon-sec-13-2', day: 'Monday', periods: [3], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [13] },
  { id: 'tue-lec-1', day: 'Tuesday', periods: [1], course: 'ت الهيدروليك', type: 'lecture', instructor: 'د/ محمد فرحات', location: 'مدرج م5' },
  { id: 'tue-lec-2', day: 'Tuesday', periods: [2], course: 'برمجة تطبيقات الميكاترونكس', type: 'lecture', instructor: 'أ.د/ محمد عزت', location: 'مدرج م5' },
  { id: 'tue-sec-1', day: 'Tuesday', periods: [3], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [1,2] },
  { id: 'tue-sec-2', day: 'Tuesday', periods: [4], course: 'PLC', type: 'section', instructor: 'م/ عبد القادر', location: 'معمل PLC', sections: [2] },
  { id: 'tue-sec-3', day: 'Tuesday', periods: [3], course: 'Matlab', type: 'section', instructor: 'م/ سيد', location: 'ق الاختبارات', sections: [3] },
  { id: 'tue-sec-4', day: 'Tuesday', periods: [3], course: 'Matlab', type: 'section', instructor: 'م/ سيد', location: 'ق الاختبارات', sections: [6] },
  { id: 'tue-sec-5', day: 'Tuesday', periods: [4], course: 'التحكم بالحاسبات', type: 'section', instructor: 'د/ تقى', location: 'ق الاختبارات', sections: [5,6] },
  { id: 'tue-sec-6', day: 'Tuesday', periods: [3], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [13] },
  { id: 'tue-sec-11-1', day: 'Tuesday', periods: [4], course: 'Matlab', type: 'section', instructor: 'م/ سيد', location: 'معمل ت حاسب 1', sections: [11] },
  { id: 'tue-sec-11-2', day: 'Tuesday', periods: [3], course: 'PLC', type: 'section', instructor: 'م/ عبد القادر', location: 'معمل PLC', sections: [11] },
  { id: 'tue-sec-12', day: 'Tuesday', periods: [4], course: 'PLC', type: 'section', instructor: 'م/ محمد رمضان', location: 'معمل ميكاترونيات', sections: [12] },
  { id: 'tue-sec-13', day: 'Tuesday', periods: [4], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [7] },
  { id: 'wed-lec-1', day: 'Wednesday', periods: [1], course: 'إختيار المواد', type: 'lecture', instructor: 'د/ أسماء سعد', location: 'مدرج م5' },
  { id: 'wed-lec-2', day: 'Wednesday', periods: [2], course: 'PLC', type: 'lecture', instructor: 'أ.د/ هيثم عزازي', location: 'مدرج م5' },
  { id: 'wed-sec-4', day: 'Wednesday', periods: [3], course: 'Matlab', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [5] },
  { id: 'wed-sec-5', day: 'Wednesday', periods: [3], course: 'التحكم بالحاسبات', type: 'section', instructor: 'د/ تقى', location: 'ق الاختبارات', sections: [7,8] },
  { id: 'wed-sec-7-1', day: 'Wednesday', periods: [3], course: 'هيدروليك', type: 'section', instructor: 'م/ سيد', location: 'معمل الهيدروليك', sections: [11] },
  { id: 'wed-sec-7-2', day: 'Wednesday', periods: [4], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [8] },
  { id: 'wed-sec-8-1', day: 'Wednesday', periods: [4], course: 'هيدروليك', type: 'section', instructor: 'م/ سيد', location: 'معمل الهيدروليك', sections: [9] },
  { id: 'wed-sec-13-2', day: 'Wednesday', periods: [4], course: 'التحكم بالحاسبات', type: 'section', instructor: 'م/ منار', location: 'ق الاختبارات', sections: [11,12,13] },
  { id: 'thu-sec-1', day: 'Thursday', periods: [3], course: 'إختيار المواد', type: 'section', instructor: 'م/ فاطمة', location: 'مدرج م4', sections: [1,2,3,4,5,6] },
  { id: 'thu-sec-2', day: 'Thursday', periods: [4], course: 'إختيار المواد', type: 'section', instructor: 'م/ فاطمة', location: 'مدرج م4', sections: [7,8,9,10,11,12,13] },
  { id: 'thu-sec-3', day: 'Thursday', periods: [4], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [1] },
  { id: 'thu-sec-4', day: 'Thursday', periods: [2], course: 'Matlab', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [1,2] },
  { id: 'thu-sec-5', day: 'Thursday', periods: [2], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [3] },
  { id: 'thu-sec-6', day: 'Thursday', periods: [4], course: 'Matlab', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [4] },
  { id: 'thu-sec-7', day: 'Thursday', periods: [1], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [5] },
  { id: 'thu-sec-8', day: 'Thursday', periods: [4], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [6] },
  { id: 'thu-sec-8-1', day: 'Thursday', periods: [3], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [8] },
  { id: 'thu-sec-8-2', day: 'Thursday', periods: [1], course: 'Matlab', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [8,9] },
  { id: 'thu-sec-8-3', day: 'Thursday', periods: [1], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [10] },
  { id: 'thu-sec-9-1', day: 'Thursday', periods: [3], course: 'Matlab', type: 'section', instructor: 'م/ منار', location: 'معمل CNC', sections: [10] },
  { id: 'thu-sec-9-2', day: 'Thursday', periods: [2], course: 'هيدروليك', type: 'section', instructor: 'م/ صبري', location: 'معمل الهيدروليك', sections: [10] },
  { id: 'thu-sec-9-3', day: 'Thursday', periods: [3], course: 'PLC', type: 'section', instructor: 'م/ تقى', location: 'معمل PLC', sections: [9] }
];
