import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W5-_Minia____913359b5.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 5;

const SESSIONS = [
  // Sunday 2027-1-3
  { classId: 'G2C', day: 'Sunday', period: 7, dayKey: 'sun' },
  { classId: 'G2A', day: 'Sunday', period: 8, dayKey: 'sun' },
  // Monday 2027-1-4
  { classId: 'G2B', day: 'Monday', period: 1, dayKey: 'mon' },
  // Wednesday 2027-1-6
  { classId: 'G2B', day: 'Wednesday', period: 8, dayKey: 'wed' },
  { classId: 'G2C', day: 'Wednesday', period: 1, dayKey: 'wed' },
  { classId: 'G2A', day: 'Wednesday', period: 5, dayKey: 'wed' },
  // Thursday 2027-1-7
  { classId: 'G2B', day: 'Thursday', period: 2, dayKey: 'thu' },
  { classId: 'G2A', day: 'Thursday', period: 7, dayKey: 'thu' },
  { classId: 'G2C', day: 'Thursday', period: 3, dayKey: 'thu' },
];

async function main() {
  console.log('Starting Social Studies Block 3 Week 5 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  SESSIONS.forEach((slot) => {
    const isWednesday = slot.day === 'Wednesday';
    const title = 'مراجعة — الوحدة الثالثة: مجتمع الجيران';
    const details = isWednesday
      ? 'الوحدة الثالثة: مجتمع الجيران — مراجعة أوراق العمل • ملاحظة: تم إرسال الواجب يوم الاربعاء ويتم تسليمه أول حصة في الأسبوع • المعلمة: أ/ منار حسن'
      : 'الوحدة الثالثة: مجتمع الجيران — مراجعة أوراق العمل • المعلمة: أ/ منار حسن';

    newClasswork.push({
      id: `cw-b3-w5-${slot.classId.toLowerCase()}-${slot.dayKey}-social`,
      classId: slot.classId,
      class_id: slot.classId,
      day: slot.day,
      period: slot.period,
      subject: 'Social Studies',
      title,
      details,
      pages: 'أوراق العمل',
      completed: false,
      block: BLOCK,
      week: WEEK,
    });

    if (isWednesday) {
      newTomorrowNotes.push({
        id: `tn-b3-w5-${slot.classId.toLowerCase()}-wed-social`,
        classId: slot.classId,
        class_id: slot.classId,
        targetDay: 'Sunday',
        subject: 'Social Studies',
        period: slot.period,
        title: '🌍 تسليم واجب الدراسات الاجتماعية (مراجعة الوحدة الثالثة)',
        note: 'Submit Social Studies revision sheet / homework',
        arabicNote: 'تذكير هام لمادة الدراسات الاجتماعية: تسليم واجب مراجعة الوحدة الثالثة (مجتمع الجيران) اليوم في أول حصة دراسات.',
        bagItem: 'أوراق العمل والدراسات',
        isQuiz: false,
        categoryType: 'note',
        block: BLOCK,
        week: WEEK,
      });
    }
  });

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newHomework,
    ];
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newHomework,
    ];
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'Social Studies')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w5-social`,
      title: 'Social Studies Weekly Plan W5 B3',
      subject: 'Social Studies',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'Social Studies')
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies');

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

  console.log('Successfully seeded and synced Social Studies Block 3 Week 5!');
}

main().catch(console.error);
