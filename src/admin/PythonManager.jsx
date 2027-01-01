import React, { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Plus, Trash2, Upload, FileJson, Code2 } from "lucide-react";

export default function PythonManager() {
  const [programs, setPrograms] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("বেসিক প্রোগ্রামিং");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);

  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    const q = query(
      collection(db, "pattho_python"),
      orderBy("createdAt", "asc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setPrograms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // ১. একটি করে Python প্রোগ্রাম যোগ
  const handleAddSingle = async (e) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "pattho_python"), {
        title: title.trim(),
        category: category.trim() || "Python প্রোগ্রাম",
        description: description.trim(),
        code: code,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setDescription("");
      setCode("");
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ২. বাল্ক JSON আপলোড বা পেস্ট
  const processJson = async (raw) => {
    setSaving(true);
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        alert("JSON অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }
      const batch = writeBatch(db);
      let count = 0;

      parsed.forEach((item) => {
        if (!item.title || !item.code) return;
        const ref = doc(collection(db, "pattho_python"));
        batch.set(ref, {
          title: String(item.title).trim(),
          category: String(item.category || "Python প্রোগ্রাম").trim(),
          description: String(item.description || "").trim(),
          code: String(item.code),
          createdAt: serverTimestamp(),
        });
        count++;
      });

      if (count === 0) {
        alert("সঠিক title এবং code পাওয়া যায়নি!");
        return;
      }

      await batch.commit();
      setJsonText("");
      setShowJsonBox(false);
      alert(`সফলভাবে ${count}টি Python প্রোগ্রাম যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট!");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => await processJson(ev.target.result);
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (id) => {
    if (window.confirm("এই প্রোগ্রামটি মুছে ফেলতে চান?")) {
      await deleteDoc(doc(db, "pattho_python", id));
    }
  };

  return (
    <div className="space-y-6">
      {/* হেডার ও JSON বাটন */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 text-emerald-400 rounded-xl flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Python প্রোগ্রাম ম্যানেজার
            </h2>
            <p className="text-xs text-slate-500">
              মোট যুক্ত করা প্রোগ্রাম: {programs.length}টি
            </p>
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
            <Upload className="w-4 h-4" /> .json আপলোড
          </button>
          <button
            type="button"
            onClick={() => setShowJsonBox(!showJsonBox)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <FileJson className="w-4 h-4" />{" "}
            {showJsonBox ? "বন্ধ করুন" : "JSON পেস্ট"}
          </button>
        </div>
      </div>

      {/* JSON পেস্ট বক্স */}
      {showJsonBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              অনেকগুলো প্রোগ্রাম একসাথে যোগ করতে JSON পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const sample = JSON.stringify(
                  [
                    {
                      title: "বৃত্তের ক্ষেত্রফল নির্ণয়",
                      category: "গাণিতিক সমস্যা",
                      description:
                        "ব্যাসার্ধ r হলে বৃত্তের ক্ষেত্রফল = 3.1416 * r * r।",
                      code: 'r = 5\narea = 3.1416 * r * r\nprint("ক্ষেত্রফল =", area)',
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
            placeholder="উপরের Example বাটনে ক্লিক করুন অথবা JSON পেস্ট করুন..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs outline-none"
          />
          <button
            type="button"
            disabled={saving || !jsonText.trim()}
            onClick={() => processJson(jsonText)}
            className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে..." : "সব প্রোগ্রাম সেভ করুন"}
          </button>
        </div>
      )}

      {/* একক প্রোগ্রাম যোগ করার ফর্ম */}
      <form
        onSubmit={handleAddSingle}
        className="bg-white p-6 rounded-2xl border border-indigo-100 space-y-4"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-indigo-600" /> নতুন Python প্রোগ্রাম যোগ
          করুন
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="প্রোগ্রামের শিরোনাম (যেমন: লিপ ইয়ার নির্ণয়) *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            placeholder="ক্যাটাগরি (যেমন: If-Else, Loop)..."
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <textarea
          rows="2"
          placeholder="প্রোগ্রামটির সহজ বাংলা ব্যাখ্যা (ঐচ্ছিক)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
        />
        <textarea
          rows="6"
          required
          spellCheck="false"
          placeholder="# এখানে Python কোড লিখুন *"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-900 text-emerald-300 font-mono text-sm outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium"
        >
          {saving ? "সেভ হচ্ছে..." : "+ প্রোগ্রাম সেভ করুন"}
        </button>
      </form>

      {/* ডেটাবেসে সেভ করা প্রোগ্রাম তালিকা */}
      <div className="space-y-2.5">
        {programs.map((prog, idx) => (
          <div
            key={prog.id}
            className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
          >
            <div>
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                {prog.category}
              </span>
              <h4 className="font-bold text-slate-900 text-sm mt-1">
                {idx + 1}. {prog.title}
              </h4>
            </div>
            <button
              onClick={() => handleDelete(prog.id)}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
