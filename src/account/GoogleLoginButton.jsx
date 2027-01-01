import React, { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

export default function GoogleLoginButton({ onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // ডেটাবেসে ইউজার প্রোফাইল না থাকলে নতুন তৈরি হবে
      const userRef = doc(db, "pattho_users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: user.displayName || "শিক্ষার্থী",
          email: user.email,
          roll: "",
          instituteName: "",
          mobileNumber: "",
          approvedCourses: [],
          createdAt: serverTimestamp(),
        });
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      alert("Google লগইন ব্যর্থ হয়েছে: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition shadow-2xs"
    >
      <img src="https://gstatic.com" alt="Google" className="w-5 h-5" />
      <span>{loading ? "সংযুক্ত হচ্ছে..." : "Google দিয়ে লগইন করুন"}</span>
    </button>
  );
}
