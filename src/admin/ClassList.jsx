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

export default function ClassList({
  categories,
  saving,
  onSelectClass,
  onSaveEdit,
  onDelete,
  onReorder,
}) {
  const [editingId, setEditingId] = useState(null);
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
      {categories.map((cat, idx) => {
        const isEditing = editingId === cat.id;
        return (
          <div
            key={cat.id}
            draggable={!isEditing}
            onDragStart={() => setDraggedIdx(idx)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIdx(idx);
            }}
            onDrop={() => handleDrop(idx)}
            onDragEnd={() => {
              setDraggedIdx(null);
              setDragOverIdx(null);
            }}
            className={`bg-white p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition ${
              dragOverIdx === idx && draggedIdx !== idx
                ? "border-indigo-500 ring-2 ring-indigo-100"
                : "border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <div className="cursor-grab p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg">
                <GripVertical className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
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
                      onSaveEdit(cat, editValue);
                      setEditingId(null);
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-indigo-400 text-sm font-bold outline-none"
                />
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-bold text-slate-900">{cat.name}</h4>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {Number(cat.price) > 0 ? `৳${cat.price}` : "ফ্রি"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      onSaveEdit(cat, editValue);
                      setEditingId(null);
                    }}
                    className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectClass(cat)}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl"
                  >
                    বিষয়সমূহ <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditValue(cat.name);
                    }}
                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(cat.id)}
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
