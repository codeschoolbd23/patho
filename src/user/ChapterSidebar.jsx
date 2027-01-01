import React from "react";
import { Layers, ChevronRight } from "lucide-react";

export default function ChapterSidebar({
  chapters = [],
  selectedChapterIdx,
  selectedTopicIdx,
  viewMode,
  onSelectChapter,
  onSelectTopic,
}) {
  return (
    <div className="lg:col-span-4 lg:sticky lg:top-20 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
      <p className="text-xs font-bold text-slate-400 uppercase px-2 mb-2">
        অধ্যায়সমূহ ({chapters.length}টি)
      </p>

      {/* স্থির বক্সের ভেতরে স্ক্রলযোগ্য অধ্যায় তালিকা */}
      <div className="max-h-[360px] lg:max-h-[calc(100vh-170px)] overflow-y-auto space-y-2.5 pr-1">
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
    </div>
  );
}
