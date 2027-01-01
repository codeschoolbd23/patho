import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  RotateCcw,
  Terminal,
  Loader2,
  Code2,
  Sparkles,
} from "lucide-react";

const SAMPLE_PROGRAMS = [
  {
    label: "যোগফল (Addition)",
    code: `# দুটি সংখ্যার যোগফল নির্ণয়\na = 15\nb = 25\nprint("যোগফল =", a + b)`,
  },
  {
    label: "লুপ (For Loop)",
    code: `# ১ থেকে ৫ পর্যন্ত সংখ্যা প্রিন্ট\nfor i in range(1, 6):\n    print(f"সংখ্যা: {i}")`,
  },
  {
    label: "জোড়-বিজোড় (If-Else)",
    code: `# জোড় না বিজোড় তা যাচাই\nnum = 18\nif num % 2 == 0:\n    print(num, "একটি জোড় সংখ্যা")\nelse:\n    print(num, "একটি বিজোড় সংখ্যা")`,
  },
];

export default function PythonRunner() {
  const [code, setCode] = useState(SAMPLE_PROGRAMS[0].code);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const pyodideRef = useRef(null);

  // ব্রাউজারে Pyodide (Python ইঞ্জিন) লোড করা
  useEffect(() => {
    let isMounted = true;

    const initPython = async () => {
      try {
        if (!window.loadPyodide) {
          const script = document.createElement("script");
          script.src = "https://jsdelivr.net";
          script.async = true;
          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          });
        }

        if (!pyodideRef.current) {
          pyodideRef.current = await window.loadPyodide({
            indexURL: "https://jsdelivr.net",
          });
        }
        if (isMounted) setIsReady(true);
      } catch {
        if (isMounted)
          setError(
            "Python ইঞ্জিন লোড হতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ চেক করুন।",
          );
      }
    };

    initPython();
    return () => {
      isMounted = false;
    };
  }, []);

  // পাইথন কোড রান করার ফাংশন
  const handleRunCode = async () => {
    if (!pyodideRef.current) return;
    setIsRunning(true);
    setOutput("");
    setError("");

    try {
      const pyodide = pyodideRef.current;
      // Python print() আউটপুট ক্যাপচার করা
      await pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
      `);

      await pyodide.runPythonAsync(code);
      const stdout = await pyodide.runPythonAsync("sys.stdout.getvalue()");
      setOutput(
        stdout || "কোড সফলভাবে রান হয়েছে (কোনো আউটপুট প্রিন্ট করা হয়নি)।",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* হেডার ও উদাহরণ বাটনসমূহ */}
      <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="font-bold text-sm sm:text-base">
              Python Code Runner
            </h3>
            <p className="text-[11px] text-slate-400">
              {isReady
                ? "🟢 Python ইঞ্জিন প্রস্তুত"
                : "🟡 Python ইঞ্জিন লোড হচ্ছে..."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-1 hidden sm:inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> উদাহরণ:
          </span>
          {SAMPLE_PROGRAMS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setCode(sample.code);
                setOutput("");
                setError("");
              }}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-lg transition"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* কোড এডিটর ও আউটপুট প্যানেল */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* বাম পাশ: কোড লেখার জায়গা */}
        <div className="lg:col-span-7 p-4 space-y-3 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">
              main.py
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCode("");
                  setOutput("");
                  setError("");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> ক্লিয়ার
              </button>

              <button
                type="button"
                disabled={!isReady || isRunning || !code.trim()}
                onClick={handleRunCode}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition disabled:opacity-50"
              >
                {isRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                {isRunning ? "রান হচ্ছে..." : "Run Code"}
              </button>
            </div>
          </div>

          <textarea
            rows="12"
            spellCheck="false"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="# এখানে তোমার Python কোড লেখো..."
            className="w-full p-4 rounded-xl bg-slate-900 text-emerald-300 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
          />
        </div>

        {/* ডান পাশ: আউটপুট কনসোল */}
        <div className="lg:col-span-5 p-4 flex flex-col bg-slate-950 text-slate-100 min-h-[260px]">
          <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-slate-800 text-xs font-bold text-slate-400">
            <Terminal className="w-4 h-4 text-indigo-400" />
            <span>আউটপুট (Console)</span>
          </div>

          <div className="flex-1 font-mono text-xs sm:text-sm whitespace-pre-wrap overflow-x-auto">
            {!isReady && !error && (
              <p className="text-slate-400 animate-pulse">
                প্রথমবার Python পরিবেশ তৈরি হচ্ছে, কয়েক সেকেন্ড অপেক্ষা করুন...
              </p>
            )}
            {error && (
              <div className="text-rose-400 bg-rose-950/50 p-3 rounded-lg border border-rose-800">
                {error}
              </div>
            )}
            {output && <div className="text-emerald-300">{output}</div>}
            {isReady && !output && !error && (
              <p className="text-slate-500">
                আউটপুট দেখতে "Run Code" বাটনে ক্লিক করুন...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
