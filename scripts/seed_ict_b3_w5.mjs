import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 5;

const ICT_SCHEDULE = {
  G2A: [
    { session: 1, dayKey: 'sun', day: 'Sunday', period: 4, nextDueDay: 'Tuesday' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 6 },
    { session: 3, dayKey: 'wed', day: 'Wednesday', period: 2 },
  ],
  G2B: [
    { session: 1, dayKey: 'sun', day: 'Sunday', period: 6, nextDueDay: 'Tuesday' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 3 },
    { session: 3, dayKey: 'thu', day: 'Thursday', period: 1 },
  ],
  G2C: [
    { session: 1, dayKey: 'mon', day: 'Monday', period: 7, nextDueDay: 'Tuesday' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 1 },
    { session: 3, dayKey: 'thu', day: 'Thursday', period: 2 },
  ],
};

const SESSION_DETAILS = {
  1: {
    title: 'Block 3: Surveys and charts / Use charts in presentation — Launch MS PowerPoint & Create presentation',
    pages: 'Study sheet W5 — Classwork W5 Pg. 37-39-43',
    details: 'Block 3: Surveys and charts / Use charts in presentation — Session 1: • Launch Microsoft office PowerPoint • Create a presentation file • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
    hwTask: 'ICT Homework — Pg. 45 to 49 (PowerPoint presentation) 📝',
    hwPages: 'Pg. 45 to 49',
  },
  2: {
    title: 'Block 3: Use charts in presentation',
    pages: 'Study sheet W5 — Classwork W5 Pg. 37-39-43',
    details: 'Block 3: Surveys and charts / Use charts in presentation — Session 2: • Use charts in presentation • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
  3: {
    title: 'Block 3: Save presentation file',
    pages: 'Study sheet W5 — Classwork W5 Pg. 37-39-43',
    details: 'Block 3: Surveys and charts / Use charts in presentation — Session 3: • Save presentation file • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
};

async function main() {
  console.log('Starting ICT Block 3 Week 5 seeding (clean without PDF attachments)...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(ICT_SCHEDULE)) {
    for (const slot of slots) {
      const content = SESSION_DETAILS[slot.session];
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-s${slot.session}-ict`,
        classId: cls,
        class_id: cls,
        day: slot.day,
        period: slot.period,
        subject: 'ICT',
        title: content.title,
        details: content.details,
        pages: content.pages,
        completed: false,
        block: BLOCK,
        week: WEEK,
      });

      if (slot.session === 1 && content.hwTask) {
        newHomework.push({
          id: `hw-b3-w5-${cls.toLowerCase()}-ict`,
          classId: cls,
          class_id: cls,
          assignedDay: slot.day,
          assigned_day: slot.day,
          dueDay: slot.nextDueDay || 'Thursday',
          due_day: slot.nextDueDay || 'Thursday',
          subject: 'ICT',
          task: content.hwTask,
          title: content.hwTask,
          details: `ICT Homework — Solve Pages 45 to 49 in ICT Activity Book / Sheet W5.`,
          pages: content.hwPages,
          completed: false,
          priority: 'normal',
          block: BLOCK,
          week: WEEK,
        });
      }

      newTomorrowNotes.push({
        id: `tn-b3-w5-ict-supplies-${cls}-${slot.dayKey}`,
        classId: cls,
        class_id: cls,
        targetDay: slot.day,
        subject: 'ICT',
        period: slot.period,
        title: '🔌 إحضار أدوات الـ ICT غداً (ICT Sheet & Flash Drive)',
        note: 'Please ensure the students bring: ICT sheet, Flash drive',
        arabicNote: `تذكير حصة الـ ICT غداً ${slot.day} (الحصة ${slot.period}): يرجى التأكد من إحضار (ICT sheet - Flash drive).`,
        bagItem: 'ICT sheet, Flash drive (شيت الـ ICT، الفلاش درايف)',
        isQuiz: false,
        categoryType: 'supplies',
        block: BLOCK,
        week: WEEK,
      });
    }
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newHomework,
    ];
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newHomework,
    ];
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'ICT')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 4. Sync with Supabase
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT');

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
    details: h.details || null,
    pages: h.pages || null,
    completed: false,
    priority: h.priority || 'normal',
    block: BLOCK,
    week: WEEK,
    is_link_task: false,
  }));

  for (let i = 0; i < allHw.length; i += 50) {
    const { error } = await sb.from('homework').upsert(allHw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase HW upsert error:', error);
  }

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
      };
      await sb.from('classwork').upsert(row, { onConflict: 'id' });
    }
  }

  console.log('Successfully seeded and synced ICT Block 3 Week 5 without PDF attachments!');
}

main().catch(console.error);
