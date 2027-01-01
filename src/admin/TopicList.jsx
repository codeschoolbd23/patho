import React, { useState } from "react";
import { FileText, Edit2, Trash2, GripVertical } from "lucide-react";

export default function TopicList({ topics, onEdit, onDelete, onReorder }) {
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const handleDrop = (dropIndex) => {
    if (draggedIdx !== null && draggedIdx !== dropIndex) {
      onReorder(draggedIdx, dropIndex);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  if (topics.length === 0) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-dashed text-center text-slate-400 text-sm">
        এই অধ্যায়ে এখনো কোনো টপিক বা কনটেন্ট যোগ করা হয়নি।
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <h3 className="font-bold text-slate-800 px-1">
        যুক্ত করা টপিকসমূহ ({topics.length}টি)
      </h3>
      {topics.map((top, tIdx) => (
        <div
          key={top.id || tIdx}
          draggable
          onDragStart={() => setDraggedIdx(tIdx)}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverIdx(tIdx);
          }}
          onDrop={() => handleDrop(tIdx)}
          onDragEnd={() => {
            setDraggedIdx(null);
            setDragOverIdx(null);
          }}
          className={`bg-white p-4 rounded-xl border flex items-start justify-between gap-4 transition ${
            dragOverIdx === tIdx && draggedIdx !== tIdx
              ? "border-indigo-500 ring-2 ring-indigo-100"
              : "border-slate-200 hover:border-indigo-300"
          }`}
        >
          <div className="flex items-start gap-3 flex-1">
            <div className="cursor-grab p-1 text-slate-400 hover:text-indigo-600 mt-0.5">
              <GripVertical className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {tIdx + 1}
                </span>
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                {top.title}
              </h4>
              <p className="text-xs text-slate-600 mt-1.5 whitespace-pre-line">
                {top.content}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(tIdx)}
              className="inline-flex items-center gap-1 text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-700 px-2.5 py-1.5 rounded-lg"
            >
              <Edit2 className="w-3.5 h-3.5" /> এডিট
            </button>
            <button
              type="button"
              onClick={() => onDelete(tIdx)}
              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
