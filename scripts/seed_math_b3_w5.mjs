import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W5-_Minia____a8331e84.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 5;

const MATH_PERIODS = {
  G2A: { Sunday: 3, Monday: 8, Tuesday: 3, Wednesday: 1, Thursday: 2 },
  G2B: { Sunday: 2, Monday: 3, Tuesday: 1, Wednesday: 5, Thursday: 6 },
  G2C: { Sunday: 1, Monday: 8, Tuesday: 3, Wednesday: 7, Thursday: 6 },
};

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'Test your self (Unit 11)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 11: Addition and subtraction 2 — Test your self. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'Solving problems (Unit 12)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2s — Solving problems. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'Test your self (Unit 12)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2 — Test your self. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'Revision (Unit 12)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2 — Revision. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'Solving problems 3 (Unit 13)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 13: Solving problems 3. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'Page 30, 31',
    task: 'Math Homework — Page 30, 31 📝',
    details: 'Unit 12: Addition and subtraction 2 — Solve Page 30, 31 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
];

async function main() {
  console.log('Starting Mathematics Block 3 Week 5 seeding with Math Website / Sheet link...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const cls of CLASSES) {
    for (const lesson of LESSONS) {
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-${lesson.dayKey}-math`,
        classId: cls,
        class_id: cls,
        day: lesson.day,
        period: MATH_PERIODS[cls][lesson.day],
        subject: 'Mathematics',
        title: lesson.title,
        details: lesson.details,
        pages: lesson.pages,
        completed: false,
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        pdf_url: WEEKLY_PLAN_PDF_URL,
      });
    }

    for (const hw of HOMEWORK_DAYS) {
      newHomework.push({
        id: `hw-b3-w5-${cls.toLowerCase()}-${hw.dayKey}-math`,
        classId: cls,
        class_id: cls,
        assignedDay: hw.assignedDay,
        assigned_day: hw.assignedDay,
        dueDay: hw.dueDay,
        due_day: hw.dueDay,
        subject: 'Mathematics',
        task: hw.task,
        title: hw.task,
        pages: hw.pages,
        details: hw.details,
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        pdf_url: WEEKLY_PLAN_PDF_URL,
      });
    }

    // 1. Saturday reminder (targetDay: Sunday) for Sunday Math Test (Test your self - Unit 11)
    newTomorrowNotes.push({
      id: `tn-b3-w5-math-test-${cls}-Saturday`,
      classId: cls,
      class_id: cls,
      targetDay: 'Sunday',
      subject: 'Mathematics',
      period: MATH_PERIODS[cls].Sunday,
      title: '🚨 اختبار رياضيات غداً (Math Test: Test your self - Unit 11)',
      note: 'Math Test (Test your self) — Unit 11 (Maths-Grade2-B3-All-Sheet3 – Main)',
      arabicNote: `تذكير هام: اختبار / كويز ماث (Test your self - Unit 11) غداً الأحد (الحصة ${MATH_PERIODS[cls].Sunday}). يرجى مراجعة الوحدة الحادية عشرة والاستعداد الجيد عبر شيت الرياضيات (Maths-Grade2-B3-All-Sheet3 – Main).`,
      bagItem: 'Math Sheet & Pencils',
      isQuiz: true,
      categoryType: 'quiz',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      linkTitle: 'Maths-Grade2-B3-All-Sheet3 – Main (Website/Sheet) 🔗',
    });

    // 2. Monday reminder (targetDay: Tuesday) for Tuesday Math Test (Test your self - Unit 12)
    newTomorrowNotes.push({
      id: `tn-b3-w5-math-test-${cls}-Monday`,
      classId: cls,
      class_id: cls,
      targetDay: 'Tuesday',
      subject: 'Mathematics',
      period: MATH_PERIODS[cls].Tuesday,
      title: '🚨 اختبار رياضيات غداً (Math Test: Test your self - Unit 12)',
      note: 'Math Test (Test your self) — Unit 12 (Maths-Grade2-B3-All-Sheet3 – Main)',
      arabicNote: `تذكير هام: اختبار / كويز ماث (Test your self - Unit 12) غداً الثلاثاء (الحصة ${MATH_PERIODS[cls].Tuesday}). يرجى مراجعة الوحدة الثانية عشرة والاستعداد الجيد عبر شيت الرياضيات (Maths-Grade2-B3-All-Sheet3 – Main).`,
      bagItem: 'Math Sheet & Pencils',
      isQuiz: true,
      categoryType: 'quiz',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      linkTitle: 'Maths-Grade2-B3-All-Sheet3 – Main (Website/Sheet) 🔗',
    });
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newHomework,
    ];
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newHomework,
    ];
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Mathematics')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w5-math`,
      title: 'Math Weekly Plan W5 B3',
      subject: 'Mathematics',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'Mathematics')
    );
    filtered.push(newMaterialItem);
    if (Array.isArray(materials)) {
      fs.writeFileSync(MATERIALS_PATH, JSON.stringify(filtered, null, 2), 'utf8');
    } else {
      materials.materials = filtered;
      fs.writeFileSync(MATERIALS_PATH, JSON.stringify(materials, null, 2), 'utf8');
    }
    console.log('Updated materials.json');
  }

  // 4. Sync with Supabase
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics');

  const allCw = newClasswork.map((c) => ({
    id: c.id,
    class_id: c.class_id || c.classId,
    day: c.day,
    period: Number(c.period) || 1,
    subject: c.subject,
    title: c.title,
    details: c.details || null,
    pages: c.pages || null,
    completed: false,
    block: BLOCK,
    week: WEEK,
  }));

  for (let i = 0; i < allCw.length; i += 50) {
    const { error } = await sb.from('classwork').upsert(allCw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase CW upsert error:', error);
  }

  const allHw = newHomework.map((h) => ({
    id: h.id,
    class_id: h.class_id || h.classId,
    assigned_day: h.assignedDay,
    due_day: h.dueDay,
    subject: h.subject,
    task: h.task,
    details: h.details ? `${h.details} ||PDF_URL:${h.pdfUrl}` : null,
    pages: h.pages || null,
    completed: false,
    priority: h.priority || 'normal',
    block: BLOCK,
    week: WEEK,
    is_link_task: false,
    link_url: h.pdfUrl || null,
  }));

  for (let i = 0; i < allHw.length; i += 50) {
    const { error } = await sb.from('homework').upsert(allHw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase HW upsert error:', error);
  }

  // Also upsert tomorrow notes as classwork entries in Supabase
  for (const note of newTomorrowNotes) {
    const targetClasses = [note.classId];
    for (const classId of targetClasses) {
      const rowId = `tomorrow-cw-${note.id}-${classId}`;
      const row = {
        id: rowId,
        class_id: classId,
        day: note.targetDay,
        period: Number(note.period) || 1,
        subject: note.subject,
        title: note.note || '',
        details: note.arabicNote || note.note || '',
        pages: note.bagItem || null,
        completed: false,
        block: BLOCK,
        week: WEEK,
        link_url: note.linkUrl || null,
        link_title: note.linkTitle || null,
      };
      await sb.from('classwork').upsert(row, { onConflict: 'id' });
    }
  }

  console.log('Successfully seeded and synced Mathematics Block 3 Week 5 with Math website/sheet links!');
}

main().catch(console.error);
