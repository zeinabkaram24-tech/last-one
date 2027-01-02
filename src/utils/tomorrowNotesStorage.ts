import { ClassId, SchoolDay } from '../types';
import { TomorrowSpecialNote, SPECIAL_TEACHER_NOTES, BLOCK2_WEEK1_SPECIAL_NOTES, BLOCK2_WEEK2_SPECIAL_NOTES, BLOCK2_WEEK3_SPECIAL_NOTES, BLOCK2_WEEK4_SPECIAL_NOTES, BLOCK2_WEEK5_SPECIAL_NOTES, BLOCK2_WEEK6_SPECIAL_NOTES, BLOCK2_WEEK7_SPECIAL_NOTES, BLOCK3_WEEK1_SPECIAL_NOTES, BLOCK3_WEEK2_SPECIAL_NOTES, BLOCK3_WEEK3_SPECIAL_NOTES, BLOCK3_WEEK4_SPECIAL_NOTES, BLOCK3_WEEK5_SPECIAL_NOTES, WEEK5_SPECIAL_NOTES } from '../data/defaultWeeklyPlan';
import { WEEK2_SPECIAL_NOTES } from '../data/week2Plan';
import { supabase, isSupabaseConfigured, unpackHomeworkDetails, appStorage, isFrozenPeriod, withTimeout, fetchPlannerDataCached, invalidatePlannerDataCache } from '../lib/supabase';
import initialData from '../data/initialData.json';

export { BLOCK2_WEEK1_SPECIAL_NOTES, BLOCK2_WEEK2_SPECIAL_NOTES, BLOCK2_WEEK3_SPECIAL_NOTES, BLOCK2_WEEK4_SPECIAL_NOTES, BLOCK2_WEEK5_SPECIAL_NOTES, BLOCK2_WEEK6_SPECIAL_NOTES, BLOCK2_WEEK7_SPECIAL_NOTES, BLOCK3_WEEK1_SPECIAL_NOTES, BLOCK3_WEEK2_SPECIAL_NOTES, BLOCK3_WEEK3_SPECIAL_NOTES, BLOCK3_WEEK4_SPECIAL_NOTES, BLOCK3_WEEK5_SPECIAL_NOTES };

export const WEEK4_SPECIAL_NOTES: TomorrowSpecialNote[] = [
  // G2A: Session 2 is Wednesday (Prepare Wednesday evening)
  {
    id: 'tn-b1-w4-G2A-french-tache',
    classId: 'G2A',
    targetDay: 'Wednesday',
    subject: 'French',
    period: 4,
    title: 'Tache (French Task)',
    note: 'Tache (French Task)',
    arabicNote: '🚨 كويز / تقييم فرنسي (Tache) غداً - مراجعة تصريف verb avoir و صفحة 50.',
    bagItem: 'Cahier de classe / Passe-passe (50)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 4
  },
  // G2C: Session 2 is Tuesday (Prepare Monday evening)
  {
    id: 'tn-b1-w4-G2C-french-tache',
    classId: 'G2C',
    targetDay: 'Tuesday',
    subject: 'French',
    period: 5,
    title: 'Tache (French Task)',
    note: 'Tache (French Task)',
    arabicNote: '🚨 كويز / تقييم فرنسي (Tache) غداً - مراجعة تصريف verb avoir و صفحة 50.',
    bagItem: 'Cahier de classe / Passe-passe (50)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 4
  },
  // English Dictation (Prepare Wednesday evening)
  {
    id: 'tn-b1-w4-G2A-english-dictation',
    classId: 'G2A',
    targetDay: 'Thursday',
    subject: 'English',
    period: 6,
    title: 'Dictation',
    note: 'Dictation',
    arabicNote: '🚨 ديكتيشن لغة إنجليزية غداً - مراجعة وحفظ كلمات الإملاء وكتابة جمل بسيطة تبدأ بحرف كبير (Capital Letter).',
    bagItem: 'Dictation copybook (كشكول الإملاء)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2B-english-dictation',
    classId: 'G2B',
    targetDay: 'Thursday',
    subject: 'English',
    period: 5,
    title: 'Dictation',
    note: 'Dictation',
    arabicNote: '🚨 ديكتيشن لغة إنجليزية غداً - مراجعة وحفظ كلمات الإملاء وكتابة جمل بسيطة تبدأ بحرف كبير (Capital Letter).',
    bagItem: 'Dictation copybook (كشكول الإملاء)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2C-english-dictation',
    classId: 'G2C',
    targetDay: 'Thursday',
    subject: 'English',
    period: 3,
    title: 'Dictation',
    note: 'Dictation',
    arabicNote: '🚨 ديكتيشن لغة إنجليزية غداً - مراجعة وحفظ كلمات الإملاء وكتابة جمل بسيطة تبدأ بحرف كبير (Capital Letter).',
    bagItem: 'Dictation copybook (كشكول الإملاء)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2A-social-hw2',
    classId: 'G2A',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    period: 2,
    title: 'Submit Social Studies HW2',
    note: 'Submit Social Studies HW2',
    arabicNote: '🚨 تسليم الواجب الأسبوعي لمادة الدراسات الاجتماعية (Home Work 2) غداً.',
    bagItem: 'Social Studies HW2 Sheet (شيت واجب الدراسات)',
    isQuiz: false,
    categoryType: 'note',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2B-social-hw2',
    classId: 'G2B',
    targetDay: 'Monday',
    subject: 'Social Studies',
    period: 1,
    title: 'Submit Social Studies HW2',
    note: 'Submit Social Studies HW2',
    arabicNote: '🚨 تسليم الواجب الأسبوعي لمادة الدراسات الاجتماعية (Home Work 2) غداً.',
    bagItem: 'Social Studies HW2 Sheet (شيت واجب الدراسات)',
    isQuiz: false,
    categoryType: 'note',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2C-social-hw2',
    classId: 'G2C',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    period: 7,
    title: 'Submit Social Studies HW2',
    note: 'Submit Social Studies HW2',
    arabicNote: '🚨 تسليم الواجب الأسبوعي لمادة الدراسات الاجتماعية (Home Work 2) غداً.',
    bagItem: 'Social Studies HW2 Sheet (شيت واجب الدراسات)',
    isQuiz: false,
    categoryType: 'note',
    block: 1,
    week: 4
  },

  // =========================================================================
  // ICT WEEK 4 TASKS: "Please ensure the students bring flash drive"
  // Written before each session for each class in Tomorrow
  // =========================================================================

  // --- Class A (G2A): Sessions on Sunday (P3), Tuesday (P6), Wednesday (P2) ---
  {
    id: 'tn-b1-w4-G2A-ict-sun-flash',
    classId: 'G2A',
    targetDay: 'Sunday',
    subject: 'ICT',
    period: 3,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2A-ict-tue-flash',
    classId: 'G2A',
    targetDay: 'Tuesday',
    subject: 'ICT',
    period: 6,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2A-ict-wed-flash',
    classId: 'G2A',
    targetDay: 'Wednesday',
    subject: 'ICT',
    period: 2,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },

  // --- Class B (G2B): Sessions on Sunday (P7), Tuesday (P3), Thursday (P2) ---
  {
    id: 'tn-b1-w4-G2B-ict-sun-flash',
    classId: 'G2B',
    targetDay: 'Sunday',
    subject: 'ICT',
    period: 7,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2B-ict-tue-flash',
    classId: 'G2B',
    targetDay: 'Tuesday',
    subject: 'ICT',
    period: 3,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2B-ict-thu-flash',
    classId: 'G2B',
    targetDay: 'Thursday',
    subject: 'ICT',
    period: 2,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },

  // --- Class C (G2C): Sessions on Monday (P7), Tuesday (P1), Thursday (P2) ---
  {
    id: 'tn-b1-w4-G2C-ict-mon-flash',
    classId: 'G2C',
    targetDay: 'Monday',
    subject: 'ICT',
    period: 7,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2C-ict-tue-flash',
    classId: 'G2C',
    targetDay: 'Tuesday',
    subject: 'ICT',
    period: 1,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  },
  {
    id: 'tn-b1-w4-G2C-ict-thu-flash',
    classId: 'G2C',
    targetDay: 'Thursday',
    subject: 'ICT',
    period: 2,
    title: 'Task: Please ensure the students bring flash drive',
    note: 'Please ensure the students bring flash drive',
    arabicNote: 'مهمة / تنبيه لمادة ICT: يرجى التأكد من إحضار الفلاش ميموري (Flash drive) لحصة الـ ICT.',
    bagItem: 'Flash drive (فلاشة)',
    isQuiz: false,
    categoryType: 'tools',
    block: 1,
    week: 4
  }
];

export const WEEK3_SPECIAL_NOTES: TomorrowSpecialNote[] = [
  // Math tests
  {
    id: 'tn-b1-w3-G2A-Wed-math-test',
    classId: 'G2A',
    targetDay: 'Thursday',
    subject: 'Mathematics',
    title: 'Test',
    note: 'Test',
    arabicNote: 'Test',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 3
  },
  {
    id: 'tn-b1-w3-G2B-Wed-math-test',
    classId: 'G2B',
    targetDay: 'Thursday',
    subject: 'Mathematics',
    title: 'Test',
    note: 'Test',
    arabicNote: 'Test',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 3
  },
  {
    id: 'tn-b1-w3-G2C-Wed-math-test',
    classId: 'G2C',
    targetDay: 'Thursday',
    subject: 'Mathematics',
    title: 'Test',
    note: 'Test',
    arabicNote: 'Test',
    isQuiz: true,
    categoryType: 'quiz',
    block: 1,
    week: 3
  },
  // G2B Science Tools on Sunday (Saturday Tomorrow)
  {
    id: 'tn-science-w3-G2B-Sat-materials',
    classId: 'G2B',
    targetDay: 'Sunday',
    subject: 'Science',
    title: 'Science tools required for this week',
    note: 'Science tools required for this week',
    arabicNote: 'تذكير لكلاس B: يرجى إحضار أدوات الساينس المطلوبة طوال هذا الأسبوع (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).',
    bagItem: 'أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه)',
    categoryType: 'tools',
    isQuiz: false,
    block: 1,
    week: 3
  },
  // G2B Science Booklet on Sunday (Saturday Tomorrow)
  {
    id: 'tn-science-w3-G2B-Sat-booklet',
    classId: 'G2B',
    targetDay: 'Sunday',
    subject: 'Science',
    title: 'Science booklet submission (Unit 1)',
    note: 'Science booklet submission (Unit 1)',
    arabicNote: 'تذكير لكلاس B: تسليم بوكليت الساينس (Science Booklet) غداً الأحد لتصحيح تمارين Unit 1.',
    bagItem: 'Science Booklet (بوكليت الساينس)',
    categoryType: 'note',
    isQuiz: false,
    block: 1,
    week: 3
  },
  // G2A Science Booklet on Sunday (Saturday Tomorrow)
  {
    id: 'tn-science-w3-G2A-Sat-booklet',
    classId: 'G2A',
    targetDay: 'Sunday',
    subject: 'Science',
    title: 'Science booklet submission (Unit 1)',
    note: 'Science booklet submission (Unit 1)',
    arabicNote: 'تذكير لكلاس A: تسليم بوكليت الساينس (Science Booklet) غداً الأحد لتصحيح تمارين Unit 1.',
    bagItem: 'Science Booklet (بوكليت الساينس)',
    categoryType: 'note',
    isQuiz: false,
    block: 1,
    week: 3
  },
  // G2C Science Tools on Sunday (Saturday Tomorrow)
  {
    id: 'tn-science-w3-G2C-Sat-materials',
    classId: 'G2C',
    targetDay: 'Sunday',
    subject: 'Science',
    title: 'Science tools required for this week',
    note: 'Science tools required for this week',
    arabicNote: 'تذكير لكلاس C: يرجى إحضار أدوات الساينس المطلوبة طوال هذا الأسبوع (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).',
    bagItem: 'أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه)',
    categoryType: 'tools',
    isQuiz: false,
    block: 1,
    week: 3
  },
  // G2A Social Studies submission on Sunday (Saturday Tomorrow)
  {
    id: 'tn-b1-w3-G2A-Sat-social-submit',
    classId: 'G2A',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    note: 'تسليم واجب الدراسات الاجتماعية (شيت الواجب المنزلي 1)',
    arabicNote: 'تذكير لكلاس A: تسليم واجب الدراسات الاجتماعية غداً الأحد (شيت الواجب المنزلي 1)',
    bagItem: 'شيت واجب الدراسات الاجتماعية 1',
    isQuiz: false,
    block: 1,
    week: 3
  },
  // G2A Science Tools on Thursday (Wednesday Tomorrow)
  {
    id: 'tn-science-w3-G2A-Wed-materials',
    classId: 'G2A',
    targetDay: 'Thursday',
    subject: 'Science',
    title: 'Science tools required',
    note: 'Science tools required',
    arabicNote: 'تذكير لكلاس A: يرجى إحضار أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).',
    bagItem: 'أدوات الساينس (أوراق ملونة، صمغ، ألوان، خيط كروشيه)',
    categoryType: 'tools',
    isQuiz: false,
    block: 1,
    week: 3,
    isCustom: true
  },
  // G2A Science Tools on Wednesday (Tuesday Tomorrow)
  {
    id: 'tn-science-w3-G2A-Tue-materials',
    classId: 'G2A',
    targetDay: 'Wednesday',
    subject: 'Science',
    title: 'Science tools required',
    note: 'Science tools required',
    arabicNote: 'تذكير لكلاس A: يرجى إحضار أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).',
    bagItem: 'أدوات الساينس (أوراق ملونة، صمغ، ألوان، خيط كروشيه)',
    categoryType: 'tools',
    isQuiz: false,
    block: 1,
    week: 3,
    isCustom: true
  },
  // G2C Social Studies submission on Sunday (Saturday Tomorrow)
  {
    id: 'tn-b1-w3-G2C-Sat-social-submit',
    classId: 'G2C',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    note: 'تسليم واجب الدراسات الاجتماعية (شيت الواجب المنزلي 1)',
    arabicNote: 'تذكير لكلاس C: تسليم واجب الدراسات الاجتماعية غداً الأحد (شيت الواجب المنزلي 1)',
    bagItem: 'شيت واجب الدراسات الاجتماعية 1',
    isQuiz: false,
    block: 1,
    week: 3
  }
];

const LOCAL_CUSTOM_TOMORROW_KEY = 'nile_g2_tomorrow_special_notes_custom_v4';

export function isGrade2TomorrowNote(n: any): boolean {
  if (!n) return false;
  const cid = n.classId || n.class_id;
  if (cid && !['G2A', 'G2B', 'G2C', 'ALL'].includes(cid)) {
    return false;
  }
  const id = (n.id || '').toLowerCase();
  if (id.includes('kg') || id.includes('kindergarten') || id.includes('preschool')) {
    return false;
  }
  const text = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '') + ' ' + (n.bagItem || '') + ' ' + (n.subject || '')).toLowerCase();
  if (
    text.includes('kg') ||
    text.includes('kindergarten') ||
    text.includes('preschool') ||
    text.includes('kg1') ||
    text.includes('kg2') ||
    text.includes('روضة') ||
    text.includes('تمهيدي') ||
    text.includes('أطفال') ||
    text.includes('استقبال الأطفال') ||
    text.includes('كي جي') ||
    text.includes('show and tell') ||
    text.includes('اللعبة المفضلة') ||
    text.includes('jolly phonics') ||
    text.includes('حرف التاء') ||
    text.includes('حرف الباء') ||
    text.includes('حرف الألف') ||
    text.includes('حرف الثاء') ||
    text.includes('maisy') ||
    text.includes('حاسة البصر') ||
    text.includes('حاسة اللمس') ||
    text.includes('حاسة الشم') ||
    text.includes('العدد اثنان') ||
    text.includes('الرقم 1') ||
    text.includes('counting 0, 1') ||
    text.includes('walking walking') ||
    text.includes('five currant buns') ||
    text.includes('carpet time') ||
    text.includes('الروتين اليومي') ||
    text.includes('القواعد الصفية') ||
    text.includes('حجرات المدرسة') ||
    text.includes('آداب الاستئذان') ||
    text.includes('التحدث مع الطفل بالفصحى') ||
    text.includes('كراسة الواجب المنزلي')
  ) {
    return false;
  }
  if (cid === 'ALL') {
    if (!id.includes('g2') && !id.includes('grade2') && !text.includes('grade 2') && !text.includes('الصف الثاني')) {
      return false;
    }
  }
  return true;
}

export function getLocalCustomTomorrowNotes(): TomorrowSpecialNote[] {
  try {
    const raw = appStorage.getItem(LOCAL_CUSTOM_TOMORROW_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Sanitize out any rogue lookahead-w4, outdated notes, or non-Grade-2 notes
        return parsed.filter(n => isGrade2TomorrowNote(n) && !(n.id && (n.id.includes('lookahead-w4') || (n.id.includes('w3') && n.week === 4))));
      }
    }
  } catch {}
  return [];
}

export function saveLocalCustomTomorrowNotes(notes: TomorrowSpecialNote[], mode: 'merge' | 'replace' = 'merge') {
  try {
    if (mode === 'replace') {
      appStorage.setItem(LOCAL_CUSTOM_TOMORROW_KEY, JSON.stringify(notes));
      return;
    }
    const current = getLocalCustomTomorrowNotes();
    const map = new Map<string, TomorrowSpecialNote>();
    current.forEach((n) => {
      const key = n.id || `${n.classId || 'ALL'}-${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      map.set(key, n);
    });
    notes.forEach((n) => {
      const key = n.id || `${n.classId || 'ALL'}-${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      map.set(key, n);
    });
    appStorage.setItem(LOCAL_CUSTOM_TOMORROW_KEY, JSON.stringify(Array.from(map.values())));
  } catch {}
}

// In-memory fallback cache
const IN_MEMORY_NOTES_CACHE: Record<string, string> = {};
const LISTENERS: Array<() => void> = [];

export function notifyTomorrowNotesListeners() {
  LISTENERS.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.warn('Listener error in tomorrow notes:', e);
    }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nile-tomorrow-notes-updated'));
  }
}

export function subscribeToTomorrowNotes(callback: () => void): () => void {
  LISTENERS.push(callback);
  return () => {
    const idx = LISTENERS.indexOf(callback);
    if (idx !== -1) LISTENERS.splice(idx, 1);
  };
}

export function isDisallowedMathNote(n: TomorrowSpecialNote): boolean {
  const text = ((n.note || '') + ' ' + (n.arabicNote || '') + ' ' + (n.bagItem || '')).toLowerCase();
  return (
    text.includes('white board') ||
    text.includes('whiteboard') ||
    text.includes('سبورة بيضاء') ||
    text.includes('100 chart') ||
    text.includes('مخطط المائة') ||
    text.includes('مخطط الـ 100') ||
    (text.includes('كشكول الماث') && !n.isQuiz)
  );
}

export function isDisallowedArabicNote(n: TomorrowSpecialNote): boolean {
  if (n.subject === 'Arabic' || n.subject === 'عربي' || n.subject === 'اللغة العربية') {
    const fullText = ((n.note || '') + ' ' + (n.arabicNote || '') + ' ' + (n.title || '')).toLowerCase();
    const isDictation = fullText.includes('إملاء') || fullText.includes('dictation') || fullText.includes('تسميع');
    const isQuiz = n.isQuiz || n.categoryType === 'quiz' || fullText.includes('اختبار') || fullText.includes('كويز') || fullText.includes('امتحان') || fullText.includes('تقييم') || fullText.includes('test') || fullText.includes('quiz');
    if (!isDictation && !isQuiz) {
      return true;
    }
  }
  return false;
}

// Get tomorrow notes for a specific day, class, block, and week
export async function getTomorrowNotesForDay(
  block: number,
  week: number,
  classId: ClassId,
  targetDay: SchoolDay
): Promise<TomorrowSpecialNote[]> {
  const effectiveWeek = week;

  // Base official notes for Block/Week or EffectiveWeek from static files
  const baseNotes: TomorrowSpecialNote[] =
    block === 3 && (week === 2 || effectiveWeek === 2)
      ? BLOCK3_WEEK2_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 3 && (week === 1 || effectiveWeek === 1)
      ? BLOCK3_WEEK1_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 7 || effectiveWeek === 7)
      ? BLOCK2_WEEK7_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 6 || effectiveWeek === 6)
      ? BLOCK2_WEEK6_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 5 || effectiveWeek === 5)
      ? BLOCK2_WEEK5_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 4 || effectiveWeek === 4)
      ? BLOCK2_WEEK4_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 3 || effectiveWeek === 3)
      ? BLOCK2_WEEK3_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 2 || effectiveWeek === 2)
      ? BLOCK2_WEEK2_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            n.targetDay === targetDay
        )
      : block === 2 && (week === 1 || effectiveWeek === 1)
      ? BLOCK2_WEEK1_SPECIAL_NOTES.filter(
          (n) =>
            (n.classId === classId || (n.classId as any) === 'ALL') &&
            (n.targetDay === targetDay || (classId === 'G2B' && targetDay === 'Tuesday' && n.targetDay === 'Monday'))
        )
      : block === 1 && (week === 5 || effectiveWeek === 5)
      ? WEEK5_SPECIAL_NOTES.filter(
          (n) => (n.classId === classId || (n.classId as any) === 'ALL') && n.targetDay === targetDay
        )
      : block === 1 && (week === 4 || effectiveWeek === 4)
      ? WEEK4_SPECIAL_NOTES.filter(
          (n) => (n.classId === classId || (n.classId as any) === 'ALL') && n.targetDay === targetDay
        )
      : block === 1 && (week === 3 || effectiveWeek === 3)
      ? WEEK3_SPECIAL_NOTES.filter(
          (n) => (n.classId === classId || (n.classId as any) === 'ALL') && n.targetDay === targetDay
        )
      : block === 1 && (week === 2 || effectiveWeek === 2)
      ? WEEK2_SPECIAL_NOTES.filter(
          (n) => (n.classId === classId || (n.classId as any) === 'ALL') && n.targetDay === targetDay
        )
      : block === 1 && (week === 1 || effectiveWeek === 1)
      ? SPECIAL_TEACHER_NOTES.filter(
          (n) => (n.classId === classId || (n.classId as any) === 'ALL') && n.targetDay === targetDay && (n.week === 1 || !n.week)
        )
      : [];

  // Load custom notes from localStorage
  const localCustom = getLocalCustomTomorrowNotes().filter(
    (n) =>
      (n.classId === classId || (n.classId as any) === 'ALL') &&
      n.targetDay === targetDay &&
      (n.block || 1) === block &&
      (n.week || 1) === week
  );

  // Frozen periods (Block 1 all weeks & Block 2 Weeks 1-5) resolve synchronously from static data in 0ms
  if (isFrozenPeriod(block, week)) {
    const frozenDeletedIds = getDeletedTomorrowNoteIdsSync();
    const frozenMap = new Map<string, TomorrowSpecialNote>();
    baseNotes.forEach((n) => {
      if (isGrade2TomorrowNote(n)) {
        const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
        frozenMap.set(key, n);
      }
    });
    localCustom.forEach((n) => {
      if (isGrade2TomorrowNote(n)) {
        const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
        frozenMap.set(key, { ...n, isCustom: true });
      }
    });

    const frozenFiltered = Array.from(frozenMap.values()).filter((n) => {
      if (isDisallowedMathNote(n)) return false;
      const isCustomNote = n.isCustom || n.id?.startsWith('tomorrow-') || n.id?.startsWith('tn-') || n.id?.startsWith('note-') || n.id?.startsWith('custom-');
      if (block === 1 && week === 3 && !isCustomNote && targetDay === 'Monday' && (classId === 'G2B' || classId === 'G2C')) return false;
      const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      const semKey = getSemanticKey(n);
      if (frozenDeletedIds.includes(key) || (n.id && frozenDeletedIds.includes(n.id)) || (semKey && frozenDeletedIds.includes(semKey))) {
        return false;
      }
      return true;
    });

    frozenFiltered.sort((a, b) => (b.pdfUrl ? 1 : 0) - (a.pdfUrl ? 1 : 0));
    const seenFrozenEng = new Set<string>();
    return frozenFiltered.filter((n) => {
      const text = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      if (n.subject === 'English' && (text.includes('dictation') || text.includes('إملاء') || text.includes('ديكتيشن'))) {
        const k = `${n.classId || 'ALL'}-${n.targetDay}`;
        if (seenFrozenEng.has(k)) return false;
        seenFrozenEng.add(k);
      }
      return true;
    });
  }

  const deletedIds = await getDeletedTomorrowNoteIds();

  if (!isSupabaseConfigured) {
    const map = new Map<string, TomorrowSpecialNote>();
    baseNotes.forEach((n) => {
      const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      map.set(key, n);
    });
    // Custom notes override base notes
    localCustom.forEach((n) => {
      const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      map.set(key, n);
    });

    try {
      const pData = await fetchPlannerDataCached();
      if (pData && Array.isArray(pData.tomorrowNotes)) {
        pData.tomorrowNotes.forEach((n: any) => {
          if (
            (n.classId === classId || n.classId === 'ALL') &&
            n.targetDay === targetDay &&
            (n.block || 1) === block &&
            (n.week || 1) === week
          ) {
            const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
            map.set(key, n);
          }
        });
      }
    } catch {}

    const merged = Array.from(map.values());
    const filtered = merged.filter((n) => {
      // BLOCK 2: Allow uploaded subjects (English, Arabic, Science, Social Studies, Mathematics, ICT, French)
      if (
        block === 2 &&
        n.subject !== 'English' &&
        n.subject !== 'Arabic' &&
        n.subject !== 'Science' &&
        n.subject !== 'Social Studies' &&
        n.subject !== 'Mathematics' &&
        n.subject !== 'Math' &&
        n.subject !== 'ICT' &&
        n.subject !== 'French'
      ) return false;

      if (isDisallowedMathNote(n)) return false;
      
      // Strict user rule: "كلاس B وكلاس C يوم الاتنين في tomorrow." (Only for Week 3)
      const isCustomNote = n.isCustom || n.id?.startsWith('tomorrow-') || n.id?.startsWith('tn-') || n.id?.startsWith('note-') || n.id?.startsWith('custom-');
      if (week === 3 && !isCustomNote && targetDay === 'Monday' && (classId === 'G2B' || classId === 'G2C')) return false;

      const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      const semKey = getSemanticKey(n);
      if (deletedIds.includes(key) || (n.id && deletedIds.includes(n.id)) || (semKey && deletedIds.includes(semKey))) {
        return false;
      }
      return true;
    });

    // Deduplicate English dictation
    filtered.sort((a, b) => {
      const aHasPdf = a.pdfUrl ? 1 : 0;
      const bHasPdf = b.pdfUrl ? 1 : 0;
      return bHasPdf - aHasPdf;
    });
    const seenNotes = new Set<string>();
    const deduplicated = filtered.filter(n => {
      const text = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      if (n.subject === 'English' && (text.includes('dictation') || text.includes('إملاء') || text.includes('ديكتيشن') || text.includes('spelling') || text.includes('سبيلنج'))) {
        const key = `${n.classId || 'ALL'}-${n.targetDay}`;
        if (seenNotes.has(key)) return false;
        seenNotes.add(key);
      }
      return true;
    });
    return deduplicated;
  }

  try {
    // Run active-week queries in parallel with strict 1500ms timeouts for fast cross-device loading
    const cwQuery = (block === 2 && week <= 6)
      ? supabase
          .from('classwork')
          .select('*')
          .eq('class_id', classId)
          .eq('block', block)
          .eq('week', week)
          .eq('day', targetDay)
          .or('id.like.tomorrow-%,id.like.tn-%,id.like.note-%,id.like.custom-%')
      : supabase
          .from('classwork')
          .select('*')
          .eq('class_id', classId)
          .eq('block', block)
          .eq('week', week)
          .eq('day', targetDay);

    const hwQuery = supabase
      .from('homework')
      .select('*')
      .eq('class_id', classId)
      .eq('block', block)
      .eq('week', week)
      .eq('due_day', targetDay);

    const psQuery = supabase
      .from('planner_settings')
      .select('key,value')
      .in('key', ['g2_tomorrow_special_notes', 'tomorrow_special_notes']);

    const [cwRes, hwRes, psRes, pData] = await Promise.all([
      withTimeout<any>(cwQuery, 5000, { data: null, error: null }),
      withTimeout<any>(hwQuery, 5000, { data: null, error: null }),
      withTimeout<any>(psQuery, 5000, { data: null, error: null }),
      fetchPlannerDataCached(),
    ]);

    const cwList = cwRes?.data;
    const hwList = hwRes?.data;

    const dynamicNotes: TomorrowSpecialNote[] = [];

    // Map classwork to TomorrowSpecialNote (frozen Block 2 W1-6 uses dedicated notes only; Block 2 W7+ & Block 3+ allow active detection)
    if ((block !== 2 || week >= 7) && cwList && Array.isArray(cwList)) {
      cwList.forEach((cw: any) => {
        const cwText = ((cw.title || '') + ' ' + (cw.details || '')).toLowerCase();
        const isMathTestYourSelf =
          (cw.subject === 'Mathematics' || cw.subject === 'Math') &&
          /test\s*your\s*self/i.test(cwText);
        // For Block 3+, Math "Test your self" quiz alerts are driven by explicit Tomorrow notes (e.g. Wednesday only),
        // not auto-generated from Sunday review classwork.
        const isQuiz =
          !(block >= 3 && isMathTestYourSelf) &&
          /quiz|test|اختبار|امتحان|كويز|إملاء|dictation|spelling\s*bee|سبيلنج|تسميع|تقييم/i.test(cwText);
        const isTomorrowNote = cw.id?.startsWith('tomorrow-') || cw.id?.startsWith('tn-') || cw.id?.startsWith('custom-');
        if (isQuiz || isTomorrowNote) {
          dynamicNotes.push({
            id: cw.id,
            classId: cw.class_id as ClassId,
            targetDay: cw.day as SchoolDay,
            subject: cw.subject,
            note: cw.title,
            arabicNote: cw.details || cw.title,
            bagItem: cw.pages || undefined,
            isQuiz,
            categoryType: isQuiz ? 'quiz' : 'note',
            block: cw.block,
            week: cw.week,
            linkUrl: cw.link_url || undefined,
            linkTitle: cw.link_title || undefined,
          });
        }
      });
    }

    // Map homework to TomorrowSpecialNote
    if (hwList && Array.isArray(hwList)) {
      hwList.forEach((hw: any) => {
        const isSocial = hw.subject === 'Social Studies';
        // Never auto-generate "تسليم هوم ورك" / homework submission reminders in Block 3+
        if (block >= 3 && isSocial) return;

        const hwText = ((hw.task || '') + ' ' + (hw.details || '')).toLowerCase();
        const taskLower = (hw.task || '').toLowerCase();
        const isPlainWorkbookHomework =
          taskLower.includes('homework') ||
          taskLower.includes('devoir') ||
          taskLower.includes('واجب') ||
          taskLower.includes('page ') ||
          taskLower.includes('pg.') ||
          taskLower.includes('p. ');
        const isDictationOrSpelling =
          hwText.includes('dictation') ||
          hwText.includes('ديكتيشن') ||
          hwText.includes('إملاء') ||
          hwText.includes('spelling');
        const isQuiz =
          !isSocial &&
          hw.subject !== 'Arabic' &&
          (!isPlainWorkbookHomework || isDictationOrSpelling) &&
          /quiz|test|اختبار|امتحان|كويز|إملاء|dictation|spelling\s*bee|سبيلنج|تسميع|تقييم/i.test(hwText);

        // In Block 2 Weeks 1-6, allow Social Studies homework
        if (block === 2 && week <= 6 && !isSocial) return;

        // Ordinary homework or Arabic homework must NEVER be mapped as a tomorrow quiz note!
        if (!isSocial && (!isQuiz || hw.subject === 'Arabic' || (block === 2 && week <= 6 && hw.week && hw.week > 4))) return;
        const unpacked = unpackHomeworkDetails(hw.details);
        dynamicNotes.push({
          id: hw.id,
          classId: hw.class_id as ClassId,
          targetDay: hw.due_day as SchoolDay,
          assignedDay: hw.assigned_day || hw.assignedDay,
          subject: hw.subject,
          note: hw.task,
          arabicNote: unpacked.details || hw.task,
          bagItem: hw.pages || undefined,
          isQuiz: isQuiz && !isSocial,
          categoryType: isSocial ? 'note' : 'quiz',
          block: hw.block,
          week: hw.week,
          pdfUrl: (block === 2 && week === 2 && isSocial) ? undefined : (unpacked.pdfUrl || hw.pdf_url || hw.pdfUrl || (isSocial && block <= 2 ? '/materials/SocialStudies-Grade2-HomeWork.html' : undefined)),
          linkUrl: hw.link_url || undefined,
        } as TomorrowSpecialNote & { assignedDay?: string });
      });
    }

    // 2.5 Merge from Supabase planner_settings (merge BOTH keys so neither shadows the other)
    try {
      const psRows: Array<{ key: string; value: string }> = Array.isArray(psRes?.data) ? psRes.data : [];
      const fallbackRow = psRows.find((r) => r.key === 'tomorrow_special_notes');
      const g2Row = psRows.find((r) => r.key === 'g2_tomorrow_special_notes');
      const mergedById = new Map<string, any>();

      for (const row of [fallbackRow, g2Row]) {
        if (!row || !row.value) continue;
        try {
          const parsed = JSON.parse(row.value);
          if (Array.isArray(parsed)) {
            parsed.forEach((n: any) => {
              if (
                (n.classId === classId || (n.classId === 'ALL' && isGrade2TomorrowNote(n))) &&
                n.targetDay === targetDay &&
                (n.block || 1) === block &&
                (n.week || 1) === week &&
                isGrade2TomorrowNote(n)
              ) {
                const key = n.id || `${n.classId}-${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
                mergedById.set(key, { ...n, isCustom: true });
              }
            });
          }
        } catch {}
      }
      mergedById.forEach((n) => dynamicNotes.push(n));
    } catch {}

    // 3. Merge from central planner-data endpoint (already fetched in parallel)
    try {
      if (pData && Array.isArray(pData.tomorrowNotes)) {
        pData.tomorrowNotes.forEach((n: any) => {
          if (
            (n.classId === classId || (n.classId === 'ALL' && isGrade2TomorrowNote(n))) &&
            n.targetDay === targetDay &&
            (n.block || 1) === block &&
            (n.week || 1) === week &&
            isGrade2TomorrowNote(n)
          ) {
            dynamicNotes.push({ ...n, isCustom: true });
          }
        });
      }
    } catch {}

    // Merge base notes, local custom notes, and dynamic notes
    const map = new Map<string, TomorrowSpecialNote>();
    baseNotes.forEach((n) => {
      if (isGrade2TomorrowNote(n)) {
        const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
        map.set(key, n);
      }
    });

    localCustom.forEach((n) => {
      if (
        (n.classId === classId || (n.classId as any) === 'ALL') &&
        n.targetDay === targetDay &&
        (n.block || 1) === block &&
        (n.week || 1) === week &&
        isGrade2TomorrowNote(n)
      ) {
        const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
        map.set(key, { ...n, isCustom: true });
      }
    });

    dynamicNotes.forEach((n) => {
      if (isGrade2TomorrowNote(n)) {
        const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
        const existing = map.get(key);
        map.set(key, {
          ...existing,
          ...n,
          pdfUrl: n.pdfUrl || existing?.pdfUrl,
          title: n.title || existing?.title,
          bagItem: n.bagItem || existing?.bagItem,
        });
      }
    });

    const merged = Array.from(map.values()).filter(isGrade2TomorrowNote);
    const filtered = merged.filter((n) => {
      if (isDisallowedMathNote(n)) return false;

      // Strict user rule: "كلاس B وكلاس C يوم الاتنين في tomorrow." (Only for Week 3)
      const isCustomNote = n.isCustom || n.id?.startsWith('tomorrow-') || n.id?.startsWith('tn-') || n.id?.startsWith('note-') || n.id?.startsWith('custom-');
      if (week === 3 && !isCustomNote && targetDay === 'Monday' && (classId === 'G2B' || classId === 'G2C')) return false;

      if (block === 3 && week === 1 && n.subject === 'English' && n.targetDay !== 'Tuesday') {
        return false;
      }

      const key = n.id || `${n.targetDay}-${n.subject}-${(n.note || '').slice(0, 30)}`;
      const semKey = getSemanticKey(n);
      if (
        deletedIds.includes(key) ||
        (n.id && deletedIds.includes(n.id)) ||
        (semKey && deletedIds.includes(semKey))
      ) {
        return false;
      }
      return true;
    });

    // Block 1 - Week 3 specific curricular injections (Strictly disabled for Week 4 and all other weeks)
    if (block === 1 && (week === 3 || effectiveWeek === 3)) {
      // Add specific Science Homework submission reminders for Class B and A on Wednesday/Thursday:
      // Strictly without any page numbers as requested: "تسليم بوكلت الساينس"
      // G2C Monday submission was removed per user request.
      if (targetDay === 'Thursday' || targetDay === 'Wednesday') {
        if (classId === 'G2A' || classId === 'G2B') {
          const remId = `tn-b1-w3-${classId}-Wed-science-hw-submit`;
          const semKey = `science-booklet-submission-${targetDay}`;
          const hasSciRem = filtered.some(
            (n) => n.subject === 'Science' && (n.note?.includes('تسليم') || n.arabicNote?.includes('تسليم') || n.id?.includes('hw-submit'))
          );
          if (!hasSciRem && !deletedIds.includes(remId) && !deletedIds.includes(semKey)) {
            filtered.push({
              id: remId,
              classId: classId,
              targetDay: targetDay,
              subject: 'Science',
              note: 'تسليم بوكلت الساينس',
              arabicNote: 'تسليم بوكلت الساينس',
              bagItem: 'بوكليت الساينس',
              isQuiz: false,
              categoryType: 'note',
              block: 1,
              week: 3,
            });
          }
        }
      }

      if (targetDay === 'Sunday') {
        const sciSubId = `tn-b1-w3-${classId}-Sun-science-hw-submit`;
        const semKey = `science-booklet-submission-Sunday`;
        const hasSciSub = filtered.some(
          (n) => n.subject === 'Science' && (n.arabicNote?.includes('تسليم') || n.note?.includes('تسليم') || n.note?.includes('submission'))
        );
        const isG2A = classId === 'G2A';
        const isDeleted = deletedIds.includes(sciSubId) || deletedIds.includes(semKey);
        if (!hasSciSub && (isG2A || !isDeleted)) {
          filtered.push({
            id: sciSubId,
            classId: classId,
            targetDay: 'Sunday',
            subject: 'Science',
            note: 'تسليم بوكلت الساينس',
            arabicNote: 'تسليم بوكلت الساينس',
            bagItem: 'بوكليت الساينس',
            isQuiz: false,
            categoryType: 'note',
            block: 1,
            week: 3,
            isCustom: true
          });
        }

        if (classId === 'G2C' || classId === 'G2B') {
          const sciToolsId = `tn-science-w3-${classId}-Sat-materials`;
          const semKeySci = `science-tools-Sunday`;
          const hasSciTools = filtered.some(
            (n) => n.subject === 'Science' && (n.arabicNote?.includes('أدوات') || n.note?.includes('Tools'))
          );
          if (!hasSciTools && !deletedIds.includes(sciToolsId) && !deletedIds.includes(semKeySci)) {
            filtered.push({
              id: sciToolsId,
              classId: classId,
              targetDay: 'Sunday',
              subject: 'Science',
              note: 'Science tools required',
              arabicNote: `تذكير لكلاس ${classId === 'G2C' ? 'C' : 'B'}: يرجى إحضار أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).`,
              bagItem: 'أوراق ملونة، صمغ، ألوان خشبية، وخيط كروشيه',
              isQuiz: false,
              categoryType: 'note',
              block: 1,
              week: 3,
              isCustom: true
            });
          }
        }

        // G2B French Quiz is on Monday (prepared on Sunday, targetDay: Monday)
      }

      if (targetDay === 'Monday' && classId === 'G2B') {
        const fQuizId = `tn-b1-w3-G2B-Mon-french-quiz`;
        const semKeyF = `french-quiz-Monday`;
        const hasFQuiz = filtered.some(
          (n) => n.subject === 'French' && (n.note?.toLowerCase().includes('quiz') || n.arabicNote?.includes('كويز'))
        );
        if (!hasFQuiz && !deletedIds.includes(fQuizId) && !deletedIds.includes(semKeyF)) {
          filtered.push({
            id: fQuizId,
            classId: 'G2B',
            targetDay: 'Monday',
            subject: 'French',
            title: 'Quiz',
            note: 'Quiz',
            arabicNote: 'كويز فرنش (Quiz)',
            bagItem: '',
            isQuiz: true,
            categoryType: 'quiz',
            block: 1,
            week: 3,
            isCustom: true
          });
        }
      }

      if (targetDay === 'Tuesday' && classId === 'G2C') {
        const fQuizId = `tn-b1-w3-G2C-Tue-french-quiz`;
        const semKeyF = `french-quiz-Tuesday`;
        const hasFQuiz = filtered.some(
          (n) => n.subject === 'French' && (n.note?.toLowerCase().includes('quiz') || n.arabicNote?.includes('كويز'))
        );
        if (!hasFQuiz && !deletedIds.includes(fQuizId) && !deletedIds.includes(semKeyF)) {
          filtered.push({
            id: fQuizId,
            classId: 'G2C',
            targetDay: 'Tuesday',
            subject: 'French',
            title: 'Quiz',
            note: 'Quiz',
            arabicNote: 'كويز فرنش (Quiz)',
            bagItem: '',
            isQuiz: true,
            categoryType: 'quiz',
            block: 1,
            week: 3,
            isCustom: true
          });
        }
      }

      if (targetDay === 'Wednesday' && classId === 'G2A') {
        const fQuizId = `tn-b1-w3-G2A-Wed-french-quiz`;
        const semKeyF = `french-quiz-Wednesday`;
        const hasFQuiz = filtered.some(
          (n) => n.subject === 'French' && (n.note?.toLowerCase().includes('quiz') || n.arabicNote?.includes('كويز'))
        );
        if (!hasFQuiz && !deletedIds.includes(fQuizId) && !deletedIds.includes(semKeyF)) {
          filtered.push({
            id: fQuizId,
            classId: 'G2A',
            targetDay: 'Wednesday',
            subject: 'French',
            title: 'Quiz',
            note: 'Quiz',
            arabicNote: 'كويز فرنش (Quiz)',
            bagItem: '',
            isQuiz: true,
            categoryType: 'quiz',
            block: 1,
            week: 3,
            isCustom: true
          });
        }
      }

      if (targetDay === 'Monday' && classId === 'G2A') {
        const sciToolsId = `tn-b1-w3-G2A-Mon-science-tools`;
        const semKey = `science-tools-Monday`;
        const hasSciTools = filtered.some(
          (n) => n.subject === 'Science' && (n.arabicNote?.includes('أدوات') || n.note?.includes('Tools') || n.arabicNote?.includes('كروشيه'))
        );
        if (!hasSciTools && !deletedIds.includes(sciToolsId) && !deletedIds.includes(semKey)) {
          filtered.push({
            id: sciToolsId,
            classId: 'G2A',
            targetDay: 'Monday',
            subject: 'Science',
            note: 'Bring Science tools: Colored sheets with different colors, glue, colored pencils, and a little crochet yarn.',
            arabicNote: 'أدوات الساينس المطلوبة: ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه.',
            bagItem: 'ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وخيط كروشيه',
            isQuiz: false,
            categoryType: 'note',
            block: 1,
            week: 3,
            isCustom: true
          });
        }
      }
    }

    // Deduplicate English dictation
    filtered.sort((a, b) => {
      const aHasPdf = a.pdfUrl ? 1 : 0;
      const bHasPdf = b.pdfUrl ? 1 : 0;
      return bHasPdf - aHasPdf;
    });
    const seenNotes = new Set<string>();
    const deduplicated = filtered.filter(n => {
      const text = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      if (n.subject === 'English' && (text.includes('dictation') || text.includes('إملاء') || text.includes('ديكتيشن'))) {
        const key = `${n.classId || 'ALL'}-${n.targetDay}`;
        if (seenNotes.has(key)) return false;
        seenNotes.add(key);
      }
      return true;
    });

    let finalNotes = [...deduplicated];

    // Block 1 - Week 3 class-specific manual overrides (Strictly disabled for Week 4 and all other weeks)
    if (block === 1 && (week === 3 || effectiveWeek === 3)) {
      // For G2B (Class 2B) rules:
      if (classId === 'G2B') {
        // 1. Sunday (Saturday to be): Only bring booklet (removed Bring Tools)
        if (targetDay === 'Sunday') {
          // Remove any existing Science notes for G2B on Sunday to avoid duplicates
          finalNotes = finalNotes.filter(n => n.subject !== 'Science');
          
          // Push Bring Booklet
          finalNotes.push({
            id: 'tn-science-w3-G2B-Sat-booklet-forced',
            classId: 'G2B',
            targetDay: 'Sunday',
            subject: 'Science',
            note: 'Science booklet submission (Unit 1)',
            arabicNote: 'تذكير لكلاس B: تسليم بوكليت الساينس (Science Booklet) غداً الأحد لتصحيح تمارين Unit 1.',
            bagItem: 'Science Booklet (بوكليت الساينس)',
            isQuiz: false,
            categoryType: 'note',
            block: 1,
            week: 3,
            isCustom: true
          });
        }

        // 2. Monday (Sunday to be): Cancel/Remove Bring Tools task
        if (targetDay === 'Monday') {
          finalNotes = finalNotes.filter(n => {
            const isSciTools = n.subject === 'Science' && 
              (n.arabicNote?.includes('أدوات') || n.note?.toLowerCase().includes('tools') || n.note?.toLowerCase().includes('material'));
            return !isSciTools;
          });
        }

        // 3. Tuesday (Monday to be): Cancel/Remove Bring Tools task
        if (targetDay === 'Tuesday') {
          finalNotes = finalNotes.filter(n => {
            const isSciTools = n.subject === 'Science' && 
              (n.arabicNote?.includes('أدوات') || n.note?.toLowerCase().includes('tools') || n.note?.toLowerCase().includes('material'));
            return !isSciTools;
          });
        }

        // 4. Wednesday (Tuesday to be): Bring tools
        if (targetDay === 'Wednesday') {
          // Remove any existing Science tools notes to avoid duplicates
          finalNotes = finalNotes.filter(n => {
            const isSciTools = n.subject === 'Science' && 
              (n.arabicNote?.includes('أدوات') || n.note?.toLowerCase().includes('tools') || n.note?.toLowerCase().includes('material'));
            return !isSciTools;
          });
          
          finalNotes.push({
            id: 'tn-science-w3-G2B-Tue-materials-forced',
            classId: 'G2B',
            targetDay: 'Wednesday',
            subject: 'Science',
            note: 'Science tools required (Science on Wednesday)',
            arabicNote: 'تذكير لكلاس B: يرجى إحضار أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه) لأن لديكم حصة ساينس غداً الأربعاء.',
            bagItem: 'أدوات الساينس (أوراق ملونة، صمغ، ألوان، خيط كروشيه)',
            isQuiz: false,
            categoryType: 'note',
            block: 1,
            week: 3,
            isCustom: true
          });
        }
      }

      // For G2A (Class 2A) rules:
      if (classId === 'G2A') {
        // Removed Sunday (Saturday to be): Bring tools

        // Monday (Sunday to be): Only show Science tools task and English dictation. Remove Arabic dictation and French quiz.
        if (targetDay === 'Monday') {
          finalNotes = finalNotes.filter((n) => {
            const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
            const isArabicDictation = (n.subject === 'Arabic' || n.subject === 'عربي' || n.subject === 'اللغة العربية') && (fullText.includes('إملاء') || fullText.includes('تسميع'));
            const isFrenchQuiz = n.subject === 'French' || fullText.includes('french') || fullText.includes('فرنش') || fullText.includes('فرنسي') || fullText.includes('quiz') || fullText.includes('كويز');
            return !isArabicDictation && !isFrenchQuiz;
          });

          const sciToolsId = `tn-b1-w3-G2A-Mon-science-tools`;
          const semKey = `science-tools-Monday`;
          const hasSciTools = finalNotes.some(
            (n) => n.subject === 'Science' && (n.arabicNote?.includes('أدوات') || n.note?.includes('Tools') || n.arabicNote?.includes('كروشيه'))
          );
          if (!hasSciTools && !deletedIds.includes(sciToolsId) && !deletedIds.includes(semKey)) {
            finalNotes.push({
              id: sciToolsId,
              classId: 'G2A',
              targetDay: 'Monday',
              subject: 'Science',
              note: 'Bring Science tools: Colored sheets with different colors, glue, colored pencils, and a little crochet yarn.',
              arabicNote: 'أدوات الساينس المطلوبة: ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه.',
              bagItem: 'ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وخيط كروشيه',
              isQuiz: false,
              categoryType: 'note',
              block: 1,
              week: 3,
              isCustom: true
            });
          }
        }

        // Tuesday (Monday to be): Only show Science tools task. Remove any dictation, French quiz, or Science booklet submission.
        if (targetDay === 'Tuesday') {
          finalNotes = finalNotes.filter((n) => {
            const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
            const isDictation = n.subject === 'English' || n.subject === 'Arabic' || fullText.includes('dictation') || fullText.includes('إملاء') || fullText.includes('ديكتيشن') || fullText.includes('تسميع');
            const isFrenchQuiz = n.subject === 'French' || fullText.includes('french') || fullText.includes('فرنش') || fullText.includes('فرنسي') || fullText.includes('quiz') || fullText.includes('كويز');
            const isScienceBooklet = n.subject === 'Science' && (fullText.includes('تسليم') || fullText.includes('booklet') || fullText.includes('بوكلت') || fullText.includes('بوكليت'));
            return !isDictation && !isFrenchQuiz && !isScienceBooklet;
          });

          const sciToolsId = `tn-b1-w3-G2A-Tue-science-tools`;
          const semKey = `science-tools-Tuesday`;
          const hasSciTools = finalNotes.some(
            (n) => n.subject === 'Science' && (n.arabicNote?.includes('أدوات') || n.note?.includes('Tools') || n.arabicNote?.includes('كروشيه'))
          );
          if (!hasSciTools && !deletedIds.includes(sciToolsId) && !deletedIds.includes(semKey)) {
            finalNotes.push({
              id: sciToolsId,
              classId: 'G2A',
              targetDay: 'Tuesday',
              subject: 'Science',
              note: 'Bring Science tools: Colored sheets with different colors, glue, colored pencils, and a little crochet yarn.',
              arabicNote: 'أدوات الساينس المطلوبة: ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه.',
              bagItem: 'ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وخيط كروشيه',
              isQuiz: false,
              categoryType: 'note',
              block: 1,
              week: 3,
              isCustom: true
            });
          }
        }

        // Thursday (Wednesday to be): Ensure Science tools task is present for G2A
        if (targetDay === 'Thursday') {
          const sciToolsId = 'tn-science-w3-G2A-Wed-materials';
          const semKey = 'science-tools-Thursday';
          const hasSciTools = finalNotes.some(
            (n) => n.subject === 'Science' && (n.arabicNote?.includes('أدوات') || n.note?.includes('tools') || n.arabicNote?.includes('كروشيه') || n.id === sciToolsId)
          );
          if (!hasSciTools && !deletedIds.includes(sciToolsId)) {
            finalNotes.push({
              id: sciToolsId,
              classId: 'G2A',
              targetDay: 'Thursday',
              subject: 'Science',
              title: 'Science tools required',
              note: 'Science tools required',
              arabicNote: 'تذكير لكلاس A: يرجى إحضار أدوات الساينس المطلوبة (أوراق ملونة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه).',
              bagItem: 'أدوات الساينس (أوراق ملونة، صمغ، ألوان، خيط كروشيه)',
              isQuiz: false,
              categoryType: 'tools',
              block: 1,
              week: 3,
              isCustom: true
            });
          }
        }
      }

      // For G2C (Class 2C) rules:
      if (classId === 'G2C') {
        // Removed Sunday (Saturday to be): Bring tools

        // Monday (Sunday to be): Remove any French Quiz
        if (targetDay === 'Monday') {
          finalNotes = finalNotes.filter((n) => {
            const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
            const isFrenchQuiz = n.subject === 'French' || fullText.includes('french') || fullText.includes('فرنش') || fullText.includes('فرنسي') || fullText.includes('quiz') || fullText.includes('كويز');
            return !isFrenchQuiz;
          });
        }
      }
    }

    return finalNotes;
  } catch (err) {
    console.error('Error loading dynamic tomorrow notes from database tables:', err);
    const fb = baseNotes.filter((n) => !isDisallowedMathNote(n));
    if (block === 1 && week === 3) {
      fb.forEach((note) => {
        if (note.subject === 'Science') {
          if (
            note.note?.toLowerCase().includes('submission') ||
            note.note?.includes('تسليم') ||
            note.arabicNote?.includes('تسليم') ||
            note.note?.toLowerCase().includes('submit') ||
            note.id?.includes('hw-submit')
          ) {
            note.note = 'تسليم بوكلت الساينس';
            note.arabicNote = 'تسليم بوكلت الساينس';
            note.bagItem = 'بوكليت الساينس';
          } else {
            const materialText = "Colored sheets with different colors , glue , colored pencils , a little crochet yarn";
            const arabicMaterialText = "ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وقليل من خيط الكروشيه.";
            note.bagItem = materialText;
            note.note = `Science Tools: ${materialText}`;
            note.arabicNote = `أدوات الساينس المطلوبة: ${arabicMaterialText}`;
          }
        }
      });

      if (targetDay === 'Thursday' || targetDay === 'Wednesday') {
        if (classId === 'G2A' || classId === 'G2B') {
          fb.push({
            id: `tn-b1-w3-${classId}-Wed-science-hw-submit`,
            classId: classId,
            targetDay: targetDay,
            subject: 'Science',
            note: 'تسليم بوكلت الساينس',
            arabicNote: 'تسليم بوكلت الساينس',
            bagItem: 'بوكليت الساينس',
            isQuiz: false,
            categoryType: 'note',
            block: 1,
            week: 3,
          });
        }
      }
    }

    return fb;
  }
}

const OBSOLETE_DELETED_TOMORROW_IDS = new Set([
  'science-booklet-submission-Sunday',
  'science-tools-Sunday',
  'science-tools-Monday',
  'science-tools-Tuesday',
  'science-tools-Wednesday',
  'science-tools-Thursday',
  'science-tools-G2A-Monday',
  'science-tools-G2A-Tuesday',
  'science-tools-G2A-Wednesday',
  'science-tools-G2A-Thursday',
  'science-tools-G2C-Monday',
  'science-booklet-submission-G2A-Thursday',
  'science-materials-colored-sheets-with-Tuesday',
  'tn-science-w3-G2A-Sat-materials',
  'tn-science-w3-G2A-Sat-materials-forced',
  'tn-science-w3-G2B-Sat-materials',
  'tn-science-w3-G2B-Sat-booklet',
  'tn-science-w3-G2A-Sat-booklet',
  'tn-science-w2-G2B-Sat-materials',
  'tn-science-w2-G2B-Sat-booklet',
  'tn-science-w2-G2A-Sat-booklet',
  'linked-hw-due-hw-b1-w3-G2A-science-page38',
  'hw-b1-w3-G2A-science-page38',
  'linked-hw-due-hw-b1-w3-G2B-science-page38',
  'hw-b1-w3-G2B-science-page38',
]);

function purgeObsoleteDeletedIds(list: string[]): string[] {
  if (!Array.isArray(list)) return [];
  return list.filter(id => !OBSOLETE_DELETED_TOMORROW_IDS.has(id));
}

export function getDeletedTomorrowNoteIdsSync(): string[] {
  try {
    const mem = IN_MEMORY_NOTES_CACHE['deleted_tomorrow_note_ids'];
    if (mem) return purgeObsoleteDeletedIds(JSON.parse(mem));
    const raw = appStorage.getItem('nile_deleted_tomorrow_note_ids_v3');
    if (raw) return purgeObsoleteDeletedIds(JSON.parse(raw));
  } catch {}
  return [];
}

export async function getDeletedTomorrowNoteIds(): Promise<string[]> {
  try {
    const mem = IN_MEMORY_NOTES_CACHE['deleted_tomorrow_note_ids'];
    if (mem) return purgeObsoleteDeletedIds(JSON.parse(mem));
    
    const raw = appStorage.getItem('nile_deleted_tomorrow_note_ids_v3');
    let localList: string[] = [];
    if (raw) {
      localList = purgeObsoleteDeletedIds(JSON.parse(raw));
    }
    
    if (isSupabaseConfigured) {
      const res = await withTimeout<any>(
        supabase
          .from('planner_settings')
          .select('value')
          .eq('key', 'deleted_tomorrow_note_ids')
          .maybeSingle(),
        5000,
        { data: null, error: null }
      );
      const data = res?.data;
      if (data && data.value) {
        const dbList = JSON.parse(data.value);
        if (Array.isArray(dbList)) {
          const merged = purgeObsoleteDeletedIds(Array.from(new Set([...localList, ...dbList])));
          appStorage.setItem('nile_deleted_tomorrow_note_ids_v3', JSON.stringify(merged));
          IN_MEMORY_NOTES_CACHE['deleted_tomorrow_note_ids'] = JSON.stringify(merged);
          return merged;
        }
      }
    }
    
    return localList;
  } catch (err) {
    console.error('Error fetching deleted tomorrow note ids:', err);
  }
  return [];
}

let frozenTomorrowIdSetCache: Set<string> | null = null;
function isFrozenTomorrowNoteId(noteId: string): boolean {
  if (!noteId) return false;
  if (/^(?:tn|tomorrow)-(?:b1-|b2-w[1-6]-)/i.test(noteId)) return true;
  if (!frozenTomorrowIdSetCache) {
    const set = new Set<string>();
    const sources: any[] = [
      ...(((initialData as any)?.tomorrowNotes) || []),
      ...SPECIAL_TEACHER_NOTES,
      ...WEEK2_SPECIAL_NOTES,
      ...WEEK3_SPECIAL_NOTES,
      ...WEEK4_SPECIAL_NOTES,
      ...WEEK5_SPECIAL_NOTES,
      ...BLOCK2_WEEK1_SPECIAL_NOTES,
      ...BLOCK2_WEEK2_SPECIAL_NOTES,
      ...BLOCK2_WEEK3_SPECIAL_NOTES,
      ...BLOCK2_WEEK4_SPECIAL_NOTES,
      ...BLOCK2_WEEK5_SPECIAL_NOTES,
      ...BLOCK2_WEEK6_SPECIAL_NOTES,
    ];
    sources.forEach((n) => {
      if (n && n.id && isFrozenPeriod(n.block || 1, n.week || 1)) {
        set.add(n.id);
      }
    });
    frozenTomorrowIdSetCache = set;
  }
  return frozenTomorrowIdSetCache.has(noteId);
}

export async function saveDeletedTomorrowNoteId(noteId: string, block?: number, week?: number): Promise<void> {
  if (!noteId) return;
  if ((block !== undefined && isFrozenPeriod(block, week)) || isFrozenTomorrowNoteId(noteId)) {
    console.warn('Blocked saveDeletedTomorrowNoteId on frozen Block 1/2:', noteId);
    return;
  }
  const currentList = await getDeletedTomorrowNoteIds();
  if (!currentList.includes(noteId)) {
    currentList.push(noteId);
  }
  appStorage.setItem('nile_deleted_tomorrow_note_ids_v3', JSON.stringify(currentList));
  IN_MEMORY_NOTES_CACHE['deleted_tomorrow_note_ids'] = JSON.stringify(currentList);

  invalidatePlannerDataCache();
  try {
    await fetch('/api/planner-data/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: noteId, type: 'tomorrowNotes' }),
    });
  } catch {}

  if (isSupabaseConfigured) {
    try {
      await supabase
        .from('planner_settings')
        .upsert({
          key: 'deleted_tomorrow_note_ids',
          value: JSON.stringify(currentList),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'key' });
    } catch (e) {
      console.warn('Error saving deleted tomorrow note id to Supabase:', e);
    }
  }
  notifyTomorrowNotesListeners();
}

export async function removeDeletedTomorrowNoteId(noteId: string): Promise<void> {
  if (!noteId) return;
  let currentList = await getDeletedTomorrowNoteIds();
  if (currentList.includes(noteId)) {
    currentList = currentList.filter((id) => id !== noteId);
    appStorage.setItem('nile_deleted_tomorrow_note_ids_v3', JSON.stringify(currentList));
    IN_MEMORY_NOTES_CACHE['deleted_tomorrow_note_ids'] = JSON.stringify(currentList);
    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('planner_settings')
          .upsert({
            key: 'deleted_tomorrow_note_ids',
            value: JSON.stringify(currentList),
            updated_at: new Date().toISOString(),
          }, { onConflict: 'key' });
      } catch (e) {
        console.warn('Error removing deleted tomorrow note id from Supabase:', e);
      }
    }
  }
}

// Save tomorrow notes directly inside classwork or homework table
export async function saveTomorrowNotes(
  block: number,
  week: number,
  notes: TomorrowSpecialNote[],
  mode: 'merge' | 'replace' = 'merge'
): Promise<void> {
  if (isFrozenPeriod(block, week)) {
    console.warn(`Blocked saveTomorrowNotes on frozen Block ${block} Week ${week}`);
    return;
  }
  const mutableNotes = notes.filter((n) => !isFrozenPeriod(n.block || block, n.week || week));
  if (mutableNotes.length === 0) return;

  for (const note of mutableNotes) {
    if (note.id) {
      await removeDeletedTomorrowNoteId(note.id);
    }
    const semKey = getSemanticKey(note);
    if (semKey) {
      await removeDeletedTomorrowNoteId(semKey);
    }
  }

  saveLocalCustomTomorrowNotes(mutableNotes, mode);

  invalidatePlannerDataCache();
  try {
    await fetch('/api/planner-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tomorrowNotes: mutableNotes, mode, block, week }),
    });
  } catch (err) {
    console.warn('Central server sync error in saveTomorrowNotes:', err);
  }

  if (isSupabaseConfigured) {
    try {
      if (mode === 'replace') {
        const targetBlock = mutableNotes[0]?.block || block;
        const targetWeek = mutableNotes[0]?.week || week;
        if (!isFrozenPeriod(targetBlock, targetWeek)) {
          const deletePatterns = ['tomorrow-%', 'note-%', 'tn-%'];
          for (const pattern of deletePatterns) {
            await supabase
              .from('classwork')
              .delete()
              .eq('block', targetBlock)
              .eq('week', targetWeek)
              .like('id', pattern);

            await supabase
              .from('homework')
              .delete()
              .eq('block', targetBlock)
              .eq('week', targetWeek)
              .like('id', pattern);
          }
        }
      }

      for (const note of mutableNotes) {
        // ALWAYS use tomorrow-cw prefix to identify tomorrow notes, preventing leaks to the homework table!
        const targetId = note.id || `tomorrow-cw-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const targetClasses: ClassId[] =
          (note.classId as any) === 'ALL'
            ? ['G2A', 'G2B', 'G2C']
            : [note.classId as ClassId];

        for (const classId of targetClasses) {
          const rowId = (note.classId as any) === 'ALL' ? `${targetId}-${classId}` : targetId;
          
          // Prepare row strictly for classwork table to ensure tomorrow notes NEVER leak to homework
          const row = {
            id: rowId,
            class_id: classId,
            day: note.targetDay,
            period: 1,
            subject: note.subject,
            title: note.note || '',
            details: note.arabicNote || note.note || '',
            pages: note.bagItem || null,
            completed: false,
            block: note.block || block,
            week: note.week || week,
            link_url: note.linkUrl || null,
            link_title: note.linkTitle || null,
          };

          await supabase.from('classwork').upsert(row, { onConflict: 'id' });
        }
      }
    } catch (err) {
      console.error('Error saving tomorrow notes as classwork/homework entries in Supabase:', err);
    }
  }

  notifyTomorrowNotesListeners();
}

export function getSemanticKey(n: TomorrowSpecialNote): string {
  const normSubject = (n.subject || '').trim().toLowerCase();
  const text = ((n.title || '') + ' ' + (n.arabicNote || '') + ' ' + (n.note || '')).toLowerCase().replace(/[🚨📝🎒🧪🔌]/g, '').trim();

  // 1. Social studies homework submission
  if (normSubject.includes('social') || normSubject.includes('دراسات')) {
    if (text.includes('واجب') || text.includes('تسليم') || text.includes('شيت')) {
      return `social-hw-submission-${n.classId || 'ALL'}-${n.targetDay}`;
    }
  }

  // 2. Science project, booklet submission, or tools
  if (normSubject.includes('science') || normSubject.includes('علوم') || normSubject.includes('ساينس')) {
    if (text.includes('project') || text.includes('مشروع') || n.id?.includes('science-G2')) {
      return `science-project-${n.classId || 'ALL'}-${n.targetDay}`;
    }
    if (text.includes('بوكلت') || text.includes('بوكليت') || text.includes('تسليم') || text.includes('تجميع') || n.id?.includes('hw-submit') || n.id?.includes('booklet')) {
      return `science-booklet-submission-${n.classId || 'ALL'}-${n.targetDay}`;
    }
    if (text.includes('أدوات') || text.includes('tools') || text.includes('خيط') || text.includes('كروشيه') || n.id?.includes('materials') || n.id?.includes('tools') || n.id?.includes('supplies')) {
      return `science-tools-${n.classId || 'ALL'}-${n.targetDay}`;
    }
  }

  // 3. French Quiz or Dictée
  if (normSubject.includes('french') || normSubject.includes('فرنش') || normSubject.includes('فرنسي')) {
    if (text.includes('dictée') || text.includes('dictee') || text.includes('إملاء') || n.id?.includes('dictee')) {
      return `french-dictee-${n.classId || 'ALL'}-${n.targetDay}`;
    }
    if (text.includes('quiz') || text.includes('كويز') || text.includes('اختبار')) {
      return `french-quiz-${n.targetDay}`;
    }
  }

  // 4. Arabic specific tasks
  if (normSubject.includes('arabic') || normSubject.includes('عربي')) {
    if (text.includes('إملاء') || text.includes('dictation')) {
      return `arabic-dictation-${n.targetDay}`;
    }
    if (text.includes('تسميع') || text.includes('آيات') || text.includes('recitation')) {
      return `arabic-recitation-${n.targetDay}`;
    }
    if (text.includes('مهنة أبي') || text.includes('نص استماع')) {
      return `arabic-listening-${n.targetDay}`;
    }
    if (text.includes('المكتبة') || text.includes('مكتبة')) {
      return `arabic-library-${n.targetDay}`;
    }
  }

  // 5. Mathematics tests
  if (normSubject.includes('math') || normSubject.includes('رياضيات')) {
    if (text.includes('test') || text.includes('اختبار') || text.includes('unit 1') || text.includes('unit 2')) {
      return `math-test-${n.targetDay}`;
    }
  }

  // 6. English dictation
  if (normSubject.includes('english') || normSubject.includes('إنجليزي') || normSubject.includes('انجليزي')) {
    if (text.includes('dictation') || text.includes('إملاء') || text.includes('ديكتيشن')) {
      return `english-dictation-${n.targetDay}`;
    }
  }

  // 7. ICT supplies
  if (normSubject === 'ict' || normSubject.includes('تكنولوجيا')) {
    return `ict-supplies-${n.classId || 'ALL'}-${n.targetDay}`;
  }

  // Default: group by subject and normalized first words
  const cleanWordSeq = text.replace(/[^a-z0-9\u0600-\u06FF]/gi, ' ').split(/\s+/).filter(Boolean).slice(0, 4).join('-');
  return `${normSubject}-${cleanWordSeq || n.id || 'note'}-${n.targetDay}`;
}

