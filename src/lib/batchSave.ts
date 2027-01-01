import { isSaved, saveMaterial, askPersistentStorage, announceSavedChange } from './materialCache';
import { driveDownloadUrl } from './driveFile';

/**
 * تنزيل مجموعة ملفات مرة واحدة، بترتيب، وبهدوء.
 *
 * القواعد:
 * - اللي محفوظ على الجهاز ما بيتنزّلش تاني: بيتحسب ناجح على طول.
 * - ملف بيفشل ما بيوقفش الباقي: بيتحفظ اسمه ونكمل.
 * - في الآخر بنقول الحقيقة: كام نجح وكام فشل، والفاشل بيتعاد لوحده.
 * - الترتيب واحد واحد مش بالتوازي، عشان شبكة الموبايل ما تتخنقش.
 */

export type BatchFile = { id: string; name: string };

export type BatchResult = {
  saved: number;
  skipped: number;
  failed: BatchFile[];
};

export async function batchSave(
  files: BatchFile[],
  onTick?: (done: number, total: number) => void,
  onFileProgress?: (id: string, ratio: number) => void,
): Promise<BatchResult> {
  const total = files.length;
  let done = 0;
  let saved = 0;
  let skipped = 0;
  const failed: BatchFile[] = [];

  if (!total) return { saved, skipped, failed };

  await askPersistentStorage();

  for (const file of files) {
    const url = driveDownloadUrl(file.id);
    try {
      if (await isSaved(url)) {
        skipped += 1;
      } else {
        await saveMaterial(url, (received, size) => {
          onFileProgress?.(file.id, size > 0 ? received / size : 0.5);
        });
        saved += 1;
      }
    } catch {
      failed.push(file);
    }
    done += 1;
    onTick?.(done, total);
  }

  if (saved > 0) announceSavedChange();
  return { saved, skipped, failed };
}

/* Intl.NumberFormat تقيلة: بنعملها مرة واحدة. قبل كده كانت بتتعمل مع كل
   نداء، والنداء ده بيحصل في الرسم لكل مادة ولكل ملف — فكانت لوحدها بتاكل
   أكتر من ثانية على موبايل بطيء. */
const MB_FORMAT = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });

/** «٤٠ م.ب» أو نص فاضي لو المقاس لسه مش معروف. */
export function sizeLabel(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${MB_FORMAT.format(mb)} م.ب`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb.toLocaleString('ar-EG')} ك.ب`;
}
