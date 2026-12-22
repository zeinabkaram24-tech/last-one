import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  HelpCircle,
  GraduationCap,
  Flame,
  Brain,
  Check,
} from 'lucide-react';
import { SubjectName, ClassId } from '../types';
import { SUBJECT_METADATA } from '../data/timetables';
import { SubjectIcon } from './SubjectIcon';
import { generateQuizQuestions, QuizQuestion } from '../utils/quizGenerator';
import { triggerDoneCelebration } from '../utils/celebrate';

interface OnlineTestViewProps {
  currentClass: ClassId;
}

const ALL_SUBJECTS: { name: SubjectName; arabicName: string; desc: string; icon: string }[] = [
  { name: 'English', arabicName: 'اللغة الإنجليزية', desc: 'Spelling, Phonics & Reading', icon: 'BookOpen' },
  { name: 'Mathematics', arabicName: 'الرياضيات (Math)', desc: 'Numbers, Addition & Word Problems', icon: 'Calculator' },
  { name: 'Arabic', arabicName: 'اللغة العربية', desc: 'القواعد، الإملاء والقراءة', icon: 'Languages' },
  { name: 'Science', arabicName: 'الساينس (Science)', desc: 'Animals, Habitats & Plants', icon: 'FlaskConical' },
  { name: 'Social Studies', arabicName: 'الدراسات الاجتماعية', desc: 'Compass Rose & Community', icon: 'Globe' },
  { name: 'French', arabicName: 'اللغة الفرنسية (French)', desc: 'Vocabulaire & Salutations', icon: 'Flag' },
  { name: 'ICT', arabicName: 'تكنولوجيا المعلومات (ICT)', desc: 'Flash drive & Excel', icon: 'Laptop' },
  { name: 'Religion', arabicName: 'التربية الدينية', desc: 'الآيات الكريمة والآداب', icon: 'Sparkles' },
];

export const OnlineTestView: React.FC<OnlineTestViewProps> = ({ currentClass }) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelectSubject = (subj: SubjectName) => {
    setSelectedSubject(subj);
    setSelectedBlock(null);
  };

  const handleStartTest = (blockNum: number) => {
    setSelectedBlock(blockNum);
    const questions = generateQuizQuestions(selectedSubject || 'English', blockNum);
    setQuizQuestions(questions);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  };

  const handleAnswerOption = (optionIndex: number) => {
    const newAnswers = { ...selectedAnswers, [currentIndex]: optionIndex };
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate score
      let finalScore = 0;
      quizQuestions.forEach((q, idx) => {
        const chosen = selectedAnswers[idx];
        if (chosen === q.correctIndex) {
          finalScore++;
        }
      });

      setScore(finalScore);
      setShowResults(true);
      if (finalScore >= Math.ceil(quizQuestions.length / 2)) {
        triggerDoneCelebration();
      }
    }
  };

  const optionIndexForCheck = (idx: number, opt: number | undefined) => {
    if (idx === currentIndex) return opt ?? selectedAnswers[currentIndex];
    return selectedAnswers[idx];
  };

  const newAnswersHasCorrect = (ansMap: Record<number, number>, qIdx: number, correctIdx: number, curIdx: number, chosenOpt: number | undefined) => {
    const val = qIdx === curIdx ? chosenOpt : ansMap[qIdx];
    return val === correctIdx;
  };

  const handleResetQuiz = () => {
    setSelectedBlock(null);
    setQuizQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
  };

  // 1. Subject selection screen
  if (!selectedSubject) {
    return (
      <div className="space-y-4 animate-fade-in" dir="rtl">
        <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400/20 text-amber-300 font-black text-xs border border-amber-400/30">
              <Award className="w-4 h-4" />
              <span>منصة الامتحانات والتقييمات التفاعلية • {currentClass}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">اختر المادة الدراسية لبدء الاختبار الأونلاين 🎯</h2>
            <p className="text-xs sm:text-sm text-blue-200 max-w-2xl leading-relaxed">
              تم إعداد الأسئلة بعناية وفقاً للخطط الأسبوعية ومنهج الصف الثاني الابتدائي (Block 1, 2, 3, 4) لضمان تفوق الطالب.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ALL_SUBJECTS.map((s) => {
            const meta = SUBJECT_METADATA[s.name];
            return (
              <button
                key={s.name}
                onClick={() => handleSelectSubject(s.name)}
                className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 rounded-2xl p-4 text-right transition-all shadow-2xs hover:shadow-md group flex flex-col justify-between cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500 group-hover:bg-indigo-600 transition-colors" />
                <div className="space-y-3 ps-2">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100 group-hover:scale-110 transition-transform">
                      <SubjectIcon subject={s.name} className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      أسئلة متجددة ⚡
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-950">
                      {s.arabicName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      {s.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-indigo-600 group-hover:text-indigo-700 ps-2">
                  <span>بدء الاختبار</span>
                  <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Block selection screen
  if (selectedBlock === null) {
    const subjMeta = ALL_SUBJECTS.find((s) => s.name === selectedSubject);
    return (
      <div className="space-y-4 animate-fade-in" dir="rtl">
        <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <SubjectIcon subject={selectedSubject} className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                اختبار مادة: {subjMeta?.arabicName || selectedSubject}
              </h3>
              <p className="text-xs text-slate-500 font-medium">اختر البلوك الدراسي المطلوب للاختبار:</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedSubject(null)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة للمواد</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { blockNum: 1, title: 'Block 1 Test', desc: 'أسئلة شاملة على منهج البلوك الأول', badge: 'أساسي' },
            { blockNum: 2, title: 'Block 2 Test', desc: 'أسئلة شاملة على منهج البلوك الثاني', badge: 'متميز' },
            { blockNum: 3, title: 'Block 3 Test', desc: 'أسئلة شاملة على منهج البلوك الثالث (الحالي)', badge: 'موصى به 🌟' },
            { blockNum: 4, title: 'Block 4 Test', desc: 'أسئلة شاملة على منهج البلوك الرابع', badge: 'متقدم' },
            { blockNum: 99, title: 'الامتحان الشامل (من أول السنة 🏆)', desc: 'اختبار مجمع يغطي كافة المهارات والوويكس السابقة', badge: 'شامل' },
          ].map((item) => (
            <button
              key={item.blockNum}
              onClick={() => handleStartTest(item.blockNum)}
              className="bg-white hover:bg-indigo-50/40 border border-slate-200 hover:border-indigo-400 rounded-2xl p-5 text-right transition-all shadow-2xs group flex flex-col justify-between cursor-pointer relative"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center shadow-2xs">
                    {item.blockNum === 99 ? '🏆' : `B${item.blockNum}`}
                  </div>
                  <span className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200">
                    {item.badge}
                  </span>
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-950">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-black text-indigo-600">
                <span>ابدأ الاختبار الآن</span>
                <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  ▶
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 3. Quiz Results Screen
  if (showResults) {
    const percentage = Math.round((score / quizQuestions.length) * 100);
    const isPassed = percentage >= 60;

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl text-center space-y-6 animate-fade-in" dir="rtl">
        <div className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-3xl shadow-md border ${
          isPassed ? 'bg-emerald-100 text-emerald-700 border-emerald-300' : 'bg-amber-100 text-amber-700 border-amber-300'
        }`}>
          {isPassed ? '🏆' : '💪'}
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900">
            {isPassed ? 'أحسنت يا بطل! لقد اجتزت الاختبار بنجاح 🌟' : 'حاول مرة أخرى لتطوير مستواك!'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            نتيجة اختبار {selectedSubject} — Block {selectedBlock === 99 ? 'الشامل' : selectedBlock}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-around">
          <div>
            <span className="text-xs text-slate-400 font-bold block mb-1">الدرجة النهائية</span>
            <span className="text-2xl sm:text-3xl font-black text-indigo-600">{score} / {quizQuestions.length}</span>
          </div>
          <div className="w-px h-12 bg-slate-200" />
          <div>
            <span className="text-xs text-slate-400 font-bold block mb-1">النسبة المئوية</span>
            <span className={`text-2xl sm:text-3xl font-black ${isPassed ? 'text-emerald-600' : 'text-amber-600'}`}>
              {percentage}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => handleStartTest(selectedBlock)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة الاختبار</span>
          </button>
          <button
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>اختر مادة أو بلوك آخر</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Active Quiz Player Screen
  const currentQ = quizQuestions[currentIndex];
  const userChosenOpt = selectedAnswers[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / quizQuestions.length) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-fade-in" dir="rtl">
      {/* Top Header bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
            {currentIndex + 1}
          </div>
          <span className="text-xs font-black text-slate-700">
            السؤال {currentIndex + 1} من {quizQuestions.length}
          </span>
        </div>
        <button
          onClick={handleResetQuiz}
          className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200 cursor-pointer"
        >
          إنهاء الاختبار
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
        <div
          className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-relaxed">
          {currentQ.question}
        </h3>

        <div className="space-y-2.5 pt-2">
          {currentQ.options.map((opt, optIdx) => {
            const isSelected = userChosenOpt === optIdx;
            return (
              <button
                key={optIdx}
                onClick={() => handleAnswerOption(optIdx)}
                className={`w-full p-3.5 sm:p-4 rounded-xl border text-right transition-all flex items-center justify-between text-xs sm:text-sm font-bold cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-black shadow-2xs ring-2 ring-indigo-200'
                    : 'bg-slate-50/70 hover:bg-slate-100 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs ${
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {String.fromCharCode(65 + optIdx)}
                  </div>
                  <span>{opt}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
              </button>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-bold">
            {userChosenOpt !== undefined ? '✓ تم اختيار الإجابة' : 'يرجى اختيار إجابة للمتابعة'}
          </span>
          <button
            disabled={userChosenOpt === undefined}
            onClick={handleNextQuestion}
            className={`px-6 py-2.5 rounded-xl text-xs font-black shadow-md transition-all ${
              userChosenOpt !== undefined
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:scale-102'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {currentIndex < quizQuestions.length - 1 ? 'السؤال التالي ⟵' : 'عرض النتيجة النهائية 🏆'}
          </button>
        </div>
      </div>
    </div>
  );
};
