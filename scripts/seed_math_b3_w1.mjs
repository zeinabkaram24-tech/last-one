import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W1-_Minia____dd426f3a.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Maths_-_B3_-_W1-_Minia____dd426f3a.pdf';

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
const WEEK = 1;

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'Place value',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Place value • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'Place value and number expanded',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Place value and number expanded • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'Comparing and ordering numbers',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Comparing and ordering numbers • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'More and less',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — More and less • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'Follow More and less',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Follow More and less • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'Page 2,3',
    task: 'Math Homework — Page 2,3 (Place value) 📝',
    details: 'Unit 10: Place value and number facts — Solve Page 2,3 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'Page 4,5,6',
    task: 'Math Homework — Page 4,5,6 (Comparing and ordering numbers) 📝',
    details: 'Unit 10: Place value and number facts — Solve Page 4,5,6 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'thu',
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    pages: 'Page 7,8,9,10',
    task: 'Math Homework — Page 7,8,9,10 (Follow More and less) 📝',
    details: 'Unit 10: Place value and number facts — Solve Page 7,8,9,10 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
];

const newClasswork = [];
const newHomework = [];

for (const cls of CLASSES) {
  for (const lesson of LESSONS) {
    newClasswork.push({
      id: `cw-b3-w1-${cls.toLowerCase()}-${lesson.dayKey}-math`,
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
      id: `hw-b3-w1-${cls.toLowerCase()}-${hw.dayKey}-math`,
      classId: cls,
      class_id: cls,
      assignedDay: hw.assignedDay,
      dueDay: hw.dueDay,
      subject: 'Mathematics',
      task: hw.task,
      pages: hw.pages,
      details: hw.details,
      completed: false,
      priority: 'normal',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
    });
  }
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

function isTargetB3W1Math(item) {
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
      id: 'mat_weekly_plan_math_b3_w1',
      fileName: 'Weekly_Plan_Maths_-_B3_-_W1-_Minia.pdf',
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
        'The Weekly Plan - Math - Grade 2 - Block 3 - Week 1 (6/12/2026 to 10/12/2026) — Unit 10: Place value and number facts (Mrs. Mariam Samir / Mrs. Sandy Samir)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W1Math);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W1Math);
    // No Math Tomorrow notes exist in this week's plan — clear any stale B3W1 Math tomorrowNotes
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W1Math(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W1Math(n));
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W1Math);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('math'))
      );
      data.deletedTomorrowNoteIds = (Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('math'))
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
      (m) => !newMatIds.has(m.id) && !isTargetB3W1Math(m)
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics');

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

  // Ensure no stale B3W1 Math tomorrow notes exist in planner_settings
  for (const settingKey of ['tomorrow_special_notes', 'g2_tomorrow_special_notes']) {
    const { data: existingSetting } = await sb
      .from('planner_settings')
      .select('value')
      .eq('key', settingKey)
      .maybeSingle();

    if (existingSetting && existingSetting.value) {
      try {
        const parsed = JSON.parse(existingSetting.value);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((n) => !isTargetB3W1Math(n));
          if (cleaned.length !== parsed.length) {
            await sb.from('planner_settings').upsert(
              {
                key: settingKey,
                value: JSON.stringify(cleaned),
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'key' }
            );
          }
        }
      } catch {}
    }
  }

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics'),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Mathematics'),
  ]);
  console.log(`✅ Live Supabase synced! Verified B3W1 Mathematics: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
