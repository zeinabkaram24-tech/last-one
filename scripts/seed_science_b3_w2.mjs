import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 2;

// Science Weekly Plan (Block 3 Week 2: 13/12/2026 - 17/12/2026) — Mrs./ Salma Ahmed
// Exact timetable Science periods from src/data/timetables.ts:
// G2A: Sun P6, Tue P5, Thu P8
// G2B: Sun P5, Wed P7, Thu P7
// G2C: Sun P3, Mon P4, Thu P1
const newClasswork = [
  // Sunday 13/12/2026 (A-B-C) -> Animals with backbone and without (Page : 21)
  {
    id: 'cw-b3-w2-g2a-sun-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 6,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Animals with backbone and without',
    details: 'Unit 5: Animal Park — Animals with backbone and without (Page : 21) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 21',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-sun-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 5,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Animals with backbone and without',
    details: 'Unit 5: Animal Park — Animals with backbone and without (Page : 21) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 21',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-sun-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 3,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Animals with backbone and without',
    details: 'Unit 5: Animal Park — Animals with backbone and without (Page : 21) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 21',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 14/12/2026 (C) -> Life Cycles (Page : 26-27), HW: Page : 22-24
  {
    id: 'cw-b3-w2-g2c-mon-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 4,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Life Cycles',
    details: 'Unit 5: Animal Park — Life Cycles (Page : 26-27) • Homework: Page : 22-24 • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 26-27',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 15/12/2026 (A) -> Life Cycles (Page : 26-27)
  {
    id: 'cw-b3-w2-g2a-tue-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 5,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Life Cycles',
    details: 'Unit 5: Animal Park — Life Cycles (Page : 26-27) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 26-27',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 16/12/2026 (B) -> Life Cycles (Page : 26-27), HW: Page : 25-28
  {
    id: 'cw-b3-w2-g2b-wed-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 7,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Life Cycles',
    details: 'Unit 5: Animal Park — Life Cycles (Page : 26-27) • Homework: Page : 25-28 • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 26-27',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 17/12/2026 (A-B-C) -> Variation and the animals’ babies (Page : 29 - 30)
  {
    id: 'cw-b3-w2-g2a-thu-science',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 8,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Variation and the animals’ babies',
    details: 'Unit 5: Animal Park — Variation and the animals’ babies (Page : 29 - 30) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 29 - 30',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-thu-science',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 7,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Variation and the animals’ babies',
    details: 'Unit 5: Animal Park — Variation and the animals’ babies (Page : 29 - 30) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 29 - 30',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-thu-science',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 1,
    subject: 'Science',
    title: 'Unit 5: Animal Park — Variation and the animals’ babies',
    details: 'Unit 5: Animal Park — Variation and the animals’ babies (Page : 29 - 30) • Teacher: Mrs./ Salma Ahmed',
    pages: 'Page : 29 - 30',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

// Homework Entries:
// Monday (C): Page : 22-24 (due next Science session: Thursday)
// Wednesday (B): Page : 25-28 (due next Science session: Thursday)
const newHomework = [
  {
    id: 'hw-b3-w2-g2c-mon-science',
    classId: 'G2C',
    class_id: 'G2C',
    assignedDay: 'Monday',
    dueDay: 'Thursday',
    subject: 'Science',
    task: 'Science Homework — Page : 22-24 (Unit 5: Animal Park — Life Cycles) 📝',
    pages: 'Page : 22-24',
    details: 'Unit 5: Animal Park — Solve exercises on Pages 22-24.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'hw-b3-w2-g2b-wed-science',
    classId: 'G2B',
    class_id: 'G2B',
    assignedDay: 'Wednesday',
    dueDay: 'Thursday',
    subject: 'Science',
    task: 'Science Homework — Page : 25-28 (Unit 5: Animal Park — Life Cycles) 📝',
    pages: 'Page : 25-28',
    details: 'Unit 5: Animal Park — Solve exercises on Pages 25-28.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
  },
];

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

function isTargetB3W2Science(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'science';
}

async function main() {
  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W2Science);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W2Science);
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W2Science(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W2Science(n));
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('science')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('science')));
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

  // Clean any stale B3W2 Science notes from planner_settings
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
          const cleaned = parsed.filter((n) => !isTargetB3W2Science(n));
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
  console.log(`Live Supabase synced! Verified B3W2 Science: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
