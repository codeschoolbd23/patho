import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  HelpCircle,
  BookOpen,
  PenTool,
} from "lucide-react";
import MathText from "../components/MathText";

export default function ChapterQuiz({ mcqs = [], chapterTitle }) {
  const [mode, setMode] = useState("reading"); // 'reading' | 'exam'
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (mcqs.length === 0) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
        এই অধ্যায়ে এখনো কোনো MCQ প্রশ্ন যোগ করা হয়নি।
      </div>
    );
  }

  const handleSelect = (qIdx, optIdx) => {
    if (isSubmitted || mode === "reading") return;
    setSelectedAnswers({ ...selectedAnswers, [qIdx]: optIdx });
  };

  const score = mcqs.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.answer ? acc + 1 : acc),
    0,
  );

  return (
    <div className="bg-white p-5 md:p-7 rounded-2xl border border-slate-200 shadow-xs space-y-6">
      {/* হেডার ও মোড সুইচার */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-xs font-semibold text-purple-600 uppercase">
            MCQ ব্যাংক ({mcqs.length}টি)
          </span>
          <h3 className="text-lg md:text-xl font-bold text-slate-900">
            {chapterTitle}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("reading")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === "reading"
                ? "bg-white text-purple-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> রিডিং মোড
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("exam");
              setSelectedAnswers({});
              setIsSubmitted(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === "exam"
                ? "bg-purple-600 text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" /> পরীক্ষা দিন
          </button>
        </div>
      </div>

      {/* এক্সাম মোডের স্কোর ব্যানার */}
      {mode === "exam" && isSubmitted && (
        <div className="bg-indigo-600 text-white p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Award className="w-9 h-9 text-amber-300 shrink-0" />
            <div>
              <h4 className="text-base md:text-lg font-bold">
                তোমার স্কোর: {score} / {mcqs.length}
              </h4>
              <p className="text-xs text-indigo-100">
                নিচে প্রতিটি প্রশ্নের সঠিক উত্তর ও ব্যাখ্যা দেখে নাও
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedAnswers({});
              setIsSubmitted(false);
            }}
            className="inline-flex items-center gap-1.5 bg-white text-indigo-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> আবার পরীক্ষা দাও
          </button>
        </div>
      )}

      {/* প্রশ্ন ও অপশন তালিকা */}
      <div className="space-y-5">
        {mcqs.map((q, qIdx) => {
          const userAns = selectedAnswers[qIdx];
          const showAnswer = mode === "reading" || isSubmitted;

          return (
            <div
              key={q.id || qIdx}
              className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3"
            >
              <p className="font-bold text-slate-900 text-sm md:text-base flex items-start gap-2">
                <HelpCircle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                <span>
                  {qIdx + 1}. <MathText text={q.question} />
                </span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-1">
                {q.options.map((opt, optIdx) => {
                  const isSelected = userAns === optIdx;
                  const isCorrect = q.answer === optIdx;

                  let btnStyle = "bg-white border-slate-200 text-slate-700";
                  if (showAnswer) {
                    if (isCorrect)
                      btnStyle =
                        "bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold";
                    else if (mode === "exam" && isSelected && !isCorrect)
                      btnStyle = "bg-rose-50 border-rose-500 text-rose-800";
                  } else {
                    btnStyle += " hover:border-purple-300 cursor-pointer";
                    if (isSelected)
                      btnStyle =
                        "bg-purple-50 border-purple-600 text-purple-800 font-semibold";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={showAnswer}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`p-3 rounded-xl border text-left text-sm flex items-center justify-between transition ${btnStyle}`}
                    >
                      <MathText text={opt} />
                      {showAnswer && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {mode === "exam" &&
                        isSubmitted &&
                        isSelected &&
                        !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                    </button>
                  );
                })}
              </div>

              {showAnswer && q.explanation && (
                <div className="text-xs bg-amber-50/80 text-amber-900 p-3 rounded-lg border border-amber-200">
                  <b>ব্যাখ্যা:</b> <MathText text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* এক্সাম মোডের সাবমিট বাটন */}
      {mode === "exam" && !isSubmitted && (
        <button
          onClick={() => setIsSubmitted(true)}
          disabled={Object.keys(selectedAnswers).length === 0}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition disabled:opacity-50"
        >
          উত্তর সাবমিট করুন ({Object.keys(selectedAnswers).length}/{mcqs.length}
          টি উত্তর দেওয়া হয়েছে)
        </button>
      )}
    </div>
  );
}
