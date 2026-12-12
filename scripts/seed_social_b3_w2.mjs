import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const WEEKLY_PLAN_FS_PATH = 'public/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W2-_Minia____8943f71f.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W2-_Minia____8943f71f.pdf';

const HW_SHEET_FS_PATH = 'public/assets/aistudio/SocialStudies-Grade2-B3-W1-U3-HomeWork1_-_Extra-__Minia__e51b2269.pdf';
const HW_SHEET_PDF_URL = '/assets/aistudio/SocialStudies-Grade2-B3-W1-U3-HomeWork1_-_Extra-__Minia__e51b2269.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 2;

const CAREER_DAY_NOTE =
  'يرتدي كل طالب ملابس المهنة التي يريد أن يكون عليها في المستقبل ويتحدث عنها وعن أهميتها للجيران وسيتم إلتقاط صور لهم.';

// Social Studies Weekly Plan (Block 3 Week 2: 13/12/2026 - 17/12/2026) — أ/ منار حسن
// Exact periods from src/data/timetables.ts:
// G2A: Sun P8, Wed P5, Thu P7
// G2B: Mon P1, Wed P8, Thu P2
// G2C: Sun P7, Wed P1, Thu P3
const newClasswork = [
  // Lesson 1: "ماذا يعمل جيراني؟" (أوراق العمل من صفحة 12 إلى صفحة 14)
  // Sunday 2026-12-13: 2C (P7), 2A (P8)
  {
    id: 'cw-b3-w2-g2c-sun-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 7,
    subject: 'Social Studies',
    title: 'الدرس الأول: "ماذا يعمل جيراني؟"',
    details: `الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "ماذا يعمل جيراني؟" • ملاحظة: ${CAREER_DAY_NOTE} • المعلمة: أ/ منار حسن`,
    pages: 'أوراق العمل من صفحة 12 إلى صفحة 14',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2a-sun-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 8,
    subject: 'Social Studies',
    title: 'الدرس الأول: "ماذا يعمل جيراني؟"',
    details: `الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "ماذا يعمل جيراني؟" • ملاحظة: ${CAREER_DAY_NOTE} • المعلمة: أ/ منار حسن`,
    pages: 'أوراق العمل من صفحة 12 إلى صفحة 14',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  // Monday 2026-12-14: 2B (P1)
  {
    id: 'cw-b3-w2-g2b-mon-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 1,
    subject: 'Social Studies',
    title: 'الدرس الأول: "ماذا يعمل جيراني؟"',
    details: `الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "ماذا يعمل جيراني؟" • ملاحظة: ${CAREER_DAY_NOTE} • المعلمة: أ/ منار حسن`,
    pages: 'أوراق العمل من صفحة 12 إلى صفحة 14',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Lesson 2: "هل أختلف نمط حياة جيراني في الماضي؟" (أوراق العمل من صفحة 15)
  // Wednesday 2026-12-16: 2B (P8), 2C (P1), 2A (P5)
  {
    id: 'cw-b3-w2-g2b-wed-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 8,
    subject: 'Social Studies',
    title: 'الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟" • الواجب المنزلي: تم إرسال الواجب يوم الأربعاء ويتم تسليمه أول حصة في الأسبوع • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 15',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-wed-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 1,
    subject: 'Social Studies',
    title: 'الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟" • الواجب المنزلي: تم إرسال الواجب يوم الأربعاء ويتم تسليمه أول حصة في الأسبوع • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 15',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2a-wed-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 5,
    subject: 'Social Studies',
    title: 'الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: "هل أختلف نمط حياة جيراني في الماضي؟" • الواجب المنزلي: تم إرسال الواجب يوم الأربعاء ويتم تسليمه أول حصة في الأسبوع • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 15',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Lesson 3: "مشاركة الجيران في المناسبات" (أوراق العمل من صفحة 16 إلى صفحة 18)
  // Thursday 2026-12-17: 2B (P2), 2A (P7), 2C (P3)
  {
    id: 'cw-b3-w2-g2b-thu-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 2,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "مشاركة الجيران في المناسبات"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "مشاركة الجيران في المناسبات" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 16 إلى صفحة 18',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2a-thu-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 7,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "مشاركة الجيران في المناسبات"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "مشاركة الجيران في المناسبات" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 16 إلى صفحة 18',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w2-g2c-thu-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Thursday',
    period: 3,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "مشاركة الجيران في المناسبات"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "مشاركة الجيران في المناسبات" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 16 إلى صفحة 18',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

// Homework Entries:
// Class A (G2A) & Class C (G2C): assigned Saturday (due Sunday first Social Studies session)
// Class B (G2B): assigned Sunday (due Monday first Social Studies session)
// Attached strictly with the Homework 1 worksheet PDF (SocialStudies-Grade2-B3-W1-U3-HomeWork1)
const HW_DETAILS_TEXT =
  'الوحدة الثالثة: مجتمع الجيران — حل شيت الواجب المرفق Home Work 1 (السؤال الأول: ضع علامة √ تحت الصورة التي تعبر عن السلوك الجيد تجاه الجيران • السؤال الثاني: صح أم خطأ حول آداب التعامل مع الجار).';

const newHomework = [
  {
    id: 'hw-b3-w2-g2a-sat-social',
    classId: 'G2A',
    class_id: 'G2A',
    assignedDay: 'Saturday',
    dueDay: 'Sunday',
    subject: 'Social Studies',
    task: 'شيت واجب الدراسات الاجتماعية (Home Work 1): السلوك الجيد تجاه الجيران 📄',
    pages: 'Home Work 1 (ص 1)',
    details: `${HW_DETAILS_TEXT} يتم تسليم الشيت أول حصة يوم الأحد.`,
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: HW_SHEET_PDF_URL,
  },
  {
    id: 'hw-b3-w2-g2b-sun-social',
    classId: 'G2B',
    class_id: 'G2B',
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    subject: 'Social Studies',
    task: 'شيت واجب الدراسات الاجتماعية (Home Work 1): السلوك الجيد تجاه الجيران 📄',
    pages: 'Home Work 1 (ص 1)',
    details: `${HW_DETAILS_TEXT} يتم تسليم الشيت أول حصة يوم الإثنين.`,
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: HW_SHEET_PDF_URL,
  },
  {
    id: 'hw-b3-w2-g2c-sat-social',
    classId: 'G2C',
    class_id: 'G2C',
    assignedDay: 'Saturday',
    dueDay: 'Sunday',
    subject: 'Social Studies',
    task: 'شيت واجب الدراسات الاجتماعية (Home Work 1): السلوك الجيد تجاه الجيران 📄',
    pages: 'Home Work 1 (ص 1)',
    details: `${HW_DETAILS_TEXT} يتم تسليم الشيت أول حصة يوم الأحد.`,
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: HW_SHEET_PDF_URL,
  },
];

// Tomorrow Notes for Lesson 1 Career Outfit activity:
// 2A & 2C have Lesson 1 on Sunday -> targetDay: 'Sunday' (shown Saturday evening)
// 2B has Lesson 1 on Monday -> targetDay: 'Monday' (shown Sunday evening)
const newTomorrowNotes = [
  {
    id: 'tn-b3-w2-social-career-G2A-Sunday',
    classId: 'G2A',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    period: 8,
    title: '👩‍⚕️ ارتداء ملابس المهنة المستقبلية غداً (نشاط الدرس الأول)',
    note: CAREER_DAY_NOTE,
    arabicNote: `ملاحظة الدراسات الاجتماعية لحصة غداً الأحد (الحصة 8): ${CAREER_DAY_NOTE}`,
    bagItem: 'ملابس المهنة المستقبلية + أوراق عمل الدراسات (ص 12–14)',
    isQuiz: false,
    categoryType: 'note',
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'tn-b3-w2-social-career-G2C-Sunday',
    classId: 'G2C',
    targetDay: 'Sunday',
    subject: 'Social Studies',
    period: 7,
    title: '👩‍⚕️ ارتداء ملابس المهنة المستقبلية غداً (نشاط الدرس الأول)',
    note: CAREER_DAY_NOTE,
    arabicNote: `ملاحظة الدراسات الاجتماعية لحصة غداً الأحد (الحصة 7): ${CAREER_DAY_NOTE}`,
    bagItem: 'ملابس المهنة المستقبلية + أوراق عمل الدراسات (ص 12–14)',
    isQuiz: false,
    categoryType: 'note',
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'tn-b3-w2-social-career-G2B-Monday',
    classId: 'G2B',
    targetDay: 'Monday',
    subject: 'Social Studies',
    period: 1,
    title: '👩‍⚕️ ارتداء ملابس المهنة المستقبلية غداً (نشاط الدرس الأول)',
    note: CAREER_DAY_NOTE,
    arabicNote: `ملاحظة الدراسات الاجتماعية لحصة غداً الإثنين (الحصة 1): ${CAREER_DAY_NOTE}`,
    bagItem: 'ملابس المهنة المستقبلية + أوراق عمل الدراسات (ص 12–14)',
    isQuiz: false,
    categoryType: 'note',
    block: BLOCK,
    week: WEEK,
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

function isTargetB3W2Social(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'social studies' || subj === 'social' || subj.includes('دراسات'))
  );
}

async function main() {
  const planStats = fs.statSync(WEEKLY_PLAN_FS_PATH);
  const hwStats = fs.statSync(HW_SHEET_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_social_b3_w2',
      fileName: 'Weekly_Plan_SocialStudies_-_B3_-_W2-_Minia.pdf',
      fileSize: planStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'Social Studies',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'الخطة الأسبوعية لمادة الدراسات الاجتماعية - الصف الثاني - الفترة الثالثة - الأسبوع الثاني (13/12/2026 إلى 17/12/2026) — الوحدة الثالثة: مجتمع الجيران (أ/ منار حسن)',
    },
    {
      id: 'mat_homework_social_b3_w2_hw1',
      fileName: 'SocialStudies-Grade2-B3-W1-U3-HomeWork1.pdf',
      fileSize: hwStats.size,
      storageUrl: HW_SHEET_PDF_URL,
      linkUrl: HW_SHEET_PDF_URL,
      subject: 'Social Studies',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Homework Sheets',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'شيت واجب الدراسات الاجتماعية (Home Work 1 - Block 3 - Unit 3): السلوك الجيد تجاه الجيران',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W2Social);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W2Social);
    data.tomorrowNotes = upsertById(data.tomorrowNotes, newTomorrowNotes, isTargetB3W2Social);
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = upsertById(
        data.specialTeacherNotes,
        newTomorrowNotes,
        isTargetB3W2Social
      );
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W2Social);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('social')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('social')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W2Social(m)),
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
    .eq('subject', 'Social Studies')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'Social Studies')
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
          existingNotes = parsed.filter((n) => !isTargetB3W2Social(n));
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
      .eq('subject', 'Social Studies')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Social Studies')
      .in('class_id', CLASSES),
  ]);
  console.log(
    `Live Supabase synced! Verified B3W2 Social Studies: CW=${vcw.count}, HW=${vhw.count}, TN=${newTomorrowNotes.length}`
  );
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
