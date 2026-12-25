import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Science_-_B3_-_W4-_Minia____faa0f4d9.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 4;

// Science Weekly Plan (Block 3 Week 4: 27/12/2026 - 31/12/2026) — Mrs./ Salma Ahmed
// Timetable periods:
// G2A: Sun P6, Tue P5, Thu P8
// G2B: Sun P5, Wed P7, Thu P7
// G2C: Sun P3, Mon P4, Thu P1

const SCIENCE_SCHEDULE = {
  G2A: [
    { dayKey: 'sun', day: 'Sunday', period: 6, type: 'sun' },
    { dayKey: 'tue', day: 'Tuesday', period: 5, type: 'tue_a' },
    { dayKey: 'thu', day: 'Thursday', period: 8, type: 'thu' },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 5, type: 'sun' },
    { dayKey: 'wed', day: 'Wednesday', period: 7, type: 'wed_b' },
    { dayKey: 'thu', day: 'Thursday', period: 7, type: 'thu' },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 3, type: 'sun_c' },
    { dayKey: 'mon', day: 'Monday', period: 4, type: 'mon_c' },
    { dayKey: 'thu', day: 'Thursday', period: 1, type: 'thu' },
  ],
};

function getLessonInfo(cls, slot) {
  if (slot.dayKey === 'sun') {
    if (cls === 'G2C') {
      return {
        title: 'Unit 6: Animals need protection — Endangered species',
        pages: 'page : 44-45-46-47',
        details: 'Unit 6: Animals need protection — Endangered species. • Teacher: Mrs./ Salma Ahmed',
      };
    } else {
      return {
        title: 'Unit 6: Animals need protection — Extinction',
        pages: 'page : 50',
        details: 'Unit 6: Animals need protection — Extinction. • Teacher: Mrs./ Salma Ahmed',
      };
    }
  }
  if (slot.dayKey === 'mon' && cls === 'G2C') {
    return {
      title: 'Unit 6: Animals need protection — Extinction',
      pages: 'Page : 50',
      details: 'Unit 6: Animals need protection — Extinction. • Teacher: Mrs./ Salma Ahmed',
      hwTask: 'Science Homework: Page: 41 - 48 - 49 📝',
      hwPages: 'Page: 41 - 48 - 49',
      dueDay: 'Thursday',
    };
  }
  if (slot.dayKey === 'tue' && cls === 'G2A') {
    return {
      title: 'Unit 6: Animals need protection — How to care for and protect the environment',
      pages: 'Page : 51',
      details: 'Unit 6: Animals need protection — How to care for and protect the environment. • Teacher: Mrs./ Salma Ahmed',
    };
  }
  if (slot.dayKey === 'wed' && cls === 'G2B') {
    return {
      title: 'Unit 6: Animals need protection — How to care for and protect the environment',
      pages: 'Page : 51',
      details: 'Unit 6: Animals need protection — How to care for and protect the environment. • Teacher: Mrs./ Salma Ahmed',
      hwTask: 'Science Homework: Page : 52 + 53 📝',
      hwPages: 'Page : 52 + 53',
      dueDay: 'Thursday',
    };
  }
  if (slot.dayKey === 'thu') {
    return {
      title: 'Unit 6: Animals need protection — Absence of plants in an environment + How to care for and protect the environment',
      pages: cls === 'G2C' ? '(C) page : 51' : 'Page : 51',
      details: 'Unit 6: Animals need protection — Absence of plants in an environment + How to care for and protect the environment. • Teacher: Mrs./ Salma Ahmed',
    };
  }
  return {
    title: 'Unit 6: Animals need protection',
    pages: 'Page : 50-51',
    details: 'Unit 6: Animals need protection • Teacher: Mrs./ Salma Ahmed',
  };
}

async function main() {
  console.log('Starting Science Block 3 Week 4 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(SCIENCE_SCHEDULE)) {
    slots.forEach((slot) => {
      const lesson = getLessonInfo(cls, slot);
      newClasswork.push({
        id: `cw-b3-w4-${cls.toLowerCase()}-${slot.dayKey}-science`,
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

      if (lesson.hwTask) {
        newHomework.push({
          id: `hw-b3-w4-${cls.toLowerCase()}-${slot.dayKey}-science`,
          classId: cls,
          class_id: cls,
          assignedDay: slot.day,
          assigned_day: slot.day,
          dueDay: lesson.dueDay,
          due_day: lesson.dueDay,
          subject: 'Science',
          task: lesson.hwTask,
          title: lesson.hwTask,
          details: `Unit 6: Animals need protection — Solve exercises on ${lesson.hwPages}.`,
          pages: lesson.hwPages,
          completed: false,
          priority: 'normal',
          block: BLOCK,
          week: WEEK,
          // STRICTLY ZERO PDFs in Science homework / tomorrow notes!
        });
      }
    });
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newHomework,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newHomework,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w4-science`,
      title: 'Science Weekly Plan W4 B3',
      subject: 'Science',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'Science')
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Science');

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
    link_url: null,
  }));

  for (let i = 0; i < allHw.length; i += 50) {
    const { error } = await sb.from('homework').upsert(allHw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase HW upsert error:', error);
  }

  console.log('Successfully seeded and synced Science Block 3 Week 4!');
}

main().catch(console.error);
