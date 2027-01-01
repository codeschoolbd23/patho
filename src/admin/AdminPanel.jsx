import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Lock, Mail, Bell, X } from "lucide-react";
import ClassSidebar from "./ClassSidebar";
import SubjectsManager from "./SubjectsManager";
import ChapterManager from "./ChapterManager";
import ContentManager from "./ContentManager";
import QuizManager from "./QuizManager";
import CqManager from "./CqManager";
import OrderManager from "./OrderManager";
import PythonManager from "./PythonManager";

export default function AdminPanel({ subjects = [], categories = [] }) {
  const {
    activeTab = "content",
    setActiveTab,
    pendingCount = 0,
    isDrawerOpen = false,
    setIsDrawerOpen,
  } = useOutletContext() || {};

  const [adminUser, setAdminUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(null);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState(null);
  const [selectedCqIdx, setSelectedCqIdx] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAdminUser(u);
      setAuthChecking(false);
    });
    return () => unsub();
  }, []);

  const activeClass =
    selectedClass ||
    [...categories].sort((a, b) => (a.order ?? 999) - (b.order ?? 999))[0] ||
    null;
  const activeSubject =
    subjects.find((s) => s.id === selectedSubjectId) || null;

  const handleSelectClass = (cat) => {
    setSelectedClass(cat);
    setSelectedSubjectId(null);
    setSelectedChapterIdx(null);
    setSelectedQuizIdx(null);
    setSelectedCqIdx(null);
    if (setIsDrawerOpen) setIsDrawerOpen(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setError("ইমেইল বা পাসওয়ার্ড সঠিক নয়!");
    } finally {
      setLoggingIn(false);
    }
  };

  if (authChecking)
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        যাচাই হচ্ছে...
      </div>
    );

  if (!adminUser) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mt-12">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-5">
          Pattho অ্যাডমিন লগইন
        </h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              placeholder="অ্যাডমিন ইমেইল..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              placeholder="পাসওয়ার্ড..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm"
            />
          </div>
          {error && <p className="text-rose-600 text-xs">{error}</p>}
          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-medium text-sm"
          >
            {loggingIn ? "লগইন হচ্ছে..." : "লগইন করুন"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {pendingCount > 0 && activeTab !== "orders" && (
        <div
          onClick={() => setActiveTab && setActiveTab("orders")}
          className="mb-4 bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <Bell className="w-4 h-4 text-amber-600 animate-bounce" />
            <span>
              নতুন {pendingCount}টি কোর্স কেনার পেমেন্ট রিকোয়েস্ট এসেছে!
            </span>
          </div>
          <span className="text-xs font-bold bg-amber-600 text-white px-3 py-1 rounded-lg">
            দেখুন →
          </span>
        </div>
      )}

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsDrawerOpen && setIsDrawerOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-slate-50 h-full overflow-y-auto p-4 z-10 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-800">
                শ্রেণি ও বিভাগ মেনু
              </span>
              <button
                onClick={() => setIsDrawerOpen && setIsDrawerOpen(false)}
                className="p-1.5 bg-white rounded-lg border text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ClassSidebar
              categories={categories}
              selectedClass={activeClass}
              onSelectClass={handleSelectClass}
            />
          </div>
        </div>
      )}

      {activeTab === "orders" ? (
        <OrderManager />
      ) : activeTab === "python" ? (
        <PythonManager />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="hidden lg:block lg:col-span-4">
            <ClassSidebar
              categories={categories}
              selectedClass={activeClass}
              onSelectClass={handleSelectClass}
            />
          </div>

          <div className="lg:col-span-8">
            {!activeClass ? (
              <div className="bg-white p-12 rounded-2xl border text-center text-slate-400 text-sm">
                একটি শ্রেণি বা বিভাগ নির্বাচন করুন।
              </div>
            ) : activeSubject && selectedCqIdx !== null ? (
              <CqManager
                subject={activeSubject}
                chapterIndex={selectedCqIdx}
                onBack={() => setSelectedCqIdx(null)}
              />
            ) : activeSubject && selectedQuizIdx !== null ? (
              <QuizManager
                subject={activeSubject}
                chapterIndex={selectedQuizIdx}
                onBack={() => setSelectedQuizIdx(null)}
              />
            ) : activeSubject && selectedChapterIdx !== null ? (
              <ContentManager
                subject={activeSubject}
                chapterIndex={selectedChapterIdx}
                onBack={() => setSelectedChapterIdx(null)}
              />
            ) : activeSubject ? (
              <ChapterManager
                subject={activeSubject}
                onBack={() => setSelectedSubjectId(null)}
                onSelectChapter={setSelectedChapterIdx}
                onSelectQuiz={setSelectedQuizIdx}
                onSelectCq={setSelectedCqIdx}
              />
            ) : (
              <SubjectsManager
                selectedClass={activeClass}
                subjects={subjects}
                categories={categories}
                onBack={() => setIsDrawerOpen && setIsDrawerOpen(true)}
                onSelectSubject={(sub) => setSelectedSubjectId(sub.id)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
