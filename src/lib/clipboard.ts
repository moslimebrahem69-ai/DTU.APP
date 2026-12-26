/**
 * نسخ نص للحافظة، وترجّع هل النسخ نجح فعلًا.
 * بعض المتصفحات بترفض navigator.clipboard، فبنرجع لطريقة textarea.
 * الهدف إن الزرار يقول الحقيقة: «تم النسخ» بس لو النسخ حصل.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // نكمل على الطريقة القديمة
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
