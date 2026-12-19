import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_Science_-_B3_-_W3-_Minia____aa7f14a1.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Science_-_B3_-_W3-_Minia____aa7f14a1.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 3;
const CLASSES = ['G2A', 'G2B', 'G2C'];

// Exact Science periods from src/data/timetables.ts:
// G2A: Sun P6, Tue P5, Thu P8
// G2B: Sun P5, Wed P7, Thu P7
// G2C: Sun P3, Mon P4, Thu P1
const SCIENCE_SCHEDULE = {
  G2A: [
    { dayKey: 'sun', day: 'Sunday', period: 6, lessonIdx: 0 },
    { dayKey: 'tue', day: 'Tuesday', period: 5, lessonIdx: 2 },
    { dayKey: 'thu', day: 'Thursday', period: 8, lessonIdx: 3 },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 5, lessonIdx: 0 },
    { dayKey: 'wed', day: 'Wednesday', period: 7, lessonIdx: 2 },
    { dayKey: 'thu', day: 'Thursday', period: 7, lessonIdx: 3 },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 3, lessonIdx: 0 },
    { dayKey: 'mon', day: 'Monday', period: 4, lessonIdx: 1 },
    { dayKey: 'thu', day: 'Thursday', period: 1, lessonIdx: 3 },
  ],
};

const LESSONS_DATA = [
  {
    // Sunday (A-B-C)
    title: 'Unit 5: Animal park (C) & Unit 6: Animals need protection',
    pages: 'Page (A-B): 44-45 — Page (C): 29-30',
    details:
      'Unit 5 (Animal park) & Unit 6 (Animals need protection) — (A-B): Adaptation + Endangered species (sea turtle – panda) | (C): Variation + animals’ babies • Teacher: Mrs./ Salma Ahmed',
  },
  {
    // Monday (C)
    title: 'Unit 6: Animals need protection — Adaptation + Endangered species',
    pages: 'Page: 44-45',
    details:
      'Unit 6: Animals need protection — Adaptation + Endangered species (sea turtle – panda) • Homework: Page 36 • Teacher: Mrs./ Salma Ahmed',
  },
  {
    // Tue / Wed (A & B)
    title: 'Unit 6: Animals need protection — Endangered species (Zebra – Fennec Fox)',
    pages: 'Page: 46-47',
    details:
      'Unit 6: Animals need protection — Endangered species (Zebra – Fennec Fox) • Teacher: Mrs./ Salma Ahmed',
  },
  {
    // Thursday (A-B-C)
    title: 'Unit 5: Animal park — Written Quiz on Unit 5',
    pages: 'Written Quiz on Unit 5',
    details:
      'Unit 5: Animal park — Written Quiz on Unit 5 (Science Assessment) • Teacher: Mrs./ Salma Ahmed',
  },
];

const newClasswork = [];
const newHomework = [];
const newTomorrowNotes = [];

for (const [cls, slots] of Object.entries(SCIENCE_SCHEDULE)) {
  slots.forEach((slot) => {
    let lesson;
    if (slot.dayKey === 'sun') lesson = LESSONS_DATA[0];
    else if (slot.dayKey === 'mon') lesson = LESSONS_DATA[1];
    else if (slot.dayKey === 'tue' || slot.dayKey === 'wed') lesson = LESSONS_DATA[2];
    else if (slot.dayKey === 'thu') lesson = LESSONS_DATA[3];

    newClasswork.push({
      id: `cw-b3-w3-${cls.toLowerCase()}-${slot.dayKey}-science`,
      classId: cls,
      class_id: cls,
      day: slot.day,
      period: slot.period,
      subject: 'Science',
      title: lesson.title,
      details: lesson.details,
      pages: lesson.pages,
      completed: false,
      block: BLOCK,
      week: WEEK,
    });

    // Homework assigned on Monday for G2C: Page 36 (due Thursday)
    if (cls === 'G2C' && slot.dayKey === 'mon') {
      newHomework.push({
        id: `hw-b3-w3-g2c-mon-science`,
        classId: 'G2C',
        class_id: 'G2C',
        assignedDay: 'Monday',
        dueDay: 'Thursday',
        subject: 'Science',
        task: 'Science Homework — Page 36 (Unit 6: Animals need protection) 📝',
        pages: 'Page : 36',
        details: 'Unit 6: Animals need protection — Solve exercises on Page 36.',
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });
    }
  });

  // Wednesday reminder for Thursday Science Written Quiz on Unit 5
  const thuPeriod = SCIENCE_SCHEDULE[cls].find((s) => s.dayKey === 'thu')?.period || 8;
  newTomorrowNotes.push({
    id: `tn-b3-w3-science-quiz-${cls}-Wednesday`,
    classId: cls,
    targetDay: 'Thursday',
    subject: 'Science',
    period: thuPeriod,
    title: '🚨 كويز / اختبار سايند غداً (Written Quiz on Unit 5)',
    note: 'Written Quiz on Unit 5 (Science Assessment)',
    arabicNote: `تذكير هام: اختبار / كويز سايند (Written Quiz on Unit 5) غداً الخميس (الحصة ${thuPeriod}). يرجى مراجعة الوحدة الخامسة (Unit 5: Animal park) والاستعداد الجيد.`,
    bagItem: 'Science Learner’s Book & Notebook',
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

function isTargetB3W3Science(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'science';
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_science_b3_w3',
      fileName: 'Weekly_Plan_Science_-_B3_-_W3-_Minia.pdf',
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
        'The Weekly Plan - Science - Grade 2 - Block 3 - Week 3 (16/12/2026 to 20/12/2026) — Unit 5 & 6, Written Quiz on Unit 5 (Mrs./ Salma Ahmed)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3Science);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3Science);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W3Science);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W3Science);
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3Science);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('science')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('science')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3Science(m)),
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
    .eq('subject', 'Science')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'Science')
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
          existingNotes = parsed.filter((n) => !isTargetB3W3Science(n));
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
      .eq('subject', 'Science')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Science')
      .in('class_id', CLASSES),
  ]);
  console.log(
    `Live Supabase synced! Verified B3W3 Science: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
