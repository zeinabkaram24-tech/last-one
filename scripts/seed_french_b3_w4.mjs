import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_FS_PATH = 'public/assets/aistudio/Weekly_Plan_French_-_B3_-_W4-_Minia____759cd9cc.pdf';
const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_French_-_B3_-_W4-_Minia____759cd9cc.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const CLASSES = ['G2A', 'G2B', 'G2C'];
const BLOCK = 3;
const WEEK = 4;

const SESSIONS = {
  G2A: [
    { dayKey: 'tue', day: 'Tuesday', period: 1, nextDueDay: 'Wednesday' },
    { dayKey: 'wed', day: 'Wednesday', period: 4, nextDueDay: 'Thursday' },
    { dayKey: 'thu', day: 'Thursday', period: 3, nextDueDay: 'Sunday' },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 3, nextDueDay: 'Monday' },
    { dayKey: 'mon', day: 'Monday', period: 7, nextDueDay: 'Thursday' },
    { dayKey: 'thu', day: 'Thursday', period: 5, nextDueDay: 'Sunday' },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 8, nextDueDay: 'Tuesday' },
    { dayKey: 'tue', day: 'Tuesday', period: 6, nextDueDay: 'Wednesday' },
    { dayKey: 'wed', day: 'Wednesday', period: 2, nextDueDay: 'Sunday' },
  ],
};

const COURSE_CONTENT = [
  {
    courseNum: 1,
    title: 'Unité 3 — Leçon: Les parties du corps : vocabulaire',
    pages: 'Fiche pp. 32–33 (Livre pp. 32–33)',
    details: 'Unité 3 — Les parties du corps : vocabulaire (livre pp. 32–33). Devoir: P. 39 • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
    hwTask: 'Devoir de français: P. 39 📝',
    hwPages: 'P. 39',
  },
  {
    courseNum: 2,
    title: 'Unité 3 — Compréhension orale et écrite : mots du corps & dictée',
    pages: 'Fiche pp. 34–35 et 40 (Livre pp. 34–35 et 40)',
    details: 'Unité 3 — Compréhension orale et écrite : identifier et écrire les mots du corps ; dictée (livre pp. 34–35 et 40). Devoir: P. 47 • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
    hwTask: 'Devoir de français: P. 47 📝',
    hwPages: 'P. 47',
  },
  {
    courseNum: 3,
    title: 'Unité 3 — Écoute et activité de découpage (Livre Passe-Passe)',
    pages: 'Fiche pp. 36–37 (Livre pp. 36–37)',
    details: 'Unité 3 — Écoute et activité de découpage ; Livre Passe-Passe (livre pp. 36–37). Devoir: P. 47 (à finir). • Professeurs: Mme. Doaa Fekery – Mme. Lamia Mohamed Thabet',
    hwTask: 'Devoir de français: P. 47 (à finir) 📝',
    hwPages: 'P. 47',
  },
];

async function main() {
  console.log('Starting French Block 3 Week 4 seeding...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(SESSIONS)) {
    slots.forEach((slot, idx) => {
      const content = COURSE_CONTENT[idx];
      newClasswork.push({
        id: `cw-b3-w4-${cls.toLowerCase()}-${slot.dayKey}-french-c${content.courseNum}`,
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

      newHomework.push({
        id: `hw-b3-w4-${cls.toLowerCase()}-${slot.dayKey}-french-hw${content.courseNum}`,
        classId: cls,
        class_id: cls,
        assignedDay: slot.day,
        assigned_day: slot.day,
        dueDay: slot.nextDueDay,
        due_day: slot.nextDueDay,
        subject: 'French',
        task: content.hwTask,
        title: content.hwTask,
        details: `Résoudre ${content.hwPages} dans le cahier d'activités / Fiche de devoir de français. À étudier par l'élève: ${content.hwPages}.`,
        pages: content.hwPages,
        completed: false,
        priority: 'normal',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        pdf_url: WEEKLY_PLAN_PDF_URL,
      });
    });
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
      ...newHomework,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
      ...newHomework,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newMaterialItem = {
      id: `mat-b3-w4-french`,
      title: 'French Weekly Plan W4 B3',
      subject: 'French',
      block: BLOCK,
      week: WEEK,
      pdfUrl: WEEKLY_PLAN_PDF_URL,
      category: 'Weekly Plan',
      uploadDate: new Date().toISOString(),
    };
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'French')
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

  await sb.from('classwork').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French');
  await sb.from('homework').delete().eq('block', BLOCK).eq('week', WEEK).eq('subject', 'French');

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

  console.log('Successfully seeded and synced French Block 3 Week 4!');
}

main().catch(console.error);
