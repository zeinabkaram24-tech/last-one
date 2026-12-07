import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_Science_-_B3_-_W1-_Minia____24243a12.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Science_-_B3_-_W1-_Minia____24243a12.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 1;

const ACTIVITY_NOTE_EN =
  'Dear Parents, For our upcoming Science Activity during the week, please ask your child to bring: A small pair of scissors, A glue stick, Colored pencils or crayons, A pencil and eraser. Thank you for your cooperation!';
const ACTIVITY_NOTE_AR =
  'تنبيه نشاط الساينس (Science Activity): يرجى إحضار الأدوات التالية خلال الأسبوع: مقص صغير (Small scissors) + صمغ (Glue stick) + ألوان خشب أو شمع (Colored pencils or crayons) + قلم رصاص وأستيكة (Pencil and eraser).';
const ACTIVITY_BAG_ITEM =
  'مقص صغير (Scissors)، صمغ (Glue stick)، ألوان خشب/شمع (Colors)، قلم رصاص وأستيكة';

// Science Weekly Plan (Block 3 Week 1: 6/12/2026 - 10/12/2026) — Mrs./ Salma Ahmed
// Exact schedule from PDF:
// Sunday 6/12:    B-C -> Life processes (Page : 20) [G2B P5, G2C P3]
// Monday 7/12:    A   -> Life processes (Class A: page : 20) [G2A P6], HW: Page 18+19
//                 C   -> Habitats (Unit 5) [G2C P4], HW: Page 18+19
// Tuesday 8/12:   A   -> Habitats [G2A P5]
// Wednesday 9/12: B   -> Habitats [G2B P7], HW: Page 23
// Thursday 10/12: A-B-C -> Animal and plant needs (Extra sheet) [G2A P8, G2B P7, G2C P1]
const newClasswork = [
  // Sunday 6/12/2026
  {
    id: 'cw-b3-w1-g2b-sun-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 5,
    subject: 'Science',
    title: 'Unit 5: Animal park — Life processes',
    details: 'Unit 5: Animal park — Life processes (Page : 20) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 20',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2c-sun-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 3,
    subject: 'Science',
    title: 'Unit 5: Animal park — Life processes',
    details: 'Unit 5: Animal park — Life processes (Page : 20) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 20',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 7/12/2026
  {
    id: 'cw-b3-w1-g2a-mon-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Monday',
    period: 6,
    subject: 'Science',
    title: 'Unit 5: Animal park — Life processes',
    details: 'Unit 5: Animal park — Life processes (Class A: page : 20) • Homework: Page : 18+19 • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 20',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2c-mon-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 4,
    subject: 'Science',
    title: 'Unit 5: Animal park — Habitats',
    details: 'Unit 5: Animal park — Habitats (Class C) • Homework: Page : 18+19 • Teacher: Mrs./ Salma Ahmed',
    pages: 'Unit 5: Animal park',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 8/12/2026
  {
    id: 'cw-b3-w1-g2a-tue-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 5,
    subject: 'Science',
    title: 'Unit 5: Animal park — Habitats',
    details: 'Unit 5: Animal park — Habitats • Teacher: Mrs./ Salma Ahmed',
    pages: 'Unit 5: Animal park',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 9/12/2026
  {
    id: 'cw-b3-w1-g2b-wed-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 7,
    subject: 'Science',
    title: 'Unit 5: Animal park — Habitats',
    details: 'Unit 5: Animal park — Habitats • Homework: Page : 23 • Teacher: Mrs./ Salma Ahmed',
    pages: 'Unit 5: Animal park',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 10/12/2026
  {
    id: 'cw-b3-w1-g2a-thu-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 8,
    subject: 'Science',
    title: 'Unit 5: Animal park — Animal and plant needs',
    details: 'Unit 5: Animal park — Animal and plant needs (Extra sheet) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Extra sheet',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2b-thu-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 7,
    subject: 'Science',
    title: 'Unit 5: Animal park — Animal and plant needs',
    details: 'Unit 5: Animal park — Animal and plant needs (Extra sheet) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Extra sheet',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2c-thu-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 1,
    subject: 'Science',
    title: 'Unit 5: Animal park — Animal and plant needs',
    details: 'Unit 5: Animal park — Animal and plant needs (Extra sheet) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Extra sheet',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

// Homework Entries:
// Monday (C-A): Page : 18+19
// Wednesday (B): Page : 23
const newHomework = [
  {
    id: 'hw-b3-w1-g2a-mon-science',
    classId: 'G2A',
    class_id: 'G2A',
    assignedDay: 'Monday',
    dueDay: 'Tuesday',
    subject: 'Science',
    task: 'Science Homework — Page : 18+19 (Unit 5: Animal park) 📝',
    pages: 'Page : 18+19',
    details: 'Unit 5: Animal park — Solve exercises on Pages 18 & 19.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  },
  {
    id: 'hw-b3-w1-g2c-mon-science',
    classId: 'G2C',
    class_id: 'G2C',
    assignedDay: 'Monday',
    dueDay: 'Thursday',
    subject: 'Science',
    task: 'Science Homework — Page : 18+19 (Unit 5: Animal park) 📝',
    pages: 'Page : 18+19',
    details: 'Unit 5: Animal park — Solve exercises on Pages 18 & 19.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  },
  {
    id: 'hw-b3-w1-g2b-wed-science',
    classId: 'G2B',
    class_id: 'G2B',
    assignedDay: 'Wednesday',
    dueDay: 'Thursday',
    subject: 'Science',
    task: 'Science Homework — Page : 23 (Unit 5: Animal park) 📝',
    pages: 'Page : 23',
    details: 'Unit 5: Animal park — Solve exercises on Page 23.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  },
];

// Tomorrow Notes: Science Activity supplies reminder 1 day before each class's Science sessions
// (No tests/quizzes in this week's Science plan)
const SCIENCE_SUPPLIES_SLOTS = [
  // G2A: Mon (P6), Tue (P5), Thu (P8)
  { classId: 'G2A', targetDay: 'Monday', dayKey: 'mon', arDay: 'الإثنين', period: 6 },
  { classId: 'G2A', targetDay: 'Tuesday', dayKey: 'tue', arDay: 'الثلاثاء', period: 5 },
  { classId: 'G2A', targetDay: 'Wednesday', dayKey: 'wed', arDay: 'الأربعاء', period: 6, skip: true }, // dummy guard not used
  { classId: 'G2A', targetDay: 'Thursday', dayKey: 'thu', arDay: 'الخميس', period: 8 },
  // G2B: Sun (P5), Wed (P7), Thu (P7)
  { classId: 'G2B', targetDay: 'Sunday', dayKey: 'sun', arDay: 'الأحد', period: 5 },
  { classId: 'G2B', targetDay: 'Wednesday', dayKey: 'wed', arDay: 'الأربعاء', period: 7 },
  { classId: 'G2B', targetDay: 'Thursday', dayKey: 'thu', arDay: 'الخميس', period: 7 },
  // G2C: Sun (P3), Mon (P4), Thu (P1)
  { classId: 'G2C', targetDay: 'Sunday', dayKey: 'sun', arDay: 'الأحد', period: 3 },
  { classId: 'G2C', targetDay: 'Monday', dayKey: 'mon', arDay: 'الإثنين', period: 4 },
  { classId: 'G2C', targetDay: 'Thursday', dayKey: 'thu', arDay: 'الخميس', period: 1 },
].filter((s) => !s.skip);

const newTomorrowNotes = SCIENCE_SUPPLIES_SLOTS.map((s) => ({
  id: `tn-b3-w1-science-supplies-${s.classId}-${s.dayKey}`,
  classId: s.classId,
  targetDay: s.targetDay,
  subject: 'Science',
  period: s.period,
  title: '🔬 إحضار أدوات نشاط الساينس غداً (Science Activity Tools)',
  note: ACTIVITY_NOTE_EN,
  arabicNote: `لحصة الساينس غداً ${s.arDay} (الحصة ${s.period}) — ${ACTIVITY_NOTE_AR}`,
  bagItem: ACTIVITY_BAG_ITEM,
  isQuiz: false,
  categoryType: 'supplies',
  block: BLOCK,
  week: WEEK,
}));

function upsertById(existingList, newItems, predicateToReplace) {
  const filtered = (Array.isArray(existingList) ? existingList : []).filter(
    (item) => !predicateToReplace(item)
  );
  const map = new Map();
  filtered.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  newItems.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  return Array.from(map.values());
}

function isTargetB3W1Science(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'science';
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_science_b3_w1',
      fileName: 'Weekly_Plan_Science_-_B3_-_W1-_Minia.pdf',
      fileSize: pdfStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'Science',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'The Weekly Plan - Science - Grade 2 - Block 3 - Week 1 (6/12/2026 to 10/12/2026) — Unit 5: Animal park (Mrs./ Salma Ahmed)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W1Science);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W1Science);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W1Science);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W1Science);
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W1Science);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('science'))
      );
      data.deletedTomorrowNoteIds = (Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('science'))
      );
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter(
      (m) => !newMatIds.has(m.id) && !isTargetB3W1Science(m)
    ),
  ];
  fs.writeFileSync(MATERIALS_PATH, JSON.stringify(mergedMaterials, null, 2), 'utf8');
  console.log(`✅ Updated ${MATERIALS_PATH} (total=${mergedMaterials.length})`);

  // 3. Sync to live Supabase
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  function packHomeworkDetails(details, pdfUrl) {
    let res = details ? String(details).trim() : '';
    if (pdfUrl) {
      res = res ? `${res} ||PDF_URL:${pdfUrl.trim()}` : `||PDF_URL:${pdfUrl.trim()}`;
    }
    return res || null;
  }

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science');

  const cwRows = newClasswork.map((c) => ({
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
    link_url: null,
    link_title: null,
  }));

  const { error: cwErr } = await sb.from('classwork').upsert(cwRows, { onConflict: 'id' });
  if (cwErr) throw new Error('Supabase CW upsert error: ' + cwErr.message);

  const hwRows = newHomework.map((h) => ({
    id: h.id,
    class_id: h.class_id || h.classId,
    assigned_day: h.assignedDay,
    due_day: h.dueDay,
    subject: h.subject,
    task: h.task,
    details: packHomeworkDetails(h.details, h.pdfUrl),
    pages: h.pages || null,
    completed: false,
    priority: h.priority || 'normal',
    block: BLOCK,
    week: WEEK,
    is_link_task: false,
    link_url: null,
  }));

  const { error: hwErr } = await sb.from('homework').upsert(hwRows, { onConflict: 'id' });
  if (hwErr) throw new Error('Supabase HW upsert error: ' + hwErr.message);

  for (const settingKey of ['tomorrow_special_notes', 'g2_tomorrow_special_notes']) {
    const { data: existingSetting } = await sb
      .from('planner_settings')
      .select('value')
      .eq('key', settingKey)
      .maybeSingle();

    let existingNotes = [];
    if (existingSetting && existingSetting.value) {
      try {
        const parsed = JSON.parse(existingSetting.value);
        if (Array.isArray(parsed)) {
          existingNotes = parsed.filter((n) => !isTargetB3W1Science(n));
        }
      } catch {}
    }

    const mergedNotes = [...existingNotes, ...newTomorrowNotes];
    const { error: tnErr } = await sb.from('planner_settings').upsert(
      {
        key: settingKey,
        value: JSON.stringify(mergedNotes),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );
    if (tnErr) console.warn(`Warning upserting ${settingKey}:`, tnErr.message);
  }

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science'),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science'),
  ]);
  console.log(`✅ Live Supabase synced! Verified B3W1 Science: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`);
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
