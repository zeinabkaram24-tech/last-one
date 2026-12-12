import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_French_-_B3_-_W2-_Minia____61fc4863.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_French_-_B3_-_W2-_Minia____61fc4863.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 2;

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
    title: 'Unité 3 — Qu’est-ce que tu as ? (suite) : les sensations',
    pages: 'Livre pp. 13 et 15',
    details:
      'Unité 3 — Qu’est-ce que tu as ? (suite) : les sensations (livre pp. 13 et 15) • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
  },
  {
    courseNum: 2,
    title: 'Unité 3 — Le verbe avoir : j’ai, tu as, il / elle a',
    pages: 'Fiche p. 11 — Livre pp. 11, 12 et 14',
    details:
      'Unité 3 — Le verbe avoir : j’ai, tu as, il / elle a (livre pp. 11, 12 et 14) • Fiche de classe: Fiche p. 11 • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
  },
  {
    courseNum: 3,
    title: 'Unité 3 — Livre Passe-Passe et réemploi des sensations',
    pages: 'Fiche pp. 18 et 20 — Livre pp. 18, 20 et 21',
    details:
      'Unité 3 — Livre Passe-Passe et réemploi des sensations (pp. 18, 20 et 21) • Fiche de classe: Fiche pp. 18 et 20 • Fiche de devoir: Pages 17 et 21 • À étudier par l’élève: Pages 17 et 21 • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
  },
];

const newClasswork = [];
const newHomework = [];

for (const [cls, slots] of Object.entries(SESSIONS)) {
  slots.forEach((slot, idx) => {
    const content = COURSE_CONTENT[idx];
    newClasswork.push({
      id: `cw-b3-w2-${cls.toLowerCase()}-${slot.dayKey}-french-c${content.courseNum}`,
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

    // Homework assigned on 3ème cours only (Fiche de devoir: Pages 17 et 21)
    if (content.courseNum === 3) {
      newHomework.push({
        id: `hw-b3-w2-${cls.toLowerCase()}-${slot.dayKey}-french-p17-21`,
        classId: cls,
        class_id: cls,
        assignedDay: slot.day,
        dueDay: slot.nextDueDay,
        subject: 'French',
        task: 'Devoir de français: Pages 17 et 21 (Unité 3 — Passe-Passe et les sensations) 📝',
        pages: 'Fiche de devoir: Pages 17 et 21',
        details:
          'Unité 3 — Livre Passe-Passe et réemploi des sensations — Résoudre la fiche de devoir : Pages 17 et 21 (À étudier par l’élève : Pages 17 et 21).',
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

function isTargetB3W2French(item) {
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
      id: 'mat_weekly_plan_french_b3_w2',
      fileName: 'Weekly_Plan_French_-_B3_-_W2-_Minia.pdf',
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
        'Le plan de la semaine - Français - Grade 2 - Block 3 - Week 2 (13/12/2026 à 17/12/2026) — Unité 3 (Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet)',
    },
  ];

  // 1. Update initialData.json & planner_data.json
  for (const filepath of [INIT_PATH, PLANNER_PATH]) {
    const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    data.classwork = upsertById(data.classwork, newClasswork, isTargetB3W2French);
    data.homework = upsertById(data.homework, newHomework, isTargetB3W2French);
    data.tomorrowNotes = (Array.isArray(data.tomorrowNotes) ? data.tomorrowNotes : []).filter(
      (n) => !isTargetB3W2French(n)
    );
    if (Array.isArray(data.specialTeacherNotes)) {
      data.specialTeacherNotes = data.specialTeacherNotes.filter((n) => !isTargetB3W2French(n));
    }
    if (Array.isArray(data.materials)) {
      data.materials = upsertById(data.materials, newMaterials, isTargetB3W2French);
    }
    if (filepath === PLANNER_PATH) {
      data.deletedPlannerItemIds = (
        Array.isArray(data.deletedPlannerItemIds) ? data.deletedPlannerItemIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('french')));
      data.deletedTomorrowNoteIds = (
        Array.isArray(data.deletedTomorrowNoteIds) ? data.deletedTomorrowNoteIds : []
      ).filter((id) => !(String(id).includes('b3-w2') && String(id).toLowerCase().includes('french')));
    }
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Updated ${filepath}`);
  }

  // 2. Update data/materials.json
  const existingMaterials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
  const newMatIds = new Set(newMaterials.map((m) => m.id));
  const mergedMaterials = [
    ...newMaterials,
    ...existingMaterials.filter((m) => !newMatIds.has(m.id) && !isTargetB3W2French(m)),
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

  // Clean any stale B3W2 French notes from planner_settings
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
          const cleaned = parsed.filter((n) => !isTargetB3W2French(n));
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

  // Register Weekly Plan PDF in Supabase materials table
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
  console.log(`Live Supabase synced! Verified B3W2 French: CW=${vcw.count}, HW=${vhw.count}`);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
