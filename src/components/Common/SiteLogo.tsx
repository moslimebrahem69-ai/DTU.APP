import { useState } from 'react';
import { getHostname } from '../../utils/urlHelper';

interface SiteLogoProps {
  url: string;
  name: string;
  /** مقاس المربع بالبكسل */
  size?: number;
  variant?: 'tile' | 'circle';
  className?: string;
}

/**
 * لوجو الموقع جنب اسمه. بنجيبه من خدمة فافيكون جوجل (صورة مباشرة، مش API)،
 * ولو فشل بنعرض أول حرف في مربع بلون البراند بدل ما الكارت يبان مكسور.
 */
export function SiteLogo({ url, name, size = 36, variant = 'tile', className = '' }: SiteLogoProps) {
  const [failed, setFailed] = useState(false);
  const host = getHostname(url);
  const initial = (name.trim()[0] ?? '؟').toUpperCase();
  const shape = variant === 'circle' ? 'rounded-full' : 'rounded-[10px]';

  if (!host || failed) {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center bg-brand-tint font-bold text-brand ${shape} ${className}`}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden border border-hair bg-white ${shape} ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={`https://www.google.com/s2/favicons?domain=${host}&sz=128`}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ width: Math.round(size * 0.62), height: Math.round(size * 0.62) }}
        className="object-contain"
      />
    </span>
  );
}
