import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import { ShieldCheck, ExternalLink, LogOut, Menu } from "lucide-react";

export default function AdminLayout() {
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState("content"); // 'content' | 'orders' | 'python'
  const [pendingCount, setPendingCount] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setAdminUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!adminUser) return;
    const q = query(
      collection(db, "pattho_orders"),
      where("status", "==", "pending"),
    );
    const unsub = onSnapshot(q, (snap) => setPendingCount(snap.size));
    return () => unsub();
  }, [adminUser]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {adminUser && activeTab === "content" && (
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                title="শ্রেণিসমূহ"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center gap-2 font-bold text-lg">
              <ShieldCheck className="w-6 h-6 text-indigo-400" />
              <span>Pattho Admin</span>
            </div>
          </div>

          {adminUser ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("content")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "content"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                📚 কোর্স ও কনটেন্ট
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("python")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "python"
                    ? "bg-slate-700 text-emerald-400 border border-emerald-500/40 shadow-xs"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                🐍 Python
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  activeTab === "orders"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <span>💳 পেমেন্ট</span>
                {pendingCount > 0 && (
                  <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                    {pendingCount}
                  </span>
                )}
              </button>

              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl transition"
              >
                ইউজার সাইট <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 px-3 py-2 rounded-xl text-xs font-semibold transition"
              >
                <LogOut className="w-3.5 h-3.5" /> লগআউট
              </button>
            </div>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl transition"
            >
              ইউজার সাইট দেখুন <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </header>

      <Outlet
        context={{
          activeTab,
          setActiveTab,
          pendingCount,
          isDrawerOpen,
          setIsDrawerOpen,
        }}
      />
    </div>
  );
}
