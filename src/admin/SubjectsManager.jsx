import React, { useState, useEffect, useRef } from 'react';
import {
  collection, addDoc, deleteDoc, updateDoc,
  doc, serverTimestamp, writeBatch
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import SubjectList from './SubjectList';
import { ArrowLeft, Plus, Upload, FileJson } from 'lucide-react';

export default function SubjectsManager({
  selectedClass,
  subjects = [],
  categories = [],
  onBack,
  onSelectSubject
}) {
  const [subjectName, setSubjectName] = useState("");
  const [saving, setSaving] = useState(false);
  const [showBulkBox, setShowBulkBox] = useState(false);
  const [bulkJsonText, setBulkJsonText] = useState("");
  const [orderedSubjects, setOrderedSubjects] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const filtered = subjects
      .filter((s) => s.category === selectedClass.name)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    setOrderedSubjects(filtered);
  }, [subjects, selectedClass.name]);

  // ১. একটা একটা করে বিষয় যোগ
  const handleAddSingleSubject = async (e) => {
    e.preventDefault();
    const trimmed = subjectName.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "pattho_subjects"), {
        category: selectedClass.name,
        subjectName: trimmed,
        order: orderedSubjects.length + 1,
        jsonKey: "custom",
        customData: [],
        createdAt: serverTimestamp(),
      });
      setSubjectName("");
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ২. অনেকগুলো বিষয় একসাথে JSON থেকে সেভ
  const processAndSaveBulkJson = async (rawJsonString) => {
    setSaving(true);
    try {
      const parsed = JSON.parse(rawJsonString);
      if (!Array.isArray(parsed)) {
        alert("JSON ডেটা অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }

      const batch = writeBatch(db);
      let addedCount = 0;

      parsed.forEach((item, index) => {
        const name = (
          item.subjectName ||
          item.subject ||
          item.name ||
          ""
        ).trim();
        if (!name) return;

        const formattedChapters = Array.isArray(item.chapters)
          ? item.chapters.map((ch) =>
              typeof ch === "string"
                ? { chapter: ch, topics: [], mcqs: [], cqs: [] }
                : {
                    chapter: ch.chapter || ch.name || "অধ্যায়",
                    topics: ch.topics || [],
                    mcqs: ch.mcqs || [],
                    cqs: ch.cqs || [],
                  },
            )
          : [];

        const newDocRef = doc(collection(db, "pattho_subjects"));
        batch.set(newDocRef, {
          category: selectedClass.name,
          subjectName: name,
          order: orderedSubjects.length + index + 1,
          jsonKey: "custom",
          customData: formattedChapters,
          createdAt: serverTimestamp(),
        });
        addedCount++;
      });

      if (addedCount === 0) {
        alert("JSON-এ কোনো সঠিক subjectName পাওয়া যায়নি!");
        return;
      }

      await batch.commit();
      setBulkJsonText("");
      setShowBulkBox(false);
      alert(`সফলভাবে ${addedCount}টি বিষয় একসাথে যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট! ব্র্যাকেট ও কমা চেক করুন।");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      await processAndSaveBulkJson(ev.target.result);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ৩. বিষয়ের নাম এডিট
  const handleSaveEdit = async (sub, newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === sub.subjectName) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "pattho_subjects", sub.id), {
        subjectName: trimmed,
      });
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ৪. বিষয়ের শ্রেণি/বিভাগ পরিবর্তন (Move Class)
  const handleChangeClass = async (sub, newCategoryName) => {
    if (!newCategoryName || newCategoryName === sub.category) return;
    setSaving(true);
    try {
      const targetCount = subjects.filter(
        (s) => s.category === newCategoryName,
      ).length;
      await updateDoc(doc(db, "pattho_subjects", sub.id), {
        category: newCategoryName,
        order: targetCount + 1,
      });
      alert(
        `"${sub.subjectName}" সফলভাবে "${newCategoryName}" বিভাগে স্থানান্তর করা হয়েছে!`,
      );
    } catch (err) {
      alert("স্থানান্তর করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ৫. সিরিয়াল পরিবর্তন (Drag & Drop)
  const handleReorder = async (draggedIdx, dropIndex) => {
    const updated = [...orderedSubjects];
    const [movedItem] = updated.splice(draggedIdx, 1);
    updated.splice(dropIndex, 0, movedItem);
    setOrderedSubjects(updated);

    try {
      const batch = writeBatch(db);
      updated.forEach((item, idx) => {
        batch.update(doc(db, "pattho_subjects", item.id), { order: idx + 1 });
      });
      await batch.commit();
    } catch (err) {
      alert("সিরিয়াল সেভ করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // ৬. বিষয় ডিলিট
  const handleDelete = async (id) => {
    if (window.confirm("এই বিষয়টি মুছে ফেলতে চান?")) {
      await deleteDoc(doc(db, "pattho_subjects", id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs font-semibold text-indigo-600">
              নির্বাচিত বিভাগ
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {selectedClass.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleBulkFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <Upload className="w-4 h-4" /> অনেক বিষয় (.json আপলোড)
          </button>
          <button
            type="button"
            onClick={() => setShowBulkBox(!showBulkBox)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <FileJson className="w-4 h-4" />{" "}
            {showBulkBox ? "JSON বক্স বন্ধ করুন" : "JSON কোড পেস্ট করুন"}
          </button>
        </div>
      </div>

      {showBulkBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              একসাথে অনেকগুলো বিষয় যোগ করতে নিচে JSON অ্যারে পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const example = JSON.stringify(
                  [
                    { subjectName: "বাংলা ১ম পত্র", chapters: [] },
                    { subjectName: "ইংরেজি ১ম পত্র", chapters: [] },
                    { subjectName: "সাধারণ গণিত", chapters: [] },
                  ],
                  null,
                  2,
                );
                setBulkJsonText(example);
                navigator.clipboard?.writeText(example);
              }}
              className="text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg"
            >
              📋 Example ফরম্যাট বসান ও কপি করুন
            </button>
          </div>
          <textarea
            rows="6"
            placeholder="উপরের Example বাটনে ক্লিক করুন অথবা আপনার JSON পেস্ট করুন..."
            value={bulkJsonText}
            onChange={(e) => setBulkJsonText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            disabled={saving || !bulkJsonText.trim()}
            onClick={() => processAndSaveBulkJson(bulkJsonText)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে..." : "সব বিষয় একসাথে সেভ করুন"}
          </button>
        </div>
      )}

      <form
        onSubmit={handleAddSingleSubject}
        className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-xs"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Plus className="w-5 h-5 text-indigo-600" /> ২. একটি একটি করে নতুন
          বিষয় যোগ করুন
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="যেমন: বাংলা, ইংরেজি, ICT..."
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium shrink-0"
          >
            {saving ? "সেভ হচ্ছে..." : "+ বিষয় যোগ করুন"}
          </button>
        </div>
      </form>

      <SubjectList
        subjects={orderedSubjects}
        allCategories={categories}
        saving={saving}
        onSelectSubject={onSelectSubject}
        onSaveEdit={handleSaveEdit}
        onChangeClass={handleChangeClass}
        onDelete={handleDelete}
        onReorder={handleReorder}
      />
    </div>
  );
}
