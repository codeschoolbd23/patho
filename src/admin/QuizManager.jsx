import React, { useState, useRef } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import McqList from "./McqList";
import { ArrowLeft, Plus, Upload, FileJson } from "lucide-react";

export default function QuizManager({ subject, chapterIndex, onBack }) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [answer, setAnswer] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [saving, setSaving] = useState(false);

  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef(null);

  const chapters = Array.isArray(subject.customData) ? subject.customData : [];
  const currentChapter = chapters[chapterIndex];
  const mcqs = currentChapter?.mcqs || [];

  const syncMcqsToDB = async (updatedMcqs) => {
    setSaving(true);
    try {
      const updatedChapters = JSON.parse(JSON.stringify(chapters));
      updatedChapters[chapterIndex].mcqs = updatedMcqs;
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

  const handleAddSingleMcq = async (e) => {
    e.preventDefault();
    if (!question.trim() || options.some((opt) => !opt.trim())) {
      alert("প্রশ্ন এবং ৪টি অপশনই পূরণ করুন!");
      return;
    }

    const newMcq = {
      id: Date.now().toString(),
      question: question.trim(),
      options: options.map((o) => o.trim()),
      answer: Number(answer),
      explanation: explanation.trim(),
    };

    await syncMcqsToDB([...mcqs, newMcq]);
    setQuestion("");
    setOptions(["", "", "", ""]);
    setAnswer(0);
    setExplanation("");
  };

  const processMcqJson = async (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed)) {
        alert("MCQ JSON অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }

      const validItems = parsed
        .filter(
          (item) =>
            item.question &&
            Array.isArray(item.options) &&
            item.options.length === 4,
        )
        .map((item, idx) => ({
          id: `${Date.now()}-${idx}`,
          question: item.question.trim(),
          options: item.options.map((o) => String(o).trim()),
          answer: Number(item.answer ?? 0),
          explanation: (item.explanation || "").trim(),
        }));

      if (validItems.length === 0) {
        alert("সঠিক ফরম্যাটের কোনো MCQ পাওয়া যায়নি!");
        return;
      }

      await syncMcqsToDB([...mcqs, ...validItems]);
      setJsonText("");
      setShowJsonBox(false);
      alert(`সফলভাবে ${validItems.length}টি MCQ যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট!");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => await processMcqJson(ev.target.result);
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteMcq = async (mIdx) => {
    if (!window.confirm("এই প্রশ্নটি মুছে ফেলতে চান?")) return;
    await syncMcqsToDB(mcqs.filter((_, i) => i !== mIdx));
  };

  if (!currentChapter) return null;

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
            <span className="text-xs font-semibold text-purple-600">
              MCQ কুইজ ম্যানেজার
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
            <Upload className="w-4 h-4" /> MCQ .json আপলোড
          </button>
          <button
            type="button"
            onClick={() => setShowJsonBox(!showJsonBox)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <FileJson className="w-4 h-4" />{" "}
            {showJsonBox ? "JSON বন্ধ করুন" : "MCQ JSON পেস্ট"}
          </button>
        </div>
      </div>

      {showJsonBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              অনেকগুলো MCQ একসাথে যোগ করতে JSON পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const sample = JSON.stringify(
                  [
                    {
                      question: "বাইনারি সংখ্যা পদ্ধতির ভিত্তি কত?",
                      options: ["২", "৮", "১০", "১৬"],
                      answer: 0,
                      explanation:
                        "বাইনারিতে ০ ও ১ দুটি অঙ্ক থাকে, তাই ভিত্তি ২।",
                    },
                  ],
                  null,
                  2,
                );
                setJsonText(sample);
                navigator.clipboard?.writeText(sample);
              }}
              className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg"
            >
              📋 Example ফরম্যাট বসান ও কপি করুন
            </button>
          </div>
          <textarea
            rows="6"
            placeholder="উপরের Example বাটনে ক্লিক করুন অথবা MCQ JSON পেস্ট করুন..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            disabled={saving || !jsonText.trim()}
            onClick={() => processMcqJson(jsonText)}
            className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে..." : "সব MCQ সেভ করুন"}
          </button>
        </div>
      )}

      <form
        onSubmit={handleAddSingleMcq}
        className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-purple-600" /> নতুন MCQ প্রশ্ন যোগ করুন
        </h3>
        <input
          type="text"
          required
          placeholder="প্রশ্নটি লিখুন..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-purple-500"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="radio"
                name="correctAns"
                checked={answer === idx}
                onChange={() => setAnswer(idx)}
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
              <input
                type="text"
                required
                placeholder={`অপশন ${idx + 1} ${answer === idx ? "(সঠিক উত্তর)" : ""}`}
                value={opt}
                onChange={(e) => {
                  const updated = [...options];
                  updated[idx] = e.target.value;
                  setOptions(updated);
                }}
                className={`flex-1 px-3.5 py-2 rounded-xl border text-sm outline-none ${
                  answer === idx
                    ? "border-emerald-400 bg-emerald-50/30"
                    : "border-slate-300"
                }`}
              />
            </div>
          ))}
        </div>
        <input
          type="text"
          placeholder="উত্তরের সংক্ষিপ্ত ব্যাখ্যা (ঐচ্ছিক)..."
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-purple-500"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium"
        >
          {saving ? "সেভ হচ্ছে..." : "+ প্রশ্ন সেভ করুন"}
        </button>
      </form>

      <McqList mcqs={mcqs} onDelete={handleDeleteMcq} />
    </div>
  );
}
