import { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import { 
  Calendar, Clock, User, MapPin, Filter, Sparkles, CheckCircle2, Download, ChevronDown
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { useTheme } from '../contexts/ThemeContext';
import { PrintableSchedule } from '../components/Schedule/PrintableSchedule';
import { PERIODS, DAYS_MAP, SCHEDULE_DATA } from '../data/scheduleData';
import { useStudentProfile } from '../contexts/StudentProfileContext';


export function SchedulePage() {
  const { animationsEnabled } = useTheme();
  const { profile } = useStudentProfile();
  // الجدول بيبدأ على سكشن الطالب اللي سجّله في أول تشغيل.
  const [selectedSection, setSelectedSection] = useState<number>(profile?.section ?? 1);
  const [selectedDay, setSelectedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'ALL'>('ALL');
  // شريط السكاشن مقفول افتراضيًا: الطالب شايف سكشننه، ويفتحه بس لو عايز يغيّره.
  const [sectionPickerOpen, setSectionPickerOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const scheduleRef = useRef<HTMLDivElement>(null);


  const handleSelectToday = () => {
    const todayIndex = new Date().getDay();
    switch (todayIndex) {
      case 1: setSelectedDay('Monday'); break;
      case 2: setSelectedDay('Tuesday'); break;
      case 3: setSelectedDay('Wednesday'); break;
      case 4: setSelectedDay('Thursday'); break;
      default: setSelectedDay('Monday'); break;
    }
  };

  const filteredSchedule = useMemo(() => {
    return SCHEDULE_DATA.filter((item) => {
      if (selectedDay !== 'ALL' && item.day !== selectedDay) return false;
      if (selectedSection !== 0) {
        if (item.type === 'section' && item.sections) {
          return item.sections.includes(selectedSection);
        }
      }
      return true;
    });
  }, [selectedSection, selectedDay]);

  // فلترة الجدول بالكامل للسكشن المختار (عشان يتطبع كل الأيام في الصورة بغض النظر عن اليوم المختار في الشاشة)
  const fullScheduleForPrint = useMemo(() => {
    return SCHEDULE_DATA.filter((item) => {
      if (selectedSection !== 0) {
        if (item.type === 'section' && item.sections) {
          return item.sections.includes(selectedSection);
        }
      }
      return true;
    });
  }, [selectedSection]);

  const handleDownloadSchedule = async () => {
    if (!scheduleRef.current || selectedSection === 0) return;
    
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(scheduleRef.current, { 
        quality: 1, 
        pixelRatio: 2,
        backgroundColor: '#ffffff' 
      });
      download(dataUrl, `DTU-Schedule-Section-${selectedSection}.png`);
    } catch (err) {
      console.error('Failed to download schedule:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto px-2 sm:px-4 py-4" dir="rtl">
      
      {/* المكون المخفي للطباعة - لا يظهر للمستخدم */}
      <PrintableSchedule 
        ref={scheduleRef} 
        sectionNumber={selectedSection} 
        scheduleData={fullScheduleForPrint} 
        periods={PERIODS} 
      />

      {/* Header */}
      <motion.div
        initial={animationsEnabled ? { y: 20, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        className="text-center space-y-2 mb-6 relative"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">
          <Sparkles className="h-4 w-4" />
          <span>جدول محاضرات وسكاشن الفرقة الثانية - ميكاترونكس</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-foreground">
          الجدول الدراسي التفاعلي
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
          اختر رقم السكشن واليوم لمشاهدة جميع المحاضرات والسكاشن الخاصة بك بدقة متناهية
        </p>
      </motion.div>

      {/* Control Panel / Filters */}
      <motion.div
        initial={animationsEnabled ? { y: 15, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border/80 rounded-3xl p-4 sm:p-6 space-y-5"
      >
        {/* Section Picker */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSectionPickerOpen((open) => !open)}
                className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5 cursor-pointer"
              >
                <Filter className="h-4 w-4 text-primary" /> تغيير السكشن (1 - 13)
                <ChevronDown
                  className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
                    sectionPickerOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {selectedSection !== 0 && (
                <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  {selectedSection === profile?.section ? 'سكشنك' : 'تم اختيار سكشن'}{' '}
                  {selectedSection.toLocaleString('ar-EG')}
                </span>
              )}
            </div>

            {/* زر التنزيل - يظهر فقط عند اختيار سكشن */}
            {selectedSection !== 0 && (
              <Button
                onClick={handleDownloadSchedule}
                disabled={isDownloading}
                className="rounded-xl font-bold shrink-0"
              >
                {isDownloading ? (
                  <span className="flex items-center gap-2">جاري التجهيز... <span className="animate-spin text-lg">⏳</span></span>
                ) : (
                  <span className="flex items-center gap-2"><Download className="h-4 w-4" /> تنزيل الجدول (صورة)</span>
                )}
              </Button>
            )}
          </div>

          {sectionPickerOpen && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedSection(0)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                selectedSection === 0
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-accent text-muted-foreground border-border'
              }`}
            >
              جميع السكاشن
            </button>
            {Array.from({ length: 13 }, (_, i) => i + 1).map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`w-10 h-10 rounded-xl text-xs font-mono font-bold transition-all shrink-0 cursor-pointer border flex items-center justify-center ${
                  selectedSection === sec
                    ? 'bg-primary text-primary-foreground border-primary scale-105'
                    : 'bg-background hover:bg-accent text-foreground border-border'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
          )}
        </div>

        {/* Days Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/40">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedDay('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                selectedDay === 'ALL'
                  ? 'bg-foreground text-background font-bold shadow'
                  : 'bg-background text-muted-foreground border-border hover:bg-accent'
              }`}
            >
              كل الأيام
            </button>
            {DAYS_MAP.map((d) => (
              <button
                key={d.key}
                onClick={() => setSelectedDay(d.key as 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedDay === d.key
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:bg-accent'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <Button
            onClick={handleSelectToday}
            variant="outline"
            size="sm"
            className="rounded-xl text-xs font-bold border-primary/40 text-primary hover:bg-primary/10 cursor-pointer"
          >
            <Calendar className="h-4 w-4 ml-1.5" /> جدول اليوم
          </Button>
        </div>
      </motion.div>

      {/* Schedule Display Grid */}
      <div className="space-y-4">
        {DAYS_MAP.map((d) => {
          if (selectedDay !== 'ALL' && selectedDay !== d.key) return null;

          const dayItems = filteredSchedule.filter((item) => item.day === d.key);

          return (
            <motion.div
              key={d.key}
              initial={animationsEnabled ? { opacity: 0, y: 10 } : {}}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border/80 rounded-3xl p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                  <h2 className="text-lg sm:text-xl font-black text-foreground">
                    يوم {d.label}
                  </h2>
                </div>
                <span className="text-xs font-bold text-muted-foreground bg-muted px-3 py-1 rounded-full">
                  {dayItems.length} حصة/محاضرة
                </span>
              </div>

              {dayItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-xs sm:text-sm flex flex-col items-center gap-2">
                  <CheckCircle2 className="h-8 w-8 text-muted-foreground/40" />
                  <span>لا توجد محاضرات أو سكاشن مسجلة لهذا السكشن في يوم {d.label} 🎉</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {dayItems.map((item) => {
                    const periodDetails = PERIODS.filter((p) => item.periods.includes(p.period));
                    const timeRange = periodDetails.length > 1 
                      ? `${periodDetails[0].time.split(' - ')[0]} - ${periodDetails[periodDetails.length - 1].time.split(' - ')[1]}`
                      : periodDetails[0]?.time;

                    const isLecture = item.type === 'lecture';

                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all space-y-2.5 relative overflow-hidden ${
                          isLecture
                            ? 'bg-primary/5 border-primary/30 hover:border-primary/60'
                            : 'bg-background/80 border-border/70 hover:border-border'
                        }`}
                      >
                        {/* Top Badge */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                              isLecture
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                            }`}
                          >
                            {isLecture ? 'محاضرة عامة' : `سكشن ${item.sections ? item.sections.join(', ') : ''}`}
                          </span>

                          <span className="text-[11px] font-mono font-bold text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" /> الفترات: {item.periods.join(', ')}
                          </span>
                        </div>

                        {/* Title */}
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-foreground">
                            {item.course}
                          </h3>
                          <p className="text-xs text-primary font-mono font-bold">{timeRange}</p>
                        </div>

                        {/* Instructor & Location */}
                        <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground space-y-1">
                          {item.instructor && (
                            <div className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span className="font-semibold">{item.instructor}</span>
                            </div>
                          )}
                          {item.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                              <span className="font-bold text-foreground">{item.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}