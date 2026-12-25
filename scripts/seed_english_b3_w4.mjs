import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_PATH = 'public/assets/aistudio/Weekly_Plan_English_-_B3_-_W4-_Minia____154b1837.pdf';
const SPELLING_BEE_PDF_FS_PATH = 'public/assets/aistudio/English_Spelling_Bee_B3_W4_Round1.pdf';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_English_-_B3_-_W4-_Minia____154b1837.pdf';
const SPELLING_BEE_PDF_URL = '/assets/aistudio/English_Spelling_Bee_B3_W4_Round1.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 4;
const CLASSES = ['G2A', 'G2B', 'G2C'];

async function extractSpellingBeeAndDictationPages() {
  const srcBytes = fs.readFileSync(SOURCE_PDF_PATH);
  const srcDoc = await PDFDocument.load(srcBytes);

  // Extract Pages 3 & 4 (0-indexed: 2, 3) - Spelling Bee announcement & Dictation List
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
  'beach', 'shell', 'sand', 'sea', 'island', 'mountain', 'sun', 'castle', 'umbrella', 'sunglasses'
].join(', ');

const DICTATION_DETAILS = `📝 قائمة كلمات الإملاء المقررة (Dictation List - 10 كلمات):
1. beach
2. shell
3. sand
4. sea
5. island
6. mountain
7. sun
8. castle
9. umbrella
10. sunglasses

⭐ تنبيه هام من المعلمة:
يرجى التدريب الجيد على كتابة وحفظ هذه الكلمات استعداداً لاختبار الإملاء (Dictation) والكويز يوم الثلاثاء.`;

const SPELLING_BEE_DETAILS = `Dictation Words to study:
${DICTATION_WORDS}

Note: GRADE 2 SPELLING BEE & DICTATION WEEK (Week 4, Block 3)!
ملحوظة المعلمة: أسبوع الإملاء ومسابقة التهجئة Spelling Bee (الصف الثاني) — يرجى التدريب على نطق وكتابة الكلمات وقائمة الإملاء (Dictation List) ومراجعة القصص وقصائد القراءة (p. 38 to 49).`;

const newClasswork = [
  // Sunday 27-12-2026
  {
    id: 'cw-b3-w4-g2a-sun-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'On Holiday — Holiday p. 38 to 41',
    details: 'Unit: On Holiday — Holiday (p. 38 to 41) • Teacher: Tuqa Mmdouh',
    pages: 'p. 38 to 41',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2b-sun-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Sunday',
    period: 1,
    subject: 'English',
    title: 'On Holiday — Story & Cross',
    details: 'Unit: On Holiday — Story (The ant ...) & Cross p. 47, 49 • Teacher: Tuqa Mmdouh',
    pages: 'Story (The ant ...) — Cross p. 47, 49',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2c-sun-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 4,
    subject: 'English',
    title: 'On Holiday — Holiday p. 38 to 41',
    details: 'Unit: On Holiday — Holiday (p. 38 to 41) • Teacher: Tuqa Mmdouh',
    pages: 'p. 38 to 41',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 28-12-2026
  {
    id: 'cw-b3-w4-g2a-mon-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Monday',
    period: 4,
    subject: 'English',
    title: 'On Holiday — Kid’s Box p. 85 to 88',
    details: 'Unit: On Holiday — Kid’s Box (p. 85 to 88) • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box p. 85 to 88',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2b-mon-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'On Holiday — Holiday p. 38 to 41',
    details: 'Unit: On Holiday — Holiday (p. 38 to 41) • Teacher: Tuqa Mmdouh',
    pages: 'p. 38 to 41',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2c-mon-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Monday',
    period: 5,
    subject: 'English',
    title: 'On Holiday — Kid’s Box p. 85 to 88',
    details: 'Unit: On Holiday — Kid’s Box (p. 85 to 88) • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box p. 85 to 88',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 29-12-2026
  {
    id: 'cw-b3-w4-g2a-tue-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'On Holiday — Quiz & Dictation',
    details: 'Unit: On Holiday — Quiz & Dictation • Teacher: Tuqa Mmdouh',
    pages: 'Quiz & Dictation',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2b-tue-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Tuesday',
    period: 7,
    subject: 'English',
    title: 'On Holiday — Quiz & Dictation & Kid’s Box 85 to 88',
    details: 'Unit: On Holiday — Quiz & Dictation & Kid’s Box 85 to 88 • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box 85 to 88 & Quiz/Dictation',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2c-tue-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Tuesday',
    period: 4,
    subject: 'English',
    title: 'On Holiday — Dictation & Quiz',
    details: 'Unit: On Holiday — Dictation & Quiz • Teacher: Tuqa Mmdouh',
    pages: 'Dictation & Quiz',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 30-12-2026
  {
    id: 'cw-b3-w4-g2a-wed-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 7,
    subject: 'English',
    title: 'On Holiday — Reading p. 42 to 49',
    details: 'Unit: On Holiday — Reading (p. 42 to 49) • Teacher: Tuqa Mmdouh',
    pages: 'Reading p. 42 to 49',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2b-wed-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 1,
    subject: 'English',
    title: 'On Holiday — Kid’s Box',
    details: 'Unit: On Holiday — Kid’s Box • Teacher: Tuqa Mmdouh',
    pages: 'Kid’s Box',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2c-wed-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 4,
    subject: 'English',
    title: 'On Holiday — Reading p. 42 to 49',
    details: 'Unit: On Holiday — Reading (p. 42 to 49) • Teacher: Tuqa Mmdouh',
    pages: 'Reading p. 42 to 49',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 31-12-2026
  {
    id: 'cw-b3-w4-g2a-thu-english',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 6,
    subject: 'English',
    title: 'On Holiday — Story: The ant & the grasshopper',
    details: 'Unit: On Holiday — Story (The ant & the grasshopper) • Teacher: Tuqa Mmdouh',
    pages: 'Story (The ant & the grasshopper)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2b-thu-english',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 3,
    subject: 'English',
    title: 'On Holiday — Reading p. 42 to 49',
    details: 'Unit: On Holiday — Reading (p. 42 to 49) • Teacher: Tuqa Mmdouh',
    pages: 'Reading p. 42 to 49',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w4-g2c-thu-english',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 4,
    subject: 'English',
    title: 'On Holiday — Story: The ant & the grasshopper',
    details: 'Unit: On Holiday — Story (The ant & the grasshopper) • Teacher: Tuqa Mmdouh',
    pages: 'Story (The ant & the grasshopper)',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

const newHomework = [];

// Dictation preparation homework for days leading up to Tuesday (Saturday, Sunday, Monday) for all classes
CLASSES.forEach((cls) => {
  ['Saturday', 'Sunday', 'Monday'].forEach((day) => {
    const isNightBefore = day === 'Monday';
    newHomework.push({
      id: `hw-b3-w4-${cls.toLowerCase()}-${day.toLowerCase()}-dictation`,
      classId: cls,
      class_id: cls,
      assignedDay: day,
      assigned_day: day,
      dueDay: 'Tuesday',
      due_day: 'Tuesday',
      subject: 'English',
      task: `🚨 Dictation List Preparation: Prepare for English Dictation & Quiz on Tuesday (${cls})!`,
      title: `English Dictation & Quiz on Tuesday (${cls}) - 10 Words`,
      details: isNightBefore
        ? `🚨 تنبيه عاجل: غداً الثلاثاء موعد اختبار الإملاء والكويز (Dictation & Quiz) لكلاس (${cls}) في كشكول الإملاء (Copy Book)! يرجى تجهيز الكشكول وقلم رصاص وممحاة.\n\n${DICTATION_DETAILS}`
        : `🚨 تنبيه والاستعداد لاختبار الإملاء: إملاء مادة اللغة الإنجليزية يوم الثلاثاء لكلاس (${cls}) في كشكول الإملاء (Copy Book).\n\n${DICTATION_DETAILS}`,
      pages: 'Dictation Study Sheet (10 Words)',
      completed: false,
      priority: isNightBefore ? 'urgent' : 'high',
      block: BLOCK,
      week: WEEK,
      pdfUrl: SPELLING_BEE_PDF_URL,
      pdf_url: SPELLING_BEE_PDF_URL,
      attachment: SPELLING_BEE_PDF_URL,
      fileName: 'English_Spelling_Bee_B3_W4_Round1.pdf',
    });
  });
});

// Regular HW P.67 on Monday -> Tuesday
CLASSES.forEach((cls) => {
  newHomework.push({
    id: `hw-b3-w4-${cls.toLowerCase()}-mon-english-p67`,
    classId: cls,
    class_id: cls,
    assignedDay: 'Monday',
    assigned_day: 'Monday',
    dueDay: 'Tuesday',
    due_day: 'Tuesday',
    subject: 'English',
    task: 'English Homework — Page 67 📝',
    title: 'English Homework — Page 67',
    details: 'Unit: On Holiday — Solve Page 67 in Activity Book / Workbook.',
    pages: 'Page 67',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: SPELLING_BEE_PDF_URL,
    pdf_url: SPELLING_BEE_PDF_URL,
    fileName: 'English_Spelling_Bee_B3_W4_Round1.pdf',
  });
});

// Regular HW P.68, 69 on Thursday -> Sunday
CLASSES.forEach((cls) => {
  newHomework.push({
    id: `hw-b3-w4-${cls.toLowerCase()}-thu-english-p68-69`,
    classId: cls,
    class_id: cls,
    assignedDay: 'Thursday',
    assigned_day: 'Thursday',
    dueDay: 'Sunday',
    due_day: 'Sunday',
    subject: 'English',
    task: 'English Homework — Pages 68, 69 📝',
    title: 'English Homework — Pages 68, 69',
    details: 'Unit: On Holiday — Solve Pages 68 and 69 in Activity Book / Workbook.',
    pages: 'Pages 68, 69',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
    pdf_url: WEEKLY_PLAN_PDF_URL,
    fileName: 'Weekly_Plan_English_B3_W4.pdf',
  });
});

const newTomorrowNotes = [];

CLASSES.forEach((cls) => {
  // Saturday, Sunday, Monday Tomorrow notes for Tuesday Quiz & Dictation
  ['Saturday', 'Sunday', 'Monday'].forEach((day) => {
    newTomorrowNotes.push({
      id: `tn-b3-w4-${cls.toLowerCase()}-${day.toLowerCase()}-dictation`,
      classId: cls,
      class_id: cls,
      targetDay: 'Tuesday',
      subject: 'English',
      period: cls === 'G2A' ? 7 : cls === 'G2B' ? 7 : 4,
      title: '🚨 Quiz & Dictation (On Holiday - Unit)',
      note: SPELLING_BEE_DETAILS,
      arabicNote: `🚨 تنبيه هام: غداً الثلاثاء كويز وإملاء مادة اللغة الإنجليزية (Dictation & Quiz) لكلاس (${cls}). يرجى مراجعة كلمات الإملاء (beach, shell, sand, sea, island, mountain, sun, castle, umbrella, sunglasses) وإحضار الكشكول والأدوات.\n\n${DICTATION_DETAILS}`,
      bagItem: 'English Copybook, Activity Book',
      isQuiz: true,
      categoryType: 'quiz',
      block: BLOCK,
      week: WEEK,
      pdfUrl: SPELLING_BEE_PDF_URL,
      linkUrl: SPELLING_BEE_PDF_URL,
      linkTitle: 'شيت كلمات الإملاء ومسابقة Spelling Bee 📄',
    });
  });
});

async function main() {
  console.log('Starting English Block 3 Week 4 seeding...');
  await extractSpellingBeeAndDictationPages();

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newHomework,
    ];
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newHomework,
    ];
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK)),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w4-english`,
      title: 'English Weekly Plan & Spelling Bee / Dictation W4 B3',
      subject: 'English',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'English')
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
  
  // Delete existing B3W4 English records
  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'English');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'English');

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
        existingNotes = parsed.filter((n) => !(Number(n.block) === BLOCK && Number(n.week) === WEEK && n.subject === 'English'));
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

  console.log('Successfully seeded and synced English Block 3 Week 4 with leading dictation homework!');
}

main().catch(console.error);
