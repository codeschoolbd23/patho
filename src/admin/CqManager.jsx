import React, { useState, useRef } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import CqList from './CqList';
import { ArrowLeft, Plus, Upload, FileJson } from 'lucide-react';

export default function CqManager({ subject, chapterIndex, onBack }) {
  const [uddipok, setUddipok] = useState("");
  const [ka, setKa] = useState("");
  const [kaAns, setKaAns] = useState("");
  const [kha, setKha] = useState("");
  const [khaAns, setKhaAns] = useState("");
  const [ga, setGa] = useState("");
  const [gaAns, setGaAns] = useState("");
  const [gha, setGha] = useState("");
  const [ghaAns, setGhaAns] = useState("");
  const [saving, setSaving] = useState(false);

  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef(null);

  const chapters = Array.isArray(subject.customData) ? subject.customData : [];
  const currentChapter = chapters[chapterIndex];
  const cqs = currentChapter?.cqs || [];

  const syncCqsToDB = async (updatedCqs) => {
    setSaving(true);
    try {
      const updatedChapters = JSON.parse(JSON.stringify(chapters));
      updatedChapters[chapterIndex].cqs = updatedCqs;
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

  const handleAddSingleCq = async (e) => {
    e.preventDefault();
    if (!uddipok.trim() || !ka.trim() || !gha.trim()) return;

    const newCq = {
      id: Date.now().toString(),
      uddipok: uddipok.trim(),
      ka: ka.trim(),
      kaAns: kaAns.trim(),
      kha: kha.trim(),
      khaAns: khaAns.trim(),
      ga: ga.trim(),
      gaAns: gaAns.trim(),
      gha: gha.trim(),
      ghaAns: ghaAns.trim(),
    };

    await syncCqsToDB([...cqs, newCq]);
    setUddipok("");
    setKa("");
    setKaAns("");
    setKha("");
    setKhaAns("");
    setGa("");
    setGaAns("");
    setGha("");
    setGhaAns("");
  };

  const processCqJson = async (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed)) {
        alert("CQ JSON অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }

      const validItems = parsed
        .filter((item) => item.uddipok && (item.ka || item.ga))
        .map((item, idx) => ({
          id: `${Date.now()}-${idx}`,
          uddipok: String(item.uddipok || "").trim(),
          ka: String(item.ka || "").trim(),
          kaAns: String(item.kaAns || "").trim(),
          kha: String(item.kha || "").trim(),
          khaAns: String(item.khaAns || "").trim(),
          ga: String(item.ga || "").trim(),
          gaAns: String(item.gaAns || "").trim(),
          gha: String(item.gha || "").trim(),
          ghaAns: String(item.ghaAns || "").trim(),
        }));

      if (validItems.length === 0) {
        alert("সঠিক ফরম্যাটের কোনো সৃজনশীল প্রশ্ন পাওয়া যায়নি!");
        return;
      }

      await syncCqsToDB([...cqs, ...validItems]);
      setJsonText("");
      setShowJsonBox(false);
      alert(`সফলভাবে ${validItems.length}টি সৃজনশীল প্রশ্ন (CQ) যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট!");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => await processCqJson(ev.target.result);
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteCq = async (idx) => {
    if (!window.confirm("এই সৃজনশীল প্রশ্নটি মুছে ফেলতে চান?")) return;
    await syncCqsToDB(cqs.filter((_, i) => i !== idx));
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
            <span className="text-xs font-semibold text-teal-600">
              CQ Content (সৃজনশীল প্রশ্ন ও উত্তর)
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
            <Upload className="w-4 h-4" /> CQ .json আপলোড
          </button>
          <button
            type="button"
            onClick={() => setShowJsonBox(!showJsonBox)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <FileJson className="w-4 h-4" />{" "}
            {showJsonBox ? "JSON বন্ধ করুন" : "CQ JSON পেস্ট"}
          </button>
        </div>
      </div>

      {showJsonBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              অনেকগুলো সৃজনশীল প্রশ্ন একসাথে যোগ করতে JSON পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const sample = JSON.stringify(
                  [
                    {
                      uddipok: "উদ্দীপকের অনুচ্ছেদ এখানে লিখুন...",
                      ka: "জ্ঞানমূলক প্রশ্ন (ক)?",
                      kaAns: "জ্ঞানমূলক উত্তর...",
                      kha: "অনুধাবনমূলক প্রশ্ন (খ)?",
                      khaAns: "অনুধাবনমূলক উত্তর...",
                      ga: "প্রয়োগমূলক প্রশ্ন (গ)?",
                      gaAns: "প্রয়োগমূলক উত্তর...",
                      gha: "উচ্চতর দক্ষতামূলক প্রশ্ন (ঘ)?",
                      ghaAns: "উচ্চতর দক্ষতামূলক উত্তর...",
                    },
                  ],
                  null,
                  2,
                );
                setJsonText(sample);
                navigator.clipboard?.writeText(sample);
              }}
              className="text-xs font-semibold bg-teal-50 text-teal-700 px-3 py-1.5 rounded-lg"
            >
              📋 Example ফরম্যাট বসান ও কপি করুন
            </button>
          </div>
          <textarea
            rows="6"
            placeholder="উপরের Example বাটনে ক্লিক করুন অথবা CQ JSON পেস্ট করুন..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            disabled={saving || !jsonText.trim()}
            onClick={() => processCqJson(jsonText)}
            className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে..." : "সব CQ সেভ করুন"}
          </button>
        </div>
      )}

      <form
        onSubmit={handleAddSingleCq}
        className="bg-white p-6 rounded-2xl border border-teal-100 shadow-xs space-y-4"
      >
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-teal-600" /> নতুন সৃজনশীল প্রশ্ন (CQ)
          যোগ করুন
        </h3>

        <textarea
          rows="3"
          required
          placeholder="উদ্দীপক লিখুন *"
          value={uddipok}
          onChange={(e) => setUddipok(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-teal-500"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border">
            <input
              type="text"
              required
              placeholder="ক) জ্ঞানমূলক প্রশ্ন *"
              value={ka}
              onChange={(e) => setKa(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
            />
            <textarea
              rows="2"
              required
              placeholder="ক-এর উত্তর *"
              value={kaAns}
              onChange={(e) => setKaAns(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-xs"
            />
          </div>

          <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border">
            <input
              type="text"
              required
              placeholder="খ) অনুধাবনমূলক প্রশ্ন *"
              value={kha}
              onChange={(e) => setKha(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
            />
            <textarea
              rows="2"
              required
              placeholder="খ-এর উত্তর *"
              value={khaAns}
              onChange={(e) => setKhaAns(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-xs"
            />
          </div>

          <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border">
            <input
              type="text"
              required
              placeholder="গ) প্রয়োগমূলক প্রশ্ন *"
              value={ga}
              onChange={(e) => setGa(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
            />
            <textarea
              rows="3"
              required
              placeholder="গ-এর উত্তর *"
              value={gaAns}
              onChange={(e) => setGaAns(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-xs"
            />
          </div>

          <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border">
            <input
              type="text"
              required
              placeholder="ঘ) উচ্চতর দক্ষতামূলক প্রশ্ন *"
              value={gha}
              onChange={(e) => setGha(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
            />
            <textarea
              rows="3"
              required
              placeholder="ঘ-এর উত্তর *"
              value={ghaAns}
              onChange={(e) => setGhaAns(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border bg-white text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {saving ? "সেভ হচ্ছে..." : "CQ সেভ করুন"}
        </button>
      </form>

      <CqList cqs={cqs} onDelete={handleDeleteCq} />
    </div>
  );
}
