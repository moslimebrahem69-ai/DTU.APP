import { useEffect, useRef } from 'react';

/* الشيت اللي بيتفتح فوق الصفحة لازم يبقى له مدخل في الهيستوري.
   من غيره، سحب الرجوع في الموبايل بيقفل الصفحة نفسها بدل ما يقفل الشيت،
   والطالب بيرجع للرئيسية وهو لسه باصص على إعلان. */
export function useBackToClose(open: boolean, onClose: () => void) {
  const mine = useRef(false);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    window.history.pushState({ ...window.history.state, sheet: true }, '');
    mine.current = true;
    const onPop = () => {
      mine.current = false;
      close.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      /* لو الشيت اتقفل بزر أو بالخلفية، بنشيل المدخل اللي حطيناه. */
      if (mine.current) {
        mine.current = false;
        window.history.back();
      }
    };
  }, [open]);
}
