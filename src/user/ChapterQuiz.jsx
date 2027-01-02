import React, { useState, useEffect } from 'react';
import {
  collection, addDoc, query, where, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import {
  CheckCircle2, BookOpen, PenTool, FileCheck2, HelpCircle, Eye
} from 'lucide-react';
import MathText from '../components/MathText';
import ExamPaperView from './ExamPaperView';

const toBanglaNumber = (num) => {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
};

const QUESTION_LIMITS = [10, 15, 25, 30];
const SET_CODES = ['ক', 'খ', 'গ', 'ঘ'];

export default function ChapterQuiz({
  mcqs = [],
  chapterTitle = '',
  subjectName = '',
  className = '',
  user = null,
  userProfile = null
}) {
  const [tab, setTab] = useState('reading'); // 'reading' | 'exam' | 'saved'
  const [questionLimit, setQuestionLimit] = useState(10);

  // চলমান পরীক্ষার স্টেট
  const [examQuestions, setExamQuestions] = useState([]);
  const [examMeta, setExamMeta] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  // ডেটাবেসে সংরক্ষিত পূর্ববর্তী উত্তরপত্রসমূহ
  const [savedSheets, setSavedSheets] = useState([]);
  const [reviewSheet, setReviewSheet] = useState(null);

  // সংরক্ষিত উত্তরপত্র লোড করা
  useEffect(() => {
    if (!user || !chapterTitle) return;
    const q = query(
      collection(db, 'pattho_exam_results'),
      where('userId', '==', user.uid),
      where('chapterTitle', '==', chapterTitle)
    );
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setSavedSheets(list);
    });
    return () => unsub();
  }, [user, chapterTitle]);

  // কাউন্টডাউন টাইমার
  useEffect(() => {
    if (tab !== 'exam' || isSubmitted || examQuestions.length === 0) return;
    if (timeLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [tab, isSubmitted, timeLeft, examQuestions.length]);

  if (mcqs.length === 0) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
        এই অধ্যায়ে এখনো কোনো MCQ প্রশ্ন যোগ করা হয়নি।
      </div>
    );
  }

  // প্রশ্ন র‍্যান্ডম (Shuffle) করে নতুন পরীক্ষা শুরু করা
  const startNewExam = (limitCount) => {
    const shuffled = [...mcqs];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const count = limitCount === 'all' ? shuffled.length : Math.min(Number(limitCount), shuffled.length);
    const picked = shuffled.slice(0, count);

    const randomSet = SET_CODES[Math.floor(Math.random() * SET_CODES.length)];
    setExamQuestions(picked);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setTimeLeft(count * 60); // প্রতি প্রশ্নে ১ মিনিট
    setExamMeta({
      instituteName: userProfile?.instituteName || 'পাঠ্য অনলাইন একাডেমি | Pattho',
      studentName: userProfile?.name || user?.email?.split('@')[0] || 'শিক্ষার্থী',
      roll: userProfile?.roll || '—',
      className,
      subjectName,
      chapterTitle,
      setCode: randomSet,
      durationMinutes: count,
    });
  };

  // উত্তরপত্র সাবমিট ও ডেটাবেসে সংরক্ষণ (Keep) করা
  const handleSubmitExam = async () => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    if (user) {
      const score = examQuestions.reduce(
        (acc, q, idx) => (selectedAnswers[idx] === q.answer ? acc + 1 : acc),
        0
      );
      try {
        await addDoc(collection(db, 'pattho_exam_results'), {
          userId: user.uid,
          chapterTitle,
          subjectName,
          className,
          meta: examMeta,
          questions: examQuestions,
          selectedAnswers,
          score,
          totalMarks: examQuestions.length,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('উত্তরপত্র সেভ এরর:', err);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* উপরের নেভিগেশন বার */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-purple-600">
            মোট প্রশ্ন: {toBanglaNumber(mcqs.length)}টি
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">{chapterTitle}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setTab('reading');
              setReviewSheet(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              tab === 'reading' ? 'bg-white text-purple-700 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> রিডিং মোড
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('exam');
              setReviewSheet(null);
              const defaultLim = mcqs.length >= 10 ? 10 : 'all';
              setQuestionLimit(defaultLim);
              startNewExam(defaultLim);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              tab === 'exam' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" /> পরীক্ষা দিন
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('saved');
              setReviewSheet(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              tab === 'saved' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" /> উত্তরপত্র ({toBanglaNumber(savedSheets.length)})
          </button>
        </div>
      </div>

      {/* ১. পরীক্ষা দিন ট্যাব (পূর্ণ সাদা প্রশ্নপত্র) */}
      {tab === 'exam' && (
        <div className="space-y-4">
          {/* প্রশ্ন সংখ্যা নির্বাচন (১০, ১৫, ২৫, ৩০) */}
          <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">প্রশ্ন সংখ্যা নির্বাচন (Random):</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUESTION_LIMITS.filter((n) => n < mcqs.length).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setQuestionLimit(num);
                    startNewExam(num);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    questionLimit === num
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {toBanglaNumber(num)}টি
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setQuestionLimit('all');
                  startNewExam('all');
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                  questionLimit === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                সবগুলো ({toBanglaNumber(mcqs.length)}টি)
              </button>
            </div>
          </div>

          {/* সাদা কাগজের প্রশ্নপত্র */}
          <ExamPaperView
            meta={examMeta}
            questions={examQuestions}
            selectedAnswers={selectedAnswers}
            isSubmitted={isSubmitted}
            timeLeft={timeLeft}
            onSelectOption={(qIdx, optIdx) =>
              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
            }
            onSubmitExam={handleSubmitExam}
          />
        </div>
      )}

      {/* ২. সংরক্ষিত উত্তরপত্র ট্যাব */}
      {tab === 'saved' && (
        reviewSheet ? (
          <ExamPaperView
            meta={reviewSheet.meta}
            questions={reviewSheet.questions}
            selectedAnswers={reviewSheet.selectedAnswers}
            isSubmitted={true}
            onCloseReview={() => setReviewSheet(null)}
          />
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">
              এই অধ্যায়ের সংরক্ষিত উত্তরপত্রসমূহ ({toBanglaNumber(savedSheets.length)}টি)
            </h4>
            {savedSheets.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                এখনো কোনো পরীক্ষা দেওয়া হয়নি। "পরীক্ষা দিন" ট্যাব থেকে পরীক্ষা দিলে উত্তরপত্র এখানে জমা থাকবে।
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
              {savedSheets.map((sheet, i) => (
                <div key={sheet.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      পরীক্ষা #{toBanglaNumber(savedSheets.length - i)} • সেট কোড: {sheet.meta?.setCode || 'ক'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      প্রাপ্ত নম্বর: <b className="text-emerald-700">{toBanglaNumber(sheet.score)} / {toBanglaNumber(sheet.totalMarks)}</b>
                      {sheet.createdAt?.toDate && ` • ${sheet.createdAt.toDate().toLocaleString()}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReviewSheet(sheet)}
                    className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3.5 py-2 rounded-xl text-xs font-bold"
                  >
                    <Eye className="w-3.5 h-3.5" /> উত্তরপত্র দেখুন
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    )}

    {/* ৩. রিডিং মোড ট্যাব */}
    {tab === 'reading' && (
      <div className="bg-white p-5 md:p-7 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        {mcqs.map((q, qIdx) => (
          <div key={q.id || qIdx} className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
            <div className="font-bold text-slate-900 text-sm md:text-base flex items-start gap-2">
              <HelpCircle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="text-purple-700 mr-1.5">{toBanglaNumber(qIdx + 1)}.</span>
                <MathText text={q.question} inline={true} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-1">
              {q.options.map((opt, optIdx) => {
                const isCorrect = q.answer === optIdx;
                return (
                  <div
                    key={optIdx}
                    className={`p-3 rounded-xl border text-sm flex items-center justify-between ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <MathText text={opt} inline={true} />
                    {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <div className="text-xs bg-amber-50/80 text-amber-900 p-3 rounded-lg border border-amber-200">
                <b>ব্যাখ্যা:</b> <MathText text={q.explanation} inline={true} />
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);
}
