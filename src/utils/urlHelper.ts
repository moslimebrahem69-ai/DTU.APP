export type LinkType = 'drive_folder' | 'drive_file' | 'youtube' | 'vimeo' | 'google_doc' | 'external';

export interface ProcessedUrl {
  type: LinkType;
  embedUrl: string;
  originalUrl: string;
  isEmbeddable: boolean;
}

/**
 * المواقع اللي بتسمح بالعرض جوه iframe فعلاً.
 * أي حاجة تانية بتترفض (X-Frame-Options / frame-ancestors) وبتطلع شاشة
 * "refused to connect" فاضية، عشان كده بنفتحها في تاب جديد بدل ما نعرضها.
 */
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{6,})/,
    /youtu\.be\/([A-Za-z0-9_-]{6,})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/,
    /youtube\.com\/live\/([A-Za-z0-9_-]{6,})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

/** جوجل درايف مش بيسمح بعرض صفحاته جوه iframe — بيبعت X-Frame-Options
 *  و frame-ancestors، فالمتصفح بيطلع شاشة "refused to connect".
 *  يعني أي لينك درايف لازم يفتح في تاب جديد، مهما كان شكله. */
export const isDriveUrl = (url: string): boolean => {
  if (!url) return false;
  try {
    return new URL(url).hostname.toLowerCase().endsWith('drive.google.com');
  } catch {
    return url.includes('drive.google.com');
  }
};

export const processUrlForEmbed = (url: string): ProcessedUrl => {
  if (!url) return { type: 'external', embedUrl: '', originalUrl: '', isEmbeddable: false };

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // 1. مجلدات Google Drive
    if (url.includes('drive.google.com/drive/folders/') || url.includes('drive.google.com/open?id=')) {
      const folderId = url.includes('/folders/')
        ? url.split('/folders/')[1]?.split('?')[0]
        : url.split('id=')[1]?.split('&')[0];
      // درايف مش بيتعرض جوه التطبيق: بيتفتح في تاب جديد بدل فريم مرفوض.
      return {
        type: 'drive_folder',
        embedUrl: url,
        originalUrl: url,
        isEmbeddable: false,
      };
    }

    // 2. ملفات Google Drive
    if (url.includes('drive.google.com/file/d/')) {
      const fileId = url.split('/file/d/')[1]?.split('/')[0];
      return {
        type: 'drive_file',
        embedUrl: url,
        originalUrl: url,
        isEmbeddable: false,
      };
    }

    // 3. مستندات Google (Docs / Sheets / Slides)
    if (hostname === 'docs.google.com') {
      const preview = url.replace(/\/(edit|view)(\?[^#]*)?(#.*)?$/, '/preview');
      return {
        type: 'google_doc',
        embedUrl: preview,
        originalUrl: url,
        isEmbeddable: preview !== url,
      };
    }

    /**
 * إعدادات مشغّل يوتيوب: inline على الموبايل بدل ما النظام يخطف الفيديو،
 * والكنترولز بتاعة يوتيوب نفسها شغالة، والأصل معرّف عشان اللاعب يشتغل صح.
 */
function youtubeEmbedUrl(videoId: string, extra?: Record<string, string>): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://dtu-app.vercel.app';
  const params = new URLSearchParams({
    playsinline: '1',
    controls: '1',
    fs: '1',
    rel: '0',
    modestbranding: '1',
    origin,
    ...(extra ?? {}),
  });
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

// 4. يوتيوب — فيديو أو قائمة تشغيل
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      const videoId = extractYouTubeId(url);
      if (videoId) {
        return {
          type: 'youtube',
          embedUrl: youtubeEmbedUrl(videoId),
          originalUrl: url,
          isEmbeddable: true,
        };
      }
      const listId = urlObj.searchParams.get('list');
      if (listId) {
        return {
          type: 'youtube',
          embedUrl: youtubeEmbedUrl('videoseries', { list: listId }),
          originalUrl: url,
          isEmbeddable: true,
        };
      }
    }

    // 5. Vimeo
    if (hostname.includes('vimeo.com')) {
      const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      if (match) {
        return {
          type: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          originalUrl: url,
          isEmbeddable: true,
        };
      }
    }

    // أي موقع تاني: مش مضمون إنه يقبل العرض جوه التطبيق
    return { type: 'external', embedUrl: url, originalUrl: url, isEmbeddable: false };
  } catch {
    return { type: 'external', embedUrl: url, originalUrl: url, isEmbeddable: false };
  }
};

/**
 * فتح في تاب جديد.
 *
 * window.open مع noopener بيرجّع null حسب المواصفة، فالاحتياطي القديم
 * (location.assign) كان بيسحب التطبيق نفسه للينك — يعني المستخدم بيسيب
 * التطبيق بدل ما يفتح تاب جنبه. بنستخدم <a target="_blank"> بدلها:
 * المتصفح بيفتحها في تاب جديد ومفيش قيمة راجعة نقدر نغلط فيها.
 */
export function openInNewTab(url: string) {
  if (!url) return;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * لو الموقع بيقبل العرض جوه التطبيق نعرضه في المودال،
 * ولو بيرفض نفتحه في تاب جديد على طول.
 */
export function openSmartLink(
  url: string,
  title: string,
  onEmbed: (item: { url: string; title: string }) => void
) {
  const processed = processUrlForEmbed(url);
  if (processed.isEmbeddable && processed.embedUrl) {
    onEmbed({ url: processed.originalUrl || url, title });
    return;
  }
  openInNewTab(processed.originalUrl || url);
}

export const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};
