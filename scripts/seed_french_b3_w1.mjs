import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_French_-_B3_-_W1-_Minia____c807566d.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_French_-_B3_-_W1-_Minia____c807566d.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 1;

// Exact French periods from src/data/timetables.ts:
// G2A (Mme. Doaa Fekry): 1er cours -> Tue P1, 2ème cours -> Wed P4, 3ème cours -> Thu P3
// G2B (Mme. Doaa Fekry): 1er cours -> Sun P3, 2ème cours -> Mon P7, 3ème cours -> Thu P5
// G2C (Mme. Lamia):      1er cours -> Sun P8, 2ème cours -> Tue P6, 3ème cours -> Wed P2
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
    title: 'Unité 5: Révision — Production orale et lecture (Cours 1)',
    pages: 'P. 4 + Production orale et lecture',
    details:
      'Unité 5: Révision — Fiche de classe: P4 + Production orale et lecture • Professeurs: Mme. Lamia Mohamed Thabet / Mme. Doaa Fekry',
  },
  {
    courseNum: 2,
    title: 'Unité 5: Révision — Compréhension des écrites (Cours 2)',
    pages: 'Pages 5:6 — Compréhension des écrites',
    details:
      'Unité 5: Révision — Fiche de classe: Pages 5:6 Compréhension des écrites • Professeurs: Mme. Lamia Mohamed Thabet / Mme. Doaa Fekry',
  },
  {
    courseNum: 3,
    title: 'Unité 3 — Leçon 1: qu’est-ce que tu as ? (Exprimer les sensations)',
    pages: 'Pages 7:9 — Exprimer les sensations',
    details:
      'Unité 3 — Leçon 1: qu’est-ce que tu as ? (Pages 7:9 Exprimer les sensations) • Devoir: Fiche de devoir P.10 • Professeurs: Mme. Lamia Mohamed Thabet / Mme. Doaa Fekry',
  },
];

const newClasswork = [];
const newHomework = [];

for (const [cls, slots] of Object.entries(SESSIONS)) {
  slots.forEach((slot, idx) => {
    const content = COURSE_CONTENT[idx];
    newClasswork.push({
      id: `cw-b3-w1-${cls.toLowerCase()}-${slot.dayKey}-french-c${content.courseNum}`,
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

    // Homework is assigned on the 3ème cours only (Fiche de devoir P.10)
    if (content.courseNum === 3) {
      newHomework.push({
        id: `hw-b3-w1-${cls.toLowerCase()}-${slot.dayKey}-french-p10`,
        classId: cls,
        class_id: cls,
        assignedDay: slot.day,
        dueDay: slot.nextDueDay,
        subject: 'French',
        task: 'Devoir de français: Fiche de devoir P.10 (Unité 3 — Leçon 1: qu’est-ce que tu as ?) 📝',
        pages: 'Fiche de devoir P.10',
        details:
          'Unité 3 — Leçon 1: qu’est-ce que tu as ? (Exprimer les sensations) — Résoudre la fiche de devoir P.10.',
        completed: false,
        priority: 'normal',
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

function isTargetB3W1French(item) {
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
      id: 'mat_weekly_plan_french_b3_w1',
      fileName: 'Weekly_Plan_French_-_B3_-_W1-_Minia.pdf',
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
        'Le plan de la semaine - Français - Grade 2 - Block 3 - Week 1 (6/12/2026 à 10/12/2026) — Unité 5 Révision & Unité 3 Leçon 1 (Mme. Lamia Mohamed Thabet / Mme. Doaa Fekry)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W1French);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W1French);
    // À étudier par l'élève is empty (no dictée/quiz/notes) — clear any stale B3W1 French tomorrowNotes
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W1French(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W1French(n));
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W1French);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('french'))
      );
      data.deletedTomorrowNoteIds = (Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []).filter(
        (id) => !(String(id).includes('b3-w1') && String(id).toLowerCase().includes('french'))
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
      (m) => !newMatIds.has(m.id) && !isTargetB3W1French(m)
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French');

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
          const cleaned = parsed.filter((n) => !isTargetB3W1French(n));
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
    sb.from('classwork').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French'),
    sb.from('homework').select('id', { count: 'exact', head: true }).eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French'),
  ]);
  console.log(`✅ Live Supabase synced! Verified B3W1 French: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
