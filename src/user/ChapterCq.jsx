import React, { useState } from "react";
import { BookOpenCheck, ChevronDown, ChevronUp } from "lucide-react";
import MathText from "../components/MathText";

export default function ChapterCq({ cqs = [], chapterTitle }) {
  const [openAnswers, setOpenAnswers] = useState({});

  if (cqs.length === 0) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
        এই অধ্যায়ে এখনো কোনো সৃজনশীল প্রশ্ন (CQ) যোগ করা হয়নি।
      </div>
    );
  }

  const toggleAns = (idx) => {
    setOpenAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-5">
      {cqs.map((item, idx) => {
        const isOpen = !!openAnswers[idx];
        return (
          <div
            key={item.id || idx}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4"
          >
            <span className="inline-block text-xs font-bold bg-teal-50 text-teal-700 px-3 py-1 rounded-full">
              সৃজনশীল প্রশ্ন {idx + 1} • {chapterTitle}
            </span>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-slate-800 text-sm md:text-base leading-relaxed whitespace-pre-line">
              <MathText text={item.uddipok} />
            </div>

            <div className="space-y-2 text-sm md:text-base text-slate-800 font-medium pl-1">
              {item.ka && (
                <p>
                  <b>ক.</b> <MathText text={item.ka} />
                </p>
              )}
              {item.kha && (
                <p>
                  <b>খ.</b> <MathText text={item.kha} />
                </p>
              )}
              {item.ga && (
                <p>
                  <b>গ.</b> <MathText text={item.ga} />
                </p>
              )}
              {item.gha && (
                <p>
                  <b>ঘ.</b> <MathText text={item.gha} />
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleAns(idx)}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl transition"
            >
              <BookOpenCheck className="w-4 h-4" />
              {isOpen ? "উত্তর লুকান" : "নমুনা উত্তর দেখুন"}
              {isOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {isOpen && (
              <div className="pt-4 border-t border-slate-100 space-y-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {item.kaAns && (
                  <div className="bg-teal-50/40 p-3.5 rounded-xl border border-teal-100">
                    <b className="text-teal-800">ক-এর উত্তর:</b>{" "}
                    <MathText text={item.kaAns} />
                  </div>
                )}
                {item.khaAns && (
                  <div className="bg-teal-50/40 p-3.5 rounded-xl border border-teal-100">
                    <b className="text-teal-800">খ-এর উত্তর:</b>{" "}
                    <MathText text={item.khaAns} />
                  </div>
                )}
                {item.gaAns && (
                  <div className="bg-teal-50/40 p-3.5 rounded-xl border border-teal-100">
                    <b className="text-teal-800">গ-এর উত্তর:</b>{" "}
                    <MathText text={item.gaAns} />
                  </div>
                )}
                {item.ghaAns && (
                  <div className="bg-teal-50/40 p-3.5 rounded-xl border border-teal-100">
                    <b className="text-teal-800">ঘ-এর উত্তর:</b>{" "}
                    <MathText text={item.ghaAns} />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
