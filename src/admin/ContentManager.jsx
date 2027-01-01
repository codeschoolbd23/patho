import React, { useState, useRef } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { ArrowLeft, Plus, Trash2, FileText, Upload, FileJson, Code2 } from 'lucide-react';

export default function ContentManager({ subject, chapterIndex, onBack }) {
  const [topicTitle, setTopicTitle] = useState("");
  const [topicContent, setTopicContent] = useState("");
  const [saving, setSaving] = useState(false);

  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef(null);

  const chapters = Array.isArray(subject.customData) ? subject.customData : [];
  const currentChapter = chapters[chapterIndex];
  const topics = currentChapter?.topics || [];

  const syncChaptersToDB = async (updatedChapters) => {
    setSaving(true);
    try {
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

  // ১. একটি করে টপিক ও কনটেন্ট যোগ
  const handleAddSingleTopic = async (e) => {
    e.preventDefault();
    if (!topicTitle.trim() || !topicContent.trim()) return;

    const updatedChapters = JSON.parse(JSON.stringify(chapters));
    if (!updatedChapters[chapterIndex].topics)
      updatedChapters[chapterIndex].topics = [];

    updatedChapters[chapterIndex].topics.push({
      id: Date.now().toString(),
      title: topicTitle.trim(),
      content: topicContent.trim(),
    });

    await syncChaptersToDB(updatedChapters);
    setTopicTitle("");
    setTopicContent("");
  };

  // ২. শর্টকাট বাটনে ক্লিক করলে Python উদাহরণ কোড ব্লক বসানো
  const handleInsertPythonBlock = () => {
    const sampleBlock = `\n\n\`\`\`python\n# এখানে উদাহরণ কোড লিখুন\na = 10\nb = 20\nprint("Result =", a + b)\n\`\`\`\n`;
    setTopicContent((prev) =>
      prev ? prev + sampleBlock : sampleBlock.trimStart(),
    );
  };

  // ৩. বাল্ক টপিক JSON প্রসেস
  const processTopicJson = async (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed)) {
        alert("টপিক JSON অবশ্যই অ্যারে [...] ফরম্যাটে হতে হবে।");
        return;
      }

      const validTopics = parsed
        .filter(
          (item) => (item.title || item.topic) && (item.content || item.body),
        )
        .map((item, idx) => ({
          id: `${Date.now()}-${idx}`,
          title: (item.title || item.topic).trim(),
          content: (item.content || item.body).trim(),
        }));

      if (validTopics.length === 0) {
        alert("সঠিক ফরম্যাটের কোনো টপিক পাওয়া যায়নি!");
        return;
      }

      const updatedChapters = JSON.parse(JSON.stringify(chapters));
      updatedChapters[chapterIndex].topics = [
        ...(updatedChapters[chapterIndex].topics || []),
        ...validTopics,
      ];

      await syncChaptersToDB(updatedChapters);
      setJsonText("");
      setShowJsonBox(false);
      alert(`সফলভাবে ${validTopics.length}টি টপিক ও কনটেন্ট যুক্ত হয়েছে!`);
    } catch {
      alert("ভুল JSON ফরম্যাট!");
    }
  };

  const handleTopicFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => await processTopicJson(ev.target.result);
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteTopic = async (tIdx) => {
    if (!window.confirm("এই টপিকটি মুছে ফেলতে চান?")) return;
    const updatedChapters = JSON.parse(JSON.stringify(chapters));
    updatedChapters[chapterIndex].topics = updatedChapters[
      chapterIndex
    ].topics.filter((_, idx) => idx !== tIdx);
    await syncChaptersToDB(updatedChapters);
  };

  if (!currentChapter) return null;

  return (
    <div className="space-y-6">
      {/* হেডার */}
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
              {subject.subjectName}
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
            onChange={handleTopicFileUpload}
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
            {showJsonBox ? "JSON বন্ধ করুন" : "টপিক JSON পেস্ট"}
          </button>
        </div>
      </div>

      {/* বাল্ক টপিক JSON বক্স */}
      {showJsonBox && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-800">
              অনেকগুলো টপিক একসাথে যোগ করতে নিচে JSON অ্যারে পেস্ট করুন:
            </h4>
            <button
              type="button"
              onClick={() => {
                const sample = JSON.stringify(
                  [
                    {
                      title: "পাইথনে যোগফল নির্ণয়",
                      content:
                        'পাইথনে দুটি সংখ্যা যোগ করার উদাহরণ:\n\n```python\na = 15\nb = 25\nprint("Sum =", a + b)\n```',
                    },
                  ],
                  null,
                  2,
                );
                setJsonText(sample);
                navigator.clipboard?.writeText(sample);
              }}
              className="text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg"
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

      {/* একক টপিক ফর্ম */}
      <form
        onSubmit={handleAddSingleTopic}
        className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" /> ৪. নতুন টপিক ও কনটেন্ট
            লিখুন
          </h3>

          {/* শর্টকাট বাটন: + উদাহরণ কোড ব্লক বসান */}
          <button
            type="button"
            onClick={handleInsertPythonBlock}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
          >
            <Code2 className="w-4 h-4" /> + উদাহরণ কোড ব্লক বসান
          </button>
        </div>

        <input
          type="text"
          required
          placeholder="টপিকের শিরোনাম..."
          value={topicTitle}
          onChange={(e) => setTopicTitle(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
        />
        <textarea
          rows="7"
          required
          placeholder="মূল কনটেন্ট লিখুন (কোড দিতে চাইলে উপরের '+ উদাহরণ কোড ব্লক বসান' বাটনে ক্লিক করুন)..."
          value={topicContent}
          onChange={(e) => setTopicContent(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium"
        >
          {saving ? "সেভ হচ্ছে..." : "কনটেন্ট পাবলিশ করুন"}
        </button>
      </form>

      {/* টপিক তালিকা */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-800 px-1">
          যুক্ত করা টপিকসমূহ ({topics.length}টি)
        </h3>
        {topics.map((top, idx) => (
          <div
            key={top.id || idx}
            className="bg-white p-5 rounded-xl border border-slate-200 flex items-start justify-between gap-4"
          >
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{top.title}</span>
              </h4>
              <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">
                {top.content}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteTopic(idx)}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
