import React, { useState, useRef, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import ChapterItemList from "./ChapterItemList";
import { ArrowLeft, Plus, Upload } from "lucide-react";

const normalizeChapters = (rawList) => {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    if (typeof item === "string") {
      return { chapter: item, topics: [], mcqs: [], cqs: [] };
    }
    const name =
      item?.chapter ||
      item?.chapterName ||
      item?.title ||
      item?.name ||
      `অধ্যায় ${idx + 1}`;
    return {
      chapter: name,
      topics: Array.isArray(item?.topics) ? item.topics : [],
      mcqs: Array.isArray(item?.mcqs) ? item.mcqs : [],
      cqs: Array.isArray(item?.cqs) ? item.cqs : [],
    };
  });
};

export default function ChapterManager({
  subject,
  onBack,
  onSelectChapter,
  onSelectQuiz,
  onSelectCq,
}) {
  const [chapterName, setChapterName] = useState("");
  const [saving, setSaving] = useState(false);
  const [localChapters, setLocalChapters] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setLocalChapters(normalizeChapters(subject.customData));
  }, [subject]);

  const updateChaptersInDB = async (updatedList) => {
    setSaving(true);
    try {
      const cleanList = normalizeChapters(updatedList);
      await updateDoc(doc(db, "pattho_subjects", subject.id), {
        jsonKey: "custom",
        customData: cleanList,
      });
      setLocalChapters(cleanList);
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    const trimmed = chapterName.trim();
    if (!trimmed) return;
    if (
      localChapters.some(
        (c) => c.chapter.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      alert("এই অধ্যায়টি ইতিমধ্যে আছে!");
      return;
    }
    await updateChaptersInDB([
      ...localChapters,
      { chapter: trimmed, topics: [], mcqs: [], cqs: [] },
    ]);
    setChapterName("");
  };

  const handleSaveEdit = async (idx, newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === localChapters[idx].chapter) return;
    const updated = JSON.parse(JSON.stringify(localChapters));
    updated[idx].chapter = trimmed;
    await updateChaptersInDB(updated);
  };

  const handleReorder = async (draggedIdx, dropIndex) => {
    const updated = [...localChapters];
    const [movedItem] = updated.splice(draggedIdx, 1);
    updated.splice(dropIndex, 0, movedItem);
    setLocalChapters(updated);
    await updateChaptersInDB(updated);
  };

  const handleJsonUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!Array.isArray(parsed)) {
          alert("JSON ফাইলটি অবশ্যই অধ্যায়ের অ্যারে [...] ফরম্যাটে হতে হবে।");
          return;
        }
        const normalizedUpload = normalizeChapters(parsed);
        const merged = JSON.parse(JSON.stringify(localChapters));

        normalizedUpload.forEach((newChap) => {
          const idx = merged.findIndex(
            (c) => c.chapter.toLowerCase() === newChap.chapter.toLowerCase(),
          );
          if (idx > -1) {
            merged[idx].topics = [
              ...(merged[idx].topics || []),
              ...(newChap.topics || []),
            ];
            merged[idx].mcqs = [
              ...(merged[idx].mcqs || []),
              ...(newChap.mcqs || []),
            ];
            merged[idx].cqs = [
              ...(merged[idx].cqs || []),
              ...(newChap.cqs || []),
            ];
          } else {
            merged.push(newChap);
          }
        });
        await updateChaptersInDB(merged);
        alert("JSON ডেটা সফলভাবে যুক্ত হয়েছে!");
      } catch {
        alert("ভুল JSON ফাইল!");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteChapter = async (cIdx) => {
    if (!window.confirm("এই অধ্যায় ও এর সব কনটেন্ট মুছে ফেলতে চান?")) return;
    await updateChaptersInDB(localChapters.filter((_, idx) => idx !== cIdx));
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
              {subject.category}
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {subject.subjectName}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleJsonUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
          >
            <Upload className="w-4 h-4" /> .json ফাইল আপলোড
          </button>
        </div>
      </div>

      <form
        onSubmit={handleAddChapter}
        className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-xs"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Plus className="w-5 h-5 text-indigo-600" /> ৩. নতুন অধ্যায় (Chapter)
          যোগ করুন
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="যেমন: অধ্যায় ১: ভৌত রাশি ও পরিমাপ..."
            value={chapterName}
            onChange={(e) => setChapterName(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium shrink-0"
          >
            {saving ? "সেভ হচ্ছে..." : "+ অধ্যায় যোগ করুন"}
          </button>
        </div>
      </form>

      <ChapterItemList
        chapters={localChapters}
        onSelectChapter={onSelectChapter}
        onSelectQuiz={onSelectQuiz}
        onSelectCq={onSelectCq}
        onSaveEdit={handleSaveEdit}
        onDelete={handleDeleteChapter}
        onReorder={handleReorder}
      />
    </div>
  );
}
