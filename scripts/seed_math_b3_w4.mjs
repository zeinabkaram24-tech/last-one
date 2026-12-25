import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W4-_Minia____148effe6.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 4;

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
    title: 'Kilograms and grams',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2s — Kilograms and grams. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'Units of time',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2 — Units of time. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'Test your self (Unit 12)',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 12: Addition and subtraction 2 — Test your self. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'Solving problems',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details: 'Unit 13: Solving problems 3 — Solving problems. Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'Page 22, 23',
    task: 'Math Homework — Page 22, 23 (Test your self) 📝',
    details: 'Unit 11: Addition and subtraction 2 — Solve Page 22, 23 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'Page 25, 26',
    task: 'Math Homework — Page 25, 26 (Units of time) 📝',
    details: 'Unit 12: Addition and subtraction 2 — Solve Page 25, 26 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'thu',
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    pages: 'Page 27, 28',
    task: 'Math Homework — Page 27, 28 (Solving problems) 📝',
    details: 'Unit 13: Solving problems 3 — Solve Page 27, 28 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
];

async function main() {
  console.log('Starting Mathematics Block 3 Week 4 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const cls of CLASSES) {
    for (const lesson of LESSONS) {
      newClasswork.push({
        id: `cw-b3-w4-${cls.toLowerCase()}-${lesson.dayKey}-math`,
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
      });
    }

    for (const hw of HOMEWORK_DAYS) {
      newHomework.push({
        id: `hw-b3-w4-${cls.toLowerCase()}-${hw.dayKey}-math`,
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
        priority: hw.dayKey === 'sun' ? 'urgent' : 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        pdf_url: WEEKLY_PLAN_PDF_URL,
      });
    }

    // Tuesday reminder for Wednesday Math Test (Test your self - Unit 12)
    newTomorrowNotes.push({
      id: `tn-b3-w4-math-test-${cls}-Tuesday`,
      classId: cls,
      class_id: cls,
      targetDay: 'Wednesday',
      subject: 'Mathematics',
      period: MATH_PERIODS[cls].Wednesday,
      title: '🚨 اختبار رياضيات غداً (Math Test: Test your self - Unit 12)',
      note: 'Math Test (Test your self) — Unit 12 (Maths-Grade2-B3-All-Sheet3 – Main)',
      arabicNote: `تذكير هام: اختبار / كويز ماث (Test your self - Unit 12) غداً الأربعاء (الحصة ${MATH_PERIODS[cls].Wednesday}). يرجى مراجعة الوحدة الثانية عشرة والاستعداد الجيد.`,
      bagItem: 'Math Sheet & Pencils',
      isQuiz: true,
      categoryType: 'quiz',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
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
      id: `mat-b3-w4-math`,
      title: 'Mathematics Weekly Plan W4 B3',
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

  // Update planner_settings tomorrow_special_notes
  const { data: existingSetting } = await sb
    .from('planner_settings')
    .select('value')
    .eq('key', 'tomorrow_special_notes')
    .maybeSingle();

  let existingNotes = [];
  if (existingSetting && existingSetting.value) {
    try {
      const parsed = JSON.parse(existingSetting.value);
      if (Array.isArray(parsed)) {
        existingNotes = parsed.filter((n) => !(Number(n.block) === BLOCK && Number(n.week) === WEEK && n.subject === 'Mathematics'));
      }
    } catch {}
  }

  const mergedNotes = [...existingNotes, ...newTomorrowNotes];
  const { error: tnErr } = await sb.from('planner_settings').upsert(
    {
      key: 'tomorrow_special_notes',
      value: JSON.stringify(mergedNotes),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );
  if (tnErr) console.error('Supabase TN upsert error:', tnErr);

  console.log('Successfully seeded and synced Mathematics Block 3 Week 4!');
}

main().catch(console.error);
