import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Mail, Lock } from "lucide-react";
import GoogleLoginButton from "./GoogleLoginButton";

export default function Login({ onSuccess, onSwitchToCreate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      if (onSuccess) onSuccess();
    } catch {
      setError("ইমেইল বা পাসওয়ার্ড সঠিক নয়!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">শিক্ষার্থী লগইন</h2>
        <p className="text-xs text-slate-500">
          তোমার কোর্স ও ক্লাসগুলো ব্যবহার করতে লগইন করো
        </p>
      </div>

      <GoogleLoginButton onSuccess={onSuccess} />

      <div className="relative flex py-1 items-center">
        <div className="grow border-t border-slate-200"></div>
        <span className="shrink mx-3 text-xs text-slate-400">
          অথবা ইমেইল দিয়ে
        </span>
        <div className="grow border-t border-slate-200"></div>
      </div>

      <form onSubmit={handleLogin} className="space-y-3">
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
            placeholder="পাসওয়ার্ড..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {error && <p className="text-rose-600 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm"
        >
          {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
        </button>
      </form>

      <div className="pt-3 border-t text-center text-xs text-slate-600">
        নতুন শিক্ষার্থী?{" "}
        <button
          type="button"
          onClick={onSwitchToCreate}
          className="text-indigo-600 font-bold hover:underline"
        >
          নতুন অ্যাকাউন্ট খুলুন
        </button>
      </div>
    </div>
  );
}
