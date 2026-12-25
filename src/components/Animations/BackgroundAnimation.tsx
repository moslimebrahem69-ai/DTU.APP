import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * خلفية هادئة: ستة عناصر ثابتة تتحرك بـ transform فقط (بدون blur ولا gradients حيّة).
 * 3 عناصر على الموبايل، 6 على الشاشات الأكبر، وتتوقف مع prefers-reduced-motion
 * أو لما المستخدم يقفل الحركات من الإعدادات.
 */
export function BackgroundAnimation() {
  const { animationsEnabled } = useTheme();

  return (
    <div
      aria-hidden="true"
      className="dtu-bg pointer-events-none fixed inset-0 z-0 overflow-hidden"
      data-motion={animationsEnabled ? 'on' : 'off'}
    >
      <style>{`
        .dtu-bg span {
          position: absolute;
          display: block;
          border-radius: 9999px;
          background: radial-gradient(circle at 50% 50%, hsl(var(--primary) / 0.05) 0%, hsl(var(--primary) / 0.03) 45%, transparent 72%);
          will-change: transform;
          animation: dtu-drift 34s linear infinite;
        }
        .dtu-bg span:nth-child(1) { width: 220px; height: 220px; top: -70px; inset-inline-end: -60px; animation-duration: 38s; }
        .dtu-bg span:nth-child(2) { width: 140px; height: 140px; top: 34%; inset-inline-start: -50px; animation-duration: 46s; animation-delay: -8s; }
        .dtu-bg span:nth-child(3) { width: 96px; height: 96px; bottom: 8%; inset-inline-end: 12%; animation-duration: 42s; animation-delay: -16s; }
        .dtu-bg span:nth-child(n+4) { display: none; }
        @media (min-width: 640px) {
          .dtu-bg span:nth-child(n+4) { display: block; }
          .dtu-bg span:nth-child(4) { width: 180px; height: 180px; top: 62%; inset-inline-end: 38%; animation-duration: 52s; animation-delay: -22s; }
          .dtu-bg span:nth-child(5) { width: 120px; height: 120px; top: 12%; inset-inline-start: 28%; animation-duration: 40s; animation-delay: -4s; }
          .dtu-bg span:nth-child(6) { width: 260px; height: 260px; bottom: -110px; inset-inline-start: 8%; animation-duration: 56s; animation-delay: -30s; }
        }
        @keyframes dtu-drift {
          0%   { transform: translate3d(0, 0, 0); }
          50%  { transform: translate3d(-14px, 18px, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .dtu-bg[data-motion="off"] span { animation: none; }
        @media (prefers-reduced-motion: reduce) {
          .dtu-bg span { animation: none; }
        }
      `}</style>
      <span /><span /><span /><span /><span /><span />
    </div>
  );
}
