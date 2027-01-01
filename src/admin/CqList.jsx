import React from "react";
import { Trash2 } from "lucide-react";

export default function CqList({ cqs = [], onDelete }) {
  return (
    <div className="space-y-3">
      <h3 className="font-bold text-slate-800 px-1">
        যুক্ত করা সৃজনশীল প্রশ্নসমূহ ({cqs.length}টি)
      </h3>
      {cqs.map((item, idx) => (
        <div
          key={item.id || idx}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-4"
        >
          <div className="space-y-1.5 flex-1">
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded">
              সৃজনশীল #{idx + 1}
            </span>
            <p className="text-sm text-slate-800 line-clamp-2">
              {item.uddipok}
            </p>
            <p className="text-xs text-slate-500">ক) {item.ka}</p>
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
