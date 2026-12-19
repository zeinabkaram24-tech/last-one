import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_French_-_B3_-_W3-_Minia____fa3ba699.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_French_-_B3_-_W3-_Minia____fa3ba699.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 3;

// Exact French periods from src/data/timetables.ts:
// G2A (Mme. Doaa Fekry): 1er cours -> Tue P1 (Quiz 1), 2ème cours -> Wed P4, 3ème cours -> Thu P3 (Devoir P. 25/30 & colle/ciseaux)
// G2B (Mme. Doaa Fekry): 1er cours -> Sun P3 (Quiz 1), 2ème cours -> Mon P7, 3ème cours -> Thu P5 (Devoir P. 25/30 & colle/ciseaux)
// G2C (Mme. Lamia):      1er cours -> Sun P8 (Quiz 1), 2ème cours -> Tue P6, 3ème cours -> Wed P2 (Devoir P. 25/30 & colle/ciseaux)
const SESSIONS = {
  G2A: [
    { dayKey: 'tue', day: 'Tuesday', period: 1 },
    { dayKey: 'wed', day: 'Wednesday', period: 4 },
    { dayKey: 'thu', day: 'Thursday', period: 3, nextDueDay: 'Tuesday' },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 3 },
    { dayKey: 'mon', day: 'Monday', period: 7 },
    { dayKey: 'thu', day: 'Thursday', period: 5, nextDueDay: 'Sunday' },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 8 },
    { dayKey: 'tue', day: 'Tuesday', period: 6 },
    { dayKey: 'wed', day: 'Wednesday', period: 2, nextDueDay: 'Sunday' },
  ],
};

const COURSE_CONTENT = [
  {
    courseNum: 1,
    title: 'Unité 5 — Leçon 2: tu as mal où ? + Quiz 1',
    pages: 'Page 22 + Quiz 1 (leçon 1 qu’est-ce qu’e tu as?)',
    details:
      'Unité 5 — Leçon 2: tu as mal où ? (Page 22) & Quiz 1 (leçon 1 qu’est-ce qu’e tu as?) • Professeurs: Mme. Lamia Mohamed Thabet – Mme. Doaa Fekry',
  },
  {
    courseNum: 2,
    title: 'Unité 5 — Leçon 2: tu as mal où ? (suite)',
    pages: 'Page 23 \ 24 / 29',
    details:
      'Unité 5 — Leçon 2: tu as mal où ? (Pages 23, 24, 29) • Professeurs: Mme. Lamia Mohamed Thabet – Mme. Doaa Fekry',
  },
  {
    courseNum: 3,
    title: 'Unité 3/5 — Leçon 2: tu as mal où ? + Activité (Colle et ciseaux)',
    pages: 'Page 26 / 27 + Apportez de la colle et des ciseaux',
    details:
      'Leçon 2: tu as mal où ? (Page 26/27) — Apportez de la colle et des ciseaux (نشاط الصمغ والمقص) • Devoir: P. 25/30 • Professeurs: Mme. Lamia Mohamed Thabet – Mme. Doaa Fekry',
  },
];

const newClasswork = [];
const newHomework = [];
const newTomorrowNotes = [];

for (const [cls, slots] of Object.entries(SESSIONS)) {
  slots.forEach((slot, idx) => {
    const content = COURSE_CONTENT[idx];
    newClasswork.push({
      id: `cw-b3-w3-${cls.toLowerCase()}-${slot.dayKey}-french-c${content.courseNum}`,
      classId: cls,
      class_id: cls,
      day: slot.day,
      period: slot.period,
      subject: 'French',
      title: content.title,
      details: content.details,
      pages: content.pages,
      completed: false,
      block: BLOCK,
      week: WEEK,
    });

    // 1er cours Quiz 1 reminder / tomorrow note
    if (idx === 0) {
      const prevDayMap = { Tuesday: 'Monday', Sunday: 'Saturday' };
      const targetDay = slot.day;
      const assignedDay = prevDayMap[targetDay] || 'Saturday';
      newHomework.push({
        id: `hw-b3-w3-${cls.toLowerCase()}-${slot.dayKey}-french-quiz1`,
        classId: cls,
        class_id: cls,
        assignedDay: assignedDay,
        dueDay: targetDay,
        subject: 'French',
        task: '🚨 Quiz 1 de français (Leçon 1: Qu’est-ce que tu as?)',
        pages: 'Leçon 1',
        details: 'Préparer le Quiz 1 (leçon 1 qu’est-ce qu’e tu as?) en classe.',
        completed: false,
        priority: 'urgent',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });

      newTomorrowNotes.push({
        id: `tn-b3-w3-french-quiz1-${cls}-${targetDay}`,
        classId: cls,
        targetDay: targetDay,
        subject: 'French',
        period: slot.period,
        title: '🚨 كويز فرنش غداً (Quiz 1: Qu’est-ce que tu as?)',
        note: 'Quiz 1 (leçon 1 qu’est-ce qu’e tu as?)',
        arabicNote: `تذكير هام: كويز فرنسي غداً (${targetDay} - الحصة ${slot.period}) — Quiz 1 (Leçon 1: Qu’est-ce que tu as?).`,
        bagItem: 'Cahier de français & Manuel',
        isQuiz: true,
        categoryType: 'quiz',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });
    }

    // 3ème cours Homework & Supplies reminder
    if (content.courseNum === 3) {
      newHomework.push({
        id: `hw-b3-w3-${cls.toLowerCase()}-${slot.dayKey}-french-p25-30`,
        classId: cls,
        class_id: cls,
        assignedDay: slot.day,
        dueDay: slot.nextDueDay,
        subject: 'French',
        task: 'Devoir de français: P. 25/30 (Unité 5) 📝',
        pages: 'P. 25/30',
        details: 'Devoir de français: P. 25/30 — À étudier par l’élève: P. 25/30.',
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });

      // Tomorrow / supply reminder for glue & scissors
      const prevDayMapForThu = { Thursday: 'Wednesday' };
      const prevDayMapForWed = { Wednesday: 'Tuesday' };
      const prevDayMapForSun = { Sunday: 'Saturday' };
      const assignedPrepDay = slot.day === 'Thursday' ? 'Wednesday' : (slot.day === 'Wednesday' ? 'Tuesday' : 'Saturday');
      newTomorrowNotes.push({
        id: `tn-b3-w3-french-supplies-${cls}-${slot.day}`,
        classId: cls,
        targetDay: slot.day,
        subject: 'French',
        period: slot.period,
        title: '✂️ إحضار صمغ ومقص غداً حصة الفرنش (Colle et ciseaux)',
        note: 'Apportez de la colle et des ciseaux + Devoir P. 25/30',
        arabicNote: `تذكير لحصة غدًا (${slot.day} - الحصة ${slot.period}): يرجى إحضار الصمغ والمقص (Apportez de la colle et des ciseaux) لتنفيذ النشاط المدرسي.`,
        bagItem: 'صمغ (Colle) + مقص (Ciseaux) + كتاب الفرنش',
        isQuiz: false,
        categoryType: 'note',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
      });
    }
  });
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

function isTargetB3W3French(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'french' || subj === 'français' || subj === 'francais')
  );
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_french_b3_w3',
      fileName: 'Weekly_Plan_French_-_B3_-_W3-_Minia.pdf',
      fileSize: pdfStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'French',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'Le plan de la semaine - Français - Grade 2 - Block 3 - Week 3 (20/12/2026 à 24/12/2026) — Unité 5, Quiz 1 & Colle/Ciseaux (Mme. Lamia Mohamed Thabet – Mme. Doaa Fekry)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3French);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3French);
    
    // Merge tomorrow notes without duplicating
    if (Array.isArray(data.tomorrowNotes)) {
      data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W3French);
    } else {
      data.tomorrowNotes = newTomorrowNotes;
    }

    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W3French);
    }

    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3French);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('french')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('french')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3French(m)),
  ];
  fs.writeFileSync(MATERIALS_PATH, JSON.stringify(mergedMaterials, null, 2), 'utf8');
  console.log(`Updated ${MATERIALS_PATH} (total=${mergedMaterials.length})`);

  // 3. Sync to live Supabase (scoped strictly to G2A/G2B/G2C)
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  function packHomeworkDetails(details, pdfUrl) {
    let res = details ? String(details).trim() : '';
    if (pdfUrl) {
      res = res ? `${res} ||PDF_URL:${pdfUrl.trim()}` : `||PDF_URL:${pdfUrl.trim()}`;
    }
    return res || null;
  }

  await sb
    .from('classwork')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'French')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'French')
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
          existingNotes = parsed.filter((n) => !isTargetB3W3French(n));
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

  // Ensure active block/week is set to Block 3 Week 3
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
      section: mat.section,
      class_id: 'ALL',
      storage_url: mat.storageUrl,
      uploaded_at: mat.uploadedAt,
    },
    { onConflict: 'id' }
  );
  if (matErr) console.warn('Warning upserting material:', matErr.message);

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb
      .from('classwork')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'French')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'French')
      .in('class_id', CLASSES),
  ]);
  console.log(
    `Live Supabase synced! Verified B3W3 French: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
