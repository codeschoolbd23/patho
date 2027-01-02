import React from "react";
import { Layers, ChevronRight, BookOpen, ChevronDown } from "lucide-react";

export default function ChapterSidebar({
  subjects = [],
  activeSubjectId = "",
  onSelectSubject,
  chapters = [],
  selectedChapterIdx,
  selectedTopicIdx,
  viewMode,
  onSelectChapter,
  onSelectTopic,
}) {
  return (
    <div className="lg:col-span-4 lg:sticky lg:top-20 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
      {/* উপরে বিষয় (Subject) ড্রপডাউন */}
      <div>
        <label className="block text-[11px] font-bold text-slate-400 uppercase px-1 mb-1.5">
          বিষয় নির্বাচন করুন ({subjects.length}টি)
        </label>
        <div className="relative">
          <BookOpen className="w-4 h-4 text-indigo-600 absolute left-3 top-2.5 pointer-events-none" />
          <select
            value={activeSubjectId}
            onChange={(e) => onSelectSubject(e.target.value)}
            disabled={subjects.length === 0}
            className="w-full appearance-none pl-9 pr-8 py-2 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/60 text-slate-900 font-bold text-xs sm:text-sm outline-none focus:border-indigo-500 cursor-pointer transition"
          >
            {subjects.length === 0 ? (
              <option value="">কোনো বিষয় যুক্ত নেই</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.subjectName}
                </option>
              ))
            )}
          </select>
          <ChevronDown className="w-4 h-4 text-indigo-600 absolute right-2.5 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* নিচে ওই বিষয়ের অধ্যায়সমূহের তালিকা */}
      <div className="pt-2 border-t border-slate-100">
        <p className="text-[11px] font-bold text-slate-400 uppercase px-1 mb-2">
          অধ্যায়সমূহ ({chapters.length}টি)
        </p>

        {chapters.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl">
            এই বিষয়ে এখনো কোনো অধ্যায় যুক্ত হয়নি।
          </p>
        ) : (
          <div className="max-h-[340px] lg:max-h-[calc(100vh-240px)] overflow-y-auto space-y-2 pr-1">
            {chapters.map((chap, cIdx) => {
              const isCurrentChap = cIdx === selectedChapterIdx;
              return (
                <div
                  key={cIdx}
                  className="rounded-xl border border-slate-200 overflow-hidden"
                >
                  <div
                    onClick={() => onSelectChapter(cIdx)}
                    className={`px-3.5 py-2.5 font-bold text-sm flex items-center justify-between gap-2 cursor-pointer transition ${
                      isCurrentChap
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-50 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Layers
                        className={`w-4 h-4 shrink-0 ${isCurrentChap ? "text-indigo-200" : "text-indigo-600"}`}
                      />
                      <span>{chap.chapter}</span>
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isCurrentChap
                            ? "bg-white/20 text-white"
                            : "bg-teal-100 text-teal-800"
                        }`}
                      >
                        {chap.cqs?.length || 0} CQ
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isCurrentChap
                            ? "bg-white/20 text-white"
                            : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {chap.mcqs?.length || 0} MCQ
                      </span>
                    </div>
                  </div>

                  {isCurrentChap && (chap.topics || []).length > 0 && (
                    <div className="divide-y divide-slate-100 bg-white">
                      {chap.topics.map((top, tIdx) => {
                        const isActive =
                          viewMode === "notes" && tIdx === selectedTopicIdx;
                        return (
                          <button
                            key={top.id || tIdx}
                            onClick={() => onSelectTopic(tIdx)}
                            className={`w-full text-left px-4 py-2.5 text-xs md:text-sm flex items-center justify-between transition ${
                              isActive
                                ? "bg-indigo-50 text-indigo-700 font-semibold"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span>{top.title}</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
