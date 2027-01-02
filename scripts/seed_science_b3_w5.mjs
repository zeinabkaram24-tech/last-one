import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Science_-_B3_-_W5-_Minia____a0a3718a.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 5;

// Science Timetable periods for Block 3:
// G2A: Sun P6, Tue P5, Thu P8
// G2B: Sun P5, Wed P7, Thu P7
// G2C: Sun P3, Mon P4, Thu P1

const SCIENCE_SCHEDULE = {
  G2A: [
    { dayKey: 'sun', day: 'Sunday', period: 6, title: 'Unit 6: Animals need protection — Revision', pages: 'Revision' },
    { dayKey: 'tue', day: 'Tuesday', period: 5, title: 'Unit 6: Animals need protection — Oral quiz on unit 6', pages: 'Oral quiz' },
    { dayKey: 'thu', day: 'Thursday', period: 8, title: 'Unit 6: Animals need protection — Revision', pages: 'Revision' },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 5, title: 'Unit 6: Animals need protection — Oral quiz on unit 6', pages: 'Oral quiz' },
    { dayKey: 'wed', day: 'Wednesday', period: 7, title: 'Unit 6: Animals need protection — Activity', pages: 'Activity' },
    { dayKey: 'thu', day: 'Thursday', period: 7, title: 'Unit 6: Animals need protection — Revision', pages: 'Revision' },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 3, title: 'Unit 6: Animals need protection — Revision', pages: 'Revision' },
    { dayKey: 'mon', day: 'Monday', period: 4, title: 'Unit 6: Animals need protection — Oral quiz on unit 6', pages: 'Oral quiz' },
    { dayKey: 'thu', day: 'Thursday', period: 1, title: 'Unit 6: Animals need protection — Revision', pages: 'Revision' },
  ],
};

async function main() {
  console.log('Starting Science Block 3 Week 5 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(SCIENCE_SCHEDULE)) {
    slots.forEach((slot) => {
      const isQuiz = slot.title.toLowerCase().includes('quiz');
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-science`,
        classId: cls,
        class_id: cls,
        day: slot.day,
        period: slot.period,
        subject: 'Science',
        title: slot.title,
        details: `${slot.title} • Teacher: Mrs./ Salma Ahmed`,
        pages: slot.pages,
        completed: false,
        block: BLOCK,
        week: WEEK,
      });

      // Add Tomorrow note for oral quiz on the day before the quiz session
      if (isQuiz) {
        newTomorrowNotes.push({
          id: `tn-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-science-quiz`,
          classId: cls,
          class_id: cls,
          targetDay: slot.day,
          subject: 'Science',
          period: slot.period,
          title: '🚨 Oral Quiz on Unit 6 (Science)',
          note: 'Oral Quiz on Unit 6',
          arabicNote: `🚨 تنبيه هام لمادة الساينس: غداً ${slot.day} موعد اختبار شفوي (Oral Quiz) على الوحدة السادسة (Unit 6: Animals need protection) لكلاس (${cls}). يرجى المراجعة والتحضير الجيد.`,
          bagItem: 'Science Copybook / Book (كتاب أو كشكول السাইনس)',
          isQuiz: true,
          categoryType: 'quiz',
          block: BLOCK,
          week: WEEK,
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
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newTomorrowNotes,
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
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Science')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w5-science`,
      title: 'Science Weekly Plan W5 B3',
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

  // Also upsert tomorrow notes as classwork entries in Supabase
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

  console.log('Successfully seeded and synced Science Block 3 Week 5!');
}

main().catch(console.error);
