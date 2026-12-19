import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_Arabic_-_B3_-_W3-_Minia_____1__11930edd.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_Arabic_-_B3_-_W3-_Minia_____1__11930edd.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

// Exact Arabic periods from src/data/timetables.ts:
// G2A: Sun P7, Mon P1(&P2), Tue P8, Wed P6, Thu P5
// G2B: Sun P4, Mon P8, Tue P4(&P5), Wed P4, Thu P8
// G2C: Sun P6, Mon P1(&P2), Tue P7, Wed P6, Thu P7
const ARABIC_PERIODS = {
  G2A: { Sunday: 7, Monday: 1, Tuesday: 8, Wednesday: 6, Thursday: 5 },
  G2B: { Sunday: 4, Monday: 8, Tuesday: 4, Wednesday: 4, Thursday: 8 },
  G2C: { Sunday: 6, Monday: 1, Tuesday: 7, Wednesday: 6, Thursday: 7 },
};

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 3;

const LESSONS = [
  {
    dayKey: 'sun',
    day: 'Sunday',
    title: 'نشاط تحدث + قراءة درس ( الخباز )',
    pages: 'أوراق عمل الوحدة الرابعة ص 33+34+35',
    details: 'الوحدة الرابعة (الأعمال والمهن) — نشاط تحدث + قراءة درس (الخباز) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'mon',
    day: 'Monday',
    title: 'مناقشة لغوية + أسلوب النهي + أسلوب النفي',
    pages: 'فيديو تعليمي + أوراق عمل الوحدة الرابعة ص 36+38',
    details:
      'الوحدة الرابعة (الأعمال والمهن) — مناقشة لغوية + أسلوب النهي + أسلوب النفي (فيديو تعليمي + أوراق عمل الوحدة الرابعة ص 36+38) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'tue',
    day: 'Tuesday',
    title: 'أسماء الإشارة للقريب',
    pages: 'أوراق عمل الوحدة الرابعة ص 40',
    details: 'الوحدة الرابعة (الأعمال والمهن) — أسماء الإشارة للقريب • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'wed',
    day: 'Wednesday',
    title: 'نشاط كتابة',
    pages: 'أوراق عمل الوحدة الرابعة ص 41',
    details: 'الوحدة الرابعة (الأعمال والمهن) — نشاط كتابة (أوراق عمل الوحدة الرابعة ص 41) • المعلمة: أ/ إيمان مصطفى',
  },
  {
    dayKey: 'thu',
    day: 'Thursday',
    title: 'نص استماع ( الفيل والنملة )',
    pages: 'أوراق عمل الوحدة الرابعة ص 42',
    details: 'الوحدة الرابعة (الأعمال والمهن) — نص استماع (الفيل والنملة) • المعلمة: أ/ إيمان مصطفى',
  },
];

const newClasswork = [];
const newHomework = [];

for (const cls of CLASSES) {
  for (const lesson of LESSONS) {
    newClasswork.push({
      id: `cw-b3-w3-${cls.toLowerCase()}-${lesson.dayKey}-arabic`,
      classId: cls,
      class_id: cls,
      day: lesson.day,
      period: ARABIC_PERIODS[cls][lesson.day],
      subject: 'Arabic',
      title: lesson.title,
      details: lesson.details,
      pages: lesson.pages,
      completed: false,
      block: BLOCK,
      week: WEEK,
    });
  }

  // Sunday Homework: كراسة التكليفات المنزلية ص 11 + 12
  newHomework.push({
    id: `hw-b3-w3-${cls.toLowerCase()}-sun-arabic`,
    classId: cls,
    class_id: cls,
    assignedDay: 'Sunday',
    dueDay: 'Monday',
    subject: 'Arabic',
    task: 'لغة عربية: كراسة التكليفات المنزلية ص 11 + 12 📝',
    pages: 'ص 11 + 12',
    details: 'الوحدة الرابعة (الأعمال والمهن) — حل تدريبات كراسة التكليفات المنزلية ص 11 + 12.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  });

  // Tuesday Homework: كراسة التكليفات المنزلية ص 13
  newHomework.push({
    id: `hw-b3-w3-${cls.toLowerCase()}-tue-arabic`,
    classId: cls,
    class_id: cls,
    assignedDay: 'Tuesday',
    dueDay: 'Wednesday',
    subject: 'Arabic',
    task: 'لغة عربية: كراسة التكليفات المنزلية ص 13 📝',
    pages: 'ص 13',
    details: 'الوحدة الرابعة (الأعمال والمهن) — حل تدريبات كراسة التكليفات المنزلية ص 13.',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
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

function isTargetB3W3Arabic(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'arabic' || subj === 'لغة عربية' || subj === 'اللغة العربية')
  );
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_arabic_b3_w3',
      fileName: 'Weekly_Plan_Arabic_-_B3_-_W3-_Minia.pdf',
      fileSize: pdfStats.size,
      storageUrl: WEEKLY_PLAN_PDF_URL,
      linkUrl: WEEKLY_PLAN_PDF_URL,
      subject: 'Arabic',
      grade: 'Grade 2',
      term: 'Term 1',
      block: BLOCK,
      week: WEEK,
      section: 'Weekly Plan',
      classId: 'ALL',
      type: 'pdf',
      uploadedAt: new Date().toISOString(),
      description:
        'الخطة الأسبوعية لمادة اللغة العربية - الصف الثاني - الفترة الثالثة - الأسبوع الثالث (20/12/2026 إلى 24/12/2026) — الوحدة الرابعة: الأعمال والمهن (أ/ إيمان مصطفى)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W3Arabic);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W3Arabic);
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W3Arabic(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W3Arabic(n));
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W3Arabic);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('arabic')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w3') && String(id).toLowerCase().includes('arabic')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W3Arabic(m)),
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
    .eq('subject', 'Arabic')
    .in('class_id', CLASSES);

  await sb
    .from('homework')
    .delete()
    .eq('block', BLOCK)
    .eq('week', WEEK)
    .eq('subject', 'Arabic')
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

    if (existingSetting && existingSetting.value) {
      try {
        const parsed = JSON.parse(existingSetting.value);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((n) => !isTargetB3W3Arabic(n));
          if (cleaned.length !== parsed.length) {
            await sb.from('planner_settings').upsert(
              {
                key: settingKey,
                value: JSON.stringify(cleaned),
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'key' }
            );
          }
        }
      } catch {}
    }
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
    sb
      .from('classwork')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Arabic')
      .in('class_id', CLASSES),
    sb
      .from('homework')
      .select('id', { count: 'exact', head: true })
      .eq('block', BLOCK)
      .eq('week', WEEK)
      .eq('subject', 'Arabic')
      .in('class_id', CLASSES),
  ]);
  console.log(`Live Supabase synced! Verified B3W3 Arabic: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
