import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const SOURCE_PDF_PATH = 'public/assets/aistudio/Weekly_Plan_English_-_B3_-_W5-_Minia____7da87074.pdf';
const SPEAKING_PDF_FS_PATH = 'public/assets/aistudio/English_Speaking_Practice_B3_W5.pdf';

const WEEKLY_PLAN_PDF_URL = '/assets/aistudio/Weekly_Plan_English_-_B3_-_W5-_Minia____7da87074.pdf';
const SPEAKING_PDF_URL = '/assets/aistudio/English_Speaking_Practice_B3_W5.pdf';

const INIT_PATH = 'src/data/initialData.json';
const PLANNER_PATH = 'data/planner_data.json';
const MATERIALS_PATH = 'data/materials.json';

const SUPABASE_URL = 'https://umryrjwmlkdbjmgmnbkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nVMt4oGVfTD9TVyDB4HPag_maw8OXag';

const BLOCK = 3;
const WEEK = 5;
const CLASSES = ['G2A', 'G2B', 'G2C'];

async function extractSpeakingPracticePages() {
  try {
    if (!fs.existsSync(SOURCE_PDF_PATH)) return;
    const srcBytes = fs.readFileSync(SOURCE_PDF_PATH);
    const srcDoc = await PDFDocument.load(srcBytes);

    // Extract Pages 3 & 4 (0-indexed: 2, 3) - Speaking Practice posters
    const sbDoc = await PDFDocument.create();
    const pageIndices = [2, 3].filter((idx) => idx < srcDoc.getPageCount());
    if (pageIndices.length > 0) {
      const copiedPages = await sbDoc.copyPages(srcDoc, pageIndices);
      copiedPages.forEach((p) => sbDoc.addPage(p));
      const sbBytes = await sbDoc.save();
      fs.writeFileSync(SPEAKING_PDF_FS_PATH, sbBytes);
      console.log(`Extracted Speaking Practice PDF (${copiedPages.length} pages, ${sbBytes.length} bytes)`);
    }
  } catch (err) {
    console.warn('Could not extract speaking PDF pages:', err);
  }
}

const SPEAKING_DETAILS = `🗣️ Speaking Practice Session — Let's Talk! (Grade 2 Speaking Poster):
Please check the attached Speaking Practice poster (Pages 3 & 4) to be ready for the speaking session!
Categories:
1. About Me (Name, age, location, favourite color, animal, food...)
2. My Family and Friends
3. My Hobbies and Free Time
4. My Daily Routine
5. My Favourite Things`;

const SESSIONS_DATA = {
  G2A: [
    { dayKey: 'sun', day: 'Sunday', period: 1, title: 'Revision — SPEAKING (P.50,51,52)', pages: 'P.50, 51, 52', isSpeaking: true },
    { dayKey: 'mon', day: 'Monday', period: 4, title: 'Revision — P.53,54,55 & STORY (the ant...)', pages: 'P.53, 54, 55 & Story' },
    { dayKey: 'tue', day: 'Tuesday', period: 7, title: 'Revision — Quiz & STORY (the ant...)', pages: 'Quiz & Story', isQuiz: true },
    { dayKey: 'wed', day: 'Wednesday', period: 7, title: 'Revision — P.50,51,52', pages: 'P.50, 51, 52' },
  ],
  G2B: [
    { dayKey: 'sun', day: 'Sunday', period: 1, title: 'Revision — P.50,51,52', pages: 'P.50, 51, 52' },
    { dayKey: 'mon', day: 'Monday', period: 5, title: 'Revision — SPEAKING (P.53,54,55)', pages: 'P.53, 54, 55', isSpeaking: true },
    { dayKey: 'tue', day: 'Tuesday', period: 7, title: 'Revision — P.53,54,55 & STORY (the ant...)', pages: 'P.53, 54, 55 & Story' },
    { dayKey: 'wed', day: 'Wednesday', period: 1, title: 'Revision — Quiz & STORY (the ant...)', pages: 'Quiz & Story', isQuiz: true },
  ],
  G2C: [
    { dayKey: 'sun', day: 'Sunday', period: 4, title: 'Revision — SPEAKING (P.50,51,52)', pages: 'P.50, 51, 52', isSpeaking: true },
    { dayKey: 'mon', day: 'Monday', period: 5, title: 'Revision — P.53,54,55 & STORY (the ant...)', pages: 'P.53, 54, 55 & Story' },
    { dayKey: 'tue', day: 'Tuesday', period: 4, title: 'Revision — Quiz & STORY (the ant...)', pages: 'Quiz & Story', isQuiz: true },
    { dayKey: 'wed', day: 'Wednesday', period: 4, title: 'Revision — P.50,51,52', pages: 'P.50, 51, 52' },
  ],
};

async function main() {
  console.log('Starting English Block 3 Week 5 seeding...');
  await extractSpeakingPracticePages();

  const newClasswork = [];
  const newHomework = [];
  const newTomorrowNotes = [];

  for (const [cls, slots] of Object.entries(SESSIONS_DATA)) {
    slots.forEach((slot) => {
      newClasswork.push({
        id: `cw-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-english`,
        classId: cls,
        class_id: cls,
        day: slot.day,
        period: slot.period,
        subject: 'English',
        title: slot.title,
        details: `Unit: Revision — ${slot.title} • Teacher: Tuqa Mmdouh`,
        pages: slot.pages,
        completed: false,
        block: BLOCK,
        week: WEEK,
      });

      // If speaking session, add tomorrow note/prep reminder
      if (slot.isSpeaking) {
        const prevDayMap = { Sunday: 'Saturday', Monday: 'Sunday' };
        const targetDay = slot.day;
        const assignedDay = prevDayMap[targetDay] || 'Saturday';

        newTomorrowNotes.push({
          id: `tn-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-speaking`,
          classId: cls,
          class_id: cls,
          targetDay: targetDay,
          subject: 'English',
          period: slot.period,
          title: '🗣️ الاستعداد لحصة المحادثة (Speaking Session)',
          note: SPEAKING_DETAILS,
          arabicNote: `تذكير هام لمادة اللغة الإنجليزية: غداً ${targetDay} حصة محادثة (Speaking Session) لكلاس (${cls}). يرجى مراجعة الأسئلة والصور المرفقة (Let's Talk).`,
          bagItem: 'Speaking Poster / Practice',
          isQuiz: false,
          categoryType: 'note',
          block: BLOCK,
          week: WEEK,
          pdfUrl: SPEAKING_PDF_URL,
          linkUrl: SPEAKING_PDF_URL,
          linkTitle: 'شيت تدريب المحادثة (Speaking Practice) 📄',
        });
      }

      // If Quiz session, add tomorrow note before quiz
      if (slot.isQuiz) {
        const prevDayMap = { Tuesday: 'Monday', Wednesday: 'Tuesday' };
        const targetDay = slot.day;

        newTomorrowNotes.push({
          id: `tn-b3-w5-${cls.toLowerCase()}-${slot.dayKey}-quiz`,
          classId: cls,
          class_id: cls,
          targetDay: targetDay,
          subject: 'English',
          period: slot.period,
          title: '🚨 كويز واختبار إنجليزي غداً (English Quiz & Story)',
          note: 'Quiz & STORY (the ant...)',
          arabicNote: `🚨 تنبيه هام: غداً ${targetDay} موعد كويز القصة (Quiz & STORY - the ant) لكلاس (${cls}). يرجى المراجعة والاستعداد.`,
          bagItem: 'English Copybook / Story',
          isQuiz: true,
          categoryType: 'quiz',
          block: BLOCK,
          week: WEEK,
          pdfUrl: WEEKLY_PLAN_PDF_URL,
          linkUrl: WEEKLY_PLAN_PDF_URL,
          linkTitle: 'خطة الأسبوع 5 - إنجليزي 📄',
        });
      }
    });
  }

  // 1. Update initialData.json
  if (fs.existsSync(INIT_PATH)) {
    const initData = JSON.parse(fs.readFileSync(INIT_PATH, 'utf8'));
    initData.classwork = [
      ...(initData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newClasswork,
    ];
    initData.homework = [
      ...(initData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newHomework,
    ];
    initData.tomorrowNotes = [
      ...(initData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(INIT_PATH, JSON.stringify(initData, null, 2), 'utf8');
    console.log('Updated initialData.json');
  }

  // 2. Update planner_data.json
  if (fs.existsSync(PLANNER_PATH)) {
    const plannerData = JSON.parse(fs.readFileSync(PLANNER_PATH, 'utf8'));
    plannerData.classwork = [
      ...(plannerData.classwork || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newClasswork,
    ];
    plannerData.homework = [
      ...(plannerData.homework || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newHomework,
    ];
    plannerData.tomorrowNotes = [
      ...(plannerData.tomorrowNotes || []).filter((x) => !(Number(x.block) === BLOCK && Number(x.week) === WEEK && x.subject === 'English')),
      ...newTomorrowNotes,
    ];
    fs.writeFileSync(PLANNER_PATH, JSON.stringify(plannerData, null, 2), 'utf8');
    console.log('Updated planner_data.json');
  }

  // 3. Update materials.json
  if (fs.existsSync(MATERIALS_PATH)) {
    const materials = JSON.parse(fs.readFileSync(MATERIALS_PATH, 'utf8'));
    const newItems = [
      {
        id: `mat-b3-w5-english`,
        title: 'English Weekly Plan W5 B3',
        subject: 'English',
        block: BLOCK,
        week: WEEK,
        pdfUrl: WEEKLY_PLAN_PDF_URL,
        category: 'Weekly Plan',
        uploadDate: new Date().toISOString(),
      },
      {
        id: `mat-b3-w5-english-speaking`,
        title: 'English Speaking Practice W5 B3',
        subject: 'English',
        block: BLOCK,
        week: WEEK,
        pdfUrl: SPEAKING_PDF_URL,
        category: 'Speaking Practice',
        uploadDate: new Date().toISOString(),
      },
    ];
    const filtered = (Array.isArray(materials) ? materials : materials.materials || []).filter(
      (m) => !(Number(m.block) === BLOCK && Number(m.week) === WEEK && m.subject === 'English')
    );
    filtered.push(...newItems);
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
        link_url: note.linkUrl || null,
        link_title: note.linkTitle || null,
      };
      await sb.from('classwork').upsert(row, { onConflict: 'id' });
    }
  }

  console.log('Successfully seeded and synced English Block 3 Week 5!');
}

main().catch(console.error);
