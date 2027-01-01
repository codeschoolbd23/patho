import React from "react";

export default function Loader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-sm font-medium text-slate-500 animate-pulse">
        লোড হচ্ছে, অপেক্ষা করুন...
      </p>
    </div>
  );
}
