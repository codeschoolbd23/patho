import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import { UserCircle, LogIn, ShoppingCart, Code2 } from "lucide-react";
import AccountModal from "../account/AccountModal";
import UserProfile from "../account/UserProfile";
import CourseStoreModal from "../account/CourseStoreModal";
import PythonSection from "./PythonSection";

export default function UserLayout({ categories = [] }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [showPythonLab, setShowPythonLab] = useState(false);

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
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <Link
            to="/"
            onClick={() => setShowPythonLab(false)}
            className="flex items-center gap-2"
          >
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
              পা
            </div>
            <span className="text-xl font-bold text-slate-900">
              পাঠ্য{" "}
              <span className="text-indigo-600 font-normal text-base hidden sm:inline">
                | Pattho
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* Python প্রোগ্রাম ল্যাব বাটন */}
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
              className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-bold transition"
            >
              <ShoppingCart className="w-4 h-4" />{" "}
              <span className="hidden sm:inline">কোর্স কিনুন</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2 rounded-xl text-xs font-bold transition"
              >
                <UserCircle className="w-4 h-4" />
                <span>{userProfile?.name || "প্রোফাইল"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition"
              >
                <LogIn className="w-4 h-4" /> লগইন
              </button>
            )}
          </div>
        </div>
      </nav>

      {showPythonLab ? (
        <PythonSection onBack={() => setShowPythonLab(false)} />
      ) : (
        <Outlet
          context={{
            user,
            userProfile,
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
