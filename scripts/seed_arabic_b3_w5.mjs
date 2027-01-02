import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Arabic_-_B3_-_W5-_Minia____85930b20.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 5;

const ARABIC_PERIODS = {
  G2A: { Sunday: 7, Monday: 1, Tuesday: 8, Wednesday: 6 },
  G2B: { Sunday: 4, Monday: 8, Tuesday: 4, Wednesday: 4 },
  G2C: { Sunday: 6, Monday: 1, Tuesday: 7, Wednesday: 6 },
};

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'مراجعة على ماسبق دراسته',
    pages: 'أوراق العمل الإضافية (المراجعة)',
    details: 'الوحدة الرابعة (الأعمال والمهن) — مراجعة على ماسبق دراسته (أوراق العمل الإضافية) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'مراجعة على ماسبق دراسته',
    pages: 'أوراق العمل الإضافية (المراجعة)',
    details: 'الوحدة الرابعة (الأعمال والمهن) — مراجعة على ماسبق دراسته (أوراق العمل الإضافية) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'مراجعة على ماسبق دراسته',
    pages: 'أوراق العمل الإضافية (المراجعة)',
    details: 'الوحدة الرابعة (الأعمال والمهن) — مراجعة على ماسبق دراسته (أوراق العمل الإضافية) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'قراءة + إملاء',
    pages: 'قصص + كراسة الطالب',
    details: 'الوحدة الرابعة (الأعمال والمهن) — قراءة + إملاء (قصص + كراسة الطالب) • المعلمة: أ/ إيمان مصطفى',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'ص 19',
    task: 'لغة عربية: التكليفات المنزلية من أوراق العمل الإضافية ص 19 📝',
    details: 'الوحدة الرابعة (الأعمال والمهن) — حل التكليفات المنزلية من أوراق العمل الإضافية ص 19.',
  },
];

async function main() {
  console.log('Starting Arabic Block 3 Week 5 seeding...');

  const newClasswork = [];
  const newHomework = [];

  for (const cls of CLASSES) {
    for (const lesson of LESSONS) {
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-${lesson.dayKey}-arabic`,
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
        id: `hw-b3-w5-${cls.toLowerCase()}-${hw.dayKey}-arabic`,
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
      id: `mat-b3-w5-arabic`,
      title: 'Arabic Weekly Plan W5 B3',
      file_name: 'Weekly_Plan_Arabic_-_B3_-_W5-_Minia.pdf',
      subject: 'Arabic',
      block: BLOCK,
      week: WEEK,
      storage_url: WEEKLY_PLAN_PDF_URL,
      section: 'Weekly Plan',
      class_id: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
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

  console.log('Successfully seeded and synced Arabic Block 3 Week 5!');
}

main().catch(console.error);
