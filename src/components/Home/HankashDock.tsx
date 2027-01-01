import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HinkishLookLayer } from '../Common/HinkishLook';
import { useLook } from '../../lib/rewards';

/* ── حنكش العائم: على الرئيسية بس ─────────────────────────────────────────
   كان في سطر عريض تحت الدوك مكتوب عليه «اسأل حنكش» وبياخد مساحة كاملة.
   دلوقتي بقى وش حنكش نفسه: زر عائم صغير في الركن، ولمسة واحدة بتفتح الشات.

   قواعد ثابتة:
   - مكانه هنا لأن الرئيسية هي الصفحة الوحيدة اللي بتنزّله.
   - ثابت (fixed) وما بيقراش السكرول، فما بيقفزش مع الصفحة.
   - فوق الشريط السفلي بمسافة، والرئيسية بتحفظ مساحة بمقاسه في آخرها
     (pb-14 / md:pb-12) عشان ما يغطّيش آخر صف كروت.
   - بيختفي بهدوء لما بابل حنكش يفتح، فما يتركبش فوقه.
   - الحركة كلها في CSS (hk-dock / hk-dock-inner) وبتقف خالص مع
     prefers-reduced-motion، وبتتجمّد لما التاب مش ظاهر. */

export function HankashDock() {
  const navigate = useNavigate();
  const look = useLook();
  const [reacting, setReacting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onVisibility = () => setPaused(document.visibilityState !== 'visible');
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  /* الوش بيتفاعل مع اللمسة الأول، وبعد كسر صغير بيفتح الشات — الإحساس إن
     هو اللي سمعك، مش إن الزرار رمى صفحة في وشك. */
  const open = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setReacting(true);
    timer.current = window.setTimeout(() => {
      setReacting(false);
      navigate('/ai-tutor');
    }, 150);
  };

  return (
    <button
      type="button"
      onClick={open}
      aria-label="افتح شات حنكش"
      data-react={reacting ? '1' : undefined}
      data-paused={paused ? 'true' : undefined}
      className="hk-dock fixed end-4 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 grid h-[58px] w-[58px] cursor-pointer place-items-center rounded-full border border-brand/20 bg-card outline-none transition-[opacity,transform] duration-200 focus-visible:ring-2 focus-visible:ring-brand/45 active:scale-[0.97] md:end-6 md:bottom-6 md:h-14 md:w-14"
    >
      <span className="hk-dock-inner relative block h-[78%] w-[78%]">
        <img
          src="/hinkish/avatar.webp"
          alt=""
          draggable={false}
          className="h-full w-full select-none object-contain"
        />
        <HinkishLookLayer look={look} frame="head" />
      </span>
      {reacting && <span className="hk-dock-ping" aria-hidden="true" />}
    </button>
  );
}
