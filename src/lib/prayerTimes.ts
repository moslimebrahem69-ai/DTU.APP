/* مواقيت الصلاة — حساب محلي على الجهاز، من غير أي طلب نت.
   الطريقة: الهيئة المصرية العامة للمساحة (الفجر ١٩.٥°، العشاء ١٧.٥°)،
   والعصر على مذهب الإمام الشافعي (ظل = ١).

   الحساب بيرجّع لحظات UTC، والعرض بيتحول لتوقيت الجهاز — عشان التوقيت الصيفي
   المصري (اللي بيتغيّر على مدار السنة) يتحسب لوحده من غير ما نكتبه. */

export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTime {
  name: PrayerName;
  /** الاسم بالعربي زي ما بيتقال */
  label: string;
  at: Date;
}

export interface PrayerCity {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export const PRAYER_CITIES: PrayerCity[] = [
  { id: 'shebin', label: 'شبين الكوم، المنوفية', lat: 30.5543, lng: 31.009 },
  { id: 'quesna', label: 'قويسنا، المنوفية', lat: 30.5642, lng: 31.1583 },
  { id: 'tanta', label: 'طنطا، الغربية', lat: 30.7865, lng: 31.0004 },
  { id: 'cairo', label: 'القاهرة', lat: 30.0444, lng: 31.2357 },
  { id: 'alex', label: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
];

export const DEFAULT_CITY: PrayerCity = PRAYER_CITIES[0];

export function cityById(id: string | null | undefined): PrayerCity {
  return PRAYER_CITIES.find((city) => city.id === id) ?? DEFAULT_CITY;
}

const DEG = Math.PI / 180;
const sin = (d: number) => Math.sin(d * DEG);
const cos = (d: number) => Math.cos(d * DEG);
const tan = (d: number) => Math.tan(d * DEG);
const asin = (x: number) => Math.asin(x) / DEG;
const acos = (x: number) => Math.acos(x) / DEG;
const atan2 = (y: number, x: number) => Math.atan2(y, x) / DEG;

/** اليوم اليولياني لتاريخ ميلادي (تقويم جريجوري). */
function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

/** ميل الشمس ومعادلة الزمن (بالساعات) في لحظة معيّنة. */
function sunPosition(jd: number): { declination: number; equation: number } {
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360; // زاوية الشذوذ المتوسط
  const q = (280.459 + 0.98564736 * d) % 360; // الطول المتوسط
  const l = (q + 1.915 * sin(g) + 0.02 * sin(2 * g)) % 360; // الطول الحقيقي
  const e = 23.439 - 0.00000036 * d; // ميل محور الأرض
  const ra = (atan2(cos(e) * sin(l), cos(l)) / 15 + 24) % 24; // المطلع المستقيم بالساعات
  const declination = asin(sin(e) * sin(l));
  const equation = q / 15 - ra;
  return { declination, equation };
}

/** الزاوية الساعية (بالساعات) اللي الشمس فيها على ارتفاع معيّن تحت/فوق الأفق. */
function hourAngle(angle: number, lat: number, dec: number): number {
  const numerator = -sin(angle) - sin(dec) * sin(lat);
  const denominator = cos(dec) * cos(lat);
  const ratio = Math.max(-1, Math.min(1, numerator / denominator));
  return acos(ratio) / 15;
}

/**
 * مواقيت اليوم لمدينة معيّنة. بيرجّع خمس صلوات (الفجر والظهر والعصر والمغرب والعشاء).
 * الظهر هو منتصف النهار الشمسي، والعصر على ظل = ١.
 */
export function prayerTimesFor(city: PrayerCity, date: Date = new Date()): PrayerTime[] {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const jd = julianDay(year, month, day) - city.lng / (15 * 24);
  const { declination, equation } = sunPosition(jd);

  const noon = 12 - equation - city.lng / 15; // منتصف النهار الشمسي بتوقيت UTC بالساعات
  const fajr = noon - hourAngle(19.5, city.lat, declination);
  const sunrise = noon - hourAngle(0.833, city.lat, declination);
  const maghrib = noon + hourAngle(0.833, city.lat, declination);
  const isha = noon + hourAngle(17.5, city.lat, declination);

  /* العصر: طول الظل = ١ + ظل الفرق بين خط العرض وميل الشمس */
  const shadow = 1;
  /* ارتفاع الشمس وقت العصر = arccot(طول الظل + ظل فرق خط العرض عن ميل الشمس) */
  const asrAngle = atan2(1, shadow + tan(Math.abs(city.lat - declination)));
  /* بالسالب: الشمس فوق الأفق وقت العصر، والزاوية في hourAngle محسوبة تحت الأفق */
  const asr = noon + hourAngle(-asrAngle, city.lat, declination);

  const midnightUtc = Date.UTC(year, month - 1, day);
  const at = (hours: number) => new Date(midnightUtc + hours * 3600 * 1000);

  return [
    { name: 'fajr', label: 'الفجر', at: at(fajr) },
    { name: 'dhuhr', label: 'الظهر', at: at(noon) },
    { name: 'asr', label: 'العصر', at: at(asr) },
    { name: 'maghrib', label: 'المغرب', at: at(maghrib) },
    { name: 'isha', label: 'العشاء', at: at(isha) },
  ];
}

/** «١٢:٣٤ م» بتوقيت الجهاز. */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

/** مفتاح اليوم، عشان نعرف الصلاة دي اتقفلت ولا لأ. */
export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** الصلاة اللي دخل وقتها من أقل من `windowMinutes` دقيقة، أو null. */
export function duePrayer(city: PrayerCity, now: Date = new Date(), windowMinutes = 25): PrayerTime | null {
  const prayers = prayerTimesFor(city, now);
  const ms = now.getTime();
  for (const prayer of prayers) {
    const diff = ms - prayer.at.getTime();
    if (diff >= 0 && diff <= windowMinutes * 60 * 1000) return prayer;
  }
  return null;
}
