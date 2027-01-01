import React, { useState } from "react";
import {
  Layers,
  ArrowRight,
  GripVertical,
  Edit2,
  Check,
  X,
  Trash2,
} from "lucide-react";

export default function ChapterItemList({
  chapters,
  onSelectChapter,
  onSelectQuiz,
  onSelectCq,
  onSaveEdit,
  onDelete,
  onReorder,
}) {
  const [editingIdx, setEditingIdx] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const handleDrop = (dropIndex) => {
    if (draggedIdx !== null && draggedIdx !== dropIndex) {
      onReorder(draggedIdx, dropIndex);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  return (
    <div className="space-y-2.5">
      {chapters.map((chap, cIdx) => {
        const isEditing = editingIdx === cIdx;
        return (
          <div
            key={cIdx}
            draggable={!isEditing}
            onDragStart={() => setDraggedIdx(cIdx)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIdx(cIdx);
            }}
            onDrop={() => handleDrop(cIdx)}
            onDragEnd={() => {
              setDraggedIdx(null);
              setDragOverIdx(null);
            }}
            className={`bg-white p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 transition ${
              dragOverIdx === cIdx && draggedIdx !== cIdx
                ? "border-indigo-500 ring-2 ring-indigo-100"
                : "border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <div className="cursor-grab p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg">
                <GripVertical className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                {cIdx + 1}
              </span>
              <Layers className="w-5 h-5 text-indigo-600 shrink-0" />

              {isEditing ? (
                <input
                  type="text"
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onSaveEdit(cIdx, editValue);
                      setEditingIdx(null);
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-indigo-400 text-sm font-bold outline-none"
                />
              ) : (
                <div>
                  <h4 className="font-bold text-slate-900">{chap.chapter}</h4>
                  <p className="text-xs text-slate-500">
                    টপিক: {chap.topics?.length || 0} • MCQ:{" "}
                    {chap.mcqs?.length || 0} • CQ: {chap.cqs?.length || 0}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveEdit(cIdx, editValue);
                      setEditingIdx(null);
                    }}
                    className="p-2 bg-emerald-50 text-emerald-700 rounded-xl"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIdx(null)}
                    className="p-2 bg-slate-100 text-slate-600 rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCq && onSelectCq(cIdx);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-700 px-3 py-2 rounded-xl cursor-pointer"
                  >
                    CQ ({chap.cqs?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectQuiz && onSelectQuiz(cIdx);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 px-3 py-2 rounded-xl cursor-pointer"
                  >
                    MCQ ({chap.mcqs?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectChapter && onSelectChapter(cIdx);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    কনটেন্ট <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(cIdx);
                      setEditValue(chap.chapter);
                    }}
                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(cIdx)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
