import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 5;

const SESSIONS = {
  G2A: [
    { dayKey: 'tue', day: 'Tuesday', period: 1 },
    { dayKey: 'wed', day: 'Wednesday', period: 4, nextDueDay: 'Thursday' },
    { dayKey: 'thu', day: 'Thursday', period: 3 },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 3 },
    { dayKey: 'mon', day: 'Monday', period: 7, nextDueDay: 'Thursday' },
    { dayKey: 'thu', day: 'Thursday', period: 5 },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 8 },
    { dayKey: 'tue', day: 'Tuesday', period: 6, nextDueDay: 'Wednesday' },
    { dayKey: 'wed', day: 'Wednesday', period: 2 },
  ],
};

const COURSE_CONTENT = [
  {
    courseNum: 1,
    title: 'Unité 5 — Écoute et activités de découpage / Des exercices',
    pages: 'Livre de l’élève, Livre Passe-Passe',
    details: 'Unité 5 — « Écoute et activités de découpage » et « Des exercices ». Matériel: Livre de l’élève, Livre Passe-Passe, enregistrement de l’écoute, ciseaux, colle et étiquettes. • Professeurs: Mme. Doaa Fekery – Mme. Lamiaa Mohamed Thabet',
  },
  {
    courseNum: 2,
    title: 'Unité 5 — Où as-tu mal ? / Dictée (page 40)',
    pages: 'Page 40 (Dictée) — Devoir: page 53',
    details: 'Unité 5 — « Où as-tu mal ? » et « Dictée » (page 40). Matériel: Livre de l’élève, cartes-images des parties du corps, tableau. • Devoir: page 53 • Professeurs: Mme. Doaa Fekery – Mme. Lamiaa Mohamed Thabet',
    hwTask: 'Devoir de français: page 53 📝',
    hwPages: 'Page 53',
  },
  {
    courseNum: 3,
    title: 'Unité 5 — Des exercices',
    pages: 'Cahier de l’élève',
    details: 'Unité 5 — « Des exercices ». Matériel: Livre de l’élève, cahier de l’élève, tableau. • Professeurs: Mme. Doaa Fekery – Mme. Lamiaa Mohamed Thabet',
  },
];

async function main() {
  console.log('Starting French Block 3 Week 5 seeding (clean tomorrow notes without PDFs)...');

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(SESSIONS)) {
    slots.forEach((slot, idx) => {
      const content = COURSE_CONTENT[idx];
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-french-c${content.courseNum}`,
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

      if (idx === 1 && content.hwTask) {
        newHomework.push({
          id: `hw-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-french-hw2`,
          classId: cls,
          class_id: cls,
          assignedDay: slot.day,
          assigned_day: slot.day,
          dueDay: slot.nextDueDay,
          due_day: slot.nextDueDay,
          subject: 'French',
          task: content.hwTask,
          title: content.hwTask,
          details: `Devoir de français (${content.hwPages}) — Semaine 5 Block 3.`,
          pages: content.hwPages,
          completed: false,
          priority: 'normal',
          block: BLOCK,
          week: WEEK,
        });
      }
    });

    // 1. Supplies note (Target: Session 1 day) - NO PDF attached
    newTomorrowNotes.push({
      id: `tn-b3-w5-${cls.toLowerCase()}-supplies`,
      classId: cls,
      class_id: cls,
      targetDay: slots[0].day,
      subject: 'French',
      period: slots[0].period,
      title: 'Apporter ciseaux, colle et étiquettes',
      note: 'Ciseaux, colle et étiquettes',
      arabicNote: `✂️ تنبيه مادة الفرنسية: يرجى إحضار المقص، الصمغ والبطاقات (ciseaux, colle et étiquettes) لحصة النشاط غداً.`,
      bagItem: 'Ciseaux, colle et étiquettes (مقص، صمغ، بطاقات)',
      isQuiz: false,
      categoryType: 'note',
      block: BLOCK,
      week: WEEK,
    });

    // 2. Dictation note (Target: Session 2 day) - NO PDF attached
    newTomorrowNotes.push({
      id: `tn-b3-w5-${cls.toLowerCase()}-dictation`,
      classId: cls,
      class_id: cls,
      targetDay: slots[1].day,
      subject: 'French',
      period: slots[1].period,
      title: 'Dictée (Page 40)',
      note: 'Dictée (Page 40)',
      arabicNote: `🚨 استعداد لإملاء اللغة الفرنسية (Dictée) صفحة 40 - مراجعة كلمات وجمل الوحدة 5.`,
      bagItem: 'Cahier de classe / Fiche (صفحة 40)',
      isQuiz: true,
      categoryType: 'quiz',
      block: BLOCK,
      week: WEEK,
    });
  }

  // Helper to update JSON files
  function updateJsonFile(filePath) {
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      data.classwork = [
        ...(data.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
        ...newClasswork,
      ];
      data.homework = [
        ...(data.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
        ...newHomework,
      ];
      data.tomorrowNotes = [
        ...(data.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'French')),
        ...newTomorrowNotes,
      ];
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      console.log(`Updated ${filePath}`);
    }
  }

  updateJsonFile(INIT_PATH);
  updateJsonFile(PLANNER_PATH);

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
    details: h.details || null,
    pages: h.pages || null,
    completed: false,
    priority: h.priority || 'normal',
    block: BLOCK,
    week: WEEK,
    is_link_task: false,
  }));

  for (let i = 0; i < allHw.length; i += 50) {
    const { error } = await sb.from('homework').upsert(allHw.slice(i, i + 50), { onConflict: 'id' });
    if (error) console.error('Supabase HW upsert error:', error);
  }

  // Also upsert tomorrow notes as classwork entries in Supabase
  for (const note of newTomorrowNotes) {
    const targetClasses = [note.classId];
    for (const classId of targetClasses) {
      const rowId = `tomorrow-cw-${note.id}-${classId}`;
      const row = {
        id: rowId,
        class_id: classId,
        day: note.targetDay,
        period: Number(note.period) || 1,
        subject: note.subject,
        title: note.note || '',
        details: note.arabicNote || note.note || '',
        pages: note.bagItem || null,
        completed: false,
        block: BLOCK,
        week: WEEK,
      };
      await sb.from('classwork').upsert(row, { onConflict: 'id' });
    }
  }

  console.log('Successfully seeded and synced French Block 3 Week 5 (clean tomorrow notes without PDFs)!');
}

main().catch(console.error);
