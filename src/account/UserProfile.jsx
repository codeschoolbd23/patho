import React, { useState, useEffect } from "react";
import { doc, setDoc } from "firebase/firestore";
import { updatePassword } from "firebase/auth";
import { db } from "../firebase/firebaseConfig";
import LogoutButton from "./LogoutButton";
import { X, UserCheck, Save, KeyRound, CheckCircle2 } from "lucide-react";

export default function UserProfile({ isOpen, onClose, user, userProfile }) {
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || "");
      setRoll(userProfile.roll || "");
      setInstituteName(userProfile.instituteName || "");
      setMobileNumber(userProfile.mobileNumber || "");
    }
  }, [userProfile, isOpen]);

  if (!isOpen || !user) return null;

  const isPasswordProvider = user.providerData?.some(
    (p) => p.providerId === "password",
  );
  const approvedList = Array.isArray(userProfile?.approvedCourses)
    ? userProfile.approvedCourses
    : [];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // ১. প্রোফাইল তথ্য Firestore-এ আপডেট
      await setDoc(
        doc(db, "pattho_users", user.uid),
        {
          name: name.trim(),
          email: user.email,
          roll: roll.trim(),
          instituteName: instituteName.trim(),
          mobileNumber: mobileNumber.trim(),
        },
        { merge: true },
      );

      // ২. নতুন পাসওয়ার্ড দিলে তা আপডেট হবে
      if (newPassword.trim()) {
        if (newPassword.trim().length < 6) {
          alert("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে!");
          setSaving(false);
          return;
        }
        await updatePassword(user, newPassword.trim());
        setNewPassword("");
        alert("প্রোফাইল ও পাসওয়ার্ড সফলভাবে আপডেট হয়েছে!");
      } else {
        alert("প্রোফাইল তথ্য সফলভাবে সেভ হয়েছে!");
      }
      onClose();
    } catch (err) {
      alert(
        "আপডেট সমস্যা: " +
          err.message +
          " (পাসওয়ার্ড বদলাতে চাইলে পুনরায় লগইন করে চেষ্টা করুন)",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white max-w-lg w-full rounded-2xl p-6 shadow-xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">শিক্ষার্থী প্রোফাইল</h3>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* অনুমোদিত কোর্স তালিকা */}
        <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-200">
          <p className="text-xs font-bold text-emerald-800 mb-1.5">
            তোমার সক্রিয় কোর্সসমূহ ({approvedList.length}টি):
          </p>
          {approvedList.length === 0 ? (
            <p className="text-xs text-slate-500">
              এখনো কোনো কোর্স অনুমোদিত হয়নি।
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {approvedList.map((c, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 text-xs bg-white text-emerald-700 font-semibold px-2.5 py-1 rounded-lg border border-emerald-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {c}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* প্রোফাইল তথ্য ফর্ম */}
        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                শিক্ষার্থীর নাম *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                রোল নম্বর (Roll)
              </label>
              <input
                type="text"
                placeholder="যেমন: ১০১"
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                প্রতিষ্ঠানের নাম (Institute)
              </label>
              <input
                type="text"
                placeholder="স্কুল / কলেজের নাম..."
                value={instituteName}
                onChange={(e) => setInstituteName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                মোবাইল নম্বর *
              </label>
              <input
                type="tel"
                required
                placeholder="01XXXXXXXXX"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* পাসওয়ার্ড আপডেট (শুধু ইমেইল লগইন ইউজারদের জন্য) */}
          {isPasswordProvider && (
            <div className="pt-2">
              <label className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" /> নতুন
                পাসওয়ার্ড (পরিবর্তন করতে চাইলে লিখুন)
              </label>
              <input
                type="password"
                placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t">
            <LogoutButton onAfterLogout={onClose} />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium"
            >
              <Save className="w-4 h-4" />{" "}
              {saving ? "সেভ হচ্ছে..." : "তথ্য আপডেট করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
