import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';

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
const WEEK = 2;

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'Addition',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Addition • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'Subtraction',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Subtraction • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'Totals of 100 and 1000',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Totals of 100 and 1000 • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'Test yourself',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 10: Place value and number facts — Test yourself • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'Add and subtract multiples of 10 and 100',
    pages: 'Maths-Grade2-B3-All-Sheet3 – Main',
    details:
      'Unit 11: Addition and subtraction 2 — Add and subtract multiples of 10 and 100 • Resources: Maths-Grade2-B3-All-Sheet3 – Main • Teachers: Mrs. Mariam Samir / Mrs. Sandy Samir',
  },
];

const HOMEWORK_DAYS = [
  {
    dayKey: 'sun',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    pages: 'Page 10 ,11',
    task: 'Math Homework — Page 10 ,11 (Addition) 📝',
    details:
      'Unit 10: Place value and number facts — Solve Page 10 ,11 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'tue',
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    pages: 'Page 12,13',
    task: 'Math Homework — Page 12,13 (Totals of 100 and 1000) 📝',
    details:
      'Unit 10: Place value and number facts — Solve Page 12,13 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
  {
    dayKey: 'thu',
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    pages: 'Page 14,15',
    task: 'Math Homework — Page 14,15 (Add and subtract multiples of 10 and 100) 📝',
    details:
      'Unit 11: Addition and subtraction 2 — Solve Page 14,15 in Maths-Grade2-B3-All-Sheet3 – Main.',
  },
];

const newClasswork = [];
const newHomework = [];

for (const cls of CLASSES) {
  for (const lesson of LESSONS) {
    newClasswork.push({
      id: `cw-b3-w2-${cls.toLowerCase()}-${lesson.dayKey}-math`,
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
      id: `hw-b3-w2-${cls.toLowerCase()}-${hw.dayKey}-math`,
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

function isTargetB3W2Math(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'mathematics' || subj === 'math')
  );
}

async function main() {
  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W2Math);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W2Math);
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W2Math(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W2Math(n));
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('math')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('math')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Sync to live Supabase (scoped strictly to G2A/G2B/G2C)
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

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
    details: h.details || null,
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

  // Clean any stale B3W2 Math notes from planner_settings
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
          const cleaned = parsed.filter((n) => !isTargetB3W2Math(n));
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
  console.log(`Live Supabase synced! Verified B3W2 Mathematics: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
