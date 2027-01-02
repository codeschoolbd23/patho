import React from "react";
import { CheckCircle2, XCircle, Clock, Printer } from "lucide-react";
import MathText from "../components/MathText";

const toBanglaNumber = (num) => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
};

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

export default function ExamPaperView({
  meta = {},
  questions = [],
  selectedAnswers = {},
  isSubmitted = false,
  timeLeft = null,
  onSelectOption,
  onSubmitExam,
  onCloseReview,
}) {
  const score = questions.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.answer ? acc + 1 : acc),
    0,
  );

  const formatTime = (sec) => {
    if (sec === null || sec === undefined) return "";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${toBanglaNumber(m)}:${toBanglaNumber(s < 10 ? "0" + s : s)}`;
  };

  return (
    <div className="bg-white text-slate-900 border border-slate-300 shadow-sm p-5 sm:p-8 max-w-5xl mx-auto relative">
      {/* রিভিউ মোড হলে উপরে ফিরে যাওয়ার ও প্রিন্ট বাটন */}
      {onCloseReview && (
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 print:hidden">
          <button
            type="button"
            onClick={onCloseReview}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            ← উত্তরপত্র তালিকা ও কুইজে ফিরে যান
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" /> প্রিন্ট / PDF
          </button>
        </div>
      )}

      {/* হেডার অংশ */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 relative">
        <div className="flex-1 text-center sm:text-left space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            {meta.instituteName || "পাঠ্য অনলাইন একাডেমি | Pattho"}
          </h2>
          <p className="text-xs sm:text-sm font-bold text-slate-700">
            অধ্যায়ভিত্তিক মডেল টেস্ট পরীক্ষা — ২০২৭
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            শ্রেণি/কোর্স: {meta.className || "সাধারণ"}
          </p>
          <p className="text-xs sm:text-sm font-bold text-slate-900">
            বিষয়: {meta.subjectName || ""}
          </p>
          <p className="text-xs text-slate-600">
            অধ্যায়: {meta.chapterTitle || ""}
          </p>
        </div>

        {/* সাবমিট করার পর শিক্ষকের লাল কলমের হাতের লেখার মতো নম্বর */}
        {isSubmitted && (
          <div className="self-center sm:self-start sm:mr-4 select-none pointer-events-none">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] border-red-600/90 text-red-600 flex flex-col items-center justify-center -rotate-12 shadow-2xs bg-red-50/10"
              style={{
                fontFamily:
                  "'Segoe Print', 'Comic Sans MS', 'Brush Script MT', cursive, serif",
              }}
            >
              <span className="text-2xl sm:text-3xl font-black italic leading-none tracking-tighter">
                {toBanglaNumber(score)}
              </span>
              <span className="w-11 sm:w-14 h-[2.5px] bg-red-600 my-1 -rotate-6 rounded-full" />
              <span className="text-lg sm:text-xl font-extrabold italic leading-none">
                {toBanglaNumber(questions.length)}
              </span>
            </div>
          </div>
        )}

        {/* ডান পাশ: উপরে সেট কোড ও নিচে নাম-রোল বক্স */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="border-2 border-slate-800 px-3 py-1 text-xs sm:text-sm font-extrabold">
            সেট কোড: {meta.setCode || "ক"}
          </div>

          <div className="border border-slate-800 px-3.5 py-2 space-y-1 text-xs sm:text-sm min-w-[200px]">
            <div>
              <span className="font-bold">নাম:</span>{" "}
              {meta.studentName || "শিক্ষার্থী"}
            </div>
            <div>
              <span className="font-bold">রোল:</span> {meta.roll || "—"}
            </div>
          </div>
        </div>
      </div>

      {/* সময় ও পূর্ণমান */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-t border-b-2 border-slate-800 text-xs sm:text-sm">
        <div>
          <span className="font-bold">সময়:</span>{" "}
          {toBanglaNumber(meta.durationMinutes || questions.length)} মিনিট
          {!isSubmitted && timeLeft !== null && (
            <span className="ml-2 inline-flex items-center gap-1 text-rose-600 font-bold">
              <Clock className="w-3.5 h-3.5" /> বাকি: {formatTime(timeLeft)}
            </span>
          )}
        </div>
        <div>
          <span className="font-bold">পূর্ণমান:</span>{" "}
          {toBanglaNumber(questions.length)}
        </div>
      </div>

      <p className="text-xs italic text-slate-600 my-3">
        [দ্রষ্টব্য: প্রতিটি প্রশ্নের মান ১। সঠিক উত্তরটির বৃত্তে ক্লিক করে
        নির্বাচন করো।]
      </p>

      {/* প্রশ্নপত্রের মূল অংশ: ২ কলাম (মাঝখানে খাড়া দাগসহ) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 relative">
        {/* মাঝখানের খাড়া বিভাজক রেখা (শুধুমাত্র বড় স্ক্রিনে) */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] bg-slate-300 -translate-x-1/2 pointer-events-none" />

        {questions.map((q, qIdx) => {
          const userAns = selectedAnswers[qIdx];

          return (
            <div key={q.id || qIdx} className="py-2.5 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 flex items-start gap-1.5">
                <span className="shrink-0">{toBanglaNumber(qIdx + 1)}.</span>
                <div className="flex-1">
                  <MathText text={q.question} inline={true} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-4">
                {q.options.map((opt, optIdx) => {
                  const isSelected = userAns === optIdx;
                  const isCorrect = q.answer === optIdx;

                  let textStyle = "text-slate-800";
                  let circleStyle = "border-slate-500 text-slate-700";

                  if (isSubmitted) {
                    if (isCorrect) {
                      textStyle = "text-emerald-700 font-bold";
                      circleStyle =
                        "bg-emerald-600 border-emerald-600 text-white";
                    } else if (isSelected && !isCorrect) {
                      textStyle = "text-rose-600 line-through";
                      circleStyle = "bg-rose-600 border-rose-600 text-white";
                    }
                  } else if (isSelected) {
                    textStyle = "text-indigo-800 font-bold";
                    circleStyle = "bg-slate-900 border-slate-900 text-white";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() =>
                        onSelectOption && onSelectOption(qIdx, optIdx)
                      }
                      className={`py-1 px-1.5 text-left text-xs sm:text-sm flex items-center gap-2 transition ${
                        !isSubmitted ? "hover:bg-slate-100 cursor-pointer" : ""
                      } ${textStyle}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-bold shrink-0 ${circleStyle}`}
                      >
                        {OPTION_LABELS[optIdx]}
                      </span>
                      <span className="flex-1 leading-snug">
                        <MathText text={opt} inline={true} />
                      </span>
                      {isSubmitted && isCorrect && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isSubmitted && q.explanation && (
                <div className="ml-4 text-[11px] text-slate-700 bg-slate-50 px-2.5 py-1.5 border-l-2 border-slate-400">
                  <b>ব্যাখ্যা:</b>{" "}
                  <MathText text={q.explanation} inline={true} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* সাবমিট বাটন */}
      {!isSubmitted && onSubmitExam && (
        <div className="pt-6 mt-4 border-t-2 border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onSubmitExam}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition cursor-pointer"
          >
            উত্তরপত্র জমা দিন (
            {toBanglaNumber(Object.keys(selectedAnswers).length)}/
            {toBanglaNumber(questions.length)})
          </button>
        </div>
      )}
    </div>
  );
}
