import React, { useState, useRef } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import TopicList from "./TopicList";
import { ArrowLeft, Plus, Check, X, Upload, FileJson } from "lucide-react";

export default function ContentManager({ subject, chapterIndex, onBack }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingIdx, setEditingIdx] = useState(null);
  const [saving, setSaving] = useState(false);

  // টপিক JSON স্টেট
  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef(null);

  const chapters = Array.isArray(subject.customData) ? subject.customData : [];
  const currentChapter = chapters[chapterIndex];
  const topics = currentChapter?.topics || [];

  const syncTopicsToDB = async (updatedTopics) => {
    setSaving(true);
    try {
      const updatedChapters = JSON.parse(JSON.stringify(chapters));
      updatedChapters[chapterIndex].topics = updatedTopics;
      await updateDoc(doc(db, "pattho_subjects", subject.id), {
        jsonKey: "custom",
        customData: updatedChapters,
      });
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ১. একটা একটা করে টপিক সেভ বা এডিট
  const handleSaveSingleTopic = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const updatedTopics = [...topics];
    if (editingIdx !== null) {
      updatedTopics[editingIdx] = {
        ...updatedTopics[editingIdx],
        title: title.trim(),
        content: content.trim(),
      };
    } else {
      updatedTopics.push({
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
      });
    }

    await syncTopicsToDB(updatedTopics);
    setTitle("");
    setContent("");
    setEditingIdx(null);
  };

  // ২. টপিক JSON প্রসেস ও সেভ
  const processTopicJson = async (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed)) {
        alert("টপিক JSON অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }

      const newTopics = parsed
        .filter((t) => (t.title || t.topic) && (t.content || t.description))
        .map((t, idx) => ({
          id: `${Date.now()}-${idx}`,
          title: (t.title || t.topic).trim(),
          content: (t.content || t.description).trim(),
        }));

      if (newTopics.length === 0) {
        alert("JSON-এ সঠিক title এবং content পাওয়া যায়নি!");
        return;
      }

      await syncTopicsToDB([...topics, ...newTopics]);
      setJsonText("");
      setShowJsonBox(false);
      alert(`সফলভাবে ${newTopics.length}টি টপিক এই অধ্যায়ে যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট! ব্র্যাকেট ও কমা চেক করুন।");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      await processTopicJson(ev.target.result);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReorder = async (draggedIdx, dropIndex) => {
    const updated = [...topics];
    const [moved] = updated.splice(draggedIdx, 1);
    updated.splice(dropIndex, 0, moved);
    await syncTopicsToDB(updated);
  };

  const handleDelete = async (tIdx) => {
    if (!window.confirm("এই টপিকটি মুছে ফেলতে চান?")) return;
    await syncTopicsToDB(topics.filter((_, i) => i !== tIdx));
    if (editingIdx === tIdx) {
      setEditingIdx(null);
      setTitle("");
      setContent("");
    }
  };

  if (!currentChapter) return null;

  return (
    <div className="space-y-6">
      {/* হেডার ও টপিক JSON বাটন */}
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
              {subject.category} • {subject.subjectName}
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {currentChapter.chapter}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <Upload className="w-4 h-4" /> টপিক .json আপলোড
          </button>
          <button
            type="button"
            onClick={() => setShowJsonBox(!showJsonBox)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <FileJson className="w-4 h-4" />{" "}
            {showJsonBox ? "JSON বক্স বন্ধ করুন" : "টপিক JSON পেস্ট"}
          </button>
        </div>
      </div>

      {/* টপিক JSON পেস্ট বক্স */}
      {/* টপিক JSON পেস্ট বক্স (Example বাটনসহ) */}
      {showJsonBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              এই অধ্যায়ে একসাথে একাধিক টপিক যোগ করতে JSON পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const example = JSON.stringify(
                  [
                    {
                      title: "টপিক ১: মূল ধারণা",
                      content: "এখানে টপিকের বিস্তারিত আলোচনা লিখুন।",
                    },
                    {
                      title: "টপিক ২: গুরুত্বপূর্ণ সূত্র",
                      content: "১. v = u + at\n২. s = ut + ½at²",
                    },
                  ],
                  null,
                  2,
                );
                setJsonText(example);
                navigator.clipboard?.writeText(example);
              }}
              className="text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg transition"
            >
              📋 Example ফরম্যাট বসান ও কপি করুন
            </button>
          </div>

          <textarea
            rows="6"
            placeholder="উপরের Example বাটনে ক্লিক করুন অথবা আপনার টপিক JSON পেস্ট করুন..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            disabled={saving || !jsonText.trim()}
            onClick={() => processTopicJson(jsonText)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে..." : "সব টপিক সেভ করুন"}
          </button>
        </div>
      )}

      {/* একটা একটা করে টপিক যোগ বা এডিট ফর্ম */}
      <form
        onSubmit={handleSaveSingleTopic}
        className={`bg-white p-6 rounded-2xl border shadow-xs space-y-4 ${
          editingIdx !== null ? "border-amber-300" : "border-indigo-100"
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" />
            {editingIdx !== null
              ? "টপিক এডিট করুন"
              : "৪. এই অধ্যায়ে নতুন টপিক যোগ করুন"}
          </h3>
          {editingIdx !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingIdx(null);
                setTitle("");
                setContent("");
              }}
              className="inline-flex items-center gap-1 text-xs bg-slate-100 px-3 py-1.5 rounded-lg"
            >
              <X className="w-3.5 h-3.5" /> বাতিল
            </button>
          )}
        </div>

        <input
          type="text"
          required
          placeholder="টপিকের শিরোনাম..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
        />

        <textarea
          rows="5"
          required
          placeholder="বিস্তারিত কনটেন্ট বা নোট লিখুন..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
        />

        <button
          type="submit"
          disabled={saving}
          className={`inline-flex items-center gap-1.5 text-white px-6 py-2.5 rounded-xl text-sm font-medium ${
            editingIdx !== null
              ? "bg-amber-600 hover:bg-amber-700"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          <Check className="w-4 h-4" />
          {saving
            ? "সেভ হচ্ছে..."
            : editingIdx !== null
              ? "আপডেট করুন"
              : "টপিক সেভ করুন"}
        </button>
      </form>

      {/* টপিক লিস্ট (Drag & Drop সিরিয়ালসহ) */}
      <TopicList
        topics={topics}
        onEdit={(idx) => {
          setTitle(topics[idx].title);
          setContent(topics[idx].content);
          setEditingIdx(idx);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onDelete={handleDelete}
        onReorder={handleReorder}
      />
    </div>
  );
}
