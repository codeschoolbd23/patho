import React from "react";
import { FileText } from "lucide-react";
import MathText from "../components/MathText";

export default function TopicViewer({ category, chapterTitle, topic }) {
  if (!topic) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
        বাম পাশ থেকে একটি টপিক নির্বাচন করুন অথবা উপরে CQ Content / MCQ কুইজ
        দেখুন।
      </div>
    );
  }

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-xs sticky top-20">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-purple-50 text-purple-700">
          {category}
        </span>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
          {chapterTitle}
        </span>
      </div>

      <h2 className="text-2xl font-bold text-slate-900 mb-5 flex items-center gap-2">
        <FileText className="w-6 h-6 text-indigo-600 shrink-0" />
        <MathText text={topic.title} />
      </h2>

      <div className="text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-5 md:p-6 rounded-xl border border-slate-100 text-base">
        <MathText text={topic.content} />
      </div>
    </div>
  );
}
