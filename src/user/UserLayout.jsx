import React, { useState, useEffect, useMemo } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase/firebaseConfig';
import {
  UserCircle, LogIn, ShoppingCart, Code2,
  GraduationCap, ChevronDown, Menu, X
} from 'lucide-react';
import AccountModal from '../account/AccountModal';
import UserProfile from '../account/UserProfile';
import CourseStoreModal from '../account/CourseStoreModal';
import PythonSection from './PythonSection';
import PatthoLogo from '../components/PatthoLogo';

export default function UserLayout({ categories = [] }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [showPythonLab, setShowPythonLab] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let unsubProfile = null;
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        unsubProfile = onSnapshot(
          doc(db, "pattho_users", currentUser.uid),
          (snap) => {
            setUserProfile(snap.exists() ? snap.data() : null);
          },
        );
      } else {
        setUserProfile(null);
        setSelectedCategory("");
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const approvedCategories = useMemo(() => {
    if (!user || !userProfile) return [];
    const approved = Array.isArray(userProfile.approvedCourses)
      ? userProfile.approvedCourses
      : [];
    return [...categories]
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .map((c) => c.name)
      .filter((name) => !name.includes("সকল বিভাগ") && approved.includes(name));
  }, [categories, user, userProfile]);

  const activeCategory = approvedCategories.includes(selectedCategory)
    ? selectedCategory
    : approvedCategories[0] || "";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* বাম পাশ: লোগো + ডেস্কটপ কোর্স ড্রপডাউন */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => {
                setShowPythonLab(false);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center"
            >
              <PatthoLogo />
            </Link>

            {user && approvedCategories.length > 0 && (
              <div className="relative hidden md:block">
                <GraduationCap className="w-4 h-4 text-indigo-600 absolute left-3 top-2.5 pointer-events-none" />
                <select
                  value={activeCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setShowPythonLab(false);
                  }}
                  className="appearance-none pl-9 pr-8 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 text-indigo-900 font-bold text-xs outline-none focus:border-indigo-500 cursor-pointer transition max-w-[230px] truncate"
                >
                  {approvedCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-600 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
            )}
          </div>

          {/* ডেস্কটপ ডান পাশের বাটনসমূহ */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPythonLab(!showPythonLab)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                showPythonLab
                  ? "bg-slate-900 text-emerald-400 border-slate-900"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
              }`}
            >
              <Code2 className="w-4 h-4" /> Python
            </button>

            <button
              type="button"
              onClick={() => setIsStoreOpen(true)}
              className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-bold transition"
            >
              <ShoppingCart className="w-4 h-4" /> <span>কোর্স কিনুন</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3.5 py-2 rounded-xl text-xs font-bold transition"
              >
                <UserCircle className="w-4 h-4" />
                <span>{userProfile?.name || "প্রোফাইল"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
              >
                <LogIn className="w-4 h-4" /> লগইন
              </button>
            )}
          </div>

          {/* মোবাইল থ্রি-লাইন (☰) মেনু বাটন */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
            aria-label="Menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* মোবাইল থ্রি-লাইন ড্রপডাউন মেনু */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3 shadow-lg">
            {/* কেনা কোর্স ড্রপডাউন */}
            {user && approvedCategories.length > 0 && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  বর্তমান কোর্স
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-indigo-600 absolute left-3 top-2.5 pointer-events-none" />
                  <select
                    value={activeCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setShowPythonLab(false);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 text-indigo-900 font-bold text-xs outline-none"
                  >
                    {approvedCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-indigo-600 absolute right-3 top-2.5 pointer-events-none" />
                </div>
              </div>
            )}

            {/* মেনু বাটনসমূহ */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowPythonLab(!showPythonLab);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold border flex items-center gap-2 transition ${
                  showPythonLab
                    ? "bg-slate-900 text-emerald-400 border-slate-900"
                    : "bg-slate-50 text-slate-800 border-slate-200"
                }`}
              >
                <Code2 className="w-4 h-4" /> Python প্রোগ্রামিং ল্যাব
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsStoreOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" /> নতুন কোর্স কিনুন
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-2"
                >
                  <UserCircle className="w-4 h-4" />{" "}
                  {userProfile?.name || "আমার প্রোফাইল"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsAuthOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> লগইন / অ্যাকাউন্ট খুলুন
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {showPythonLab ? (
        <PythonSection onBack={() => setShowPythonLab(false)} />
      ) : (
        <Outlet
          context={{
            user,
            userProfile,
            activeCategory,
            approvedCategories,
            openProfile: () => setIsProfileOpen(true),
            openStore: () => setIsStoreOpen(true),
            openAuth: () => setIsAuthOpen(true),
          }}
        />
      )}

      <AccountModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <UserProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        userProfile={userProfile}
      />
      <CourseStoreModal
        isOpen={isStoreOpen}
        onClose={() => setIsStoreOpen(false)}
        categories={categories}
        user={user}
        userProfile={userProfile}
        onNeedLogin={() => setIsAuthOpen(true)}
      />
    </div>
  );
}
