import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W3-_Minia____86a741d5.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W3-_Minia____86a741d5.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

// Exact Mathematics periods from src/data/timetables.ts:
// G2A: Sun P3, Mon P8, Tue P3(&P4), Wed P1, Thu P2
// G2B: Sun P2, Mon P3(&P4), Tue P1, Wed P5, Thu P6
// G2C: Sun P1(&P2), Mon P8, Tue P3, Wed P7, Thu P6
const MATH_PERIODS = {
  G2A: { Sunday: 3, Monday: 8, Tuesday: 3, Wednesday: 1, Thursday: 2 },
  G2B: { Sunday: 2, Monday: 3, Tuesday: 1, Wednesday: 5, Thursday: 6 },
  G2C: { Sunday: 1, Monday: 8, Tuesday: 3, Wednesday: 7, Thursday: 6 },
};

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 3;

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'Add any near multiple of ten',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 11: Addition and subtraction 2 — Add any near multiple of ten • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'Follow Add any near multiple of ten',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Follow Add any near multiple of ten • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'Subtract any near multiple of ten',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Subtract any near multiple of ten • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'Addition and subtraction 2',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Addition and subtraction 2 • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'Test your self',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 11: Addition and subtraction 2 — Test your self (Math Assessment / Test) • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'Page 17',
    task: 'Math Homework — Page 17 (Add any near multiple of ten) 📝',
    details:
      'Unit 11: Addition and subtraction 2 — Solve Page 17 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'Page 18,19',
    task: 'Math Homework — Page 18,19 (Subtract any near multiple of ten) 📝',
    details:
      'Unit 10: Place value and number facts — Solve Page 18,19 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'thu',
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    pages: 'Page 20,21',
    task: 'Math Homework — Page 20,21 (Test your self) 📝',
    details:
      'Unit 11: Addition and subtraction 2 — Solve Page 20,21 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
];

const newClasswork = [];
const newHomework = [];
const newTomorrowNotes = [];

for (const cls of CLASSES) {
  for (const lesson of LESSONS) {
    newClasswork.push({
      id: `cw-b3-w3-${cls.toLowerCase()}-${lesson.dayKey}-math`,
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
      id: `hw-b3-w3-${cls.toLowerCase()}-${hw.dayKey}-math`,
      classId: cls,
      class_id: cls,
      assignedDay: hw.assignedDay,
      dueDay: hw.dueDay,
      subject: 'Mathematics',
      task: hw.task,
      pages: hw.pages,
      details: hw.details,
      completed: false,
      priority: hw.dayKey === 'thu' ? 'urgent' : 'normal',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
    });
  }

  // Wednesday reminder for Thursday Math Test (Test your self)
  newTomorrowNotes.push({
    id: `tn-b3-w3-math-test-${cls}-Wednesday`,
    classId: cls,
    targetDay: 'Thursday',
    subject: 'Mathematics',
    period: MATH_PERIODS[cls].Thursday,
    title: '🚨 اختبار رياضيات غداً (Math Test: Test your self)',
    note: 'Math Test (Test your self) — Unit 11 (Maths-Grade2-B3-All-Sheet3 – Main)',
    arabicNote: `تذكير هام: اختبار رياضيات (Math Test - Test your self) غداً الخميس (الحصة ${MATH_PERIODS[cls].Thursday}). يرجى المراجعة والاستعداد.`,
    bagItem: 'Math Sheet + Math Notebook / Pencils',
    isQuiz: true,
    categoryType: 'quiz',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  });
}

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

function isTargetB3W3Math(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'mathematics' || subj === 'math')
  );
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_math_b3_w3',
      fileName: 'Weekly_Plan_Maths_-_B3_-_W3-_Minia.pdf',
      fileSize: pdfStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'Mathematics',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'The Weekly Plan - Math - Grade 2 - Block 3 - Week 3 (20/12/2026 to 24/12/2026) — Unit 10 & 11 (Mrs. Mariam Samir / Mrs. Sandy Samir)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3Math);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3Math);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W3Math);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W3Math);
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3Math);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('math')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('math')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3Math(m)),
  ];
  fs.writeFileSync(MATERIALS_PATH, JSON.stringify(mergedMaterials, null, 2), 'utf8');
  console.log(`Updated ${MATERIALS_PATH} (total=${mergedMaterials.length})`);

  // 3. Sync to live Supabase (scoped strictly to G2A/G2B/G2C)
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  function packHomeworkDetails(details, pdfUrl) {
    let res = details ? String(details).trim() : '';
    if (pdfUrl) {
      res = res ? `${res} ||PDF_URL:${pdfUrl.trim()}` : `||PDF_URL:${pdfUrl.trim()}`;
    }
    return res || null;
  }

  await sb
    .from('classwork')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'Mathematics')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'Mathematics')
    .in('class_id', CLASSES);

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
          existingNotes = parsed.filter((n) => !isTargetB3W3Math(n));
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

  // Update active block/week in planner_settings to Block 3 Week 3
  await sb.from('planner_settings').upsert(
    [
      { key: 'current_block', value: String(BLOCK), updated_at: new Date().toISOString() },
      { key: 'g2_current_block', value: String(BLOCK), updated_at: new Date().toISOString() },
      { key: 'current_week', value: String(WEEK), updated_at: new Date().toISOString() },
      { key: 'g2_current_week', value: String(WEEK), updated_at: new Date().toISOString() },
    ],
    { onConflict: 'key' }
  );

  const mat = newMaterials[0];
  const { error: matErr } = await sb.from('materials').upsert(
    {
      id: mat.id,
      file_name: mat.fileName,
      file_size: mat.fileSize,
      block: BLOCK,
      section: 'Weekly Plan',
      class_id: 'ALL',
      storage_url: mat.storageUrl,
      uploaded_at: mat.uploadedAt,
    },
    { onConflict: 'id' }
  );
  if (matErr) console.warn('Warning upserting material:', matErr.message);

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb
      .from('classwork')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Mathematics')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Mathematics')
      .in('class_id', CLASSES),
  ]);
  console.log(
    `Live Supabase synced! Verified B3W3 Mathematics: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
