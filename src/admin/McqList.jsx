import React from "react";
import { HelpCircle, CheckCircle2, Trash2 } from "lucide-react";

export default function McqList({ mcqs = [], onDelete }) {
  return (
    <div className="space-y-3">
      <h3 className="font-bold text-slate-800 px-1">
        যুক্ত করা প্রশ্নসমূহ ({mcqs.length}টি)
      </h3>
      {mcqs.map((m, idx) => (
        <div
          key={m.id || idx}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <h4 className="font-bold text-slate-900 text-sm flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <span>
                {idx + 1}. {m.question}
              </span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-6">
              {m.options?.map((o, oIdx) => (
                <span
                  key={oIdx}
                  className={`text-xs px-2.5 py-1 rounded-md flex items-center gap-1 ${
                    m.answer === oIdx
                      ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200"
                      : "bg-slate-50 text-slate-600"
                  }`}
                >
                  {m.answer === oIdx && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {o}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDelete(idx)}
            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
