import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, BookOpen, ExternalLink, Pencil, Trash, Plus, AlertTriangle } from 'lucide-react';
import { ClassId, SchoolDay, PeriodSlot, TomorrowSpecialNote, HomeworkEntry, ClassworkEntry } from '../types';
import {
  CLASS_TIMETABLES,
  NEXT_SCHOOL_DAY,
  SUBJECT_METADATA,
} from '../data/timetables';
import { SPECIAL_TEACHER_NOTES, WEEK5_SPECIAL_NOTES } from '../data/defaultWeeklyPlan';
import { WEEK2_SPECIAL_NOTES } from '../data/week2Plan';
import { SubjectIcon } from './SubjectIcon';
import {
  getTomorrowNotesForDay,
  subscribeToTomorrowNotes,
  getDeletedTomorrowNoteIds,
  getDeletedTomorrowNoteIdsSync,
  saveDeletedTomorrowNoteId,
  WEEK3_SPECIAL_NOTES,
  WEEK4_SPECIAL_NOTES,
  BLOCK2_WEEK1_SPECIAL_NOTES,
  BLOCK2_WEEK2_SPECIAL_NOTES,
  BLOCK2_WEEK3_SPECIAL_NOTES,
  BLOCK2_WEEK4_SPECIAL_NOTES,
  BLOCK2_WEEK5_SPECIAL_NOTES,
  BLOCK2_WEEK6_SPECIAL_NOTES,
  BLOCK2_WEEK7_SPECIAL_NOTES,
  BLOCK3_WEEK1_SPECIAL_NOTES,
  BLOCK3_WEEK2_SPECIAL_NOTES,
  BLOCK3_WEEK3_SPECIAL_NOTES,
  BLOCK3_WEEK4_SPECIAL_NOTES,
  BLOCK3_WEEK5_SPECIAL_NOTES,
  isGrade2TomorrowNote
} from '../utils/tomorrowNotesStorage';
import initialData from '../data/initialData.json';
import { AttachmentPdfCard } from './AttachmentPdfCard';
import { isFrozenPeriod } from '../lib/supabase';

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
  'social-hw-submission-G2B-Monday',
  'tn-b2-w1-social-sheet-G2B-Monday',
  'linked-hw-due-hw-b2-w1-G2B-Sun-social-sheet',
  'hw-b2-w1-G2B-Sun-social-sheet',
]);

interface TomorrowViewProps {
  currentClass: ClassId;
  selectedDay: SchoolDay;
  currentBlock?: number;
  currentWeek?: number;
  homeworkList?: HomeworkEntry[];
  classworkList?: ClassworkEntry[];
  isAdminEditMode?: boolean;
  onAddTomorrowNote?: (prefilled?: Partial<TomorrowSpecialNote>) => void;
  onEditTomorrowNote?: (entry: TomorrowSpecialNote) => void;
  onDeleteTomorrowNote?: (id: string) => void;
}

const ARABIC_DAY_NAMES: Record<SchoolDay, string> = {
  Saturday: 'السبت',
  Sunday: 'الأحد',
  Monday: 'الإثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
};

export const TomorrowView: React.FC<TomorrowViewProps> = ({
  currentClass,
  selectedDay,
  currentBlock = 1,
  currentWeek = 2,
  homeworkList = [],
  classworkList = [],
  isAdminEditMode = false,
  onAddTomorrowNote,
  onEditTomorrowNote,
  onDeleteTomorrowNote,
}) => {
  // Tomorrow's target day based on the active selected day
  const tomorrowDay: SchoolDay = NEXT_SCHOOL_DAY[selectedDay] || 'Sunday';

  // Tomorrow's timetable periods (the 8 periods)
  const targetPeriods: PeriodSlot[] = CLASS_TIMETABLES[currentClass][tomorrowDay] || [];

  // Helper to determine whether an item is a Quiz or Test
  const isQuizOrTest = (n: TomorrowSpecialNote) => {
    if (!n) return false;
    if (n.subject === 'Social Studies') return false;
    const text = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
    
    // Explicitly exclude Science booklet/booklet submissions from being classified as quizzes/tests
    if (
      n.subject === 'Science' &&
      (text.includes('بوكلت') ||
        text.includes('بوكليت') ||
        text.includes('booklet') ||
        text.includes('submission'))
    ) {
      return false;
    }

    if (n.isQuiz || n.categoryType === 'quiz') return true;
    
    // Explicitly exclude any homework, homework submissions, tools, or materials tasks
    if (
      text.includes('واجب') ||
      text.includes('هوم ورك') ||
      text.includes('هومورك') ||
      text.includes('تسليم') ||
      text.includes('submission') ||
      text.includes('homework') ||
      text.includes('tools') ||
      text.includes('أدوات') ||
      text.includes('حقيبة') ||
      text.includes('كشكول') ||
      text.includes('bag') ||
      text.includes('sheet') ||
      text.includes('شيت')
    ) {
      return false;
    }

    return /quiz|test|اختبار|امتحان|كويز|إملاء|dictation|spelling\s*bee|سبيلنج|تسميع|تقييم/i.test(text);
  };

  // User mandate: strictly remove any fabricated math supplies notes (whiteboard, 100 chart, markers, etc.)
  const isFabricatedMathNote = (n: TomorrowSpecialNote) => {
    if (!n) return false;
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
  };

  // Notes from weekly plan for tomorrow (only teacher instructions / tools / bag items / quizzes, strictly excluding plain homework)
  const isDisallowedTomorrowItem = (n: TomorrowSpecialNote) => {
    if (!n) return true;
    if (!isGrade2TomorrowNote(n)) return true;

    // BLOCK 2: Allow uploaded subjects (English, Arabic, Science, Social Studies, Mathematics, ICT, French)
    if (
      (currentBlock === 2 || (n as any).block === 2) &&
      n.subject !== 'English' &&
      n.subject !== 'Arabic' &&
      n.subject !== 'Science' &&
      n.subject !== 'Social Studies' &&
      n.subject !== 'Mathematics' &&
      n.subject !== 'Math' &&
      n.subject !== 'ICT' &&
      n.subject !== 'French'
    ) {
      return true; // Disallow un-uploaded subjects for Block 2
    }

    // Strict User Mandate for Social Studies in Block 2 Week 2, Week 4, Week 5, Week 6 & Week 7:
    // "وخد بالك ان التومورو والهوم وورك بتاع كلاس A وكلاس C يوم السبت بس. والتومورو والهوم وورك بتاع كلاس B يوم الأحد بس. تمام؟"
    if (
      (currentBlock === 2 || (n as any).block === 2) &&
      (currentWeek === 2 || (n as any).week === 2 || currentWeek === 4 || (n as any).week === 4 || currentWeek === 5 || (n as any).week === 5 || currentWeek === 6 || (n as any).week === 6 || currentWeek === 7 || (n as any).week === 7) &&
      n.subject === 'Social Studies'
    ) {
      if ((currentClass === 'G2A' || (n as any).classId === 'G2A' || currentClass === 'G2C' || (n as any).classId === 'G2C') && (selectedDay === 'Saturday' || tomorrowDay === 'Sunday')) {
        return false; // Allowed on Saturday
      }
      if ((currentClass === 'G2B' || (n as any).classId === 'G2B') && (selectedDay === 'Sunday' || tomorrowDay === 'Monday')) {
        return false; // Allowed on Sunday
      }
      return true; // Disallowed on all other days!
    }

    // Strict User Mandate for Social Studies in Block 2 Week 1 & Block 1 Week 5:
    // Only remind before the first Social Studies class of each section:
    // Class A and Class C: on Saturday (preparing for Sunday) and on Sunday
    // Class B: on Sunday (preparing for Monday) and on Monday
    if (
      (((currentBlock === 2 || (n as any).block === 2) && (currentWeek === 1 || (n as any).week === 1)) ||
       ((currentBlock === 1 || (n as any).block === 1) && (currentWeek === 5 || (n as any).week === 5))) &&
      n.subject === 'Social Studies'
    ) {
      const isG2ATarget = (currentClass === 'G2A' || (n as any).classId === 'G2A') && (tomorrowDay === 'Sunday' || selectedDay === 'Saturday' || selectedDay === 'Sunday');
      const isG2CTarget = (currentClass === 'G2C' || (n as any).classId === 'G2C') && (tomorrowDay === 'Sunday' || selectedDay === 'Saturday' || selectedDay === 'Sunday');
      const isG2BTarget = (currentClass === 'G2B' || (n as any).classId === 'G2B') && (tomorrowDay === 'Monday' || selectedDay === 'Sunday' || selectedDay === 'Monday' || (n as any).targetDay === 'Monday');
      const isAllowed = isG2ATarget || isG2CTarget || isG2BTarget;
      if (!isAllowed) return true; // Disallowed on all other days
      return false; // Specifically allowed!
    }

    // STRICT USER MANDATE FOR BLOCK 2 WEEK 1 (English, Arabic, and Mathematics):
    // In Tomorrow:
    // 1) Spelling Bee: on Tuesday for Class B (tomorrowDay Wednesday), and on Monday for Class A and Class C (tomorrowDay Tuesday).
    // 2) Arabic Dictation (إملاء): on Tuesday for all classes (tomorrowDay Wednesday).
    // 3) Math Test (Test your self): on Wednesday for all classes (tomorrowDay Thursday) because the test takes place on Thursday!
    if ((currentBlock === 2 || (n as any).block === 2) && (currentWeek === 1 || (n as any).week === 1)) {
      const isEnglish = n.subject === 'English';
      const isArabic = n.subject === 'Arabic';
      const isMath = n.subject === 'Mathematics' || n.subject === 'Math';

      if (isMath) {
        const text = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''}`.toLowerCase();
        const isTest = n.isQuiz || text.includes('test') || text.includes('quiz') || text.includes('اختبار') || text.includes('كويز');
        // Math test reminder appears on Wednesday when preparing for Thursday!
        if (isTest && (tomorrowDay === 'Thursday' || (n as any).targetDay === 'Thursday')) return false;
        return true; // Disallow any other random math notes
      }

      if (isEnglish || isArabic) {
        const text = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''}`.toLowerCase();
        const isSpelling = /spelling|bee|سبيلنج|تهجئة/i.test(text);
        const isDictation = isArabic && (text.includes('إملاء') || text.includes('املاء') || text.includes('dictation'));

        if (isEnglish) {
          if (!isSpelling) return true; // Only Spelling Bee is allowed for English
          // Class B Spelling Bee: ONLY on Tuesday (targetDay Wednesday)
          if (currentClass === 'G2B' && tomorrowDay === 'Wednesday') return false;
          // Class A and Class C Spelling Bee: ONLY on Monday (targetDay Tuesday)
          if ((currentClass === 'G2A' || currentClass === 'G2C') && tomorrowDay === 'Tuesday') return false;
          return true; // Disallow on any other day or class!
        }

        if (isArabic) {
          if (!isDictation) return true; // Only Dictation is allowed for Arabic
          // Arabic Dictation: for ALL classes ONLY on Tuesday (targetDay Wednesday)
          if (tomorrowDay === 'Wednesday') return false;
          return true; // Disallow on any other day!
        }
      }
    }

    // STRICT USER MANDATE FOR BLOCK 2 WEEK 2 (Spelling Bee):
    // Spelling Bee alert must appear ONLY on Tuesday (targetDay Wednesday) for all three classes (G2A, G2B, G2C)!
    if ((currentBlock === 2 || (n as any).block === 2) && (currentWeek === 2 || (n as any).week === 2)) {
      const text = `${n.title || ""} ${n.note || ""} ${n.arabicNote || ""}`.toLowerCase();
      const isSpelling = /spelling|bee|سبيلنج|تهجئة/i.test(text);
      if (isSpelling) {
        if (selectedDay === 'Tuesday' || tomorrowDay === 'Wednesday') {
          return false; // Allowed only on Tuesday (preparing for Wednesday's competition)
        }
        return true; // Strictly disallowed on Saturday, Sunday, Monday, Wednesday, Thursday
      }
    }

    // Strict User Mandate for Science in Block 2:
    // Allow Science Project notes (Unit 3: Rocks), while disallowing legacy Week 3/4 booklet submissions:
    if ((currentBlock === 2 || (n as any).block === 2) && n.subject === 'Science') {
      const text = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''}`.toLowerCase();
      const isProject = text.includes('project') || text.includes('مشروع') || n.id?.includes('science-G2');
      if (!isProject && (text.includes('بوكلت') || text.includes('بوكليت') || text.includes('booklet') || text.includes('تسليم') || text.includes('submission'))) {
        return true; // Strictly disallowed!
      }
    }

    // Strict User Mandate: "ما فيش أي ملاحظات للعربي ولا للفرنش في أي يوم من الأيام، يعني مش هيبقى في أي حاجة في التومورو تخص العربي أو الفرنش"
    // No notes or reminders whatsoever for Arabic or French in Tomorrow View for Block 2 Week 5:
    if ((currentBlock === 2 || (n as any).block === 2) && (currentWeek === 5 || (n as any).week === 5)) {
      const s = (n.subject || '').trim().toLowerCase();
      const text = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''} ${n.subject || ''}`.toLowerCase();
      if (
        s === 'arabic' ||
        s === 'french' ||
        s.includes('عربي') ||
        s.includes('اللغة العربية') ||
        s.includes('فرنس') ||
        s.includes('français') ||
        text.includes('عربي') ||
        text.includes('اللغة العربية') ||
        text.includes('فرنس') ||
        text.includes('french') ||
        text.includes('fiche de devoir')
      ) {
        return true; // Strictly disallowed!
      }

      // Strict User Mandate: "مفيش ملاحظات ولا نوتس بتنزل في الإنجليزي غير التومورو أو لو فيه تيست أو الكلام ده كله، لكن حضور شيت كذا وحضور شيت كذا لا ده مبنزلهوش فامسحه"
      // In English, ONLY allow test/dictation/quiz alerts. Disallow all routine book/sheet preparation notes:
      if (s === 'english' || s.includes('إنجليز') || s.includes('انجليز')) {
        const fullText = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''}`.toLowerCase();
        const isTestOrDictation =
          n.isQuiz ||
          isQuizOrTest(n) ||
          fullText.includes('dictation') ||
          fullText.includes('ديكتيشن') ||
          fullText.includes('إملاء') ||
          fullText.includes('املاء') ||
          fullText.includes('spelling') ||
          fullText.includes('test') ||
          fullText.includes('quiz') ||
          fullText.includes('اختبار') ||
          fullText.includes('كويز');

        if (!isTestOrDictation) {
          return true; // Strictly disallowed!
        }
      }
    }

    // STRICT USER MANDATE FOR BLOCK 3 WEEK 1 (English):
    // English Tomorrow task must appear ONLY on Monday (preparing for Tuesday) for all classes, never on Saturday or Sunday!
    if ((currentBlock === 3 || (n as any).block === 3) && (currentWeek === 1 || (n as any).week === 1) && n.subject === 'English') {
      if (selectedDay !== 'Monday' && tomorrowDay !== 'Tuesday') {
        return true;
      }
    }

    // Block 3+: Strict universal user rules:
    // 1) Never show homework submission reminders ("تسليم هوم ورك" / "تسليم واجب") in Tomorrow view.
    // 2) Never show a quiz/test alert except strictly on the day before the quiz (targetDay === tomorrowDay).
    if ((currentBlock >= 3 || (n as any).block >= 3)) {
      const checkTxt = `${n.title || ''} ${n.note || ''} ${n.arabicNote || ''} ${n.bagItem || ''}`.toLowerCase();
      if (
        checkTxt.includes('تسليم واجب') ||
        checkTxt.includes('تسليم الواجب') ||
        checkTxt.includes('تسليم هوم ورك') ||
        checkTxt.includes('تسليم شيت') ||
        checkTxt.includes('submit social') ||
        checkTxt.includes('homework submission')
      ) {
        return true;
      }
      if (n.targetDay && n.targetDay !== tomorrowDay) {
        return true;
      }
    }

    // Block 3+: Homework assigned later in the week (e.g. Wednesday Social Studies due Sunday/Monday next week)
    // must NOT show up as "due tomorrow" earlier in the same week before it was even assigned!
    const DAY_ORDER: Record<string, number> = { Saturday: 0, Sunday: 1, Monday: 2, Tuesday: 3, Wednesday: 4, Thursday: 5 };
    if ((currentBlock >= 3 || (n as any).block >= 3) && (n as any).assignedDay) {
      const selIdx = DAY_ORDER[selectedDay];
      const assignedIdx = DAY_ORDER[(n as any).assignedDay];
      if (selIdx !== undefined && assignedIdx !== undefined && selIdx < assignedIdx) {
        return true;
      }
    }

    // UNCONDITIONAL ADMIN / USER OVERRIDE:
    // Any note created, added, or edited by admin or user is unconditionally allowed without ANY restrictions!
    if (
      n.isCustom ||
      (n as any).isUserCreated ||
      (n as any).isAdminModified ||
      (n as any).source === 'user' ||
      (n as any).source === 'admin' ||
      n.id?.startsWith('custom-') ||
      n.id?.startsWith('tn-') ||
      n.id?.startsWith('tomorrow-') ||
      n.id?.startsWith('note-') ||
      n.id?.startsWith('manual-') ||
      (n as any).isCustomOrExplicit ||
      currentWeek >= 4
    ) {
      return false;
    }

    if (currentBlock === 1 && currentWeek === 3) {
      // Strict user rule: "كلاس B وكلاس C يوم الاتنين في tomorrow." (No reminders/notes on Monday for G2B and G2C!)
      if (tomorrowDay === 'Monday' && (currentClass === 'G2B' || currentClass === 'G2C')) {
        return true; // Strictly disallow all system/default reminders/notes on Monday for Class B and Class C!
      }

      // Strict Saturday / Sunday lookahead French Homework exclusion:
      // "وعايزة أمسح الـ task بتاع تسليم هوم ورك الفرنش اللي هي في 2A في السبت tomorrow. وامسح حكاية الـ homework الـ French من يوم السبت."
      if ((selectedDay === 'Saturday' || tomorrowDay === 'Sunday') && (n.subject === 'French' || (n.subject as string)?.toLowerCase() === 'french')) {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        if (fullText.includes('homework') || fullText.includes('واجب') || fullText.includes('تسليم') || fullText.includes('page 26') || fullText.includes('fiche')) {
          return true;
        }
      }

      // 1. Strict G2A Monday & Tuesday rule:
      // "يوم الاثنين في التومورو لكلاس 2 أ، هيتحط لي بس تاسك إحضار الأدوات للساينس."
      // "في نفس اليوم ونفس الفصل هيتشال تاسك الإملاء اللي انت عامله. بوهيتشال تاسك كويز فرنسي اللي انت عامله."
      if (currentClass === 'G2A' && (tomorrowDay === 'Monday' || tomorrowDay === 'Tuesday')) {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isSciTools = n.subject === 'Science' && (fullText.includes('أدوات') || fullText.includes('tools') || fullText.includes('materials') || fullText.includes('كروشيه') || fullText.includes('خيط'));
        const isEnglishDictation = n.subject === 'English' && (fullText.includes('dictation') || fullText.includes('إملاء') || fullText.includes('ديكتيشن'));
        
        if (tomorrowDay === 'Monday') {
          if (!isSciTools && !isEnglishDictation) {
            return true; // Strictly disallowed (Allow ONLY Science tools or English dictation!)
          }
        } else {
          if (!isSciTools) {
            return true; // Strictly disallowed (ONLY allow Science tools!)
          }
        }
      }

      // Cancel/remove any dictation reminder for Class B (G2B) and Class C (G2C) on Monday (tomorrowDay === 'Monday')
      if (tomorrowDay === 'Monday' && (currentClass === 'G2B' || currentClass === 'G2C')) {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isDictation = fullText.includes('dictation') || fullText.includes('إملاء') || fullText.includes('ديكتيشن') || fullText.includes('تسميع');
        if (isDictation) {
          return true; // Strictly disallowed!
        }
      }

      // Strictly disallow any Science booklet submission for Class C (G2C) on ANY day in the tomorrow view
      if (currentClass === 'G2C') {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isSciBooklet = n.subject === 'Science' && (fullText.includes('بوكلت') || fullText.includes('بوكليت') || fullText.includes('booklet') || fullText.includes('submission') || fullText.includes('تسليم'));
        if (isSciBooklet) {
          return true; // Strictly disallowed for G2C!
        }
      }

      // G2C French Quiz on Monday (Sunday tomorrow) is disallowed!
      if (currentClass === 'G2C' && tomorrowDay === 'Monday' && n.subject === 'French') {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isFrenchQuiz = fullText.includes('quiz') || fullText.includes('كويز') || fullText.includes('اختبار');
        if (isFrenchQuiz) {
          return true;
        }
      }

      // Strict Saturday rules for Tomorrow view:
      // 1) "قم بحذف task dictation من يوم السبت لـ class A و C في tomorrow." (and B as well)
      // 2) French is disallowed on Saturday
      if (selectedDay === 'Saturday' || tomorrowDay === 'Saturday') {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isDictation = fullText.includes('dictation') || fullText.includes('ديكتيشن') || fullText.includes('إملاء');
        if (isDictation) {
          return true; // Strictly disallowed on Saturday for all classes!
        }
        const isFrench = n.subject === 'French' || fullText.includes('french') || fullText.includes('فرنش') || fullText.includes('فرنسي');
        if (isFrench) {
          return true; // Strictly disallowed on Saturday
        }
      }

      // 2. Strict Math test reminder rule: only show on Wednesday (tomorrowDay === 'Thursday')
      if (n.subject === 'Mathematics' || n.subject === 'Math') {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isTest = n.isQuiz || n.categoryType === 'quiz' || fullText.includes('test') || fullText.includes('quiz') || fullText.includes('اختبار') || fullText.includes('كويز') || fullText.includes('امتحان') || fullText.includes('تقييم');
        if (isTest && (tomorrowDay as string) !== 'Thursday') {
          return true; // Strictly disallowed on any day other than Wednesday (where tomorrowDay === 'Thursday')
        }
      }

      // 3. Strict Science rules for Sunday (Saturday-Tomorrow view):
      if (tomorrowDay === 'Sunday' && n.subject === 'Science') {
        const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isTools = fullText.includes('أدوات') || fullText.includes('tools') || fullText.includes('materials') || fullText.includes('كروشيه') || fullText.includes('خيط');
        const isBooklet = fullText.includes('بوكلت') || fullText.includes('بوكليت') || fullText.includes('تسليم') || fullText.includes('booklet') || fullText.includes('submission');

        if (isTools) {
          // G2B and G2C have Science tools on Sunday
          // G2A does NOT have Science tools on Sunday
          if (currentClass === 'G2A') {
            return true; // Strictly disallowed for G2A on Sunday
          }
          return false; // Explicitly allowed for G2B and G2C
        }

        if (isBooklet) {
          // G2A and G2B have Science booklet submission on Sunday
          return false; // Explicitly allowed for G2A and G2B
        }
      }
    }

    // 4. Week 3 Subject Dictation rules
    if (currentBlock === 1 && currentWeek === 3) {
      // Strict English rule: ONLY allow dictation ("dictation" or "إملاء" or "ديكتيشن") on Monday (Sunday looked ahead), completely block all other English notes/alerts/submissions on any day
      if (n.subject === 'English') {
        const fullText = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isDictation = fullText.includes('dictation') || fullText.includes('إملاء') || fullText.includes('ديكتيشن');
        if ((tomorrowDay === 'Monday' || tomorrowDay === 'Sunday') && isDictation) {
          // Allowed!
        } else if (isDictation) {
          // Allowed!
        } else {
          return true; // Disallowed
        }
      }

      // Strict Arabic rule: ONLY allow dictation ("إملاء") notes for Arabic, disallow any other Arabic notes
      if (n.subject === 'Arabic' || n.subject === 'عربي' || n.subject === 'اللغة العربية') {
        const fullText = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
        const isDictation = fullText.includes('إملاء') || fullText.includes('dictation') || fullText.includes('تسميع');
        if (!isDictation) {
          return true; // Disallowed
        }
      }
    }

    // 5. Universal Arabic rule: ONLY allow Dictation (إملاء) or Quiz/Test (اختبار / كويز) for Arabic in Tomorrow!
    // Never allow any other Arabic items (no prep, reading, library, or general notes, no matter if manual/seeded/custom)
    const normSubjectText = (n.subject || '').trim().toLowerCase();
    const isArabicSubject = normSubjectText === 'arabic' || normSubjectText.includes('عربي') || normSubjectText.includes('اللغة العربية');
    if (isArabicSubject) {
      const fullText = ((n.title || '') + ' ' + (n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      const isDictation = fullText.includes('إملاء') || fullText.includes('dictation') || fullText.includes('تسميع');
      const isQuiz = n.isQuiz || isQuizOrTest(n) || fullText.includes('اختبار') || fullText.includes('كويز') || fullText.includes('امتحان') || fullText.includes('تقييم') || fullText.includes('test') || fullText.includes('quiz');
      if (!isDictation && !isQuiz) {
        return true; // Strictly block any other Arabic items
      }
    }

    // 6. Strict user rule: "التاسكات اللي بتتحط بتسليم واجب دي ما بتتحطش غير للساينس والسوشيال بس"
    // Homework submission tasks (تسليم واجب) are STRICTLY FORBIDDEN for any subject other than Science and Social Studies!
    const normSubject = (n.subject || '').toLowerCase();
    const isSciOrSoc =
      normSubject.includes('science') ||
      normSubject.includes('ساينس') ||
      normSubject.includes('social') ||
      normSubject.includes('دراسات');
    const noteFullText = (
      ((n as any).title || '') +
      ' ' +
      (n.note || '') +
      ' ' +
      (n.arabicNote || '') +
      ' ' +
      (n.bagItem || '')
    ).toLowerCase();
    const isSubmission =
      noteFullText.includes('تسليم واجب') ||
      noteFullText.includes('تسليم الواجب') ||
      (noteFullText.includes('تسليم') &&
        (noteFullText.includes('واجب') ||
          noteFullText.includes('hw') ||
          noteFullText.includes('homework') ||
          noteFullText.includes('شيت') ||
          noteFullText.includes('sheet')));
    if (!isSciOrSoc && isSubmission) {
      return true; // Disallow any homework submission task for subjects other than Science and Social Studies
    }

    // 7. Strict user mandate:
    // English dictation in Tomorrow ONLY appears on Wednesday!
    // "التاسك ده بتبقى نازلة في الهوم ورك ومش نازلة في التومورو. ما بتنزلش التاسك في التومورو بتاعة الإنجليش ديكتيشن غير يوم الأربعاء بس."
    const fullTextForDict = (
      ((n as any).title || '') +
      ' ' +
      (n.note || '') +
      ' ' +
      (n.arabicNote || '') +
      ' ' +
      (n.bagItem || '') +
      ' ' +
      (n.subject || '')
    ).toLowerCase();
    const isEnglishDict = (n.subject === 'English' || fullTextForDict.includes('english')) &&
      (fullTextForDict.includes('dictation') || fullTextForDict.includes('إملاء') || fullTextForDict.includes('ديكتيشن'));
    if (currentBlock === 1 && currentWeek === 3 && isEnglishDict && selectedDay !== 'Wednesday') {
      return true; // Strictly disallowed on all days except Wednesday for Week 3!
    }

    // 8. Strict user mandate for Block 1 Week 4: "امسح الـ task الموجودة في كلاس A وكلاس C في تنبيهات الغد بتاعة اختبار الـ Math"
    if (currentBlock === 1 && (currentWeek === 4 || effectiveWeek === 4)) {
      const fullText = (
        ((n as any).title || '') +
        ' ' +
        (n.note || '') +
        ' ' +
        (n.arabicNote || '') +
        ' ' +
        (n.subject || '')
      ).toLowerCase();
      const isMath = fullText.includes('math') || fullText.includes('رياضيات') || (n.subject && n.subject.toLowerCase().includes('math'));
      const isTestOrQuiz = fullText.includes('test') || fullText.includes('quiz') || fullText.includes('اختبار') || fullText.includes('كويز') || fullText.includes('امتحان') || fullText.includes('تقييم');
      if (isMath && isTestOrQuiz) {
        return true; // Strictly disallowed in Tomorrow for all classes in Block 1 Week 4!
      }
    }

    // 9. Strict user mandate for Block 1: "وما تنزلهاليش في التومورو" - No French in Tomorrow for 2B Week 4!
    if (currentBlock === 1 && (currentClass === 'G2B' || (n as any).classId === 'G2B') && (currentWeek === 4 || effectiveWeek === 4)) {
      const fullText = (
        ((n as any).title || '') +
        ' ' +
        (n.note || '') +
        ' ' +
        (n.arabicNote || '') +
        ' ' +
        (n.subject || '')
      ).toLowerCase();
      if (fullText.includes('french') || fullText.includes('فرنساوي') || fullText.includes('فرنسي') || fullText.includes('tache') || n.subject === 'French') {
        return true; // Strictly disallowed in Tomorrow!
      }
    }

    // =========================================================================
    // DEFAULT DISPLAY LOGIC FOR MANUAL / SPECIAL / GENERIC ITEMS
    // =========================================================================

    // User or admin manually added notes or special tn- notes must always be displayed (unless they violate the strict overrides above)
    if (n.isCustom || (n.id && (n.id.includes('manual') || n.id.includes('tomorrow-') || n.id.includes('note-') || n.id.includes('tn-') || n.id.includes('custom')))) {
      return false;
    }
    if (isFabricatedMathNote(n)) return true;

    // Filter out Block 1-2 legacy community notes / "مجتمع الصف الثاني"
    const lowerText = ((n.note || '') + ' ' + (n.arabicNote || '') + ' ' + (n.bagItem || '')).toLowerCase();
    if (
      (n.block || currentBlock) <= 2 &&
      (lowerText.includes('مجتمع الصف الثاني') ||
        lowerText.includes('مجتمع الصف الدراسي') ||
        lowerText.includes('مجتمع'))
    ) {
      return true;
    }

    // Week 3 general Sunday restriction
    if (currentBlock === 1 && currentWeek === 3 && tomorrowDay === 'Sunday') {
      const isQuiz = isQuizOrTest(n);
      const fullText = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      const isFrench = n.subject === 'French';
      const isSocialStudiesSubmission =
        n.subject === 'Social Studies' &&
        (currentClass === 'G2A' || currentClass === 'G2C') &&
        (fullText.includes('تسليم') || fullText.includes('submission') || fullText.includes('واجب'));
      const isScienceBookletSubmission =
        n.subject === 'Science' &&
        (fullText.includes('تسليم') || fullText.includes('submission') || fullText.includes('booklet') || fullText.includes('بوكلت') || fullText.includes('بوكليت'));
      const hasBagItem = !!n.bagItem;

      if (!isQuiz && !isFrench && !isSocialStudiesSubmission && !isScienceBookletSubmission && !hasBagItem) {
        return true; // Disallowed
      }
    }

    if (isQuizOrTest(n) || n.bagItem) return false;
    const lower = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase().trim();
    if (lower.includes('تسليم') || lower.includes('submission') || lower.includes('استلام') || lower.includes('شيت') || lower.includes('sheet')) return false;
    return lower.startsWith('hw:') || lower.startsWith('homework:') || lower.startsWith('واجب:');
  };

  // Support current week
  const effectiveWeek = currentWeek;

  // Synchronous initialization for deleted note IDs to prevent initial frame flickering
  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>(() => {
    const raw = getDeletedTomorrowNoteIdsSync();
    return raw.filter((id) => !OBSOLETE_DELETED_TOMORROW_IDS.has(id));
  });

  const getSemanticKey = (n: TomorrowSpecialNote): string => {
    const normSubject = (n.subject || '').trim().toLowerCase();
    const text = ((n.title || '') + ' ' + (n.arabicNote || '') + ' ' + (n.note || '')).toLowerCase().replace(/[🚨📝🎒🧪🔌]/g, '').trim();

    // 1. Social studies homework submission
    if (normSubject.includes('social') || normSubject.includes('دراسات')) {
      if (text.includes('واجب') || text.includes('تسليم') || text.includes('شيت') || text.includes('homework')) {
        return `social-hw-submission-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
      }
    }

    // 2. Science project, booklet submission, tools, or quiz
    if (normSubject.includes('science') || normSubject.includes('علوم') || normSubject.includes('ساينس')) {
      if (text.includes('project') || text.includes('مشروع') || n.id?.includes('science-G2')) {
        return `science-project-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
      }
      if (text.includes('quiz') || text.includes('كويز') || text.includes('test') || text.includes('اختبار') || n.id?.includes('quiz') || n.id?.includes('test')) {
        return `science-quiz-${n.targetDay}`;
      }
      if (text.includes('بوكلت') || text.includes('بوكليت') || text.includes('تسليم') || text.includes('تجميع') || n.id?.includes('hw-submit') || n.id?.includes('booklet')) {
        return `science-booklet-submission-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
      }
      if (text.includes('أدوات') || text.includes('tools') || text.includes('خيط') || text.includes('كروشيه') || n.id?.includes('materials') || n.id?.includes('tools') || n.id?.includes('supplies')) {
        return `science-tools-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
      }
    }

    // 3. French Dictée & Quiz
    if (normSubject.includes('french') || normSubject.includes('فرنش') || normSubject.includes('فرنسي')) {
      if (text.includes('dictée') || text.includes('dictee') || text.includes('إملاء') || n.id?.includes('dictee')) {
        return `french-dictee-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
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

    // 6. English dictation & Spelling Bee
    if (normSubject.includes('english') || normSubject.includes('إنجليزي') || normSubject.includes('انجليزي')) {
      if (text.includes('spelling') || text.includes('سبيلنج') || text.includes('تهجئة') || n.id?.includes('spelling')) {
        return `english-spellingbee-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
      }
      if (text.includes('dictation') || text.includes('إملاء') || text.includes('ديكتيشن')) {
        return `english-dictation-${n.targetDay}`;
      }
    }

    // 7. ICT supplies
    if (normSubject === 'ict' || normSubject.includes('تكنولوجيا')) {
      return `ict-supplies-${n.classId || currentClass || 'ALL'}-${n.targetDay}`;
    }

    // Default: group by subject and normalized first words
    const cleanWordSeq = text.replace(/[^a-z0-9\u0600-\u06FF]/gi, ' ').split(/\s+/).filter(Boolean).slice(0, 4).join('-');
    return `${normSubject}-${cleanWordSeq || n.id || 'note'}-${n.targetDay}`;
  };

  const handleDeleteTomorrowNote = (noteOrId: TomorrowSpecialNote | string) => {
    const note = typeof noteOrId === 'object' ? noteOrId : tomorrowNotes.find((n) => n.id === noteOrId);
    if (isFrozenPeriod(note?.block || currentBlock, note?.week || currentWeek)) {
      return;
    }
    const noteId = typeof noteOrId === 'string' ? noteOrId : noteOrId?.id;
    const semKey = note ? getSemanticKey(note) : '';
    const idsToDelete = [noteId, ...(note?.linkedIds || []), semKey].filter(Boolean) as string[];

    setDeletedNoteIds((prev) => Array.from(new Set([...prev, ...idsToDelete])));
    setTomorrowNotes((prev) =>
      prev.filter((n) => {
        if (noteId && n.id === noteId) return false;
        if (note?.linkedIds && n.id && note.linkedIds.includes(n.id)) return false;
        if (semKey && getSemanticKey(n) === semKey) return false;
        return true;
      })
    );

    idsToDelete.forEach((id) => {
      saveDeletedTomorrowNoteId(id).catch(() => {});
      onDeleteTomorrowNote?.(id);
    });
  };

  const [tomorrowNotes, setTomorrowNotes] = useState<TomorrowSpecialNote[]>(() => {
    const base =
      currentBlock === 3 && (currentWeek === 5 || effectiveWeek === 5)
        ? BLOCK3_WEEK5_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 3 && (currentWeek === 4 || effectiveWeek === 4)
        ? BLOCK3_WEEK4_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 3 && (currentWeek === 3 || effectiveWeek === 3)
        ? BLOCK3_WEEK3_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 3 && (currentWeek === 2 || effectiveWeek === 2)
        ? BLOCK3_WEEK2_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 3 && (currentWeek === 1 || effectiveWeek === 1)
        ? BLOCK3_WEEK1_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 7 || effectiveWeek === 7)
        ? BLOCK2_WEEK7_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 6 || effectiveWeek === 6)
        ? BLOCK2_WEEK6_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 5 || effectiveWeek === 5)
        ? BLOCK2_WEEK5_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 4 || effectiveWeek === 4)
        ? BLOCK2_WEEK4_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 3 || effectiveWeek === 3)
        ? BLOCK2_WEEK3_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 2 || effectiveWeek === 2)
        ? BLOCK2_WEEK2_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay
          )
        : currentBlock === 2 && (currentWeek === 1 || effectiveWeek === 1)
        ? BLOCK2_WEEK1_SPECIAL_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              (n.targetDay === tomorrowDay || (currentClass === 'G2B' && selectedDay === 'Monday' && n.targetDay === 'Monday'))
          )
        : currentBlock === 1 && (currentWeek === 5 || effectiveWeek === 5)
        ? WEEK5_SPECIAL_NOTES.filter(
            (n) => (n.classId === currentClass || (n.classId as any) === 'ALL') && n.targetDay === tomorrowDay
          )
        : currentBlock === 1 && (currentWeek === 4 || effectiveWeek === 4)
        ? WEEK4_SPECIAL_NOTES.filter(
            (n) => (n.classId === currentClass || (n.classId as any) === 'ALL') && n.targetDay === tomorrowDay
          )
        : currentBlock === 1 && (currentWeek === 3 || effectiveWeek === 3)
        ? WEEK3_SPECIAL_NOTES.filter(
            (n) => (n.classId === currentClass || (n.classId as any) === 'ALL') && n.targetDay === tomorrowDay
          )
        : currentBlock === 1 && (currentWeek === 2 || effectiveWeek === 2)
        ? WEEK2_SPECIAL_NOTES.filter(
            (n) => (n.classId === currentClass || (n.classId as any) === 'ALL') && n.targetDay === tomorrowDay
          )
        : currentBlock === 1 && (currentWeek === 1 || effectiveWeek === 1)
        ? SPECIAL_TEACHER_NOTES.filter(
            (n) =>
              (n.classId === currentClass || (n.classId as any) === 'ALL') &&
              n.targetDay === tomorrowDay &&
              (n.week === 1 || !n.week)
          )
        : [];

    return base.filter((n) => !isDisallowedTomorrowItem(n));
  });

  useEffect(() => {
    let isMounted = true;
    const loadNotes = async () => {
      try {

        const [deletedIds, notes] = await Promise.all([
          getDeletedTomorrowNoteIds(),
          getTomorrowNotesForDay(
            currentBlock,
            currentWeek,
            currentClass,
            tomorrowDay
          )
        ]);
        if (isMounted) {
          const sanitizedDeletedIds = deletedIds.filter((id) => !OBSOLETE_DELETED_TOMORROW_IDS.has(id));
          setDeletedNoteIds((prev) => Array.from(new Set([...prev, ...sanitizedDeletedIds])));
          setTomorrowNotes(notes.filter((n) => !isDisallowedTomorrowItem(n)));
        }
      } catch (err) {
        console.warn('Error loading tomorrow notes:', err);
      }
    };

    loadNotes();
    const unsubscribe = subscribeToTomorrowNotes(loadNotes);
    window.addEventListener('planner_force_refresh', loadNotes);
    return () => {
      isMounted = false;
      unsubscribe();
      window.removeEventListener('planner_force_refresh', loadNotes);
    };
  }, [currentBlock, currentWeek, currentClass, tomorrowDay]);

  const getNoteDisplayArabic = (n: TomorrowSpecialNote) => {
    if (!n) return '';
    const fullText = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
    
    // Force Science booklet/submission text (excluding Science Project) to strictly be "تسليم بوكليت الساينس"
    const isScienceProject = fullText.includes('project') || fullText.includes('مشروع');
    if (n.subject === 'Science' && !isScienceProject && (fullText.includes('بوكلت') || fullText.includes('بوكليت') || fullText.includes('booklet') || fullText.includes('submission') || fullText.includes('تسليم'))) {
      return 'تسليم بوكليت الساينس';
    }

    const isEnglish = n.subject === 'English' || fullText.includes('english');
    const isDictation = fullText.includes('dictation') || fullText.includes('ديكتيشن') || fullText.includes('إملاء');
    if (isEnglish && isDictation && (n.block || currentBlock) <= 2) {
      return 'ديكتيشن';
    }
    // Always respect user-edited or custom note text directly, cleaning out any appended English text
    let display = (n.arabicNote && n.arabicNote.trim()) ? n.arabicNote.trim() : (n.note && n.note.trim()) ? n.note.trim() : '';
    display = display.replace(/Required Materials:.*$/i, '').replace(/Required:.*$/i, '').replace(/\(Tools:.*$/i, '').trim();
    return display;
  };

  const getNoteDisplayBagItem = (n: TomorrowSpecialNote) => {
    if (!n) return '';
    const fullText = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
    
    // Force Science booklet bagItem (excluding Science Project) to be strictly "بوكليت الساينس"
    const isScienceProject = fullText.includes('project') || fullText.includes('مشروع');
    if (n.subject === 'Science' && !isScienceProject && (fullText.includes('بوكلت') || fullText.includes('بوكليت') || fullText.includes('booklet') || fullText.includes('submission') || fullText.includes('تسليم'))) {
      return 'بوكليت الساينس';
    }

    if (fullText.includes('dictation') || fullText.includes('ديكتيشن') || fullText.includes('إملاء')) {
      return '';
    }
    let item = n.bagItem || '';
    if (item.includes('Colored sheets') || item.includes('colored sheets') || item.includes('chrochet') || item.includes('crochet')) {
      if (item.includes('بوكليت') || item.includes('Booklet') || item.includes('Workbook') || item.includes('كتاب')) {
        return 'بوكليت الساينس، أدوات الساينس المطلوبة (ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وخيط كروشيه)';
      }
      return 'ورق ملون بألوان مختلفة، صمغ، ألوان خشبية، وخيط كروشيه';
    }
    if (item.includes('Workbook') || item.includes('Booklet')) {
      return item.replace(/Science Workbook \/ Booklet/gi, 'كتاب أو بوكليت الساينس')
                 .replace(/Booklet/gi, 'بوكليت')
                 .replace(/Workbook/gi, 'كتاب التمارين');
    }
    return item;
  };

  const getNoteBadgeInfo = (note: TomorrowSpecialNote) => {
    if (!note) {
      return {
        label: 'ملاحظات',
        badgeClass: 'bg-blue-100 text-blue-950 font-black',
        cardClass: 'bg-slate-50 border border-slate-200 shadow-2xs',
        subjectName: '',
        isAlert: false,
      };
    }
    
    const fullText = ((note.note || '') + ' ' + (note.arabicNote || '')).toLowerCase();

    // Science Project dedicated badge (before booklet/submission checks)
    if (note.subject === 'Science' && (fullText.includes('project') || fullText.includes('مشروع'))) {
      return {
        label: '🧪 مشروع الساينس (Project)',
        badgeClass: 'bg-teal-600 text-white font-black shadow-2xs px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px]',
        cardClass: 'bg-teal-50/70 border-2 border-teal-300 text-teal-950 font-bold shadow-2xs',
        subjectName: 'الساينس (Science)',
        isAlert: false,
      };
    }

    // Force Science booklet/booklet submissions to always be styled as regular, non-critical notes
    if (
      note.subject === 'Science' &&
      (fullText.includes('بوكلت') ||
        fullText.includes('بوكليت') ||
        fullText.includes('booklet') ||
        fullText.includes('submission'))
    ) {
      return {
        label: 'ملاحظات الساينس',
        badgeClass: 'bg-blue-100 text-blue-950 font-black border border-blue-200',
        cardClass: 'bg-slate-50 border border-slate-200 shadow-2xs',
        subjectName: 'الساينس (Science)',
        isAlert: false,
      };
    }

    const quiz = isQuizOrTest(note);
    const isDictation = fullText.includes('إملاء') || fullText.includes('dictation') || fullText.includes('ديكتيشن') || fullText.includes('تسميع');
    const isArabic = note.subject === 'Arabic' || fullText.includes('عربي') || fullText.includes('عربية');
    const isEnglish = note.subject === 'English' || fullText.includes('english');

    // Is it a homework submission task?
    const isSubmission =
      fullText.includes('تسليم') ||
      fullText.includes('submission') ||
      fullText.includes('استلام') ||
      fullText.includes('واجب') ||
      fullText.includes('homework') ||
      fullText.includes('hw:');

    // Arabic translation helper for subject names
    const getArabicSubjectName = (subj: string) => {
      const s = subj.toLowerCase();
      if (s.includes('science') || s.includes('ساينس') || s.includes('علوم')) return 'الساينس (Science)';
      if (s.includes('social') || s.includes('دراسات')) return 'الدراسات الاجتماعية';
      if (s.includes('math') || s.includes('رياضيات')) return 'الماث (Math)';
      if (s.includes('french') || s.includes('فرنش')) return 'اللغة الفرنسية';
      if (s.includes('arabic') || s.includes('عربي')) return 'اللغة العربية';
      if (s.includes('religion') || s.includes('دين')) return 'التربية الدينية';
      if (s.includes('ict') || s.includes('تكنولوجيا')) return 'ICT';
      if (s.includes('art') || s.includes('رسم')) return 'التربية الفنية';
      if (s.includes('music') || s.includes('موسيقى')) return 'الموسيقى';
      return subj;
    };

    const arabName = getArabicSubjectName(note.subject);

    if (isSubmission) {
      return {
        label: 'ملاحظات',
        badgeClass: 'bg-indigo-100 text-indigo-950 font-black shadow-2xs px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] border border-indigo-200',
        cardClass: 'bg-indigo-50/50 border border-indigo-200 text-indigo-950 font-bold shadow-2xs',
        subjectName: arabName,
        isAlert: false,
      };
    }

    if (quiz) {
      // User directive: Arabic dictation is strictly 'إملاء' (NO 'Dictation'), English dictation is 'Dictation' / 'ديكتيشن' / 'Spelling Bee'
      let label = '🚨 اختبار';
      if (isEnglish && (fullText.includes('spelling') || fullText.includes('bee') || fullText.includes('سبيلنج'))) {
        label = '🐝 مسابقة Spelling Bee (ديكتيشن)';
      } else if (isDictation) {
        label = isArabic ? '✍️ إملاء كشكول الطالب' : isEnglish ? '🚨 ديكتيشن' : '✍️ إملاء كشكول الطالب';
      } else if (note.subject === 'French') {
        label = '🇫🇷 كويز فرنسي';
      } else if (note.subject === 'Mathematics' || note.subject === 'Math') {
        label = '📐 اختبار رياضيات';
      } else if (fullText.includes('quiz') || fullText.includes('كويز')) {
        label = '🚨 كويز';
      }

      return {
        label,
        badgeClass: 'bg-rose-600 text-white font-black shadow-xs',
        cardClass: 'bg-rose-50 border-2 border-rose-500 text-rose-950 font-bold shadow-xs',
        subjectName: isEnglish && (fullText.includes('spelling') || fullText.includes('bee')) ? 'English (Spelling Bee)' : isEnglish ? 'English' : arabName,
        isAlert: true,
      };
    }

    if (note.subject === 'French') {
      return {
        label: 'Remarque',
        badgeClass: 'bg-purple-100 text-purple-950 font-black',
        cardClass: 'bg-purple-50/50 border border-purple-200/80 shadow-2xs',
        subjectName: 'French',
        isAlert: false,
      };
    }
    if (note.subject === 'Social Studies') {
      return {
        label: 'ملاحظات',
        badgeClass: 'bg-amber-100 text-amber-950 font-black border border-amber-300',
        cardClass: 'bg-amber-50/80 border-2 border-amber-300/90 shadow-2xs text-amber-950',
        subjectName: 'الدراسات الاجتماعية',
        isAlert: false,
      };
    }
    if (note.subject === 'Arabic') {
      return {
        label: 'ملاحظات',
        badgeClass: 'bg-emerald-100 text-emerald-950 font-black',
        cardClass: 'bg-emerald-50/40 border border-emerald-200/80 shadow-2xs',
        subjectName: 'اللغة العربية',
        isAlert: false,
      };
    }
    return {
      label: 'ملاحظات',
      badgeClass: 'bg-blue-100 text-blue-950 font-black',
      cardClass: 'bg-slate-50 border border-slate-200 shadow-2xs',
      subjectName: arabName,
      isAlert: false,
    };
  };

  // Automatically link and synchronize tests/quizzes/dictations and homework submissions from homework and classwork
  const linkedAlerts = useMemo<TomorrowSpecialNote[]>(() => {
    if (currentBlock === 2) return []; // Block 2 uses only dedicated Tomorrow notes! Never generate synthetic duplicate alerts!
    const alerts: TomorrowSpecialNote[] = [];
    const checkText = (txt: string) => {
      return /quiz|test|اختبار|امتحان|كويز|إملاء|dictation|تسميع|تقييم/.test((txt || '').toLowerCase());
    };

    const effectiveWeekForHw = currentWeek;

    // 1. Linked from Homework:
    homeworkList.forEach((h) => {
      if (h.id && String(h.id).startsWith('tomorrow-')) return;
      const cid = h.class_id || h.classId;
      if (cid !== currentClass && (cid as any) !== 'ALL') return;
      if (h.week && h.week !== effectiveWeekForHw) return;
      if ((h.block || 1) !== currentBlock) return;
      if (currentBlock === 2 && currentWeek === 5 && (h.subject === 'Arabic' || h.subject === 'French')) return;
      if (
        currentBlock === 2 &&
        h.subject !== 'English' &&
        h.subject !== 'Arabic' &&
        h.subject !== 'Social Studies'
      ) return;
      if (currentBlock === 2 && h.subject === 'English') return; // Dedicated Tomorrow note handles Spelling Bee, avoiding duplicate linked-hw
      if (currentBlock === 3 && effectiveWeekForHw === 1 && h.subject === 'English' && tomorrowDay !== 'Tuesday') return;
      if (currentBlock === 3 && effectiveWeekForHw === 2 && h.subject === 'English' && h.dueDay !== tomorrowDay) return;
      if (currentBlock === 3 && effectiveWeekForHw === 5 && h.subject === 'English') return;

      const fullText = `${h.task} ${h.details || ''} ${h.subject}`;
      // STRICT: Only look at h.dueDay === tomorrowDay (never h.assignedDay === tomorrowDay!)
      const isForTomorrow = h.dueDay === tomorrowDay;
      const hwAlertId = `linked-hw-${h.id}`;
      const hwDueAlertId = `linked-hw-due-${h.id}`;
      if (deletedNoteIds.includes(hwAlertId) || deletedNoteIds.includes(hwDueAlertId)) return;

      const taskLower = (h.task || '').toLowerCase();
      const isPlainWorkbookHomework =
        taskLower.includes('homework') ||
        taskLower.includes('devoir') ||
        taskLower.includes('واجب') ||
        taskLower.includes('page ') ||
        taskLower.includes('pg.') ||
        taskLower.includes('p. ');
      const isDictationOrSpelling =
        fullText.toLowerCase().includes('dictation') ||
        fullText.includes('ديكتيشن') ||
        fullText.includes('إملاء') ||
        fullText.toLowerCase().includes('spelling');

      // A) Tests, quizzes, dictations (NEVER turn plain workbook homework like "Test your self" into a quiz alert!)
      if (
        isForTomorrow &&
        (!isPlainWorkbookHomework || isDictationOrSpelling) &&
        checkText(fullText)
      ) {
        if (currentBlock === 1) {
          if (currentWeek === 4 || effectiveWeekForHw === 4) {
            const lower = fullText.toLowerCase();
            if ((lower.includes('math') || lower.includes('رياضيات') || h.subject === 'Mathematics') && (lower.includes('test') || lower.includes('quiz') || lower.includes('اختبار') || lower.includes('كويز'))) {
              return;
            }
          }
          if (currentClass === 'G2B' && (h.subject === 'French' || fullText.toLowerCase().includes('french'))) {
            return;
          }
          if (selectedDay !== 'Wednesday') {
            const lower = fullText.toLowerCase();
            if (lower.includes('dictation') || lower.includes('ديكتيشن') || lower.includes('إملاء')) {
              return;
            }
          }
        }
        alerts.push({
          id: hwAlertId,
          classId: currentClass,
          targetDay: tomorrowDay,
          subject: h.subject,
          note: h.task,
          arabicNote: h.details ? `${h.task} (${h.details})` : h.task,
          bagItem: h.pages || undefined,
          isQuiz: true,
          categoryType: 'quiz',
          block: currentBlock,
          week: currentWeek,
          pdfUrl: h.pdfUrl,
        });
      }
      // B) Legacy Block 1-2 homework submission reminders (NEVER generate "تسليم هوم ورك" in Block 3+!)
      else if (currentBlock < 3 && h.dueDay === tomorrowDay && (h.subject === 'Social Studies' || h.subject === 'Science')) {
        const isSocial = h.subject === 'Social Studies';
        const isB2W2Social = isSocial && currentBlock === 2 && currentWeek === 2;
        if (isB2W2Social) {
          if ((currentClass === 'G2A' || currentClass === 'G2C') && selectedDay !== 'Saturday') return;
          if (currentClass === 'G2B' && selectedDay !== 'Sunday') return;
        }
        const socialTitle = h.task || (currentBlock === 1 ? 'Social Studies Grade 2 B1 Week 5 U1 Homework 5' : 'واجب الدراسات الاجتماعية');
        const socialArabic = h.details || (currentBlock === 1 ? 'Social Studies Grade 2 B1 Week 5 U1 Homework 5 (تسليم يوم الاثنين)' : h.task || 'واجب الدراسات الاجتماعية');
        const socialBagItem = h.pages || (currentBlock === 1 ? 'Social Studies Grade 2 B1 Week 5 U1 Homework 5' : 'شيت / كتاب الدراسات الاجتماعية');
        const defaultSocialPdf = isB2W2Social
          ? '/materials/SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf'
          : currentBlock === 1
          ? '/materials/Social Studies Grade 2 B1 Week 5 U1 Homework 5.pdf'
          : undefined;
        alerts.push({
          id: hwDueAlertId,
          classId: currentClass,
          targetDay: tomorrowDay,
          subject: h.subject,
          note: isSocial ? socialTitle : 'تسليم بوكلت الـ science',
          arabicNote: isSocial ? socialArabic : 'تسليم بوكلت الـ science',
          bagItem: isSocial ? socialBagItem : 'بوكليت الـ science',
          isQuiz: false,
          categoryType: 'note',
          block: currentBlock,
          week: currentWeek,
          pdfUrl: (currentBlock <= 2 && selectedDay === 'Thursday' && h.subject === 'Social Studies') ? undefined : (h.pdfUrl || defaultSocialPdf),
        });
      }
    });

    // 2. Linked from Classwork:
    // If any classwork on tomorrowDay mentions a genuine test/quiz/dictation
    classworkList.forEach((cw) => {
      if (cw.id && String(cw.id).startsWith('tomorrow-')) return;
      const cid = cw.class_id || cw.classId;
      if (cid !== currentClass && cid !== 'ALL') return;
      if (cw.day !== tomorrowDay) return;
      if (cw.week && cw.week !== currentWeek) return;
      if ((cw.block || 1) !== currentBlock) return;
      if (currentBlock === 2 && currentWeek === 5 && (cw.subject === 'Arabic' || cw.subject === 'French')) return;
      if (currentBlock === 2 && cw.subject !== 'English' && cw.subject !== 'Arabic') return;
      if (currentBlock === 2 && cw.subject === 'English') return; // Dedicated Tomorrow note handles Spelling Bee, avoiding duplicate linked-cw
      if (currentBlock === 3 && currentWeek === 5 && cw.subject === 'English') return;
      const cwAlertId = `linked-cw-${cw.id}`;
      if (deletedNoteIds.includes(cwAlertId)) return;

      const fullText = `${cw.title} ${cw.details || ''} ${cw.subject}`;
      // For Block 3+, Math "Test your self" alerts are driven exclusively by explicit Tomorrow notes (e.g. Wednesday only)
      const isMathTestYourSelf =
        (cw.subject === 'Mathematics' || cw.subject === 'Math') &&
        /test\s*your\s*self/i.test(fullText);
      if (currentBlock >= 3 && isMathTestYourSelf) return;

      if (checkText(fullText)) {
        if ((currentWeek === 4 || effectiveWeekForHw === 4) && selectedDay !== 'Wednesday') {
          const lower = fullText.toLowerCase();
          if (currentBlock === 1 && (lower.includes('dictation') || lower.includes('ديكتيشن') || lower.includes('إملاء'))) {
            return;
          }
        }
        alerts.push({
          id: cwAlertId,
          classId: currentClass,
          targetDay: tomorrowDay,
          subject: cw.subject,
          note: cw.title,
          arabicNote: cw.details ? `${cw.title} (${cw.details})` : cw.title,
          bagItem: cw.pages || undefined,
          isQuiz: true,
          categoryType: 'quiz',
          block: currentBlock,
          week: currentWeek,
        });
      }
    });

    return alerts;
  }, [homeworkList, classworkList, currentClass, selectedDay, tomorrowDay, currentWeek, currentBlock, deletedNoteIds]);

  // Merge tomorrowNotes with linkedAlerts without duplicates
  const mergedNotes = useMemo<TomorrowSpecialNote[]>(() => {
    const map = new Map<string, TomorrowSpecialNote>();
    let hasArabicDictation = false;

    const addOrMergeNote = (n: TomorrowSpecialNote, isHighPriority: boolean = false) => {
      if (isDisallowedTomorrowItem(n)) return;
      const semKey = getSemanticKey(n);
      const subDayKey = `${(n.subject || '').trim().toLowerCase()}-${n.targetDay}`;

      // Check if this note, its IDs, or its semantic key is deleted
      const noteIds = [n.id, ...(n.linkedIds || [])].filter(Boolean) as string[];
      const isCustomOrExplicit =
        n.isCustom ||
        (n as any).isAdminModified ||
        (n as any).source === 'user' ||
        (n as any).source === 'admin' ||
        n.id?.startsWith('custom-') ||
        n.id?.startsWith('tomorrow-') ||
        n.id?.startsWith('tn-');

      // If the note was explicitly deleted by its exact ID
      if (noteIds.some((id) => deletedNoteIds.includes(id))) {
        return;
      }
      // If deleted by semantic key (only block semantic keys for default uncustomized items)
      if (!isCustomOrExplicit && (deletedNoteIds.includes(semKey) || deletedNoteIds.includes(subDayKey))) {
        return;
      }

      const isArabic = n.subject === 'Arabic';
      const text = ((n.note || '') + ' ' + (n.arabicNote || '')).toLowerCase();
      const isDictation = text.includes('إملاء') || text.includes('dictation') || text.includes('تسميع');
      if (isArabic && isDictation) {
        if (hasArabicDictation && !map.has(subDayKey)) return; // Strict rule: dictation is ONE task per day
        hasArabicDictation = true;
      }

      // Strict rule: For Math Test in Week 3, user mandate: ONLY write "Test" and never display sheet
      if (semKey.startsWith('math-test-') && currentBlock === 1 && currentWeek === 3) {
        n.title = 'Test';
        n.note = 'Test';
        n.arabicNote = 'Test';
        n.bagItem = undefined;
        n.pdfUrl = undefined;
      }

      // Strict rule: For French Quiz, user mandate: ONLY once before the session, no clutter
      if (semKey.startsWith('french-quiz-') && currentBlock === 1 && currentWeek === 3) {
        n.title = 'Quiz';
        n.note = 'Quiz';
        n.arabicNote = 'كويز فرنش (Quiz)';
        n.bagItem = undefined;
        n.pdfUrl = undefined;
      }

      const isSocialOnThursday = currentBlock <= 2 && selectedDay === 'Thursday' && n.subject === 'Social Studies';
      if (isSocialOnThursday) {
        n.pdfUrl = undefined;
      }

      if (map.has(subDayKey)) {
        const existing = map.get(subDayKey)!;
        // Merge them cleanly without duplicating:
        const merged: TomorrowSpecialNote = {
          ...existing,
          ...(isHighPriority ? n : {}),
          id: (isHighPriority && n.id) ? n.id : existing.id || n.id,
          pdfUrl: (semKey.startsWith('math-test-') || isSocialOnThursday) ? undefined : (n.pdfUrl || existing.pdfUrl),
          bagItem: semKey.startsWith('math-test-') ? undefined : (existing.bagItem || n.bagItem),
          linkUrl: existing.linkUrl || n.linkUrl,
          linkTitle: existing.linkTitle || n.linkTitle,
          arabicNote: isHighPriority && n.arabicNote ? n.arabicNote : (existing.arabicNote || n.arabicNote),
          note: isHighPriority && n.note ? n.note : (existing.note || n.note),
          title: isHighPriority && n.title ? n.title : (existing.title || n.title),
          linkedIds: Array.from(new Set([...(existing.linkedIds || []), ...(n.linkedIds || []), existing.id, n.id].filter(Boolean) as string[])),
        };
        map.set(subDayKey, merged);
      } else {
        map.set(subDayKey, {
          ...n,
          pdfUrl: isSocialOnThursday ? undefined : n.pdfUrl,
          linkedIds: n.id ? [n.id] : [],
        });
      }
    };

    // Explicit guaranteed injection for Social Studies in Block 2 Week 1 & Block 1 Week 5:
    // Class A and Class C on Saturday (preparing for Sunday), and Class B on Sunday (preparing for Monday):
    if ((currentBlock === 2 && currentWeek === 1) || (currentBlock === 1 && currentWeek === 5)) {
      if ((currentClass === 'G2A' || currentClass === 'G2C') && selectedDay === 'Saturday') {
        addOrMergeNote({
          id: `tn-b2-w1-social-sheet-${currentClass}-Sunday`,
          classId: currentClass,
          targetDay: 'Sunday',
          subject: 'Social Studies',
          period: currentClass === 'G2A' ? 2 : 7,
          title: '🌍 شيت واجب الدراسات الاجتماعية - الاتجاهات الأصلية',
          note: 'درس: الاتجاهات الأصلية ووردة البوصلة',
          arabicNote: 'تذكير واجب الدراسات الاجتماعية: حل شيت الواجب المرفق (الاتجاهات الأصلية ووردة البوصلة) وإحضاره للتسليم في الحصة غداً الأحد.',
          bagItem: 'شيت واجب الدراسات الاجتماعية',
          isQuiz: false,
          categoryType: 'note',
          block: currentBlock,
          week: currentWeek,
          pdfUrl: '/materials/SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf',
        }, true);
      } else if (currentClass === 'G2B' && selectedDay === 'Sunday') {
        addOrMergeNote({
          id: 'tn-b2-w1-social-sheet-G2B-Monday',
          classId: 'G2B',
          targetDay: 'Monday',
          subject: 'Social Studies',
          period: 1,
          title: '🌍 شيت واجب الدراسات الاجتماعية - الاتجاهات الأصلية',
          note: 'درس: الاتجاهات الأصلية ووردة البوصلة',
          arabicNote: 'تذكير واجب الدراسات الاجتماعية: حل شيت الواجب المرفق (الاتجاهات الأصلية ووردة البوصلة) وإحضاره للتسليم في الحصة الأولى غداً الإثنين.',
          bagItem: 'شيت واجب الدراسات الاجتماعية',
          isQuiz: false,
          categoryType: 'note',
          block: currentBlock,
          week: currentWeek,
          pdfUrl: '/materials/SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf',
        }, true);
      }
    }

    // Explicit guaranteed injection for Social Studies in Block 2 Week 2:
    // User mandate: "اعمل إرفاق للشيت ده في كل التاسكات بتاعة السوشيال بتاعة الهوم ورك والتمورو فقط، ما تعملش في الكلاس ورك."
    if (currentBlock === 2 && currentWeek === 2) {
      if ((currentClass === 'G2A' || currentClass === 'G2C') && selectedDay === 'Saturday') {
        addOrMergeNote({
          id: `tn-b2-w2-social-sheet-${currentClass}-Sunday`,
          classId: currentClass,
          targetDay: 'Sunday',
          subject: 'Social Studies',
          period: currentClass === 'G2A' ? 2 : 7,
          title: '🌍 شيت واجب الدراسات الاجتماعية - الاتجاهات الأصلية',
          note: 'درس: الاتجاهات الأصلية ووردة البوصلة',
          arabicNote: 'تذكير واجب الدراسات الاجتماعية: حل شيت الواجب المرفق SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf (الاتجاهات الأصلية ووردة البوصلة) وإحضاره للتسليم في الحصة غداً الأحد.',
          bagItem: 'شيت واجب الدراسات الاجتماعية',
          isQuiz: false,
          categoryType: 'note',
          block: 2,
          week: 2,
          pdfUrl: '/materials/SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf',
        }, true);
      } else if (currentClass === 'G2B' && selectedDay === 'Sunday') {
        addOrMergeNote({
          id: 'tn-b2-w2-social-sheet-G2B-Monday',
          classId: 'G2B',
          targetDay: 'Monday',
          subject: 'Social Studies',
          period: 1,
          title: '🌍 شيت واجب الدراسات الاجتماعية - الاتجاهات الأصلية',
          note: 'درس: الاتجاهات الأصلية ووردة البوصلة',
          arabicNote: 'تذكير واجب الدراسات الاجتماعية: حل شيت الواجب المرفق SocialStudies-Grade2-B2-W1-U2-HomeWork1 - Extra- (Minia).pdf (الاتجاهات الأصلية ووردة البوصلة) وإحضاره للتسليم في الحصة الأولى غداً الإثنين.',
          bagItem: 'شيت واجب الدراسات الاجتماعية',
          isQuiz: false,
          categoryType: 'note',
          block: 2,
          week: 2,
        }, true);
      }
    }

    // Automatically inject French Quiz warning (ONLY for Block 1 - Week 3, exactly 1 day before the session per class)
    if (currentBlock === 1 && currentWeek === 3) {
      let injectFrenchQuiz = false;
      if (currentClass === 'G2A' && tomorrowDay === 'Wednesday') injectFrenchQuiz = true;
      if (currentClass === 'G2B' && tomorrowDay === 'Monday' && selectedDay !== 'Saturday') injectFrenchQuiz = true;
      if (currentClass === 'G2C' && tomorrowDay === 'Tuesday') injectFrenchQuiz = true;

      if (injectFrenchQuiz) {
        const fQuizId = `french-quiz-${currentClass}-${tomorrowDay}`;
        addOrMergeNote({
          id: fQuizId,
          classId: currentClass,
          targetDay: tomorrowDay,
          subject: 'French',
          title: 'Quiz',
          note: 'Quiz',
          arabicNote: 'كويز فرنش (Quiz)',
          isQuiz: true,
          categoryType: 'quiz',
          block: 1,
          week: 3,
        });
      }

      // Automatically inject Monday English Dictation alert ONLY for G2A in Week 3
      if (tomorrowDay === 'Monday' && currentClass === 'G2A' && selectedDay !== 'Saturday') {
        const engDictationId = `eng-dictation-${currentClass}-${tomorrowDay}`;
        addOrMergeNote({
          id: engDictationId,
          classId: currentClass,
          targetDay: tomorrowDay,
          subject: 'English',
          note: 'Dictation',
          arabicNote: 'ديكتيشن',
          isQuiz: true,
          categoryType: 'quiz',
          block: 1,
          week: 3,
        }, true);
      }

      // Saturday / Sunday explicit Science tasks injection (Week 3 ONLY)
      if (selectedDay === 'Saturday' || tomorrowDay === 'Sunday') {
        if (currentClass === 'G2B') {
          // G2B: Science tools required
          addOrMergeNote({
            id: `tn-science-w3-G2B-Sat-materials`,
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
            week: 3,
          }, true);

          // G2B: Science booklet submission
          addOrMergeNote({
            id: `tn-science-w3-G2B-Sat-booklet`,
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
            week: 3,
          }, true);
        }

        if (currentClass === 'G2A') {
          // G2A: Science booklet submission
          addOrMergeNote({
            id: `tn-science-w3-G2A-Sat-booklet`,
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
            week: 3,
          }, true);
        }

        if (currentClass === 'G2C') {
          // G2C: Science tools required
          addOrMergeNote({
            id: `tn-science-w3-G2C-Sat-materials`,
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
            week: 3,
          }, true);
        }
      }

      // Wednesday / Thursday explicit Science tools injection for G2A (Week 3 ONLY)
      if (tomorrowDay === 'Thursday' && currentClass === 'G2A') {
        const sciId = 'tn-science-w3-G2A-Wed-materials';
        if (!deletedNoteIds.includes(sciId)) {
          addOrMergeNote({
            id: sciId,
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
          }, true);
        }
      }
    }

    // Process linked alerts first
    linkedAlerts.forEach((la) => {
      addOrMergeNote(la, false);
    });

    // Custom or stored notes take precedence and enrich
    tomorrowNotes.forEach((n) => {
      addOrMergeNote(n, true);
    });

    const result = Array.from(map.values()).filter((n) => !isDisallowedTomorrowItem(n));
    // Final strict deduplication by semantic key to guarantee NO duplicates ever appear
    const uniqueMap = new Map<string, TomorrowSpecialNote>();
    result.forEach((item) => {
      const key = getSemanticKey(item);
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });
    return Array.from(uniqueMap.values());
  }, [tomorrowNotes, linkedAlerts, deletedNoteIds, tomorrowDay, currentClass, currentBlock, currentWeek]);

  // Prioritize quizzes and tests to appear first in the notes list
  const sortedNotes = useMemo(() => {
    return [...mergedNotes].sort((a, b) => {
      const aQuiz = isQuizOrTest(a) ? 1 : 0;
      const bQuiz = isQuizOrTest(b) ? 1 : 0;
      return bQuiz - aQuiz;
    });
  }, [mergedNotes]);

  if (selectedDay === 'Thursday') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-2xs text-center space-y-3">
        <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto border border-indigo-100">
          <BookOpen className="w-6 h-6 text-indigo-600" />
        </div>
        <p className="text-sm font-black text-slate-800">يوم الجمعة إجازة رسمية ولا توجد حصص أو مهام مطلوبة للغد</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* First: 2x4 Grid of Subject Blocks (8 periods) - جدول حصص الغد أولاً */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100">
          <span className="text-sm font-black text-slate-900">
            جدول حصص الغد — يوم {ARABIC_DAY_NAMES[tomorrowDay]} ({tomorrowDay})
          </span>
          <span className="text-xs text-indigo-900 font-bold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
            {currentClass} • 8 حصص
          </span>
        </div>

        {targetPeriods.length === 0 ? (
          <div className="p-6 text-center text-slate-400">
            <BookOpen className="w-6 h-6 mx-auto mb-1 text-slate-300" />
            <p className="text-xs font-bold">لا توجد حصص مسجلة ليوم {ARABIC_DAY_NAMES[tomorrowDay]}</p>
          </div>
        ) : (
          /* 2x4 Grid: 4 columns on desktop/tablet, 2 columns on mobile, exactly 8 blocks */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {targetPeriods.map((slot) => {
              const meta = SUBJECT_METADATA[slot.subject];
              return (
                <div
                  key={slot.period}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-center shadow-2xs transition-all ${
                    meta?.badgeBg || 'bg-slate-100 text-slate-900 border-slate-300'
                  }`}
                >
                  <SubjectIcon subject={slot.subject} className="w-4 h-4 shrink-0" />
                  <span className="font-black text-xs sm:text-sm truncate">
                    {slot.subject}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Second: Block for Notes Underneath (ملاحظات وتحذيرات حصص الغد - كويزات واختبارات باللون الأحمر) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2 text-amber-950 font-black text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>الملاحظات والإنذارات ليوم {ARABIC_DAY_NAMES[tomorrowDay]} ({tomorrowDay})</span>
          </div>
          {isAdminEditMode && isFrozenPeriod(currentBlock, currentWeek) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-300 text-[11px] font-black rounded-lg">
              🔒 Block {currentBlock} W{currentWeek} مجمد للقراءة فقط
            </span>
          )}
          {isAdminEditMode && !isFrozenPeriod(currentBlock, currentWeek) && onAddTomorrowNote && (
            <button
              onClick={() => onAddTomorrowNote({ targetDay: tomorrowDay })}
              className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-lg transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-3 h-3 text-emerald-100" />
              <span>كتابة ملاحظة</span>
            </button>
          )}
        </div>

        {sortedNotes.length === 0 ? (
          <div className="py-4 px-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
            <p className="text-xs text-slate-400 font-semibold">
              لا توجد ملاحظات خاصة مسجلة ليوم {ARABIC_DAY_NAMES[tomorrowDay]} في الخطة الأسبوعية
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {sortedNotes.map((note, idx) => {
              const badgeInfo = getNoteBadgeInfo(note);
              return (
                <div
                  key={note.id || `${note.subject}-${note.targetDay}-${idx}`}
                  className={`rounded-2xl p-3.5 sm:p-4 transition-all space-y-2 text-xs ${badgeInfo.cardClass}`}
                >
                  {/* Top row: Badge on one side + Admin actions on the other */}
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-black shadow-2xs ${badgeInfo.badgeClass}`}>
                      {badgeInfo.label} • {badgeInfo.subjectName}
                    </span>
                    {isAdminEditMode && !isFrozenPeriod(currentBlock, currentWeek) && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => onEditTomorrowNote?.(note)}
                          className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 rounded-md transition-colors cursor-pointer"
                          title="تعديل الملاحظة"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            handleDeleteTomorrowNote(note);
                          }}
                          className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-md transition-colors cursor-pointer"
                          title="حذف الملاحظة"
                        >
                          <Trash className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Task text goes below the badge, extending across the entire card width */}
                  <div className="w-full pt-0.5">
                    <p className={`leading-relaxed text-xs sm:text-sm text-slate-950 ${badgeInfo.isAlert ? 'font-black text-rose-950' : 'font-bold'}`}>
                      {getNoteDisplayArabic(note)}
                    </p>
                  </div>
                  {getNoteDisplayBagItem(note) &&
                    !(
                      ((note.note || '') + ' ' + (note.arabicNote || '')).toLowerCase().includes('إملاء') ||
                      ((note.note || '') + ' ' + (note.arabicNote || '')).toLowerCase().includes('dictation')
                    ) && (
                    <div className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg inline-block ${
                      badgeInfo.isAlert
                        ? 'text-rose-900 bg-white border border-rose-200'
                        : 'text-amber-950 bg-white border border-amber-200/90'
                    }`}>
                      الأدوات المطلوبة: {getNoteDisplayBagItem(note)}
                    </div>
                  )}
                  {note.linkUrl && (
                    <div className="pt-1 flex">
                      <a
                        href={note.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black bg-blue-50 text-blue-950 border border-blue-200 hover:bg-blue-100 transition-colors shadow-2xs"
                      >
                        <ExternalLink className="w-3 h-3 text-blue-700" />
                        <span>{note.linkTitle || 'رابط مرفق 🔗'}</span>
                      </a>
                    </div>
                  )}
                  {(() => {
                    if (!note.pdfUrl) return null;
                    return (
                      <div className="pt-2">
                        <AttachmentPdfCard
                          pdfUrl={note.pdfUrl}
                          subject={note.subject}
                          label="مرفق الشيت / الاختبار 📄"
                        />
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
