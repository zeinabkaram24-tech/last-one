import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W4-_Minia____02ab5b2e.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 4;

// Social Studies Weekly Plan (Block 3 Week 4: 27/12/2026 - 31/12/2026) — أ/ منار حسن
// Timetable periods:
// G2A: Sun P8, Wed P5, Thu P7
// G2B: Mon P1, Wed P8, Thu P2
// G2C: Sun P7, Wed P1, Thu P3

const SESSIONS = [
  // Sunday 2026-12-27
  { classId: 'G2C', day: 'Sunday', period: 7, dayKey: 'sun' },
  { classId: 'G2A', day: 'Sunday', period: 8, dayKey: 'sun' },
  // Monday 2026-12-28
  { classId: 'G2B', day: 'Monday', period: 1, dayKey: 'mon' },
  // Wednesday 2026-12-30
  { classId: 'G2B', day: 'Wednesday', period: 8, dayKey: 'wed', dueDay: 'Sunday' },
  { classId: 'G2C', day: 'Wednesday', period: 1, dayKey: 'wed', dueDay: 'Sunday' },
  { classId: 'G2A', day: 'Wednesday', period: 5, dayKey: 'wed', dueDay: 'Sunday' },
  // Thursday 2026-12-31
  { classId: 'G2B', day: 'Thursday', period: 2, dayKey: 'thu' },
  { classId: 'G2A', day: 'Thursday', period: 7, dayKey: 'thu' },
  { classId: 'G2C', day: 'Thursday', period: 3, dayKey: 'thu' },
];

async function main() {
  console.log('Starting Social Studies Block 3 Week 4 seeding...');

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
      id: `cw-b3-w4-${slot.classId.toLowerCase()}-${slot.dayKey}-social`,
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
      newHomework.push({
        id: `hw-b3-w4-${slot.classId.toLowerCase()}-wed-social`,
        classId: slot.classId,
        class_id: slot.classId,
        assignedDay: 'Wednesday',
        assigned_day: 'Wednesday',
        dueDay: 'Sunday',
        due_day: 'Sunday',
        subject: 'Social Studies',
        task: 'واجب الدراسات الاجتماعية — مراجعة أوراق العمل (الوحدة الثالثة) 📄',
        title: 'واجب مراجعة الوحدة الثالثة',
        details: 'الوحدة الثالثة: مجتمع الجيران — تم إرسال الواجب يوم الاربعاء ويتم تسليمه أول حصة في الأسبوع.',
        pages: 'أوراق العمل',
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        pdf_url: WEEKLY_PLAN_PDF_URL,
      });

      newTomorrowNotes.push({
        id: `tn-b3-w4-${slot.classId.toLowerCase()}-wed-social`,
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
        pdfUrl: WEEKLY_PLAN_PDF_URL,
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
      id: `mat-b3-w4-social`,
      title: 'Social Studies Weekly Plan W4 B3',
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

  const allHw = newHomework.map((h) => ({
    id: h.id,
    class_id: h.class_id || h.classId,
    assigned_day: h.assignedDay,
    due_day: h.dueDay,
    subject: h.subject,
    task: h.task,
    details: h.details ? `${h.details} ||PDF_URL:${h.pdfUrl}` : null,
    pages: h.pages || null,
    completed: false,
    priority: h.priority || 'normal',
    block: BLOCK,
    week: WEEK,
    is_link_task: false,
    link_url: h.pdfUrl || null,
  }));

  for (let i = 0; i < allHw.length; i += 50) {
    const { error } = await sb.from('homework').upsert(allHw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase HW upsert error:', error);
  }

  // Update planner_settings tomorrow_special_notes
  const { data: existingSetting } = await sb
    .from('planner_settings')
    .select('value')
    .eq('key', 'tomorrow_special_notes')
    .maybeSingle();

  let existingNotes = [];
  if (existingSetting && existingSetting.value) {
    try {
      const parsed = JSON.parse(existingSetting.value);
      if (Array.isArray(parsed)) {
        existingNotes = parsed.filter((n) => !(Number(n.block) === BLOCK && Number(n.week) === WEEK && n.subject === 'Social Studies'));
      }
    } catch {}
  }

  const mergedNotes = [...existingNotes, ...newTomorrowNotes];
  const { error: tnErr } = await sb.from('planner_settings').upsert(
    {
      key: 'tomorrow_special_notes',
      value: JSON.stringify(mergedNotes),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );
  if (tnErr) console.error('Supabase TN upsert error:', tnErr);

  console.log('Successfully seeded and synced Social Studies Block 3 Week 4!');
}

main().catch(console.error);
