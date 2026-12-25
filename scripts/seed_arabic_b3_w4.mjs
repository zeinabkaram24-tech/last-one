import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Arabic_-_B3_-_W4-_Minia____0e2c15ff.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 4;

const ARABIC_PERIODS = {
  G2A: { Sunday: 7, Monday: 1, Tuesday: 8, Wednesday: 6, Thursday: 5 },
  G2B: { Sunday: 4, Monday: 8, Tuesday: 4, Wednesday: 4, Thursday: 8 },
  G2C: { Sunday: 6, Monday: 1, Tuesday: 7, Wednesday: 6, Thursday: 7 },
};

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'قراءة درس ( مهن و أعمال )',
    pages: 'أوراق عمل الوحدة الرابعة ص 43',
    details: 'الوحدة الرابعة (الأعمال والمهن) — قراءة درس (مهن و أعمال) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'مناقشة لغوية + نفي الجملة الاسمية والفعلية',
    pages: 'فيديو تعليمي + أوراق عمل الوحدة الرابعة ص 44+46+47',
    details: 'الوحدة الرابعة (الأعمال والمهن) — مناقشة لغوية + نفي الجملة الاسمية والفعلية (فيديو تعليمي + أوراق عمل ص 44+46+47) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'نشاط تطبيقي',
    pages: 'أوراق العمل',
    details: 'الوحدة الرابعة (الأعمال والمهن) — نشاط تطبيقي (أوراق العمل) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'الألف المقصورة',
    pages: 'أوراق عمل الوحدة الرابعة ص 48',
    details: 'الوحدة الرابعة (الأعمال والمهن) — الألف المقصورة (أوراق عمل ص 48) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'نشاط كتابة',
    pages: 'أوراق عمل الوحدة الرابعة ص 49',
    details: 'الوحدة الرابعة (الأعمال والمهن) — نشاط كتابة (أوراق عمل ص 49) • المعلمة: أ/ إيمان مصطفى',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'ص 14',
    task: 'لغة عربية: كراسة التكليفات المنزلية ص 14 📝',
    details: 'الوحدة الرابعة (الأعمال والمهن) — حل تدريبات كراسة التكليفات المنزلية ص 14.',
  },
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'ص 15',
    task: 'لغة عربية: كراسة التكليفات المنزلية ص 15 📝',
    details: 'الوحدة الرابعة (الأعمال والمهن) — حل تدريبات كراسة التكليفات المنزلية ص 15.',
  },
];

async function main() {
  console.log('Starting Arabic Block 3 Week 4 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const cls of CLASSES) {
    for (const lesson of LESSONS) {
      newClasswork.push({
        id: `cw-b3-w4-${cls.toLowerCase()}-${lesson.dayKey}-arabic`,
        classId: cls,
        class_id: cls,
        day: lesson.day,
        period: ARABIC_PERIODS[cls][lesson.day],
        subject: 'Arabic',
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
        id: `hw-b3-w4-${cls.toLowerCase()}-${hw.dayKey}-arabic`,
        classId: cls,
        class_id: cls,
        assignedDay: hw.assignedDay,
        assigned_day: hw.assignedDay,
        dueDay: hw.dueDay,
        due_day: hw.dueDay,
        subject: 'Arabic',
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
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && (x.subject === 'Arabic' || x.subject === 'لغة عربية'))),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && (x.subject === 'Arabic' || x.subject === 'لغة عربية'))),
      ...newHomework,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && (x.subject === 'Arabic' || x.subject === 'لغة عربية'))),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && (x.subject === 'Arabic' || x.subject === 'لغة عربية'))),
      ...newHomework,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w4-arabic`,
      title: 'Arabic Weekly Plan W4 B3',
      subject: 'Arabic',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'Arabic')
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).in('subject', ['Arabic', 'لغة عربية']);
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).in('subject', ['Arabic', 'لغة عربية']);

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
    assigned_day: h.assignedDay,
    due_day: h.dueDay,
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

  console.log('Successfully seeded and synced Arabic Block 3 Week 4!');
}

main().catch(console.error);
