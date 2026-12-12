import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_PATH = 'public/assets/aistudio/Weekly_Plan_English_-_B3_-_W2-_Minia____f88e3d4e.pdf';
const SPELLING_BEE_PDF_FS_PATH = 'public/assets/aistudio/English_Spelling_Bee_B3_W2_Round1.pdf';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_English_-_B3_-_W2-_Minia____f88e3d4e.pdf';
const SPELLING_BEE_PDF_URL = '/assets/aistudio/English_Spelling_Bee_B3_W2_Round1.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 2;
const CLASSES = ['G2A', 'G2B', 'G2C'];

async function extractSpellingBeePages() {
  const srcBytes = fs.readFileSync(SOURCE_PDF_PATH);
  const srcDoc = await PDFDocument.load(srcBytes);

  // Extract Pages 3..7 (0-indexed: 2, 3, 4, 5, 6) - Spelling Bee Round 1 announcement + full 4-part word lists
  const sbDoc = await PDFDocument.create();
  const pageIndices = [2, 3, 4, 5, 6].filter((idx) => idx < srcDoc.getPageCount());
  const copiedPages = await sbDoc.copyPages(srcDoc, pageIndices);
  copiedPages.forEach((p) => sbDoc.addPage(p));
  const sbBytes = await sbDoc.save();
  fs.writeFileSync(SPELLING_BEE_PDF_FS_PATH, sbBytes);

  console.log(`Extracted Spelling Bee Round 1 PDF (${copiedPages.length} pages, ${sbBytes.length} bytes)`);
  return {
    fullSize: srcBytes.length,
    sbSize: sbBytes.length,
  };
}

// Spelling Bee Round 1 (All Parts) — Dec. 17th, 2026 (Pages 4-7 of the PDF)
const SPELLING_BEE_WORDS = [
  // Page 4
  'bath', 'mirror', 'bookcase', 'bed', 'camera', 'board', 'kitchen', 'clock', 'game', 'cupboard',
  'flat', 'lamp', 'garage', 'desk', 'window',
  // Page 5
  'mat', 'kite', 'purple', 'watch', 'whiteboard', 'teacher', 'alien', 'computer', 'phone', 'robot',
  'television', 'lorry', 'sofa', 'brown', 'blue',
  // Page 6
  'yellow', 'orange', 'grey', 'quieter', 'louder', 'minus', 'between', 'soft', 'hard', 'seed',
  'triangle', 'square', 'oval', 'roots', 'stem',
  // Page 7
  'leaves', 'half', 'quarter', "o'clock", 'rock', 'big', 'small', 'shiny', 'dull', 'smooth',
  'rough', 'solid', 'liquid', 'gas',
].join(', ');

const SPELLING_BEE_DETAILS = `Words to study:
${SPELLING_BEE_WORDS}

Note: SPELLING BEE ROUND 1 (ALL PARTS) on Thursday, December 17th, 2026!
ملحوظة المعلمة: مسابقة التهجئة Spelling Bee Round 1 (جميع الأجزاء) يوم الخميس 17 ديسمبر 2026 — يرجى التدريب على نطق وكتابة الكلمات من البطاقات التفاعلية والشيت المرفق.`;

// Exact English periods from src/data/timetables.ts:
// G2A: Sun P1(&P2), Mon P4(&P5), Tue P7, Wed P7, Thu P6
// G2B: Sun P1, Mon P5(&P6), Tue P7(&P8), Wed P1, Thu P3(&P4)
// G2C: Sun P4(&P5), Mon P5(&P6), Tue P4, Wed P4(&P5), Thu P4
const newClasswork = [
  // Sunday 13-12-2026
  {
    id: 'cw-b3-w2-g2a-sun-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Hobbies & Story',
    details: 'Unit: Hobbies — Hobbies (p.13,14,15,16) & Story (p.26) • Teacher: Tuqa Mmdouh',
    pages: 'p.13,14,15,16 – Story p.26',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-sun-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Hobbies',
    details: 'Unit: Hobbies — Hobbies (p. 13,14,15) • Teacher: Tuqa Mmdouh',
    pages: 'p. 13,14,15',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-sun-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 4,
    subject: 'English',
    title: 'Hobbies & Story',
    details: 'Unit: Hobbies — Hobbies (p.13,14,15,16) & Story (p.26) • Teacher: Tuqa Mmdouh',
    pages: 'p.13,14,15,16 – Story p.26',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 14-12-2026
  {
    id: 'cw-b3-w2-g2a-mon-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Monday',
    period: 4,
    subject: 'English',
    title: 'Hobbies — Kid’s Box',
    details: 'Unit: Hobbies — Kid’s Box (p.70,72,73,74) • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box p.70,72,73,74',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-mon-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Hobbies, Story & Kid’s Box',
    details: 'Unit: Hobbies — Hobbies (p.16), Story (p. 26) & Kid’s Box (p.70,72) • Teacher: Tuqa Mmdouh',
    pages: 'Hobbies p.16 – Story p. 26 – Kid’s Box p.70,72',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-mon-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Hobbies — Kid’s Box',
    details: 'Unit: Hobbies — Kid’s Box (p. 70,72,73,74) • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box p. 70,72,73,74',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 15-12-2026
  {
    id: 'cw-b3-w2-g2a-tue-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Hobbies — Quiz & Dictation',
    details: 'Unit: Hobbies — Quiz & Dictation • Teacher: Tuqa Mmdouh',
    pages: 'Quiz & Dictation',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-tue-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Hobbies — Quiz & Dictation & Kid’s Box',
    details: 'Unit: Hobbies — Quiz & Dictation & Kid’s Box (p. 73,74) • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box p. 73,74',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-tue-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Tuesday',
    period: 4,
    subject: 'English',
    title: 'Hobbies — Dictation & Quiz',
    details: 'Unit: Hobbies — Dictation & Quiz • Teacher: Tuqa Mmdouh',
    pages: 'Dictation & Quiz',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 16-12-2026 — SPORTS DAY (All classes)
  {
    id: 'cw-b3-w2-g2a-wed-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 7,
    subject: 'English',
    title: 'SPORTS DAY 🏅',
    details: 'Wednesday 16-12-2026: SPORTS DAY (All Grade 2 classes) • Teacher: Tuqa Mmdouh',
    pages: 'SPORTS DAY',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-wed-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 1,
    subject: 'English',
    title: 'SPORTS DAY 🏅',
    details: 'Wednesday 16-12-2026: SPORTS DAY (All Grade 2 classes) • Teacher: Tuqa Mmdouh',
    pages: 'SPORTS DAY',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-wed-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 4,
    subject: 'English',
    title: 'SPORTS DAY 🏅',
    details: 'Wednesday 16-12-2026: SPORTS DAY (All Grade 2 classes) • Teacher: Tuqa Mmdouh',
    pages: 'SPORTS DAY',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 17-12-2026
  {
    id: 'cw-b3-w2-g2a-thu-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 6,
    subject: 'English',
    title: 'Hobbies — Spelling Bee (Round 1 - All Parts)',
    details: 'Unit: Hobbies — SPELLING BEE ROUND 1 (ALL PARTS) : DEC. 17th, 2026 • Homework: P. 61 • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee (Round 1)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2b-thu-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 3,
    subject: 'English',
    title: 'Hobbies — Spelling Bee & Kid’s Box',
    details: 'Unit: Hobbies — SPELLING BEE ROUND 1 (ALL PARTS) : DEC. 17th, 2026 & Kid’s Box (p. 73,74) • Homework: P. 61 • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee – Kid’s Box p. 73,74',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-thu-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 4,
    subject: 'English',
    title: 'Hobbies — Spelling Bee (Round 1 - All Parts)',
    details: 'Unit: Hobbies — SPELLING BEE ROUND 1 (ALL PARTS) : DEC. 17th, 2026 • Homework: P. 61 • Teacher: Tuqa Mmdouh',
    pages: 'Spelling Bee (Round 1)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

const newHomework = [
  // Thursday HW: Homework P. 61 (for all classes)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w2-${cid.toLowerCase()}-thu-english`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    subject: 'English',
    task: 'English Homework: P. 61 📝',
    pages: 'P. 61',
    details: 'Unit: Hobbies — Homework P. 61.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
  })),

  // Monday preparation for Tuesday Quiz & Dictation (Unit: Hobbies)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w2-${cid.toLowerCase()}-mon-english-quiz`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Monday',
    dueDay: 'Tuesday',
    subject: 'English',
    task: '🚨 English Quiz & Dictation (Unit: Hobbies — غداً الثلاثاء)',
    pages: cid === 'G2B' ? 'Hobbies & Quiz/Dictation' : 'Unit: Hobbies',
    details:
      'Note: Quiz & Dictation on Tuesday (15-12-2026) — Unit: Hobbies.\nملحوظة المعلمة: كويز وإملاء لغة إنجليزية غداً الثلاثاء (15 ديسمبر) — مراجعة درس Hobbies.',
    completed: false,
    priority: 'urgent',
    block: BLOCK,
    week: WEEK,
  })),

  // Spelling Bee Round 1 (All Parts) study word list leading up to Thursday Dec. 17th, 2026
  ...CLASSES.flatMap((cid) =>
    [
      { day: 'Saturday', key: 'sat' },
      { day: 'Sunday', key: 'sun' },
      { day: 'Monday', key: 'mon' },
      { day: 'Tuesday', key: 'tue' },
      { day: 'Wednesday', key: 'wed' },
    ].map(({ day, key }) => ({
      id: `hw-b3-w2-${cid.toLowerCase()}-${key}-english-spellingbee`,
      classId: cid,
      class_id: cid,
      assignedDay: day,
      dueDay: 'Thursday',
      subject: 'English',
      task: '🐝 Spelling Bee Round 1 (All Parts — Dec. 17th) Word List',
      pages: 'Spelling Bee Round 1 (All Parts)',
      details: SPELLING_BEE_DETAILS,
      completed: false,
      priority: day === 'Wednesday' ? 'urgent' : 'normal',
      block: BLOCK,
      week: WEEK,
      pdfUrl: SPELLING_BEE_PDF_URL,
    }))
  ),
];

const ENGLISH_TUESDAY_PERIODS = { G2A: 7, G2B: 7, G2C: 4 };
const ENGLISH_WEDNESDAY_PERIODS = { G2A: 7, G2B: 1, G2C: 4 };
const ENGLISH_THURSDAY_PERIODS = { G2A: 6, G2B: 3, G2C: 4 };

const newTomorrowNotes = [
  // 1. Tuesday Quiz & Dictation alerts (shown on Monday TomorrowView)
  ...CLASSES.map((cid) => ({
    id: `tn-b3-w2-eng-dictation-${cid}-Tuesday`,
    classId: cid,
    targetDay: 'Tuesday',
    subject: 'English',
    period: ENGLISH_TUESDAY_PERIODS[cid],
    title: '🚨 كويز وإملاء لغة إنجليزية غداً (Quiz & Dictation — Hobbies)',
    note:
      cid === 'G2B'
        ? 'Tuesday 15-12-2026: Quiz & Dictation & Kid’s Box p. 73,74 (Unit: Hobbies)'
        : 'Tuesday 15-12-2026: Quiz & Dictation (Unit: Hobbies)',
    arabicNote: `🚨 كويز وإملاء لغة إنجليزية غداً الثلاثاء (الحصة ${ENGLISH_TUESDAY_PERIODS[cid]}): مراجعة وحدة Hobbies والاستعداد للكويز والإملاء.`,
    bagItem: cid === 'G2B' ? 'English Copybook & Kid’s Box' : 'English Copybook (كشكول الإنجليزي)',
    isQuiz: true,
    categoryType: 'quiz',
    block: BLOCK,
    week: WEEK,
  })),

  // 2. Wednesday SPORTS DAY reminder (shown on Tuesday TomorrowView)
  ...CLASSES.map((cid) => ({
    id: `tn-b3-w2-sports-day-${cid}-Wednesday`,
    classId: cid,
    targetDay: 'Wednesday',
    subject: 'English',
    period: ENGLISH_WEDNESDAY_PERIODS[cid],
    title: '🏅 غداً اليوم الرياضي (SPORTS DAY)',
    note: 'Wednesday 16-12-2026: SPORTS DAY (All Grade 2 classes: 2A, 2B, 2C)',
    arabicNote:
      '🏅 تذكير هام: غداً الأربعاء (16 ديسمبر) هو اليوم الرياضي (SPORTS DAY) لجميع فصول الصف الثاني — يرجى ارتداء الزي الرياضي والحذاء الرياضي وإحضار زجاجة مياه.',
    bagItem: 'الزي الرياضي (PE Uniform) + حذاء رياضي + زجاجة مياه',
    isQuiz: false,
    categoryType: 'note',
    block: BLOCK,
    week: WEEK,
  })),

  // 3. Thursday SPELLING BEE ROUND 1 (ALL PARTS) alerts (shown on Wednesday TomorrowView)
  ...CLASSES.map((cid) => ({
    id: `tn-b3-w2-eng-spellingbee-${cid}-Thursday`,
    classId: cid,
    targetDay: 'Thursday',
    subject: 'English',
    period: ENGLISH_THURSDAY_PERIODS[cid],
    title: '🐝 مسابقة Spelling Bee Round 1 غداً (All Parts — Dec. 17th)',
    note: 'SPELLING BEE ROUND 1 (ALL PARTS) : DEC. 17th, 2026 — Review all 4 parts of the Spelling Bee word list.',
    arabicNote: `🐝 تذكير هام: غداً الخميس (17 ديسمبر - الحصة ${ENGLISH_THURSDAY_PERIODS[cid]}) مسابقة Spelling Bee Round 1 (جميع الأجزاء)! يرجى مراجعة قائمة الكلمات الكاملة في الشيت المرفق والتأكد من تحديث الصورة الرمزية بشعار المدرسة على الموقع.`,
    bagItem:
      cid === 'G2B'
        ? 'Spelling Bee List (All Parts) & Kid’s Box'
        : 'Spelling Bee Word List (All Parts)',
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

function isTargetB3W2English(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return Number(item?.block) === BLOCK && Number(item?.week) === WEEK && subj === 'english';
}

async function main() {
  const sizes = await extractSpellingBeePages();

  const newMaterials = [
    {
      id: 'mat_weekly_plan_english_b3_w2',
      fileName: 'Weekly_Plan_English_-_B3_-_W2-_Minia.pdf',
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
        'The Weekly Plan - English - Grade 2 - Block 3 - Week 2 (13-12-2026 to 17-12-2026) — Unit: Hobbies, Sports Day (Wed) & Spelling Bee Round 1 (Thu) (Ms. Tuqa Mmdouh)',
    },
    {
      id: 'mat_english_b3_w2_spelling_bee_round1',
      fileName: 'English_Spelling_Bee_B3_W2_Round1.pdf',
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
        '2026-2027 National NIES Spelling Bee Round 1 (All Parts - Dec 17th, 2026) Announcement & Complete Word Lists (Pages 3–7)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W2English);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W2English);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W2English);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(
        data.specialTeacherNotes,
        newTomorrowNotes,
        isTargetB3W2English
      );
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W2English);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('eng')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('eng')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W2English(m)),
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
          existingNotes = parsed.filter((n) => !isTargetB3W2English(n));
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
    `Live Supabase synced! Verified B3W2 English: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
