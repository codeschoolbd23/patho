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
import ClassList from "./ClassList";
import { FolderPlus } from "lucide-react";

export default function ClassManager({ categories = [], onSelectClass }) {
  const [className, setClassName] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [orderedList, setOrderedList] = useState([]);

  // কমন বিভাগ দুটি ডেটাবেসে না থাকলে অটোমেটিক আসল ডকুমেন্ট হিসেবে তৈরি করবে
  useEffect(() => {
    const ensureCommonCategories = async () => {
      const commonDefaults = [
        { id: "common_hsc_all", name: "একাদশ-দ্বাদশ (সকল বিভাগ)", order: 998 },
        { id: "common_ssc_all", name: "নবম-দশম (সকল বিভাগ)", order: 999 },
      ];

      for (const item of commonDefaults) {
        const exists = categories.some((c) => c.name === item.name);
        if (!exists) {
          await setDoc(doc(db, "pattho_categories", item.id), {
            name: item.name,
            price: 0,
            order: item.order,
            createdAt: serverTimestamp(),
          });
        }
      }
    };

    ensureCommonCategories();
  }, [categories]);

  useEffect(() => {
    const sorted = [...categories].sort(
      (a, b) => (a.order ?? 999) - (b.order ?? 999),
    );
    setOrderedList(sorted);
  }, [categories]);

  const handleAddSingleClass = async (e) => {
    e.preventDefault();
    const trimmed = className.trim();
    if (!trimmed) return;

    if (
      orderedList.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      alert("এই কোর্স/বিভাগটি ইতিমধ্যে আছে!");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "pattho_categories"), {
        name: trimmed,
        price: Number(price) || 0,
        order: orderedList.length + 1,
        createdAt: serverTimestamp(),
      });
      setClassName("");
      setPrice("");
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (cat, newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === cat.name) return;

    setSaving(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "pattho_categories", cat.id), { name: trimmed });

      const q = query(
        collection(db, "pattho_subjects"),
        where("category", "==", cat.name),
      );
      const snap = await getDocs(q);
      snap.forEach((subDoc) => {
        batch.update(doc(db, "pattho_subjects", subDoc.id), {
          category: trimmed,
        });
      });

      await batch.commit();
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (draggedIdx, dropIndex) => {
    const updated = [...orderedList];
    const [movedItem] = updated.splice(draggedIdx, 1);
    updated.splice(dropIndex, 0, movedItem);
    setOrderedList(updated);

    try {
      const batch = writeBatch(db);
      updated.forEach((item, idx) => {
        batch.update(doc(db, "pattho_categories", item.id), { order: idx + 1 });
      });
      await batch.commit();
    } catch (err) {
      alert("সিরিয়াল সেভ করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("এই বিভাগ/কোর্সটি মুছে ফেলতে চান?")) {
      await deleteDoc(doc(db, "pattho_categories", id));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddSingleClass}
        className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-xs"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
          <FolderPlus className="w-5 h-5 text-indigo-600" /> ১. নতুন শ্রেণি /
          কোর্স ও ফি যোগ করুন
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            placeholder="কোর্স বা শ্রেণির নাম (যেমন: SSC বিজ্ঞান, BCS কোর্স)..."
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="sm:col-span-7 px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="number"
            min="0"
            required
            placeholder="কোর্স ফি (৳ টাকা)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="sm:col-span-3 px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
          >
            {saving ? "সেভ..." : "+ যোগ করুন"}
          </button>
        </div>
      </form>

      <ClassList
        categories={orderedList}
        saving={saving}
        onSelectClass={onSelectClass}
        onSaveEdit={handleSaveEdit}
        onDelete={handleDelete}
        onReorder={handleReorder}
      />
    </div>
  );
}
