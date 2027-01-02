import React, { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase/firebaseConfig";
import AppRouter from "./routes/AppRouter";
import Loader from "./components/Loader";

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  // console.log(onSnapshot);
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    // ১. ক্যাটাগরি লোড ও সিরিয়াল অনুযায়ী সাজানো
    const pattho_categories=collection(db, "pattho_categories");
    const pattho_subjects=collection(db, "pattho_subjects");
    const unsubCat = onSnapshot(pattho_categories, (snap) => {
      const sortedCats = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      setCategories(sortedCats);
    });

    // ২. বিষয়, অধ্যায়, কনটেন্ট ও MCQ লোড এবং সিরিয়াল অনুযায়ী সাজানো
    const unsubSub = onSnapshot(
      pattho_subjects,
      (snap) => {
        clearTimeout(fallbackTimer);
        const sortedSubs = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        setSubjects(sortedSubs);
        setLoading(false);
      },
      (error) => {
        clearTimeout(fallbackTimer);
        console.error("Firestore Error:", error.message);
        setLoading(false);
      },
    );

    return () => {
      clearTimeout(fallbackTimer);
      unsubCat();
      unsubSub();
    };
  }, []);

  if (loading) return <Loader />;

  return <AppRouter subjects={subjects} categories={categories} />;
}
