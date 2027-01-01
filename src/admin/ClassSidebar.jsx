import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
  query,
  where,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import {
  Plus,
  Layers,
  GripVertical,
  Edit2,
  Check,
  X,
  Trash2,
} from "lucide-react";

export default function ClassSidebar({
  categories = [],
  selectedClass,
  onSelectClass,
}) {
  const [className, setClassName] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const [orderedList, setOrderedList] = useState([]);
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  // কমন বিভাগ অটো-সিঙ্ক
  useEffect(() => {
    const ensureCommon = async () => {
      const defaults = [
        { id: "common_hsc_all", name: "একাদশ-দ্বাদশ (সকল বিভাগ)", order: 998 },
        { id: "common_ssc_all", name: "নবম-দশম (সকল বিভাগ)", order: 999 },
      ];
      for (const item of defaults) {
        if (!categories.some((c) => c.name === item.name)) {
          await setDoc(doc(db, "pattho_categories", item.id), {
            name: item.name,
            price: 0,
            order: item.order,
            createdAt: serverTimestamp(),
          });
        }
      }
    };
    ensureCommon();
  }, [categories]);

  useEffect(() => {
    const sorted = [...categories].sort(
      (a, b) => (a.order ?? 999) - (b.order ?? 999),
    );
    setOrderedList(sorted);
  }, [categories]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = className.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, "pattho_categories"), {
        name: trimmed,
        price: Number(price) || 0,
        order: orderedList.length + 1,
        createdAt: serverTimestamp(),
      });
      setClassName("");
      setPrice("");
      onSelectClass({ id: ref.id, name: trimmed, price: Number(price) || 0 });
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (cat) => {
    const trimmed = editValue.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "pattho_categories", cat.id), {
        name: trimmed,
        price: Number(editPrice) || 0,
      });
      if (trimmed !== cat.name) {
        const q = query(
          collection(db, "pattho_subjects"),
          where("category", "==", cat.name),
        );
        const snap = await getDocs(q);
        snap.forEach((d) =>
          batch.update(doc(db, "pattho_subjects", d.id), { category: trimmed }),
        );
      }
      await batch.commit();
      if (selectedClass?.id === cat.id)
        onSelectClass({ ...cat, name: trimmed, price: Number(editPrice) || 0 });
      setEditingId(null);
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDrop = async (dropIdx) => {
    if (draggedIdx === null || draggedIdx === dropIdx) {
      setDraggedIdx(null);
      setDragOverIdx(null);
      return;
    }
    const updated = [...orderedList];
    const [moved] = updated.splice(draggedIdx, 1);
    updated.splice(dropIdx, 0, moved);
    setOrderedList(updated);
    setDraggedIdx(null);
    setDragOverIdx(null);

    const batch = writeBatch(db);
    updated.forEach((item, i) =>
      batch.update(doc(db, "pattho_categories", item.id), { order: i + 1 }),
    );
    await batch.commit();
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`"${cat.name}" মুছে ফেলতে চান?`)) return;
    await deleteDoc(doc(db, "pattho_categories", cat.id));
    if (selectedClass?.id === cat.id) onSelectClass(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 sticky top-6">
      <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-3">
        <Layers className="w-4 h-4 text-indigo-600" /> শ্রেণি ও বিভাগসমূহ (
        {orderedList.length})
      </h3>

      {/* নতুন শ্রেণি যোগ করার মিনি ফর্ম */}
      <form
        onSubmit={handleAdd}
        className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200"
      >
        <input
          type="text"
          required
          placeholder="নতুন শ্রেণি/বিভাগ..."
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          className="w-full px-3 py-1.5 rounded-lg border bg-white text-xs outline-none focus:border-indigo-500"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            placeholder="ফি (৳)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-24 px-3 py-1.5 rounded-lg border bg-white text-xs outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="flex-1 inline-flex items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-lg text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> যোগ করুন
          </button>
        </div>
      </form>

      {/* স্ক্রলযোগ্য সাইড নেভিগেশন তালিকা */}
      <div className="max-h-[60vh] overflow-y-auto space-y-1.5 pr-1">
        {orderedList.map((cat, idx) => {
          const isSelected = selectedClass?.id === cat.id;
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
              onClick={() => !isEditing && onSelectClass(cat)}
              className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                dragOverIdx === idx && draggedIdx !== idx
                  ? "border-indigo-500 bg-indigo-50"
                  : isSelected
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              {isEditing ? (
                <div
                  className="flex-1 space-y-1.5 text-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-2 py-1 rounded border text-xs font-bold"
                  />
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-20 px-2 py-1 rounded border text-xs"
                    />
                    <button
                      onClick={() => handleSaveEdit(cat)}
                      className="p-1 bg-emerald-100 text-emerald-700 rounded"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 bg-slate-200 text-slate-700 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <GripVertical
                      className={`w-4 h-4 shrink-0 cursor-grab ${isSelected ? "text-indigo-200" : "text-slate-400"}`}
                    />
                    <span className="text-xs font-bold truncate">
                      {idx + 1}. {cat.name}
                    </span>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isSelected ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-700"}`}
                    >
                      {Number(cat.price) > 0 ? `৳${cat.price}` : "ফ্রি"}
                    </span>
                    <button
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditValue(cat.name);
                        setEditPrice(cat.price || 0);
                      }}
                      className={`p-1 rounded ${isSelected ? "hover:bg-white/20 text-white" : "hover:bg-amber-50 text-amber-600"}`}
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat)}
                      className={`p-1 rounded ${isSelected ? "hover:bg-white/20 text-white" : "hover:bg-rose-50 text-rose-600"}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
