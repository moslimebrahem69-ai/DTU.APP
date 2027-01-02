import { useEffect, useMemo, useState } from 'react';
import { FilterRow, FilterSelect } from '../components/Common/FilterSelect';
import { motion } from 'framer-motion';
import { enterTransition } from '../lib/motion';
import { GraduationCap, Play, Users, Video, Building2, BookOpen, Tag, Infinity as AllIcon, Cog, Sparkles, Brain, Mic } from 'lucide-react';
import { SearchAndFilter } from '../components/Common/SearchAndFilter';
import { UniversalViewerModal } from '../components/Common/UniversalViewerModal';
import { youtubeCategories } from '../data/youtubeChannels';
import { ChannelsList } from './youtube/ChannelsList';
import { ChannelCard } from './youtube/ChannelCard';
import { CourseMark } from './youtube/CourseMark';
import { deptIcon, subjectIcon } from './youtube/subjectIcon';
import { CourseSheet } from './youtube/CourseSheet';
import { LessonPlayer } from './youtube/LessonPlayer';
import { loadLessons, type Lesson } from './youtube/courseLessons';
import { useCourseProgress, pullProgress } from '../lib/courseProgress';
import courseChannels from '../data/courseChannels.json';
import youtubeFeed from '../data/youtubeVideos.json';
import youtubeCatalogue from '../data/youtubeCourses.json';
import softSkills from '../data/softSkills.json';
import selfDev from '../data/selfDev.json';
import { useTheme } from '../contexts/ThemeContext';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { openInNewTab, openSmartLink } from '../utils/urlHelper';

interface FeedVideo {
  videoId: string;
  title: string;
  published: string;
  views: number | null;
  thumbnail: string;
  vertical?: boolean;
}

interface FeedChannel {
  id: string;
  name: string;
  url: string;
  channelId: string;
  avatar: string;
  category: string;
  language: string;
  videos: FeedVideo[];
}

interface Course {
  id: string;
  title: string;
  channel: string;
  dept: string;
  subject: string;
  videos: number;
  url: string;
  /** كورس واحد ممكن يخدم أكتر من قسم؛ dept بيفضل أول قسم للتوافق. */
  departments?: string[];
  thumbnail?: string;
  language?: string;
  description?: string;
  /** قسم المهارات بس: الموضوع والثقة في التحقق. */
  topic?: string;
  confidence?: string;
}

const CHANNELS = (youtubeFeed as { channels: FeedChannel[] }).channels;
const COURSE_CHANNELS = courseChannels as Record<string, { name: string; avatar: string }>;
const COURSES = (youtubeCatalogue as { courses: Course[] }).courses;
const SKILLS = (softSkills as { courses: Course[] }).courses;
const SKILL_CHANNELS = (softSkills as { channels: Record<string, { name: string; avatar: string }> }).channels;
/* تطوير ذات: ملخصات كتب وبودكاست وثقافة، قسم لوحده جانب الهندسة والمهارات */
const SELFDEV_ALL = (selfDev as { courses: Course[] }).courses;
const SELFDEV = SELFDEV_ALL.filter((course) => course.dept !== 'podcast');
/* بودكاست: قسم لوحده، والقوائم جاية من نفس الملف */
const PODCAST = SELFDEV_ALL.filter((course) => course.dept === 'podcast');
const SELFDEV_CHANNELS = (selfDev as { channels: Record<string, { name: string; avatar: string }> }).channels;
const PAGE_SIZE = 24;

/* الكورس العربي: اللغة متسجّلة عربي، أو العنوان/اسم القناة بالحروف العربية.
   اللي مالوش لغة متسجّلة بيتصنّف من عنوانه، وما بنخترعش له لغة. */
const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

function isArabicCourse(course: Course) {
  return (
    course.language === 'ar' ||
    ARABIC_SCRIPT.test(course.title) ||
    ARABIC_SCRIPT.test(course.channel)
  );
}
const nf = new Intl.NumberFormat('ar-EG');

const DEPARTMENTS = [
  { id: 'mechatronics', name: 'ميكاترونكس' },
  { id: 'hvac', name: 'تبريد وتكييف' },
  { id: 'autotronics', name: 'أوتوترونكس' },
  { id: 'manufacturing', name: 'اسطمبات وتصنيع' },
  { id: 'renewable', name: 'طاقة متجددة' },
  { id: 'it', name: 'تكنولوجيا المعلومات' },
  { id: 'general', name: 'مواد لكل الأقسام' },
];

/* صورة الكورس من يوتيوب؛ لو مش موجودة أو فشلت، بنرجع لعلامة القناة
   بدل مربع فاضي. */
function CourseThumbnail({ course, avatar }: { course: Course; avatar?: string }) {
  /* محاولة تانية بجودة أقل قبل ما نسيب الصورة: يوتيوب أحياناً بيرفض maxres
     لبعض الفيديوهات، وhq موجودة دايماً. */
  const [broken, setBroken] = useState(false);
  const [retry, setRetry] = useState(false);
  const FallbackIcon = subjectIcon(course.subject, course.dept);
  const src = retry && course.thumbnail ? course.thumbnail.replace(/maxresdefault/, 'hqdefault') : course.thumbnail;
  if (broken || !course.thumbnail) {
    return (
      <span className="relative grid aspect-video place-items-center overflow-hidden rounded-lg border border-hair bg-gradient-to-br from-brand-tint via-card to-canvas">
        <FallbackIcon aria-hidden strokeWidth={1.1} style={{ opacity: 0.1 }} className="pointer-events-none absolute -bottom-4 -left-4 h-24 w-24 text-brand" />
        <span className="relative flex max-w-[86%] flex-col items-center gap-2.5">
          <span className="block scale-[1.3]">
            <CourseMark avatar={avatar} subject={course.subject} dept={course.dept} />
          </span>
          <span className="line-clamp-1 text-center text-[11px] font-semibold text-sub" dir="auto">
            {course.subject}
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className="block aspect-video overflow-hidden rounded-lg border border-hair bg-brand-tint">
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => {
          if (!retry && course.thumbnail && /maxresdefault/.test(course.thumbnail)) setRetry(true);
          else setBroken(true);
        }}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

function arabicCount(count: number, one: string, two: string, few: string, many: string) {
  if (count === 1) return one;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return `${nf.format(count)} ${few}`;
  return `${nf.format(count)} ${many}`;
}

function timeAgo(iso: string) {
  const hours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (hours < 1) return 'قبل دقيقة';
  if (hours < 24) return `قبل ${arabicCount(Math.round(hours), 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}`;
  const days = hours / 24;
  if (days < 30) return `قبل ${arabicCount(Math.round(days), 'يوم', 'يومين', 'أيام', 'يوم')}`;
  const months = days / 30;
  if (months < 12) return `قبل ${arabicCount(Math.round(months), 'شهر', 'شهرين', 'شهور', 'شهر')}`;
  return `قبل ${arabicCount(Math.round(months / 12), 'سنة', 'سنتين', 'سنين', 'سنة')}`;
}

function viewsLabel(views: number | null) {
  if (views === null) return '';
  if (views >= 1_000_000) return `${nf.format(Math.round(views / 100_000) / 10)} مليون مشاهدة`;
  if (views >= 1_000) return `${nf.format(Math.round(views / 100) / 10)} ألف مشاهدة`;
  return `${nf.format(views)} مشاهدة`;
}

export function YouTubePage() {
  const { animationsEnabled } = useTheme();
  const { profile } = useStudentProfile();
  const [tab, setTab] = useState<'videos' | 'courses' | 'channels'>('videos');
  /* قسمين جانب بعض في تاب الكورسات: الهندسة، والمهارات. */
  const [section, setSection] = useState<'engineering' | 'skills' | 'selfdev' | 'podcast'>('engineering');
  const [searchTerm, setSearchTerm] = useState('');
  // العربي هو الافتراضي: الطالب بيفتح الصفحة يلاقي محتوى بلغته.
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('ar');
  const [deptFilter, setDeptFilter] = useState('all');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [visibleCourses, setVisibleCourses] = useState(PAGE_SIZE);
  const [subjectFilter, setSubjectFilter] = useState('all');
  /* محتوى ديني فيه مواضيع كتير، فبيتفرّع لشيبس فرعية تحت نفس الشريط. */
  const [topicFilter, setTopicFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<{ url: string; title: string; vertical: boolean } | null>(null);
  const [openCourse, setOpenCourse] = useState<Course | null>(null);
  /* الدرس الشغال بيعيش بره الشيت عشان الصوت ما يتقطعش لما يتقفل. */
  const [playing, setPlaying] = useState<{ course: Course; lesson: Lesson; index: number } | null>(null);
  const [lessons, setLessons] = useState<Record<string, Lesson[]>>({});
  const { progress, toggleLesson, resetCourse } = useCourseProgress();

  const filteredChannels = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return CHANNELS.filter((channel) => {
      const matchesCategory = categoryFilter === 'all' || channel.category === categoryFilter;
      const matchesLanguage =
        languageFilter === 'both' || channel.language === languageFilter || channel.language === 'both';
      if (!matchesCategory || !matchesLanguage) return false;
      if (!term) return true;
      return (
        channel.name.toLowerCase().includes(term) ||
        channel.videos.some((video) => video.title.toLowerCase().includes(term))
      );
    });
  }, [searchTerm, categoryFilter, languageFilter]);

  /** العربي الأول، وبعدين الأحدث — الترتيب نفسه اللي الطالب متوقعه. */
  const videos = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const rows = filteredChannels.flatMap((channel) =>
      channel.videos
        .filter((video) => !term || video.title.toLowerCase().includes(term) || channel.name.toLowerCase().includes(term))
        .map((video) => ({ video, channel }))
    );
    return rows.sort((a, b) => {
      const aAr = a.channel.language === 'ar' ? 0 : 1;
      const bAr = b.channel.language === 'ar' ? 0 : 1;
      if (aAr !== bAr) return aAr - bAr;
      return new Date(b.video.published).getTime() - new Date(a.video.published).getTime();
    });
  }, [filteredChannels, searchTerm]);

  /* مادة → قسمها: أيقونة المادة بتحتاج القسم كاحتياطي لو المادة مش معروفة. */
  const subjectDept = useMemo(() => {
    const source = section === 'skills' ? SKILLS : section === 'selfdev' ? SELFDEV : section === 'podcast' ? PODCAST : COURSES;
    const map = new Map<string, string>();
    for (const course of source) if (!map.has(course.subject)) map.set(course.subject, course.dept);
    return map;
  }, [section]);

  const courseSubjects = useMemo(() => {
    const source = section === 'skills' ? SKILLS : section === 'selfdev' ? SELFDEV : section === 'podcast' ? PODCAST : COURSES;
    const list = [...new Set(source.map((course) => course.subject))].sort((a, b) => a.localeCompare(b, 'ar'));
    return ['all', ...list];
  }, [section]);

  const courses = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const rows = (section === 'skills' ? SKILLS : section === 'selfdev' ? SELFDEV : section === 'podcast' ? PODCAST : COURSES).filter((course) => {
      const depts = course.departments && course.departments.length ? course.departments : [course.dept];
      const matchesDept = section !== 'engineering' || deptFilter === 'all' || depts.includes(deptFilter);
      if (!matchesDept) return false;
      if (subjectFilter !== 'all' && course.subject !== subjectFilter) return false;
      if (subjectFilter === 'محتوى ديني' && topicFilter !== 'all' && (course as { topic?: string }).topic !== topicFilter) return false;
      if (!term) return true;
      return (
        course.title.toLowerCase().includes(term) ||
        course.subject.toLowerCase().includes(term) ||
        course.channel.toLowerCase().includes(term)
      );
    });
    /* المهارات كلها عربي: اللي اتأكد منه الأول، واللي محتاج مراجعة يظهر في الآخر. */
    if (section === 'skills') {
      return rows.sort((a, b) => {
        const byCheck = Number(a.confidence === 'check') - Number(b.confidence === 'check');
        return byCheck || a.title.localeCompare(b.title, 'ar');
      });
    }
    if (section === 'selfdev') {
      return rows.sort((a, b) => a.subject.localeCompare(b.subject, 'ar') || a.title.localeCompare(b.title, 'ar'));
    }
    if (section === 'podcast') {
      return rows.sort((a, b) => a.channel.localeCompare(b.channel, 'ar') || a.title.localeCompare(b.title, 'ar'));
    }
    /* الكورسات المصرية والعربية الأول، وبعدها الباقي، وكل مجموعة مرتّبة بالعنوان. */
    return rows.sort((a, b) => {
      const byArabic = Number(isArabicCourse(b)) - Number(isArabicCourse(a));
      return byArabic || a.title.localeCompare(b.title, 'ar');
    });
  }, [searchTerm, deptFilter, subjectFilter, topicFilter, section]);

  const shownCourses = courses.slice(0, visibleCourses);

  const shown = videos.slice(0, visible);

  /* الدروس بتيجي من ملف ثابت أول مرة بس، والتقدّم بيتزامن لو فيه جلسة. */
  useEffect(() => {
    if (tab !== 'courses') return;
    let alive = true;
    void loadLessons().then((all) => {
      if (alive) setLessons(all);
    });
    void pullProgress();
    return () => {
      alive = false;
    };
  }, [tab]);

  return (
    <div className="mx-auto w-full max-w-[1120px] pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">يوتيوب</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          فيديوهات وكورسات بالعربي لكل أقسام الكلية، من قنوات حقيقية على يوتيوب.
        </p>
      </header>

      {/* التابين */}
      <div className="mb-3 flex gap-1 rounded-full border border-hair bg-card p-1">
        {[
          { id: 'videos' as const, label: 'فيديوهات', Icon: Video },
          { id: 'courses' as const, label: 'كورسات', Icon: GraduationCap },
          { id: 'channels' as const, label: 'قنوات', Icon: Users },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setVisible(PAGE_SIZE);
            }}
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-label font-semibold transition-colors ${
              tab === id ? 'bg-brand text-brand-ink' : 'text-sub'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'videos' ? (
        <>
          <div className="w-full">
          <SearchAndFilter
            searchTerm={searchTerm}
            onSearchChange={(value) => {
              setSearchTerm(value);
              setVisible(PAGE_SIZE);
            }}
            category={categoryFilter}
            onCategoryChange={(value) => {
              setCategoryFilter(value);
              setVisible(PAGE_SIZE);
            }}
            categories={youtubeCategories}
            showLanguageFilter={true}
            languageFilter={languageFilter}
            onLanguageFilterChange={(value) => {
              setLanguageFilter(value);
              setVisible(PAGE_SIZE);
            }}
          />

          {/* زي يوتيوب: عمود واحد على الموبايل، وبعدين 2 و3 و4 كل ما العرض يزيد. */}
          <div className="mt-3 grid w-full grid-cols-1 gap-x-3 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map(({ video, channel }, index) => (
              <motion.button
                key={`${channel.channelId}-${video.videoId}`}
                type="button"
                onClick={() =>
                  openSmartLink(`https://www.youtube.com/watch?v=${video.videoId}`, video.title, () =>
                    setSelectedItem({
                      url: `https://www.youtube.com/watch?v=${video.videoId}`,
                      title: video.title,
                      vertical: video.vertical === true,
                    })
                  )
                }
                initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={animationsEnabled ? enterTransition(index) : { duration: 0 }}
                className="group text-start cursor-pointer"
              >
                <div className="relative aspect-video overflow-hidden rounded-xl border border-hair bg-brand-tint">
                  <img
                    src={video.thumbnail}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/10">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
                      <Play className="ms-0.5 h-4 w-4 fill-white text-white" />
                    </span>
                  </span>
                </div>

                <div className="mt-2 flex items-start gap-2.5">
                  <img
                    src={channel.avatar}
                    alt=""
                    loading="lazy"
                    className="h-8 w-8 shrink-0 rounded-full border border-hair object-cover"
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 block text-body-sm font-semibold leading-snug text-ink" dir="auto">{video.title}</span>
                    <span className="mt-0.5 block truncate text-micro text-sub" dir="auto">{channel.name}</span>
                    <span className="block truncate text-micro text-muted-ink">
                      {viewsLabel(video.views)}
                      {video.views !== null && ' · '}
                      {timeAgo(video.published)}
                    </span>
                  </span>
                </div>
              </motion.button>
            ))}
          </div>

          {videos.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-label text-muted-ink">مفيش فيديوهات مطابقة للبحث.</p>
              <button
                type="button"
                onClick={() => {
                  setLanguageFilter('both');
                  setCategoryFilter('all');
                  setSearchTerm('');
                }}
                className="mt-2 rounded-full border border-hair bg-card px-3 py-1.5 text-micro font-semibold text-brand"
              >
                شوف كل اللغات
              </button>
            </div>
          )}

          {visible < videos.length && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((count) => count + PAGE_SIZE)}
                className="rounded-full border border-hair bg-card px-4 py-2 text-label font-semibold text-ink"
              >
                عرض المزيد ({nf.format(videos.length - visible)})
              </button>
            </div>
          )}

          </div>

          {filteredChannels.length > 0 && (
            <section className="mt-8">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-title font-bold text-ink">القنوات</h2>
                <span className="text-micro text-muted-ink">{nf.format(filteredChannels.length)} قناة</span>
              </div>
              <div
                className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
                style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0, black 14px, black calc(100% - 14px), transparent 100%)', maskImage: 'linear-gradient(to right, transparent 0, black 14px, black calc(100% - 14px), transparent 100%)' }}
              >
                {filteredChannels.map((channel, index) => (
                  <ChannelCard
                    key={channel.channelId}
                    className="w-64 shrink-0 snap-start"
                    avatar={channel.avatar}
                    name={channel.name}
                    meta={channel.videos.length > 0 ? `${nf.format(channel.videos.length)} فيديو` : ''}
                    onOpen={() => openInNewTab(channel.url)}
                    index={index}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      ) : tab === 'courses' ? (
        <>
          <div className="mb-3 flex gap-1 rounded-full border border-hair bg-card p-1">
            {([
              { id: 'engineering' as const, name: 'الهندسة', Icon: Cog, count: COURSES.length },
              { id: 'skills' as const, name: 'مهارات', Icon: Sparkles, count: SKILLS.length },
              { id: 'selfdev' as const, name: 'تطوير ذات', Icon: Brain, count: SELFDEV.length },
              { id: 'podcast' as const, name: 'بودكاست', Icon: Mic, count: PODCAST.length },
            ]).map(({ id, name, Icon, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSection(id);
                  setSubjectFilter('all');
                  setVisibleCourses(PAGE_SIZE);
                }}
                aria-pressed={section === id}
                className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-micro font-semibold transition-colors cursor-pointer ${
                  section === id ? 'bg-brand text-brand-ink' : 'text-sub hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {name}
                <span className={`tnum text-[10px] font-bold ${section === id ? 'text-brand-ink/80' : 'text-muted-ink'}`}>
                  {count}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-3">
            {/* الأقسام والمواد والمواضيع: فلاتر منسدلة في صف واحد. */}
            {section === 'engineering' && (
              <FilterRow>
                <FilterSelect
                  label="القسم"
                  value={deptFilter}
                  onChange={(v) => {
                    setDeptFilter(v);
                    setVisibleCourses(PAGE_SIZE);
                  }}
                  options={[
                    { value: 'all', label: 'كل الأقسام', icon: <AllIcon className="h-3.5 w-3.5" /> },
                    ...DEPARTMENTS.map((dept) => {
                      const DeptIcon = deptIcon(dept.id);
                      return { value: dept.id, label: dept.name, icon: <DeptIcon className="h-3.5 w-3.5" /> };
                    }),
                  ]}
                />
                <FilterSelect
                  label="المادة"
                  value={subjectFilter}
                  onChange={(v) => {
                    setSubjectFilter(v);
                    setTopicFilter('all');
                    setVisibleCourses(PAGE_SIZE);
                  }}
                  options={[
                    { value: 'all', label: 'كل المواد', icon: <AllIcon className="h-3.5 w-3.5" /> },
                    ...courseSubjects
                      .filter((subject) => subject !== 'all')
                      .map((subject) => {
                        const SubjectIcon = subjectIcon(subject, subjectDept.get(subject) ?? '');
                        return { value: subject, label: subject, icon: <SubjectIcon className="h-3.5 w-3.5" /> };
                      }),
                  ]}
                />
                {subjectFilter === 'محتوى ديني' && (
                  <FilterSelect
                    label="الموضوع"
                    value={topicFilter}
                    onChange={(v) => {
                      setTopicFilter(v);
                      setVisibleCourses(PAGE_SIZE);
                    }}
                    options={[
                      { value: 'all', label: 'كل المواضيع', icon: <AllIcon className="h-3.5 w-3.5" /> },
                      ...Array.from(
                        new Set(
                          SELFDEV.filter((c) => c.subject === 'محتوى ديني').map((c) => (c as { topic?: string }).topic ?? '')
                        )
                      )
                        .filter(Boolean)
                        .map((topic) => ({ value: topic as string, label: topic as string, icon: <Tag className="h-3.5 w-3.5" /> })),
                    ]}
                  />
                )}
              </FilterRow>
            )}

            {/* المواد (والمواضيع الدينية) بنفس شكل الفلاتر المنسدلة. */}
            {section !== 'engineering' && (
              <FilterRow>
                <FilterSelect
                  /* في تطوير ذات والبودكاست القيم تصنيفات محتوى (ثقافة عامة،
                     محتوى ديني، ملخصات كتب) مش مواد دراسية، فالاسم لازم يقول
                     كده. */
                  label="التصنيف"
                  value={subjectFilter}
                  onChange={(v) => {
                    setSubjectFilter(v);
                    setTopicFilter('all');
                    setVisibleCourses(PAGE_SIZE);
                  }}
                  options={[
                    { value: 'all', label: 'كل التصنيفات', icon: <AllIcon className="h-3.5 w-3.5" /> },
                    ...courseSubjects
                      .filter((subject) => subject !== 'all')
                      .map((subject) => {
                        const SubjectIcon = subjectIcon(subject, subjectDept.get(subject) ?? '');
                        return { value: subject, label: subject, icon: <SubjectIcon className="h-3.5 w-3.5" /> };
                      }),
                  ]}
                />
                {subjectFilter === 'محتوى ديني' && (
                  <FilterSelect
                    label="الموضوع"
                    value={topicFilter}
                    onChange={(v) => {
                      setTopicFilter(v);
                      setVisibleCourses(PAGE_SIZE);
                    }}
                    options={[
                      { value: 'all', label: 'كل المواضيع', icon: <AllIcon className="h-3.5 w-3.5" /> },
                      ...Array.from(
                        new Set(
                          SELFDEV.filter((c) => c.subject === 'محتوى ديني').map((c) => (c as { topic?: string }).topic ?? '')
                        )
                      )
                        .filter(Boolean)
                        .map((topic) => ({ value: topic as string, label: topic as string, icon: <Tag className="h-3.5 w-3.5" /> })),
                    ]}
                  />
                )}
              </FilterRow>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shownCourses.map((course, index) => {
              const channelInfo = COURSE_CHANNELS[course.channel] ?? SKILL_CHANNELS[course.channel] ?? SELFDEV_CHANNELS[course.channel];
              const total = lessons[course.id]?.length ?? 0;
              const finished = total ? (progress[course.id] ?? []).filter((n) => n < total).length : 0;
              const percent = total ? Math.round((finished / total) * 100) : 0;
              return (
              <motion.button
                key={course.id}
                type="button"
                onClick={() => setOpenCourse(course)}
                aria-label={`دروس كورس ${course.title}`}
                initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={animationsEnabled ? enterTransition(index) : { duration: 0 }}
                className="flex flex-col gap-2 rounded-xl border border-hair bg-card p-3 text-start"
              >
                <CourseThumbnail course={course} avatar={channelInfo?.avatar} />
                <div className="flex items-start gap-2.5">
                  <CourseMark avatar={channelInfo?.avatar} subject={course.subject} dept={course.dept} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[10px] font-semibold text-brand" dir="auto">
                        {course.subject}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted-ink">
                        {total > 0
                          ? `${nf.format(total)} درس`
                          : course.videos > 0
                            ? `${nf.format(course.videos)} فيديو`
                            : ''}
                      </span>
                    </div>
                    <span className="mt-1 line-clamp-2 block text-body font-semibold leading-snug text-ink" dir="auto">
                      {course.title}
                    </span>
                    {total > 0 && (
                      <span className="mt-1.5 block">
                        <span className="block h-1 w-full overflow-hidden rounded-full bg-track">
                          <span
                            className="block h-full rounded-full bg-brand transition-[width] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)]"
                            style={{ width: `${percent}%` }}
                          />
                        </span>
                        <span className="mt-1 flex items-baseline justify-between gap-2 text-[10px] text-muted-ink">
                          <span>{finished === 0 ? 'لسه ما بدأتش' : `${nf.format(finished)} من ${nf.format(total)} درس`}</span>
                          {finished > 0 && <span className="tabular-nums font-semibold text-brand">{`${nf.format(percent)}%`}</span>}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-micro text-sub" dir="ltr">@{course.channel}</span>
                  <span className="flex shrink-0 items-center gap-1 text-micro font-semibold text-brand">
                    <Play className="h-3 w-3 fill-brand text-brand" />
                    افتح الكورس
                  </span>
                </span>
              </motion.button>
              );
            })}
          </div>

          {courses.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-label text-muted-ink">مفيش كورسات مطابقة للفلاتر دي.</p>
            </div>
          )}

          {visibleCourses < courses.length && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCourses((count) => count + PAGE_SIZE)}
                className="rounded-full border border-hair bg-card px-4 py-2 text-label font-semibold text-ink"
              >
                شوف المزيد ({nf.format(courses.length - visibleCourses)})
              </button>
            </div>
          )}
        </>
      ) : null}

      {tab === 'channels' && <ChannelsList search={searchTerm} category={categoryFilter} />}

      <CourseSheet
        course={openCourse}
        channelName={openCourse ? (COURSE_CHANNELS[openCourse.channel]?.name ?? SKILL_CHANNELS[openCourse.channel]?.name ?? SELFDEV_CHANNELS[openCourse.channel]?.name ?? openCourse.channel) : undefined}
        avatar={openCourse ? (COURSE_CHANNELS[openCourse.channel]?.avatar ?? SKILL_CHANNELS[openCourse.channel]?.avatar ?? SELFDEV_CHANNELS[openCourse.channel]?.avatar) : undefined}
        done={openCourse ? progress[openCourse.id] ?? [] : []}
        onToggle={(index) => openCourse && toggleLesson(openCourse.id, index)}
        onReset={() => openCourse && resetCourse(openCourse.id)}
        onClose={() => setOpenCourse(null)}
        playingId={openCourse && playing && playing.course.id === openCourse.id ? playing.lesson.id : null}
        onPlay={(lesson, index) => openCourse && setPlaying({ course: openCourse, lesson, index })}
      />

      {playing && (
        <LessonPlayer
          videoId={playing.lesson.id}
          title={playing.lesson.title}
          mode={openCourse && openCourse.id === playing.course.id ? 'sheet' : 'docked'}
          onExpand={() => setOpenCourse(playing.course)}
          onStop={() => setPlaying(null)}
        />
      )}

      {selectedItem && (
        <UniversalViewerModal
          url={selectedItem.url}
          title={selectedItem.title}
          aspect={selectedItem.vertical ? 'vertical' : 'video'}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
