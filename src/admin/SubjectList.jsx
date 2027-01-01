import React, { useState, useMemo } from "react";
import {
  BookOpen,
  ArrowRight,
  GripVertical,
  Edit2,
  Check,
  X,
  Trash2,
  FolderSync,
} from "lucide-react";

export default function SubjectList({
  subjects,
  allCategories = [],
  saving,
  onSelectSubject,
  onSaveEdit,
  onChangeClass,
  onDelete,
  onReorder,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const [movingId, setMovingId] = useState(null);
  const [targetCategory, setTargetCategory] = useState("");

  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  // ড্রপডাউনে সব বিভাগের সাথে "সকল বিভাগ" অপশনগুলো নিশ্চিত করা
  const dropdownCategories = useMemo(() => {
    const names = allCategories.map((c) => c.name);
    const defaultCommon = ["একাদশ-দ্বাদশ (সকল বিভাগ)", "নবম-দশম (সকল বিভাগ)"];
    defaultCommon.forEach((commonName) => {
      if (!names.includes(commonName)) {
        names.push(commonName);
      }
    });
    return names;
  }, [allCategories]);

  const handleDrop = (dropIndex) => {
    if (draggedIdx !== null && draggedIdx !== dropIndex) {
      onReorder(draggedIdx, dropIndex);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  return (
    <div className="space-y-2.5">
      {subjects.map((sub, idx) => {
        const isEditing = editingId === sub.id;
        const isMoving = movingId === sub.id;

        return (
          <div
            key={sub.id}
            draggable={!isEditing && !isMoving}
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
            className={`bg-white p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 transition ${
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
              <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />

              {isEditing ? (
                <input
                  type="text"
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onSaveEdit(sub, editValue);
                      setEditingId(null);
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-indigo-400 text-sm font-bold outline-none"
                />
              ) : isMoving ? (
                <div className="flex-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    {sub.subjectName} →
                  </span>
                  <select
                    value={targetCategory}
                    onChange={(e) => setTargetCategory(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-purple-400 bg-purple-50/40 text-xs font-semibold outline-none"
                  >
                    {dropdownCategories.map((catName, i) => (
                      <option key={i} value={catName}>
                        {catName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <h4 className="font-bold text-slate-900">
                    {sub.subjectName}
                  </h4>
                  <p className="text-xs text-slate-500">
                    মোট অধ্যায়: {sub.customData?.length || 0}টি
                  </p>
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
                      onSaveEdit(sub, editValue);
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
              ) : isMoving ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      onChangeClass(sub, targetCategory);
                      setMovingId(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-xl"
                  >
                    <Check className="w-3.5 h-3.5" /> স্থানান্তর করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovingId(null)}
                    className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectSubject(sub)}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl"
                  >
                    অধ্যায়সমূহ <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMovingId(sub.id);
                      setTargetCategory(sub.category);
                    }}
                    title="শ্রেণি / বিভাগ পরিবর্তন করুন"
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-xl"
                  >
                    <FolderSync className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(sub.id);
                      setEditValue(sub.subjectName);
                    }}
                    title="বিষয়ের নাম এডিট করুন"
                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(sub.id)}
                    title="মুছে ফেলুন"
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
