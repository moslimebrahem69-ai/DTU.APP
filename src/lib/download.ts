import { materialBytes, rememberMaterial } from './materialCache';
import { canSaveToDevice, fileNameFromUrl, isAndroidWebView, nativeBridge } from './platform';

export type DownloadOutcome = 'saved' | 'needs-update' | 'failed';

/** بينزّل الملف على جهاز الطالب: جسر أصلي جوه التطبيق، ولينك عادي في المتصفح.
 *  `explicitName` بيجي من اسم الملف الحقيقي (ملفات درايف اسمها في الفولدر
 *  مش في الرابط، والرابط بيرجّع «download» بس). */
export async function downloadMaterial(
  url: string,
  title: string,
  explicitName?: string,
): Promise<DownloadOutcome> {
  const got = await materialBytes(url);
  if (!got) return 'failed';

  /* اللي الطالب نزّله بيبقى على جهازه برضه: بنحفظ بايتاته في كاش التطبيق
     عشان الملف يفتح من جوّه التطبيق من غير نت، مش بس من فولدر التنزيلات. */
  if (!got.fromCache) await rememberMaterial(url, got.blob);

  const base = (explicitName || title || '').trim();
  const name = base
    ? /\.[a-z0-9]{2,5}$/i.test(base)
      ? base
      : `${base}.pdf`
    : fileNameFromUrl(url, title);
  const bridge = nativeBridge();

  if (canSaveToDevice() && bridge?.saveFile) {
    try {
      const bytes = new Uint8Array(await got.blob.arrayBuffer());
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
      }
      bridge.saveFile(name, btoa(binary));
      return 'saved';
    } catch {
      return 'failed';
    }
  }

  /* جوه التطبيق من غير الجسر: التنزيل مش ممكن، وبنقولها صريح بدل ما الزرار يعلّق */
  if (isAndroidWebView()) return 'needs-update';

  const href = URL.createObjectURL(got.blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
  return 'saved';
}
