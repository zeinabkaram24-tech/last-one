import React from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  BookOpen,
  Pencil,
  Trash,
  Plus,
  Volume2,
} from 'lucide-react';
import { ClassId, SchoolDay, HomeworkEntry, ClassworkEntry } from '../types';
import { SUBJECT_METADATA } from '../data/timetables';
import { SubjectIcon } from './SubjectIcon';
import { triggerDoneCelebration } from '../utils/celebrate';
import { getSubjectTheme } from '../data/subjectThemes';
import { AttachmentPdfCard } from './AttachmentPdfCard';
import { isGrade2Item, isFrozenPeriod } from '../lib/supabase';

interface HomeworkViewProps {
  currentClass: ClassId;
  selectedDay: SchoolDay;
  homeworkList: HomeworkEntry[];
  classworkList?: ClassworkEntry[];
  currentBlock?: number;
  currentWeek?: number;
  onToggleHomework: (id: string) => void;
  onPrint?: () => void;
  isAdminEditMode?: boolean;
  onAddHomework?: () => void;
  onEditHomework?: (entry: HomeworkEntry) => void;
  onDeleteHomework?: (id: string) => void;
}

const ARABIC_DAY_NAMES: Record<SchoolDay, string> = {
  Saturday: 'السبت',
  Sunday: 'الأحد',
  Monday: 'الإثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
};

const NEXT_SCHOOL_DAY: Record<SchoolDay, SchoolDay> = {
  Sunday: 'Monday',
  Monday: 'Tuesday',
  Tuesday: 'Wednesday',
  Wednesday: 'Thursday',
  Thursday: 'Sunday',
  Saturday: 'Sunday',
};

const SPELLING_BEE_WORDS = [
  "Apple", "Baby", "Ball", "Banana", "Bedroom", "Bird", "Book", "Aunt", "Cake", "Uncle",
  "Chair", "Clean", "Carrot", "Door", "Family", "Fish", "Food", "Friend", "Happy", "House",
  "Jump", "Milk", "Mother", "School", "Shoe", "Sister", "Small", "Sun", "Water", "Yellow",
  "Animal", "Ruler", "Sharpener", "Autumn", "Desk", "Pencil", "Grandmother", "Cousin", "Niece", "Eraser"
];

const parseDictationWords = (details: string | undefined): string[] => {
  if (!details) return [];
  const cleanDetails = details.replace(/\|\|PDF_URL:[^\s]+/gi, '').trim();
  const isSpelling = cleanDetails.toLowerCase().includes('spelling') || cleanDetails.includes('تهجئة') || cleanDetails.includes('سبيلنج');
  const match = cleanDetails.match(
    /(?:Words to study:|Words:|الكلمات:|قائمة الكلمات:|قائمة كلمات الإملاء[^:\n]*:)\s*([\s\S]+?)(?:\n\n|\n⭐|\nNote:|\nملحوظة:|\nOutcome:|\nتنبيه|$)/i
  );
  const content = match ? match[1] : cleanDetails;

  const rawWords = content
    .split(/[\n,•·\t*|]+/)
    .map((w) => w.trim().replace(/^\d+[\.\)\-:]\s*/, '').trim())
    .filter((w) => {
      if (w.length <= 1 || w.length >= 30) return false;
      // Ignore Arabic prose lines when extracting English/French dictation words
      if (/[\u0600-\u06FF]/.test(w)) return false;
      const lower = w.toLowerCase();
      if (
        lower.includes('dictation') ||
        lower.includes('learning') ||
        lower.includes('prepared') ||
        lower.includes('prepare') ||
        lower.includes('spelling') ||
        lower.includes('words') ||
        lower.includes('round') ||
        lower.includes('competition') ||
        lower.includes('copy book') ||
        lower.includes('copybook') ||
        lower.includes('homework') ||
        lower.includes('note:') ||
        lower.includes('http')
      ) {
        return false;
      }
      return true;
    });

  if (rawWords.length > 0) {
    return rawWords.flatMap((w) => {
      if (w.includes('  ')) {
        return w.split(/\s{2,}/).map((sub) => sub.trim()).filter(Boolean);
      }
      return [w];
    });
  }

  if (isSpelling) {
    return SPELLING_BEE_WORDS;
  }

  return [];
};

export const HomeworkView: React.FC<HomeworkViewProps> = ({
  currentClass,
  selectedDay,
  homeworkList,
  classworkList = [],
  currentBlock = 1,
  currentWeek = 2,
  onToggleHomework,
  isAdminEditMode = false,
  onAddHomework,
  onEditHomework,
  onDeleteHomework,
}) => {
  const isPeriodFrozen = isFrozenPeriod(currentBlock, currentWeek);
  const canAdminEdit = isAdminEditMode && !isPeriodFrozen;
  const [speakingWord, setSpeakingWord] = React.useState<string | null>(null);

  const speakWord = (word: string, lang: 'en-US' | 'fr-FR' = 'en-US') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = lang;
      utterance.rate = 0.85;
      setSpeakingWord(word);
      utterance.onend = () => setSpeakingWord(null);
      utterance.onerror = () => setSpeakingWord(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingWord(null);
    }
  };

  const matchesClass = (h: any) => {
    if (!isGrade2Item(h)) return false;
    const cid = h.class_id || h.classId;
    return cid === currentClass || (cid === 'ALL' && isGrade2Item(h));
  };

  // Check if this Block and Week has ANY homework entered for current class
  const hasHomeworkForWeek = homeworkList.some(
    (h) =>
      matchesClass(h) &&
      (h.block || 1) === currentBlock &&
      (h.week || 1) === currentWeek &&
      !h.id?.startsWith('tomorrow-') &&
      !h.id?.startsWith('tn-') &&
      !h.id?.startsWith('custom-')
  );

  // Homework assigned for the selected day with strict deduplication by ID
  const rawDayHomework = homeworkList.filter(
    (h) => {
      if (!matchesClass(h)) return false;

      // Strict User Mandate (Block 1-2): Social Studies homework for Class A and Class C is Saturday (and Wednesday for W6); for Class B it is Sunday (and Wednesday for W6)!
      let isAssignedForDay = (h.assignedDay || '').trim().toLowerCase() === (selectedDay || '').trim().toLowerCase();
      if (h.subject === 'Social Studies' && (h.block || 1) <= 2) {
        const isClassAOrC = h.classId === 'G2A' || (h as any).class_id === 'G2A' || h.classId === 'G2C' || (h as any).class_id === 'G2C';
        const isClassB = h.classId === 'G2B' || (h as any).class_id === 'G2B';
        if (isClassAOrC) {
          isAssignedForDay = selectedDay === 'Saturday' || (selectedDay === 'Wednesday' && (h.week === 6 || h.assignedDay === 'Wednesday'));
        } else if (isClassB) {
          isAssignedForDay = selectedDay === 'Sunday' || (selectedDay === 'Wednesday' && (h.week === 6 || h.assignedDay === 'Wednesday'));
        }
      }

      if (!isAssignedForDay) return false;
      if ((h.block || 1) !== currentBlock) return false;
      if ((h.week || 1) !== currentWeek) return false;

      // Block 2: Only show uploaded subjects (English, Arabic, French, Science, Social Studies, Mathematics, ICT)
      if (
        currentBlock === 2 &&
        h.subject !== 'English' &&
        h.subject !== 'Arabic' &&
        h.subject !== 'French' &&
        h.subject !== 'Science' &&
        h.subject !== 'Social Studies' &&
        h.subject !== 'Mathematics' &&
        h.subject !== 'Math' &&
        h.subject !== 'ICT'
      ) {
        return false;
      }

      // Filter out tomorrow special lookahead notes/alerts from core homework lists
      if (h.id?.startsWith('tomorrow-') || h.id?.startsWith('tn-') || h.id?.startsWith('custom-')) {
        return false;
      }

      // Strict Saturday rule:
      // User mandate: "وامسح حكاية الـ homework الـ French من يوم السبت." (except for French Dictée homework)
      if (
        selectedDay === 'Saturday' &&
        (h.subject === 'French' || (h.subject as string)?.toLowerCase() === 'french')
      ) {
        const isDictee =
          h.task?.toLowerCase().includes('dictée') ||
          h.task?.toLowerCase().includes('dictee') ||
          h.details?.toLowerCase().includes('dictée') ||
          h.details?.toLowerCase().includes('dictee');
        if (!isDictee) {
          return false;
        }
      }

      // Strict User Mandate for Block 2 Week 6 English Dictation:
      // "كلاس B الديكتيشن بتاعهم يوم الثلاثاء، فالهوم ورك هيقف عند يوم الاثنين بتاع الديكتيشن، يوم الثلاثاء مفيش هوم ورك ديكتيشن.
      // كلاس C الديكتيشن بتاعهم يوم الأربعاء، فبرضه الهوم ورك بتاع الديكتيشن هيقف عند يوم الثلاثاء، مش هيبقى في يوم الأربعاء هوم ورك ديكتيشن."
      if (
        (h.block || 1) === 2 &&
        (h.week || 1) === 6 &&
        h.subject === 'English' &&
        (h.task?.toLowerCase().includes('dictation') || h.details?.toLowerCase().includes('dictation') || h.task?.includes('إملاء'))
      ) {
        const cid = h.classId || (h as any).class_id;
        if (cid === 'G2B' && selectedDay === 'Tuesday') {
          return false;
        }
        if (cid === 'G2C' && selectedDay === 'Wednesday') {
          return false;
        }
      }

      return true;
    }
  );

  const isEnglishDictationItem = (h: HomeworkEntry) => {
    if (h.subject !== 'English') return false;
    const text = `${h.task || ''} ${h.pages || ''} ${h.details || ''} ${h.id || ''}`.toLowerCase();
    return text.includes('dictation') || text.includes('ديكتيشن') || text.includes('إملاء') || text.includes('املاء');
  };

  const isEnglishSpellingItem = (h: HomeworkEntry) => {
    if (h.subject !== 'English') return false;
    const text = `${h.task || ''} ${h.pages || ''} ${h.details || ''} ${h.id || ''}`.toLowerCase();
    return text.includes('spelling') || text.includes('سبيلنج');
  };

  // Hide pure standalone quiz-alert-only entries from Homework (quiz alerts belong ONLY in Tomorrow the day before the quiz)
  const isPureQuizAlertOnly = (h: HomeworkEntry) => {
    const idLower = (h.id || '').toLowerCase();
    if (idLower.includes('quiz') && !isEnglishDictationItem(h) && !isEnglishSpellingItem(h)) {
      return true;
    }
    const taskLower = (h.task || '').toLowerCase();
    const isWorkbookTask =
      taskLower.includes('homework') ||
      taskLower.includes('devoir') ||
      taskLower.includes('واجب') ||
      taskLower.includes('page') ||
      taskLower.includes('pg') ||
      taskLower.includes('p.') ||
      taskLower.includes('ص ') ||
      taskLower.includes('كراسة') ||
      taskLower.includes('شيت');
    if (
      !isWorkbookTask &&
      !isEnglishDictationItem(h) &&
      !isEnglishSpellingItem(h) &&
      /(?:^|\s)(?:quiz|كويز|اختبار|امتحان)(?:\s|\d|$|!|:)/i.test(taskLower)
    ) {
      return true;
    }
    return false;
  };

  const uniqueHwMap = new Map<string, HomeworkEntry>();
  rawDayHomework.forEach((h) => {
    if (h && h.id && !isPureQuizAlertOnly(h)) {
      uniqueHwMap.set(h.id, h);
    }
  });
  const dayHomework = Array.from(uniqueHwMap.values()).sort((a, b) => {
    const rank = (item: HomeworkEntry) => {
      if (isEnglishDictationItem(item)) return 0;
      if (isEnglishSpellingItem(item)) return 1;
      return 2;
    };
    return rank(a) - rank(b);
  });

  const handleToggle = (id: string, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      triggerDoneCelebration();
    }
    onToggleHomework(id);
  };

  const completedCount = dayHomework.filter((h) => h.completed).length;
  const totalCount = dayHomework.length;

  // If this entire week has no homework entered, render clean empty state
  if (!hasHomeworkForWeek && !isAdminEditMode) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
          <BookOpen className="w-7 h-7" />
        </div>
        <h3 className="text-base sm:text-lg font-black text-slate-800">
          لا توجد واجبات مسجلة لهذا الأسبوع
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          الأسبوع المحدد (Block {currentBlock} - Week {currentWeek}) فارغ حالياً ولم يتم إدخال أي واجبات له.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Admin Quick Add Row or Frozen Notice */}
      {isAdminEditMode && isPeriodFrozen && (
        <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-300 shadow-2xs flex items-center justify-between gap-3 animate-fade-in" dir="rtl">
          <div className="text-right">
            <h4 className="text-xs font-black text-amber-950">🔒 Block {currentBlock} (Week {currentWeek}) مجمد للقراءة فقط</h4>
            <p className="text-[11px] font-bold text-amber-800 mt-0.5">
              تم تثبيت واجبات Block 1 و Block 2 (الأسابيع 1-6) كما هي بدون أي تعديل. لإضافة أو تعديل واجبات جديدة، اختر <strong>Block 2 Week 7</strong> أو <strong>Block 3</strong> من القائمة بالأعلى.
            </p>
          </div>
        </div>
      )}
      {canAdminEdit && onAddHomework && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-3.5 rounded-2xl border border-emerald-200 shadow-2xs flex items-center justify-between gap-3 animate-fade-in" dir="rtl">
          <div className="text-right">
            <h4 className="text-xs font-black text-emerald-950">التحكم المباشر للأدمن ⚙️</h4>
            <p className="text-[10px] font-bold text-emerald-700">إضافة أو نشر واجبات منزلية جديدة مباشرةً لهذا اليوم الدراسي</p>
          </div>
          <button
            onClick={onAddHomework}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all shadow-xs hover:scale-[1.02] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-100" />
            <span>➕ إضافة واجب جديد يدوياً</span>
          </button>
        </div>
      )}

      {/* Top Banner: Header for the selected day only */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-slate-900">
              واجبات يوم {ARABIC_DAY_NAMES[selectedDay]} ({selectedDay}) • {currentClass}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-black border border-indigo-200">
              الأسبوع {currentWeek}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            الواجبات المقررة ليوم {ARABIC_DAY_NAMES[selectedDay]} فقط حسب الخطة الأسبوعية المعتمدة.
          </p>
        </div>

        {totalCount > 0 && (
          <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 self-start sm:self-auto">
            <span>المكتمل: </span>
            <strong className="text-emerald-700 font-black">{completedCount}</strong>
            <span className="text-slate-400 mx-1">/</span>
            <span>{totalCount}</span>
          </div>
        )}
      </div>

      {/* Selected Day Homework List */}
      {dayHomework.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-2xs space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <h4 className="text-sm font-bold text-slate-700">
            لا توجد واجبات مقررة ليوم {ARABIC_DAY_NAMES[selectedDay]} ({selectedDay})
          </h4>
          <p className="text-xs text-slate-400">
            بحسب الخطة الأسبوعية المعتمدة، لا يوجد واجب منزلي مقرر لهذا اليوم في المواد المسجلة.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {dayHomework.map((hw) => {
            const meta = SUBJECT_METADATA[hw.subject];
            const theme = getSubjectTheme(hw.subject);
            const checkText = ((hw.task || '') + ' ' + (hw.details || '')).toLowerCase();
            const isHomeworkOrTools =
              checkText.includes('واجب') ||
              checkText.includes('هوم ورك') ||
              checkText.includes('هومورك') ||
              checkText.includes('تسليم') ||
              checkText.includes('submission') ||
              checkText.includes('homework') ||
              checkText.includes('tools') ||
              checkText.includes('أدوات') ||
              checkText.includes('حقيبة') ||
              checkText.includes('كشكول') ||
              checkText.includes('bag') ||
              checkText.includes('sheet') ||
              checkText.includes('شيت');

            // Never display quiz/test alert badges or rose pulsing borders inside HomeworkView.
            // Quiz alerts belong exclusively in TomorrowView the day before the quiz.
            const isTestOrQuiz = false;

            const displayTaskText = (() => {
              if (
                hw.subject === 'Science' &&
                (checkText.includes('بوكلت') ||
                  checkText.includes('بوكليت') ||
                  checkText.includes('booklet') ||
                  checkText.includes('submission') ||
                  checkText.includes('تسليم'))
              ) {
                return 'بوكليت الساينس';
              }
              if (isEnglishDictationItem(hw)) {
                return 'English Dictation Word List 📝';
              }
              return (hw.task || '')
                .replace(/\s*&\s*Quiz\b/gi, '')
                .replace(/\s*و\s*الكويز/gi, '')
                .replace(/🚨\s*/g, '')
                .trim();
            })();

            return (
              <div
                key={hw.id}
                className={`rounded-2xl border border-s-4 p-3.5 sm:p-4 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3 shadow-2xs ${
                  hw.completed
                    ? 'border-emerald-300 border-s-emerald-600 bg-emerald-50/30 opacity-85'
                    : isTestOrQuiz
                    ? 'border-rose-300 border-s-rose-600 bg-rose-50/30 shadow-xs animate-pulse-subtle'
                    : `${theme.hwCard} ${theme.hwAccentBorder} shadow-xs`
                }`}
              >
                {/* Checkbox and Task Details */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => handleToggle(hw.id, hw.completed)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                    title={hw.completed ? 'Done' : 'Mark as Done'}
                  >
                    {hw.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 hover:text-emerald-600" />
                    )}
                  </button>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    {/* Badges: Subject with colorful icon */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black border transition-colors ${
                          theme.hwSubjectBadge
                        }`}
                      >
                        <SubjectIcon subject={hw.subject} className="w-3.5 h-3.5" />
                        <span>{hw.subject}</span>
                      </span>

                      {hw.pages && !(hw.subject === 'Science' && (checkText.includes('بوكلت') || checkText.includes('بوكليت') || checkText.includes('booklet') || checkText.includes('submission') || checkText.includes('تسليم'))) && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-black bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs">
                          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                          <span>{hw.pages}</span>
                        </span>
                      )}

                      {(hw.subject === 'English' || hw.subject === 'French') && (
                        hw.task.toLowerCase().includes('dictation') ||
                        hw.task.toLowerCase().includes('dictée') ||
                        hw.task.toLowerCase().includes('dictee') ||
                        hw.task.includes('إملاء') ||
                        hw.task.toLowerCase().includes('spelling') ||
                        (hw.details && (hw.details.toLowerCase().includes('dictation') || hw.details.toLowerCase().includes('dictée') || hw.details.toLowerCase().includes('dictee') || hw.details.toLowerCase().includes('spelling')))
                      ) && (
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-black shadow-2xs border ${
                          hw.task.toLowerCase().includes('spelling') || (hw.details && hw.details.toLowerCase().includes('spelling'))
                            ? 'bg-amber-50 text-amber-950 border-amber-300'
                            : hw.subject === 'French'
                              ? 'bg-sky-50 text-sky-900 border-sky-200'
                              : 'bg-indigo-50 text-indigo-900 border-indigo-200'
                        }`}>
                          <span>
                            {hw.subject === 'French'
                              ? 'Dictée de français 📝'
                              : hw.task.toLowerCase().includes('spelling') || (hw.details && hw.details.toLowerCase().includes('spelling'))
                              ? 'Spelling Bee List 🐝'
                              : 'Dictation list 📝'}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Task Description */}
                    <p
                      className={`text-sm font-black leading-snug pt-0.5 ${
                        hw.completed ? 'line-through text-slate-400' : 'text-slate-950'
                      }`}
                    >
                      {displayTaskText}
                    </p>

                    {/* Interactive Word Cards with Speech Synthesis */}
                    {(() => {
                      const isDictOrSpelling =
                        (hw.subject === 'English' || hw.subject === 'French') &&
                        (hw.task.toLowerCase().includes('dictation') ||
                         hw.task.toLowerCase().includes('dictée') ||
                         hw.task.toLowerCase().includes('dictee') ||
                         hw.task.includes('إملاء') ||
                         hw.task.toLowerCase().includes('spelling') ||
                         (hw.details && (
                           hw.details.toLowerCase().includes('words to study') ||
                           hw.details.toLowerCase().includes('dictation') ||
                           hw.details.toLowerCase().includes('dictée') ||
                           hw.details.toLowerCase().includes('dictee') ||
                           hw.details.toLowerCase().includes('spelling') ||
                           hw.details.includes('إملاء')
                         )));
                      if (!isDictOrSpelling) return null;

                      const words = parseDictationWords(hw.details);
                      if (!words || words.length === 0) return null;

                      // Only show calm teacher note (never quiz/test alerts inside HomeworkView)
                      let teacherNote = '';
                      if (hw.details) {
                        const noteMatch = hw.details.match(/(?:Note:|ملحوظة:|ملحوظة المعلمة:)\s*([^\n]+(?:\n[^\n]+)?)/i);
                        if (noteMatch) {
                          const candidate = noteMatch[1].trim();
                          if (!/quiz|test|كويز|اختبار|امتحان/i.test(candidate)) {
                            teacherNote = candidate;
                          }
                        }
                      }

                      return (
                        <div className="pt-2 space-y-2.5">
                          {teacherNote && (
                            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-bold leading-relaxed flex items-start gap-2 shadow-2xs">
                              <span className="text-amber-600 text-sm">💡</span>
                              <div>
                                <span className="font-black text-amber-900 block mb-0.5">ملاحظة المعلمة:</span>
                                <span>{teacherNote}</span>
                              </div>
                            </div>
                          )}

                          <div className="p-3 bg-slate-50/90 rounded-xl border border-slate-200/90 space-y-2">
                            <div className="flex items-center justify-between text-xs font-black text-slate-800">
                              <span className="flex items-center gap-1.5">
                                <Volume2 className="w-4 h-4 text-indigo-600 animate-pulse" />
                                <span>بطاقات كلمات الإملاء (اضغط للاستماع للنطق) 🗣️</span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-black border border-indigo-200">
                                {words.length} كلمات
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                              {words.map((word, idx) => {
                                const isSpeaking = speakingWord === word;
                                return (
                                  <button
                                    key={`${word}-${idx}`}
                                    type="button"
                                    onClick={() => speakWord(word, hw.subject === 'French' ? 'fr-FR' : 'en-US')}
                                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm font-black transition-all cursor-pointer select-none text-left shadow-2xs ${
                                      isSpeaking
                                        ? 'bg-indigo-600 text-white border-indigo-700 scale-102 ring-2 ring-indigo-400'
                                        : 'bg-white hover:bg-indigo-50 text-slate-900 hover:text-indigo-950 border-slate-200 hover:border-indigo-300 active:scale-95'
                                    }`}
                                    title={`اضغط لنطق: ${word}`}
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <span className="text-[10px] font-mono opacity-60">#{idx + 1}</span>
                                      <span className="tracking-wide text-xs sm:text-sm font-black font-sans">{word}</span>
                                    </span>
                                    <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isSpeaking ? 'text-white animate-spin' : 'text-indigo-500'}`} />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* PDF Worksheet if available: strictly only allowed for Social Studies and English Dictation & Spelling Bee per school rule */}
                    {(() => {
                      const pdfSrc = hw.pdfUrl || (hw as any).pdf;
                      if (!pdfSrc) return null;
                      const isAllowed =
                        (hw.subject === 'Social Studies' && selectedDay !== 'Thursday') ||
                        (hw.subject === 'English' && (
                          hw.task?.toLowerCase().includes('dictation') ||
                          hw.details?.includes('إملاء') ||
                          hw.task?.includes('إملاء') ||
                          hw.task?.toLowerCase().includes('spelling') ||
                          hw.details?.toLowerCase().includes('spelling') ||
                          hw.id?.includes('spelling')
                        )) ||
                        (hw.subject === 'French' && (
                          hw.task?.toLowerCase().includes('dictée') ||
                          hw.task?.toLowerCase().includes('dictee') ||
                          hw.details?.toLowerCase().includes('dictée') ||
                          hw.details?.toLowerCase().includes('dictee') ||
                          hw.task?.includes('إملاء')
                        ));
                      if (!isAllowed) return null;
                      return (
                        <div className="pt-2">
                          <AttachmentPdfCard
                            pdfUrl={pdfSrc}
                            subject={hw.subject}
                            label="مرفق شيت الواجب"
                          />
                        </div>
                      );
                    })()}

                    {/* Link if available */}
                    {hw.linkUrl && (
                      <div className="pt-1">
                        <a
                          href={hw.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-black bg-blue-50 text-blue-950 border border-blue-200 hover:bg-blue-100 transition-colors shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
                          <span>رابط الواجب / النشاط 🔗</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions: Done check and Admin controls */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center flex-wrap sm:flex-nowrap w-full sm:w-auto justify-between sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                  {canAdminEdit && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onEditHomework?.(hw)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black rounded-lg transition-all cursor-pointer"
                        title="تعديل تفاصيل الواجب"
                      >
                        <Pencil className="w-3.5 h-3.5 text-amber-700" />
                        <span>تعديل</span>
                      </button>
                      <button
                        onClick={() => {
                          onDeleteHomework?.(hw.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-950 border border-rose-300 text-xs font-black rounded-lg transition-all cursor-pointer"
                        title="حذف الواجب نهائياً"
                      >
                        <Trash className="w-3.5 h-3.5 text-rose-700" />
                        <span>حذف</span>
                      </button>
                    </div>
                  )}

                  {/* Interactive toggle button: Done with celebration */}
                  <button
                    onClick={() => handleToggle(hw.id, hw.completed)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 flex items-center gap-1.5 ${
                      hw.completed
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-slate-100 hover:text-slate-600 border border-emerald-300'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs hover:scale-105 active:scale-95'
                    }`}
                    title={hw.completed ? 'اضغطي للإلغاء' : 'اضغطي للتحديد كـ Done'}
                  >
                    {hw.completed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Done ✓</span>
                      </>
                    ) : (
                      <span>Done</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
