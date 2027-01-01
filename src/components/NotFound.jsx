import React from "react";
import { Link } from "react-router-dom";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-extrabold text-slate-900 mb-2">৪০৪</h1>
        <h2 className="text-xl font-bold text-slate-800 mb-2">
          পেজটি খুঁজে পাওয়া যায়নি
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          আপনি যে লিংকটি খুঁজছেন তা সরিয়ে ফেলা হয়েছে অথবা ঠিকানাটি ভুল লেখা
          হয়েছে।
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition"
        >
          <Home className="w-4 h-4" /> মূল পাতায় ফিরে যান
        </Link>
      </div>
    </div>
  );
}
