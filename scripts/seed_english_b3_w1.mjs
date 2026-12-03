import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_PATH = 'public/assets/aistudio/Weekly_Plan_English_-_B3_-_W1-_Minia____4169ce12.pdf';
const SPELLING_BEE_PAGE3_PATH = 'public/assets/aistudio/English_Spelling_Bee_B3_W1_Page3.pdf';
const DICTATION_PAGE4_PATH = 'public/assets/aistudio/English_Dictation_B3_W1_Clothes_Page4.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

async function extractPages() {
  const srcBytes = fs.readFileSync(SOURCE_PDF_PATH);
  const srcDoc = await PDFDocument.load(srcBytes);

  // Extract Page 3 (0-indexed: 2) - National NIES Spelling Bee Round 1 Announcement
  const sbDoc = await PDFDocument.create();
  const [page3] = await sbDoc.copyPages(srcDoc, [2]);
  sbDoc.addPage(page3);
  const sbBytes = await sbDoc.save();
  fs.writeFileSync(SPELLING_BEE_PAGE3_PATH, sbBytes);

  // Extract Page 4 (0-indexed: 3) - Grade 2 Dictation List (Clothes)
  const dictDoc = await PDFDocument.create();
  const [page4] = await dictDoc.copyPages(srcDoc, [3]);
  dictDoc.addPage(page4);
  const dictBytes = await dictDoc.save();
  fs.writeFileSync(DICTATION_PAGE4_PATH, dictBytes);

  console.log(`✅ Extracted Page 3 (${sbBytes.length} bytes) & Page 4 (${dictBytes.length} bytes)`);
  return {
    fullSize: srcBytes.length,
    sbSize: sbBytes.length,
    dictSize: dictBytes.length,
  };
}

const DICTATION_PDF_URL = '/assets/aistudio/English_Dictation_B3_W1_Clothes_Page4.pdf';
const SPELLING_BEE_PDF_URL = '/assets/aistudio/English_Spelling_Bee_B3_W1_Page3.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_English_-_B3_-_W1-_Minia____4169ce12.pdf';

const DICTATION_WORDS = 'Shirt, Jeans, Sunglasses, Hat, Glasses, Handbag, Dress, Skirt, Jacket, Pants';

const DICTATION_DETAILS_DEFAULT = `Words to study:
${DICTATION_WORDS}

Note: Quiz & Dictation on Tuesday (8-12-2026) — Unit: Clothes.
ملحوظة المعلمة: كويز وإملاء لغة إنجليزية يوم الثلاثاء (8 ديسمبر): مراجعة وحدة Clothes وحفظ الكلمات الـ 10 الموضحة في البطاقات وفي الشيت المرفق.`;

const DICTATION_DETAILS_G2B = `Words to study:
${DICTATION_WORDS}

Note: Our clothes — Quiz & Dictation (p. 5,6) on Tuesday (8-12-2026).
ملحوظة المعلمة: كويز وإملاء لغة إنجليزية يوم الثلاثاء (8 ديسمبر): مراجعة درس Our clothes (p. 5,6) وحفظ الكلمات الـ 10 الموضحة في البطاقات وفي الشيت المرفق.`;

// Exact English periods from src/data/timetables.ts:
// G2A: Sun P1, Mon P4, Tue P7, Wed P7, Thu P6
// G2B: Sun P1, Mon P5, Tue P7, Wed P1, Thu P3
// G2C: Sun P4, Mon P5, Tue P4, Wed P4, Thu P4

const newClasswork = [
  // Sunday 6-12-2026
  {
    id: 'cw-b3-w1-g2a-sun-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Clothes — Our clothes',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 2,3,4',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2b-sun-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'Clothes — Movers- Reading',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 11,12',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2c-sun-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 4,
    subject: 'English',
    title: 'Clothes — Our clothes',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 2,3,4',
    completed: false,
    block: 3,
    week: 1,
  },

  // Monday 7-12-2026
  {
    id: 'cw-b3-w1-g2a-mon-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Monday',
    period: 4,
    subject: 'English',
    title: 'Clothes — Our clothes & Movers',
    details: 'Unit: Clothes — Our clothes (p. 5,6) & Movers (p. 11,12) • المعلمة: Tuqa Mmdouh',
    pages: 'p. 6,5 – 11,12',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2b-mon-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Clothes — Our clothes',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 5,6',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2c-mon-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'Clothes — Our clothes – Movers-Reading',
    details: 'Unit: Clothes — Our clothes (p. 5,6) & Movers-Reading (p. 11,12) • المعلمة: Tuqa Mmdouh',
    pages: 'p. 5,6 – 11,12',
    completed: false,
    block: 3,
    week: 1,
  },

  // Tuesday 8-12-2026
  {
    id: 'cw-b3-w1-g2a-tue-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Clothes — Quiz & Dictation',
    details: `Unit: Clothes — Quiz & Dictation (Words: ${DICTATION_WORDS}) • المعلمة: Tuqa Mmdouh`,
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2b-tue-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'Clothes — Our clothes - QUIZ & DICTATION',
    details: `Unit: Clothes — Our clothes (p. 5,6) QUIZ & DICTATION (Words: ${DICTATION_WORDS}) • المعلمة: Tuqa Mmdouh`,
    pages: 'p. 5,6',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2c-tue-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Tuesday',
    period: 4,
    subject: 'English',
    title: 'Clothes — Dictation & Quiz',
    details: `Unit: Clothes — Dictation & Quiz (Words: ${DICTATION_WORDS}) • المعلمة: Tuqa Mmdouh`,
    completed: false,
    block: 3,
    week: 1,
  },

  // Wednesday 9-12-2026
  {
    id: 'cw-b3-w1-g2a-wed-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 7,
    subject: 'English',
    title: 'Clothes — Has & have',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 7,9,10',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2b-wed-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 1,
    subject: 'English',
    title: 'Clothes — Kid’s Box',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 66,67',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2c-wed-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 4,
    subject: 'English',
    title: 'Clothes — Has & have',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 7,9,10',
    completed: false,
    block: 3,
    week: 1,
  },

  // Thursday 10-12-2026
  {
    id: 'cw-b3-w1-g2a-thu-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 6,
    subject: 'English',
    title: 'Clothes — Kid’s Box',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 66,67',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2b-thu-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 3,
    subject: 'English',
    title: 'Clothes — Has & have',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 7,9,10',
    completed: false,
    block: 3,
    week: 1,
  },
  {
    id: 'cw-b3-w1-g2c-thu-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 4,
    subject: 'English',
    title: 'Clothes — Kid’s Box',
    details: 'Unit: Clothes • المعلمة: Tuqa Mmdouh',
    pages: 'p. 66,67',
    completed: false,
    block: 3,
    week: 1,
  },
];

const CLASSES = ['G2A', 'G2B', 'G2C'];

const newHomework = [
  // Monday HW: P. 58,59 (for all classes)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w1-${cid.toLowerCase()}-mon-english`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Monday',
    dueDay: 'Thursday',
    subject: 'English',
    task: 'English Homework: P. 58,59 📝',
    pages: 'P. 58,59',
    details: 'Unit: Clothes — Homework P. 58,59. (Any changes that may happen are due to changes in schedules).',
    completed: false,
    priority: 'normal',
    block: 3,
    week: 1,
  })),

  // Thursday HW: P. 60 (for all classes)
  ...CLASSES.map((cid) => ({
    id: `hw-b3-w1-${cid.toLowerCase()}-thu-english`,
    classId: cid,
    class_id: cid,
    assignedDay: 'Thursday',
    dueDay: 'Sunday',
    subject: 'English',
    task: 'English Homework: P. 60 📝',
    pages: 'P. 60',
    details: 'Unit: Clothes — Homework P. 60.',
    completed: false,
    priority: 'normal',
    block: 3,
    week: 1,
  })),

  // Dictation & Quiz Preparation (Saturday, Sunday, Monday leading up to Tuesday 8-12-2026)
  ...CLASSES.flatMap((cid) => {
    const isG2B = cid === 'G2B';
    const pages = isG2B ? 'Our clothes p. 5,6 & Dictation List' : 'Dictation List (Clothes)';
    const details = isG2B ? DICTATION_DETAILS_G2B : DICTATION_DETAILS_DEFAULT;
    return [
      {
        id: `hw-b3-w1-${cid.toLowerCase()}-sat-english-dictation`,
        classId: cid,
        class_id: cid,
        assignedDay: 'Saturday',
        dueDay: 'Tuesday',
        subject: 'English',
        task: '🚨 English Quiz & Dictation List: Clothes (كويز وإملاء الإنجليزي الثلاثاء)',
        pages,
        details,
        completed: false,
        priority: 'urgent',
        block: 3,
        week: 1,
        pdfUrl: DICTATION_PDF_URL,
      },
      {
        id: `hw-b3-w1-${cid.toLowerCase()}-sun-english-dictation`,
        classId: cid,
        class_id: cid,
        assignedDay: 'Sunday',
        dueDay: 'Tuesday',
        subject: 'English',
        task: '🚨 English Quiz & Dictation List: Clothes (كويز وإملاء الإنجليزي الثلاثاء)',
        pages,
        details,
        completed: false,
        priority: 'urgent',
        block: 3,
        week: 1,
        pdfUrl: DICTATION_PDF_URL,
      },
      {
        id: `hw-b3-w1-${cid.toLowerCase()}-mon-english-dictation`,
        classId: cid,
        class_id: cid,
        assignedDay: 'Monday',
        dueDay: 'Tuesday',
        subject: 'English',
        task: '🚨 English Quiz & Dictation List: Clothes (كويز وإملاء الإنجليزي غداً الثلاثاء)',
        pages,
        details,
        completed: false,
        priority: 'urgent',
        block: 3,
        week: 1,
        pdfUrl: DICTATION_PDF_URL,
      },
    ];
  }),
];

const newTomorrowNotes = [
  // Tuesday Quiz & Dictation alerts (shown on Monday TomorrowView)
  {
    id: 'tn-b3-w1-eng-dictation-G2A-Tuesday',
    classId: 'G2A',
    targetDay: 'Tuesday',
    subject: 'English',
    period: 7,
    title: '🚨 كويز وإملاء لغة إنجليزية غداً (Quiz & Dictation: Clothes)',
    note: `Quiz & Dictation (Clothes): ${DICTATION_WORDS}`,
    arabicNote: `🚨 كويز وإملاء لغة إنجليزية غداً الثلاثاء (الحصة السابعة): حفظ وكتابة كلمات الإملاء الـ 10 (Shirt, Jeans, Sunglasses, Hat, Glasses, Handbag, Dress, Skirt, Jacket, Pants) مع مراجعة وحدة Clothes.`,
    bagItem: 'English Copybook (كشكول الإنجليزي)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 3,
    week: 1,
    pdfUrl: DICTATION_PDF_URL,
  },
  {
    id: 'tn-b3-w1-eng-dictation-G2B-Tuesday',
    classId: 'G2B',
    targetDay: 'Tuesday',
    subject: 'English',
    period: 7,
    title: '🚨 كويز وإملاء لغة إنجليزية غداً (Our clothes p. 5,6 — Quiz & Dictation)',
    note: `Our clothes (p. 5,6) - QUIZ & DICTATION: ${DICTATION_WORDS}`,
    arabicNote: `🚨 كويز وإملاء لغة إنجليزية غداً الثلاثاء (الحصة السابعة - Our clothes p. 5,6): مراجعة ص 5، 6 وحفظ كلمات الإملاء الـ 10 (Shirt, Jeans, Sunglasses, Hat, Glasses, Handbag, Dress, Skirt, Jacket, Pants).`,
    bagItem: 'English Copybook & Our clothes (p. 5,6)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 3,
    week: 1,
    pdfUrl: DICTATION_PDF_URL,
  },
  {
    id: 'tn-b3-w1-eng-dictation-G2C-Tuesday',
    classId: 'G2C',
    targetDay: 'Tuesday',
    subject: 'English',
    period: 4,
    title: '🚨 كويز وإملاء لغة إنجليزية غداً (Dictation & Quiz: Clothes)',
    note: `Dictation & Quiz (Clothes): ${DICTATION_WORDS}`,
    arabicNote: `🚨 كويز وإملاء لغة إنجليزية غداً الثلاثاء (الحصة الرابعة): حفظ وكتابة كلمات الإملاء الـ 10 (Shirt, Jeans, Sunglasses, Hat, Glasses, Handbag, Dress, Skirt, Jacket, Pants) مع مراجعة وحدة Clothes.`,
    bagItem: 'English Copybook (كشكول الإنجليزي)',
    isQuiz: true,
    categoryType: 'quiz',
    block: 3,
    week: 1,
    pdfUrl: DICTATION_PDF_URL,
  },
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

async function main() {
  const sizes = await extractPages();

  const newMaterials = [
    {
      id: 'mat_weekly_plan_english_b3_w1',
      fileName: 'Weekly_Plan_English_-_B3_-_W1-_Minia.pdf',
      fileSize: sizes.fullSize,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'English',
      grade: 'Grade 2',
      term: 'Term 1',
      block: 3,
      week: 1,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: '2026-12-03T05:15:00.000Z',
      description: 'The Weekly Plan - English - Grade 2 - Block 3 - Week 1 (6-12-2026 to 10-12-2026) — Unit: Clothes (Ms. Tuqa Mmdouh)',
    },
    {
      id: 'mat_english_b3_w1_dictation_list',
      fileName: 'English_Dictation_B3_W1_Clothes_Page4.pdf',
      fileSize: sizes.dictSize,
      storageUrl: DICTATION_PDF_URL,
      linkUrl: DICTATION_PDF_URL,
      subject: 'English',
      grade: 'Grade 2',
      term: 'Term 1',
      block: 3,
      week: 1,
      section: 'Dictation',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: '2026-12-03T05:15:00.000Z',
      description: 'Grade 2 Dictation List (10 Clothes Words: Shirt, Jeans, Sunglasses, Hat, Glasses, Handbag, Dress, Skirt, Jacket, Pants) — Block 3 Week 1',
    },
    {
      id: 'mat_english_b3_w1_spelling_bee_announcement',
      fileName: 'English_Spelling_Bee_B3_W1_Page3.pdf',
      fileSize: sizes.sbSize,
      storageUrl: SPELLING_BEE_PDF_URL,
      linkUrl: SPELLING_BEE_PDF_URL,
      subject: 'English',
      grade: 'Grade 2',
      term: 'Term 1',
      block: 3,
      week: 1,
      section: 'Spelling Bee',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: '2026-12-03T05:15:00.000Z',
      description: '2026-2027 National NIES Spelling Bee Round 1 Announcement (Dec 17th, 2026) & Avatar / Top Spellers Reminder',
    },
  ];

  const isTargetB3W1English = (item) =>
    Number(item?.block) === 3 &&
    Number(item?.week) === 1 &&
    item?.subject === 'English';

  const cleanDeletedIds = (arr) =>
    (Array.isArray(arr) ? arr : []).filter(
      (id) => !String(id).includes('b3-w1') && !String(id).includes('english-dictation-Tuesday')
    );

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W1English);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W1English);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W1English);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(data.specialTeacherNotes, newTomorrowNotes, isTargetB3W1English);
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(
        data.materials,
        newMaterials,
        (m) => Number(m?.block) === 3 && Number(m?.week) === 1 && m?.subject === 'English'
      );
    }
    if (filepath === PLANNER_PATH) {
      data.deletedTomorrowNoteIds = cleanDeletedIds(data.deletedTomorrowNoteIds);
      data.deletedPlannerItemIds = cleanDeletedIds(data.deletedPlannerItemIds);
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id)),
  ];
  fs.writeFileSync(MATERIALS_PATH, JSON.stringify(mergedMaterials, null, 2), 'utf8');
  console.log(`✅ Updated ${MATERIALS_PATH} (total=${mergedMaterials.length})`);

  // 3. Sync to live Supabase
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  function packHomeworkDetails(details, pdfUrl) {
    let res = details ? String(details).trim() : '';
    if (pdfUrl) {
      res = res ? `${res} ||PDF_URL:${pdfUrl.trim()}` : `||PDF_URL:${pdfUrl.trim()}`;
    }
    return res || null;
  }

  // Delete any previous English B3W1 rows first to prevent duplicates
  await sb.from('classwork').delete().eq('block', 3).eq('week', 1).eq('subject', 'English');
  await sb.from('homework').delete().eq('block', 3).eq('week', 1).eq('subject', 'English');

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
    block: 3,
    week: 1,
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
    block: 3,
    week: 1,
    is_link_task: false,
    link_url: null,
  }));

  const { error: hwErr } = await sb.from('homework').upsert(hwRows, { onConflict: 'id' });
  if (hwErr) throw new Error('Supabase HW upsert error: ' + hwErr.message);

  // Merge B3W1 tomorrowNotes into both tomorrow_special_notes and g2_tomorrow_special_notes in planner_settings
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
          existingNotes = parsed.filter(
            (n) => !(Number(n.block) === 3 && Number(n.week) === 1 && n.subject === 'English')
          );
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

  // Update active block/week in planner_settings to Block 3 Week 1
  await sb.from('planner_settings').upsert(
    [
      { key: 'current_block', value: '3', updated_at: new Date().toISOString() },
      { key: 'g2_current_block', value: '3', updated_at: new Date().toISOString() },
      { key: 'current_week', value: '1', updated_at: new Date().toISOString() },
      { key: 'g2_current_week', value: '1', updated_at: new Date().toISOString() },
    ],
    { onConflict: 'key' }
  );

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', 3).eq('week', 1).eq('subject', 'English'),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', 3).eq('week', 1).eq('subject', 'English'),
  ]);
  console.log(`✅ Live Supabase synced! Verified B3W1 English: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`);
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
