import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import {
  Play, RotateCcw, Terminal, Loader2, Copy, Check,
  Code2, BookOpen, ChevronRight, ArrowLeft, Sparkles
} from 'lucide-react';

export default function PythonSection({ onBack }) {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  // শুধুমাত্র Firestore ডেটাবেস থেকে Python প্রোগ্রাম লোড করা
  useEffect(() => {
    const q = query(
      collection(db, "pattho_python"),
      orderBy("createdAt", "asc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPrograms(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const activeProgram = programs[selectedIdx] || programs[0] || null;

  // ডেটা লোড হলে বা প্রোগ্রাম বদলালে কোড এডিটরে বসানো
  useEffect(() => {
    if (activeProgram) {
      setCode(activeProgram.code || "");
      setOutput("");
      setError("");
    }
  }, [activeProgram?.id]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleRunCode = () => {
    const Sk = window.Sk;
    if (!Sk) {
      setError("Skulpt ইঞ্জিন লোড হয়নি। পেজটি একবার রিলোড দিন।");
      return;
    }

    setIsRunning(true);
    setOutput("");
    setError("");
    let resultText = "";
    const cleanCode = code.replace(/\u00A0/g, " ").trim();

    Sk.configure({
      output: (text) => {
        resultText += text;
      },
      read: (x) => {
        if (
          Sk.builtinFiles === undefined ||
          Sk.builtinFiles["files"][x] === undefined
        ) {
          throw new Error("File not found: '" + x + "'");
        }
        return Sk.builtinFiles["files"][x];
      },
      __future__: Sk.python3,
    });

    Sk.misceval
      .asyncToPromise(() =>
        Sk.importMainWithBody("<stdin>", false, cleanCode, true),
      )
      .then(() => {
        setOutput(
          resultText || "কোড সফলভাবে রান হয়েছে (কোনো আউটপুট প্রিন্ট করা হয়নি)।",
        );
        setIsRunning(false);
      })
      .catch((err) => {
        setError(err.toString());
        setIsRunning(false);
      });
  };

  const lineCount = Math.max(code.split("\n").length, 10);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* হেডার */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-emerald-400 flex items-center justify-center shadow-sm">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Python প্রোগ্রামিং ল্যাব
              </h1>
              <p className="text-xs text-slate-500">
                প্রোগ্রাম নির্বাচন করো, কোড এডিট করো এবং সরাসরি রান করে আউটপুট
                দেখো
              </p>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Python 3.x Ready
        </span>
      </div>

      {/* লোডিং বা ফাঁকা অবস্থা */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border text-center text-slate-400 text-sm">
          ডেটাবেস থেকে প্রোগ্রাম লোড হচ্ছে...
        </div>
      ) : programs.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed text-center text-slate-500 text-sm">
          এখনো কোনো Python প্রোগ্রাম যুক্ত করা হয়নি। অ্যাডমিন প্যানেল থেকে
          প্রোগ্রাম যোগ করুন।
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* বাম পাশ: সাইড নেভিগেশন */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
            <p className="text-xs font-bold text-slate-400 uppercase px-2 mb-2.5">
              প্রোগ্রাম তালিকা ({programs.length}টি)
            </p>

            <div className="max-h-[320px] lg:max-h-[calc(100vh-180px)] overflow-y-auto space-y-1.5 pr-1">
              {programs.map((prog, idx) => {
                const isActive = idx === selectedIdx;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-2 transition ${
                      isActive
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-slate-50/70 hover:bg-slate-100 border-slate-200 text-slate-800"
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`block text-[10px] font-semibold mb-0.5 ${
                          isActive ? "text-indigo-200" : "text-indigo-600"
                        }`}
                      >
                        {prog.category}
                      </span>
                      <p className="text-xs sm:text-sm font-bold truncate">
                        {idx + 1}. {prog.title}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ডান পাশ: ব্যাখ্যা ও কোড এডিটর */}
          <div className="lg:col-span-8 space-y-5">
            {activeProgram?.description && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md">
                    {activeProgram.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    প্রোগ্রাম #{selectedIdx + 1}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
                  <span>{activeProgram.title}</span>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {activeProgram.description}
                </p>
              </div>
            )}

            {/* IDE কোড উইন্ডো */}
            <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-800 bg-[#0d1117]">
              <div className="px-4 py-3 bg-[#161b22] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/90" />
                    <span className="w-3 h-3 rounded-full bg-amber-400/90" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/90" />
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700/60">
                    program_{selectedIdx + 1}.py
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-xl border border-slate-700 transition"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {copied ? "কপি হয়েছে" : "কপি"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCode(activeProgram?.code || "");
                      setOutput("");
                      setError("");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-xl border border-slate-700 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">রিসেট</span>
                  </button>

                  <button
                    type="button"
                    disabled={isRunning || !code.trim()}
                    onClick={handleRunCode}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold shadow-md transition cursor-pointer disabled:opacity-50"
                  >
                    {isRunning ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    <span>{isRunning ? "রান হচ্ছে..." : "Run Code"}</span>
                  </button>
                </div>
              </div>

              <div className="flex font-mono text-sm leading-6 bg-[#0d1117]">
                <div className="py-4 px-3 text-right select-none text-slate-600 bg-[#090c10] border-r border-slate-800/80 text-xs leading-6">
                  {Array.from({ length: lineCount }).map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>

                <textarea
                  rows={lineCount}
                  spellCheck="false"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Tab") {
                      e.preventDefault();
                      const start = e.target.selectionStart;
                      const end = e.target.selectionEnd;
                      setCode(
                        code.substring(0, start) + "    " + code.substring(end),
                      );
                      setTimeout(() => {
                        e.target.selectionStart = e.target.selectionEnd =
                          start + 4;
                      }, 0);
                    }
                  }}
                  className="flex-1 p-4 bg-transparent text-emerald-300 font-mono text-sm leading-6 outline-none resize-none overflow-x-auto"
                />
              </div>

              <div className="p-4 bg-[#161b22] border-t border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Console Output</span>
                  </div>
                  {output && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                      <Sparkles className="w-3 h-3" /> Execution Success
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-[#090c10] border border-slate-800 font-mono text-xs sm:text-sm min-h-[85px] whitespace-pre-wrap">
                  {error ? (
                    <span className="text-rose-400">{error}</span>
                  ) : output ? (
                    <span className="text-emerald-300">{output}</span>
                  ) : (
                    <span className="text-slate-500">
                      ▶ আউটপুট দেখতে উপরে সবুজ "Run Code" বাটনে ক্লিক করো...
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
