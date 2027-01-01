import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import { Mail, Lock, User } from "lucide-react";

export default function CreateAccount({ onSuccess, onSwitchToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      await setDoc(doc(db, "pattho_users", cred.user.uid), {
        name: name.trim() || "শিক্ষার্থী",
        email: email.trim(),
        enrolledClasses: [],
        createdAt: serverTimestamp(),
      });
      if (onSuccess) onSuccess();
    } catch {
      setError(
        "অ্যাকাউন্ট তৈরি করা যায়নি (পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে বা ইমেইলটি আগে ব্যবহৃত)।",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-1">
        নতুন শিক্ষার্থী অ্যাকাউন্ট
      </h2>
      <p className="text-xs text-slate-500 mb-5">
        অ্যাকাউন্ট খুলে তোমার পছন্দের ক্লাস বা কোর্স যুক্ত করো
      </p>

      <form onSubmit={handleCreate} className="space-y-3.5">
        <div className="relative">
          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            required
            placeholder="তোমার পূর্ণ নাম..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="relative">
          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="email"
            required
            placeholder="ইমেইল ঠিকানা..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="password"
            required
            placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {error && <p className="text-rose-600 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm transition disabled:opacity-50"
        >
          {loading ? "তৈরি হচ্ছে..." : "অ্যাকাউন্ট তৈরি করুন"}
        </button>
      </form>

      <div className="mt-4 pt-4 border-t text-center text-xs text-slate-600">
        আগে থেকেই অ্যাকাউন্ট আছে?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-indigo-600 font-bold hover:underline"
        >
          লগইন করুন
        </button>
      </div>
    </div>
  );
}
