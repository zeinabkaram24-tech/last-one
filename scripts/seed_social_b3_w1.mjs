import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W1-_Minia____c1a17aa5.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_SocialStudies_-_B3_-_W1-_Minia____c1a17aa5.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 1;

// Social Studies Weekly Plan (Block 3 Week 1: 6/12/2026 - 10/12/2026)
// Exact schedule from PDF:
// Sun 6/12:  2C (P7), 2A (P8) -> الدرس الأول: "من هم جيراني؟" (ص 4-7)
// Mon 7/12:  2B (P1)          -> الدرس الأول: "من هم جيراني؟" (ص 4-7)
// Tue 8/12:  2C (extra/plan)  -> الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران (ص 8-9)
// Wed 9/12:  2B (P8), 2A (P5) -> الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران (ص 8-9)
//            2C (P1)          -> الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟" (ص 10-11)
//            + HW sent Wednesday for 2A, 2B, 2C (due 1st period next week)
// Thu 10/12: 2B (P2), 2A (P7) -> الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟" (ص 10-11)
const newClasswork = [
  // Sunday 6/12/2026
  {
    id: 'cw-b3-w1-g2c-sun-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Sunday',
    period: 7,
    subject: 'Social Studies',
    title: 'الدرس الأول: "من هم جيراني؟"',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "من هم جيراني؟" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 4 إلى صفحة 7',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2a-sun-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Sunday',
    period: 8,
    subject: 'Social Studies',
    title: 'الدرس الأول: "من هم جيراني؟"',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "من هم جيراني؟" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 4 إلى صفحة 7',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Monday 7/12/2026
  {
    id: 'cw-b3-w1-g2b-mon-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Monday',
    period: 1,
    subject: 'Social Studies',
    title: 'الدرس الأول: "من هم جيراني؟"',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الأول: "من هم جيراني؟" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 4 إلى صفحة 7',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Tuesday 8/12/2026
  {
    id: 'cw-b3-w1-g2c-tue-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Tuesday',
    period: 5,
    subject: 'Social Studies',
    title: 'الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 8 إلى صفحة 9',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Wednesday 9/12/2026
  {
    id: 'cw-b3-w1-g2b-wed-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Wednesday',
    period: 8,
    subject: 'Social Studies',
    title: 'الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران • ملاحظة: تم إرسال الواجب يوم الأربعاء ويتم استلامه الحصة الأولى من الأسبوع القادم • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 8 إلى صفحة 9',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2c-wed-social',
    classId: 'G2C',
    class_id: 'G2C',
    day: 'Wednesday',
    period: 1,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟"',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟" • ملاحظة: تم إرسال الواجب يوم الأربعاء ويتم استلامه الحصة الأولى من الأسبوع القادم • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 10 إلى صفحة 11',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2a-wed-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Wednesday',
    period: 5,
    subject: 'Social Studies',
    title: 'الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران',
    details:
      'الوحدة الثالثة: مجتمع الجيران — الدرس الثاني: رسم خريطة تخطيطية لموقع الجيران • ملاحظة: تم إرسال الواجب يوم الأربعاء ويتم استلامه الحصة الأولى من الأسبوع القادم • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 8 إلى صفحة 9',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },

  // Thursday 10/12/2026
  {
    id: 'cw-b3-w1-g2b-thu-social',
    classId: 'G2B',
    class_id: 'G2B',
    day: 'Thursday',
    period: 2,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟"',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 10 إلى صفحة 11',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
  {
    id: 'cw-b3-w1-g2a-thu-social',
    classId: 'G2A',
    class_id: 'G2A',
    day: 'Thursday',
    period: 7,
    subject: 'Social Studies',
    title: 'الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟"',
    details: 'الوحدة الثالثة: مجتمع الجيران — الدرس الثالث: "كيف يبدو مجتمع جيراني الآن؟" • المعلمة: أ/ منار حسن',
    pages: 'أوراق العمل من صفحة 10 إلى صفحة 11',
    completed: false,
    block: BLOCK,
    week: WEEK,
  },
];

// Homework Entries: sent Wednesday for all classes, collected first Social Studies period of next week
// First Social Studies period of the week: G2A -> Sunday P8, G2C -> Sunday P7, G2B -> Monday P1
const newHomework = [
  {
    id: 'hw-b3-w1-g2a-wed-social',
    classId: 'G2A',
    class_id: 'G2A',
    assignedDay: 'Wednesday',
    dueDay: 'Sunday',
    subject: 'Social Studies',
    task: 'دراسات اجتماعية: تم إرسال الواجب يوم الأربعاء (يُسلَّم الحصة الأولى من الأسبوع القادم) 📝',
    pages: 'تسليم الحصة الأولى من الأسبوع القادم',
    details:
      'الوحدة الثالثة: مجتمع الجيران — تم إرسال الواجب يوم الأربعاء، وملاحظة المعلمة: يتم استلام الواجب الحصة الأولى من الأسبوع القادم (يوم الأحد).',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  },
  {
    id: 'hw-b3-w1-g2b-wed-social',
    classId: 'G2B',
    class_id: 'G2B',
    assignedDay: 'Wednesday',
    dueDay: 'Monday',
    subject: 'Social Studies',
    task: 'دراسات اجتماعية: تم إرسال الواجب يوم الأربعاء (يُسلَّم الحصة الأولى من الأسبوع القادم) 📝',
    pages: 'تسليم الحصة الأولى من الأسبوع القادم',
    details:
      'الوحدة الثالثة: مجتمع الجيران — تم إرسال الواجب يوم الأربعاء، وملاحظة المعلمة: يتم استلام الواجب الحصة الأولى من الأسبوع القادم (يوم الإثنين).',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
  },
  {
    id: 'hw-b3-w1-g2c-wed-social',
    classId: 'G2C',
    class_id: 'G2C',
    assignedDay: 'Wednesday',
    dueDay: 'Sunday',
    subject: 'Social Studies',
    task: 'دراسات اجتماعية: تم إرسال الواجب يوم الأربعاء (يُسلَّم الحصة الأولى من الأسبوع القادم) 📝',
    pages: 'تسليم الحصة الأولى من الأسبوع القادم',
    details:
      'الوحدة الثالثة: مجتمع الجيران — تم إرسال الواجب يوم الأربعاء، وملاحظة المعلمة: يتم استلام الواجب الحصة الأولى من الأسبوع القادم (يوم الأحد).',
    completed: false,
    priority: 'normal',
    block: BLOCK,
    week: WEEK,
    pdfUrl: WEEKLY_PLAN_PDF_URL,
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

function isTargetB3W1Social(item) {
  const subj = String(item?.subject || '').toLowerCase();
  return (
    Number(item?.block) === BLOCK &&
    Number(item?.week) === WEEK &&
    (subj === 'social studies' || subj === 'social' || subj.includes('دراسات'))
  );
}

async function main() {
  const pdfStats = fs.statSync(SOURCE_PDF_FS_PATH);

  const newMaterials = [
    {
      id: 'mat_weekly_plan_social_b3_w1',
      fileName: 'Weekly_Plan_SocialStudies_-_B3_-_W1-_Minia.pdf',
      fileSize: pdfStats.size,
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
        'الخطة الأسبوعية لمادة الدراسات الاجتماعية - الصف الثاني - الفترة الثالثة - الأسبوع الأول (6/12/2026 إلى 10/12/2026) — الوحدة الثالثة: مجتمع الجيران (أ/ منار حسن)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W1Social);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W1Social);
    // Clean any stale B3W1 Social tomorrowNotes (Thursday reminder is dynamically linked from homework dueDay)
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W1Social(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W1Social(n));
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W1Social);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('social'))
      );
      data.deletedTomorrowNoteIds = (Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('social'))
      );
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter(
      (m) => !newMatIds.has(m.id) && !isTargetB3W1Social(m)
    ),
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies');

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
          const cleaned = parsed.filter((n) => !isTargetB3W1Social(n));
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

  // Verify synced counts in Supabase
  const [vcw, vhw] = await Promise.all([
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies'),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'Social Studies'),
  ]);
  console.log(`✅ Live Supabase synced! Verified B3W1 Social Studies: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
