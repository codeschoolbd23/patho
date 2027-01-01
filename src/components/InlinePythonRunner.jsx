import React, { useState } from "react";
import { Play, RotateCcw, Terminal, Copy, Check } from "lucide-react";

export default function InlinePythonRunner({ initialCode = "" }) {
  const [code, setCode] = useState(initialCode.trim());
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleRun = () => {
    const Sk = window.Sk;
    if (!Sk) {
      setError("Python ইঞ্জিন লোড হয়নি। পেজটি একবার রিলোড দিন।");
      return;
    }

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
        setOutput(resultText || "কোড রান হয়েছে (কোনো আউটপুট নেই)।");
      })
      .catch((err) => {
        setError(err.toString());
      });
  };

  const rows = Math.max(code.split("\n").length, 3);

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-slate-800 bg-[#0d1117] shadow-md text-left">
      {/* মিনি টপ বার */}
      <div className="px-3.5 py-2 bg-[#161b22] border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-mono text-slate-400 ml-1">
            Example.py
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg transition"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? "কপি" : "কপি"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCode(initialCode.trim());
              setOutput("");
              setError("");
            }}
            className="inline-flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg transition"
            title="আগের কোডে ফিরে যান"
          >
            <RotateCcw className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" /> Run Code
          </button>
        </div>
      </div>

      {/* এডিটেবল কোড বক্স */}
      <textarea
        rows={rows}
        spellCheck="false"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full p-3.5 bg-[#0d1117] text-emerald-300 font-mono text-xs sm:text-sm leading-relaxed outline-none resize-y"
      />

      {/* আউটপুট কনসোল (শুধু Run করলে দেখাবে) */}
      {(output || error) && (
        <div className="px-3.5 py-2.5 bg-[#090c10] border-t border-slate-800 font-mono text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span>Output:</span>
          </div>
          {error ? (
            <div className="text-rose-400 whitespace-pre-wrap">{error}</div>
          ) : (
            <div className="text-emerald-300 whitespace-pre-wrap">{output}</div>
          )}
        </div>
      )}
    </div>
  );
}
