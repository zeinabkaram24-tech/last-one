import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_ICT_-_B3_-_W3-_Minia____f86aca53.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_ICT_-_B3_-_W3-_Minia____f86aca53.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 3;
const CLASSES = ['G2A', 'G2B', 'G2C'];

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
    title: 'Surveys and charts / Calculations in Excel — Differentiate between formula and function',
    pages: 'Study sheet W3 — Classwork W3 Pg. 21 - 25',
    details:
      'Block 3: Surveys and charts / Calculations in Excel — Session 1: • Differentiate between formula and function • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
  2: {
    title: 'Calculations in Excel — Use functions including (Sum - Max - Min - Count)',
    pages: 'Study sheet W3 — Classwork W3 Pg. 21 - 25',
    details:
      'Block 3: Surveys and charts / Calculations in Excel — Session 2: • Use functions including (Sum - Max - Min - Count) • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
  3: {
    title: 'Calculations in Excel — Activity (Type the survey on Excel)',
    pages: 'Study sheet W3 — Classwork W3 Pg. 21 - 25',
    details:
      'Block 3: Surveys and charts / Calculations in Excel — Session 3: • Activity (Type the survey on Excel) • Homework: Homework W3 Pg. 26 • Note: Please ensure the students bring: ICT sheet, Flash drive • Teachers: Mrs. Abeer Hassan / Ms. Mariam Ahmed',
  },
};

const newClasswork = [];
const newHomework = [];
const newTomorrowNotes = [];

for (const [cls, slots] of Object.entries(ICT_SCHEDULE)) {
  for (const slot of slots) {
    const content = SESSION_DETAILS[slot.session];
    newClasswork.push({
      id: `cw-b3-w3-${cls.toLowerCase()}-s${slot.session}-ict`,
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

    // Homework W3 Pg. 26 assigned on Session 3
    if (slot.session === 3) {
      newHomework.push({
        id: `hw-b3-w3-${cls.toLowerCase()}-${slot.dayKey}-ict`,
        classId: cls,
        class_id: cls,
        assignedDay: slot.day,
        dueDay: slot.nextDueDay,
        subject: 'ICT',
        task: 'ICT Homework — Homework W3 Pg. 26 (Calculations in Excel) 📝',
        pages: 'Homework W3 Pg. 26',
        details:
          'Block 3: Surveys and charts / Calculations in Excel — Complete Homework W3 Page 26.',
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });
    }

    // Supplies reminder in TomorrowView 1 day before each ICT session
    const arDay = ARABIC_DAY_NAMES[slot.day];
    newTomorrowNotes.push({
      id: `tn-b3-w3-ict-supplies-${cls}-${slot.dayKey}`,
      classId: cls,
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

function isTargetB3W3ICT(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'ict';
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_ict_b3_w3',
      fileName: 'Weekly_Plan_ICT_-_B3_-_W3-_Minia.pdf',
      fileSize: pdfStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'ICT',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'The Weekly Plan - ICT - Grade 2 - Block 3 - Week 3 (20/12/2026 to 24/12/2026) — Surveys and charts / Calculations in Excel (Mrs. Abeer Hassan / Ms. Mariam Ahmed)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3ICT);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3ICT);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W3ICT);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W3ICT);
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3ICT);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []).filter(
        (id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('ict'))
      );
      data.deletedTomorrowNoteIds = (Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []).filter(
        (id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('ict'))
      );
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3ICT(m)),
  ];
  fs.writeFileSync(MATERIALS_PATH, JSON.stringify(mergedMaterials, null, 2), 'utf8');
  console.log(`Updated ${MATERIALS_PATH} (total=${mergedMaterials.length})`);

  // 3. Sync to live Supabase
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  function packHomeworkDetails(details, pdfUrl) {
    let res = details ? String(details).trim() : '';
    if (pdfUrl) {
      res = res ? `${res} ||PDF_URL:${pdfUrl.trim()}` : `||PDF_URL:${pdfUrl.trim()}`;
    }
    return res || null;
  }

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT').in('class_id', CLASSES);
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT').in('class_id', CLASSES);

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
          existingNotes = parsed.filter((n) => !isTargetB3W3ICT(n));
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
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT').in('class_id', CLASSES),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'ICT').in('class_id', CLASSES),
  ]);
  console.log(`Live Supabase synced! Verified B3W3 ICT: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
