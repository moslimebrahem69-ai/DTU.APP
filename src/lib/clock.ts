// ساعة واحدة في التطبيق كله: أرقام لاتينية + ص/م.
// الصفر العربي بيتكتب نقطة وبيختفي في الأحجام الصغيرة، فالأرقام لاتينية والميريديام عربي.

/** الوقت بصيغة «10:40 ص». */
export function clockLabel(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const suffix = h < 12 ? 'ص' : 'م';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** 12 بالليل بالظبط = تاريخ من غير وقت، مش موعد. */
export function isMidnight(d: Date): boolean {
  return d.getHours() === 0 && d.getMinutes() === 0;
}
