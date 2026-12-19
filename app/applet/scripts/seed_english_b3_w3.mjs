import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_PATH = 'public/assets/aistudio/Weekly_Plan_English_-_B3_-_W3-_Minia____3333158d.pdf';
const SPELLING_BEE_PDF_FS_PATH = 'public/assets/aistudio/English_Spelling_Bee_B3_W3_Round1.pdf';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_English_-_B3_-_W3-_Minia____3333158d.pdf';
const SPELLING_BEE_PDF_URL = '/assets/aistudio/English_Spelling_Bee_B3_W3_Round1.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 3;
const CLASSES = ['G2A', 'G2B', 'G2C'];

async function extractSpellingBeeAndDictationPages() {
  const srcBytes = fs.readFileSync(SOURCE_PDF_PATH);
  const srcDoc = await PDFDocument.load(srcBytes);

  // Extract Pages 3 & 4 (0-indexed: 2, 3) - Spelling Bee Round 1 announcement (Grade 2 Wednesday 23rd) & Dictation List
  const sbDoc = await PDFDocument.create();
  const pageIndices = [2, 3].filter((idx) => idx < srcDoc.getPageCount());
  const copiedPages = await sbDoc.copyPages(srcDoc, pageIndices);
  copiedPages.forEach((p) => sbDoc.addPage(p));
  const sbBytes = await sbDoc.save();
  fs.writeFileSync(SPELLING_BEE_PDF_FS_PATH, sbBytes);

  console.log(`Extracted Spelling Bee & Dictation PDF (${copiedPages.length} pages, ${sbBytes.length} bytes)`);
  return {
    fullSize: srcBytes.length,
    sbSize: sbBytes.length,
  };
}

const DICTATION_WORDS = [
  'burger', 'sausages', 'fish', 'carrots', 'tomatoes', 'fries', 'chicken', 'water', 'milk'
].join(', ');

const SPELLING_BEE_DETAILS = `Dictation Words to study:
${DICTATION_WORDS}

Note: GRADE 2 SPELLING BEE ROUND 1 (ALL PARTS) on Wednesday, December 23rd, 2026!
ملحوظة المعلمة: مسابقة التهجئة Spelling Bee Round 1 (جميع الأجزاء للصف الثاني) يوم الأربعاء 23 ديسمبر 2026 — يرجى التدريب على نطق وكتابة الكلمات وقائمة الإملاء (Dictation List).`;

// Timetable periods for English:
// G2A: Sun P1, Mon P4, Tue P7, Wed P7, Thu P6
// G2B: Sun P1, Mon P5, Tue P7, Wed P1, Thu P3
// G2C: Sun P4, Mon P5, Tue P4, Wed P4, Thu P4

const newClasswork = [
  // Sunday 20-12-2026
  {
    id: 'cw-b3-w3-g2a-sun-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Food & Drinks',
    details: 'Unit: Food & Drinks — Food & Drinks (p.27,28,29,30,31) • Teacher: Tuqa Mmdouh',
    pages: 'p.27,28,29,30,31',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2b-sun-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Food & Drinks — Story',
    details: 'Unit: Food & Drinks — STORY (The ant & the grasshopper) • Teacher: Tuqa Mmdouh',
    pages: 'STORY (The ant & the grasshopper)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2c-sun-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 4,
    subject: 'English',
    title: 'Food & Drinks',
    details: 'Unit: Food & Drinks — Food & Drinks (p.27,28,29,30,31) • Teacher: Tuqa Mmdouh',
    pages: 'p.27,28,29,30,31',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 21-12-2026
  {
    id: 'cw-b3-w3-g2a-mon-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Monday',
    period: 4,
    subject: 'English',
    title: 'Food & Drinks — Making Offers & Animals + Story',
    details: 'Unit: Food & Drinks — Making Offers (p.31,32,33) & Animals + Story (p.36 - 37) • Teacher: Tuqa Mmdouh',
    pages: 'Making Offers p.31,32,33 — Animals + Story p.36 - 37',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2b-mon-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Food & Drinks',
    details: 'Unit: Food & Drinks — Food & Drinks (p.27,28,29,30,31) • Teacher: Tuqa Mmdouh',
    pages: 'p.27,28,29,30,31',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2c-mon-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Food & Drinks — Making Offers & Animals + Story',
    details: 'Unit: Food & Drinks — Making Offers (p.31,32,33) & Animals + Story (p.36 - 37) • Teacher: Tuqa Mmdouh',
    pages: 'Making Offers p.31,32,33 — Animals + Story p.36 - 37',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 22-12-2026
  {
    id: 'cw-b3-w3-g2a-tue-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Food & Drinks — Quiz & Dictation',
    details: 'Unit: Food & Drinks — Quiz & Dictation • Teacher: Tuqa Mmdouh',
    pages: 'Quiz & Dictation',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2b-tue-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Food & Drinks — Quiz & Dictation & Making Offers',
    details: 'Unit: Food & Drinks — Quiz & Dictation & Making Offers (p.31,32,33) • Teacher: Tuqa Mmdouh',
    pages: 'Making Offers p.31,32,33 & Quiz/Dictation',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2c-tue-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Tuesday',
    period: 4,
    subject: 'English',
    title: 'Food & Drinks — Dictation & Quiz',
    details: 'Unit: Food & Drinks — Dictation & Quiz • Teacher: Tuqa Mmdouh',
    pages: 'Dictation & Quiz',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 23-12-2026 — SPELLING BEE ROUND 1 FOR GRADE 2
  {
    id: 'cw-b3-w3-g2a-wed-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 7,
    subject: 'English',
    title: 'Food & Drinks — SPELLING BEE + Speaking & Story',
    details: 'Unit: Food & Drinks — SPELLING BEE ROUND 1 + Speaking & Story (The ant & the grasshopper) • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee + Speaking — Story (The ant & the grasshopper)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2b-wed-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 1,
    subject: 'English',
    title: 'Food & Drinks — SPELLING BEE + Speaking',
    details: 'Unit: Food & Drinks — SPELLING BEE ROUND 1 + Speaking • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee + Speaking',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2c-wed-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 4,
    subject: 'English',
    title: 'Food & Drinks — SPELLING BEE + Speaking & Story',
    details: 'Unit: Food & Drinks — SPELLING BEE ROUND 1 + Speaking & Story (The ant & the grasshopper) • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee + Speaking — Story (The ant & the grasshopper)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 24-12-2026
  {
    id: 'cw-b3-w3-g2a-thu-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 6,
    subject: 'English',
    title: 'Food & Drinks — REVISION (Extra sheets uploaded)',
    details: 'Unit: Food & Drinks — REVISION (Extra sheets are uploaded) • Homework: P. 65 • Teacher: Tuqa Mmdouh',
    pages: 'REVISION (Extra sheets uploaded)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2b-thu-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 3,
    subject: 'English',
    title: 'Food & Drinks — REVISION & Animals + Story',
    details: 'Unit: Food & Drinks — REVISION (Extra sheets uploaded) & Animals + Story (p.36 - 37) • Homework: P. 65 • Teacher: Tuqa Mmdouh',
    pages: 'REVISION (Extra sheets uploaded) — Animals + Story p.36 - 37',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w3-g2c-thu-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 4,
    subject: 'English',
    title: 'Food & Drinks — REVISION (Extra sheets uploaded)',
    details: 'Unit: Food & Drinks — REVISION (Extra sheets are uploaded) • Homework: P. 65 • Teacher: Tuqa Mmdouh',
    pages: 'REVISION (Extra sheets uploaded)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

const newHomework = [
  // Monday HW: Homework P. 66 (assigned Monday, due Tuesday/Wednesday)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w3-${cid.toLowerCase()}-mon-english-p66`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Monday',
    dueDay: 'Tuesday',
    subject: 'English',
    task: 'English Homework: P. 66 📝',
    pages: 'P. 66',
    details: 'Unit: Food & Drinks — Solve Homework P. 66.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  })),

  // Thursday HW: Homework P. 65 (assigned Thursday, due Sunday)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w3-${cid.toLowerCase()}-thu-english-p65`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    subject: 'English',
    task: 'English Homework: P. 65 📝',
    pages: 'P. 65',
    details: 'Unit: Food & Drinks — Solve Homework P. 65.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  })),

  // Tuesday Quiz & Dictation reminder
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w3-${cid.toLowerCase()}-mon-english-quiz`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Monday',
    dueDay: 'Tuesday',
    subject: 'English',
    task: '🚨 English Quiz & Dictation (Unit: Food & Drinks — غداً الثلاثاء)',
    pages: cid === 'G2B' ? 'Food & Drinks & Making Offers' : 'Unit: Food & Drinks',
    details:
      'Note: Quiz & Dictation on Tuesday (22-12-2026) — Unit: Food & Drinks.\nملحوظة المعلمة: كويز وإملاء لغة إنجليزية غداً الثلاثاء (22 ديسمبر) — مراجعة وحدة Food & Drinks وقائمة الإملاء.',
    completed: false,
    priority: 'urgent',
    block: BLOCK,
    week: WEEK,
  })),

  // Spelling Bee Round 1 study word list leading up to Wednesday Dec. 23rd, 2026
  ...CLASSES.flatMap((cid) =>
    [
      { day: 'Sunday', key: 'sun' },
      { day: 'Monday', key: 'mon' },
      { day: 'Tuesday', key: 'tue' },
    ].map(({ day, key }) => ({
      id: `hw-b3-w3-${cid.toLowerCase()}-${key}-english-spellingbee`,
      classId: cid,
      class_id: cid,
      assignedDay: day,
      dueDay: 'Wednesday',
      subject: 'English',
      task: '🐝 Spelling Bee Round 1 (Grade 2 — Dec. 23rd) & Dictation Study',
      pages: 'Spelling Bee Round 1 & Dictation List',
      details: SPELLING_BEE_DETAILS,
      completed: false,
      priority: day === 'Tuesday' ? 'urgent' : 'normal',
      block: BLOCK,
      week: WEEK,
      pdfUrl: SPELLING_BEE_PDF_URL,
    }))
  ),
];

const ENGLISH_TUESDAY_PERIODS = { G2A: 7, G2B: 7, G2C: 4 };
const ENGLISH_WEDNESDAY_PERIODS = { G2A: 7, G2B: 1, G2C: 4 };

const newTomorrowNotes = [
  // 1. Tuesday Quiz & Dictation alerts (shown on Monday TomorrowView)
  ...CLASSES.map((cid) => ({
    id: `tn-b3-w3-eng-dictation-${cid}-Tuesday`,
    classId: cid,
    targetDay: 'Tuesday',
    subject: 'English',
    period: ENGLISH_TUESDAY_PERIODS[cid],
    title: '🚨 كويز وإملاء لغة إنجليزية غداً (Quiz & Dictation — Food & Drinks)',
    note:
      cid === 'G2B'
        ? 'Tuesday 22-12-2026: Quiz & Dictation & Making Offers p.31,32,33 (Unit: Food & Drinks)'
        : 'Tuesday 22-12-2026: Quiz & Dictation (Unit: Food & Drinks)',
    arabicNote: `🚨 كويز وإملاء لغة إنجليزية غداً الثلاثاء (الحصة ${ENGLISH_TUESDAY_PERIODS[cid]}): مراجعة وحدة Food & Drinks والاستعداد للكويز والإملاء.`,
    bagItem: cid === 'G2B' ? 'English Copybook & Activity Book' : 'English Copybook (كشكول الإنجليزي)',
    isQuiz: true,
    categoryType: 'quiz',
    block: BLOCK,
    week: WEEK,
  })),

  // 2. Wednesday Spelling Bee Round 1 alerts (shown on Tuesday TomorrowView)
  ...CLASSES.map((cid) => ({
    id: `tn-b3-w3-eng-spellingbee-${cid}-Wednesday`,
    classId: cid,
    targetDay: 'Wednesday',
    subject: 'English',
    period: ENGLISH_WEDNESDAY_PERIODS[cid],
    title: '🐝 مسابقة Spelling Bee Round 1 غداً (Grade 2 — Dec. 23rd)',
    note: 'SPELLING BEE ROUND 1 (ALL PARTS) : DEC. 23rd, 2026 — Grade 2 Competition & Speaking.',
    arabicNote: `🐝 تذكير هام: غداً الأربعاء (23 ديسمبر - الحصة ${ENGLISH_WEDNESDAY_PERIODS[cid]}) مسابقة Spelling Bee Round 1 للصف الثاني! يرجى مراجعة قائمة الكلمات وقائمة الإملاء في الشيت المرفق.`,
    bagItem: 'Spelling Bee Word List & Dictation List',
    isQuiz: true,
    categoryType: 'quiz',
    block: BLOCK,
    week: WEEK,
    pdfUrl: SPELLING_BEE_PDF_URL,
  })),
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

function isTargetB3W3English(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'english';
}

async function main() {
  const sizes = await extractSpellingBeeAndDictationPages();

  const newMaterials = [
    {
      id: 'mat_weekly_plan_english_b3_w3',
      fileName: 'Weekly_Plan_English_-_B3_-_W3-_Minia.pdf',
      fileSize: sizes.fullSize,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'English',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'The Weekly Plan - English - Grade 2 - Block 3 - Week 3 (20-12-2026 to 24-12-2026) — Unit: Food & Drinks, Spelling Bee Round 1 (Wed) & Revision (Ms. Tuqa Mmdouh)',
    },
    {
      id: 'mat_english_b3_w3_spelling_bee_dictation',
      fileName: 'English_Spelling_Bee_B3_W3_Round1.pdf',
      fileSize: sizes.sbSize,
      storageUrl: SPELLING_BEE_PDF_URL,
      linkUrl: SPELLING_BEE_PDF_URL,
      subject: 'English',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Spelling Bee',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        '2026-2027 National NIES Spelling Bee Round 1 (Grade 2 - Dec 23rd, 2026) & Dictation List (Pages 3-4)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3English);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3English);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W3English);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(
        data.specialTeacherNotes,
        newTomorrowNotes,
        isTargetB3W3English
      );
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3English);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('eng')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('eng')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3English(m)),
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
    .eq('subject', 'English')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'English')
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
          existingNotes = parsed.filter((n) => !isTargetB3W3English(n));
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

  for (const mat of newMaterials) {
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
  }

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb
      .from('classwork')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'English')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'English')
      .in('class_id', CLASSES),
  ]);
  console.log(
    `Live Supabase synced! Verified B3W3 English: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
