import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_ICT_-_B3_-_W4-_Minia____7323ad59.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 4;

// Exact ICT periods from src/data/timetables.ts:
// G2A (Ms. Mariam): Sun P4, Tue P6, Wed P2
// G2B (Ms. Mariam): Sun P6 (Leadership / ICT), Tue P3, Thu P1
// G2C (Mrs. Abeer): Mon P7, Tue P1, Thu P2 (Leadership / ICT)
const ICT_SCHEDULE = {
  G2A: [
    { session: 1, dayKey: 'sun', day: 'Sunday', period: 4, noteSuffix: '' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 6, noteSuffix: '' },
    { session: 3, dayKey: 'wed', day: 'Wednesday', period: 2, nextDueDay: 'Sunday', noteSuffix: '' },
  ],
  G2B: [
    { session: 1, dayKey: 'sun', day: 'Sunday', period: 6, noteSuffix: ' (Leadership / ICT)' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 3, noteSuffix: '' },
    { session: 3, dayKey: 'thu', day: 'Thursday', period: 1, nextDueDay: 'Sunday', noteSuffix: '' },
  ],
  G2C: [
    { session: 1, dayKey: 'mon', day: 'Monday', period: 7, noteSuffix: '' },
    { session: 2, dayKey: 'tue', day: 'Tuesday', period: 1, noteSuffix: '' },
    { session: 3, dayKey: 'thu', day: 'Thursday', period: 2, nextDueDay: 'Monday', noteSuffix: ' (Leadership / ICT)' },
  ],
};

const ARABIC_DAY_NAMES = {
  Sunday: 'الأحد',
  Monday: 'الإثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
};

const SESSION_DETAILS = {
  1: {
    title: 'Block 3: Surveys and charts / Charts in Excel — Defining charts & Identifying types of charts',
    pages: 'Study sheet W4 — Classwork W4 Pg. 30-31-33',
    details:
      'Block 3: Surveys and charts / Charts in Excel — Session 1: • Defining charts • Identifying types of charts • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
  2: {
    title: 'Block 3: Charts in Excel — Plot simple pie chart',
    pages: 'Study sheet W4 — Classwork W4 Pg. 30-31-33',
    details:
      'Block 3: Surveys and charts / Charts in Excel — Session 2: • Plot simple pie chart • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
  3: {
    title: 'Block 3: Charts in Excel — Plot simple Bar chart',
    pages: 'Study sheet W4 — Classwork W4 Pg. 30-31-33',
    details:
      'Block 3: Surveys and charts / Charts in Excel — Session 3: • Plot simple Bar chart • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
};

async function main() {
  console.log('Starting ICT Block 3 Week 4 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(ICT_SCHEDULE)) {
    for (const slot of slots) {
      const content = SESSION_DETAILS[slot.session];
      newClasswork.push({
        id: `cw-b3-w4-${cls.toLowerCase()}-s${slot.session}-ict`,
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

      const arDay = ARABIC_DAY_NAMES[slot.day];
      newTomorrowNotes.push({
        id: `tn-b3-w4-ict-supplies-${cls}-${slot.dayKey}`,
        classId: cls,
        class_id: cls,
        targetDay: slot.day,
        subject: 'ICT',
        period: slot.period,
        title: '🔌 إحضار أدوات الـ ICT غداً (ICT Sheet & Flash Drive)',
        note: 'Please ensure the students bring: ICT sheet, Flash drive',
        arabicNote: `تذكير حصة الـ ICT غداً ${arDay} (الحصة ${slot.period}${slot.noteSuffix}): يرجى التأكد من إحضار (ICT sheet - Flash drive).`,
        bagItem: 'ICT sheet, Flash drive (شيت الـ ICT، الفلاش درايف)',
        isQuiz: false,
        categoryType: 'supplies',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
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

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w4-ict`,
      title: 'ICT Weekly Plan W4 B3',
      subject: 'ICT',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'ICT')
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
        existingNotes = parsed.filter((n) => !(Number(n.block) === BLOCK && Number(n.week) === WEEK && n.subject === 'ICT'));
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

  console.log('Successfully seeded and synced ICT Block 3 Week 4!');
}

main().catch(console.error);
