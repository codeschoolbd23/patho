import React from "react";
import { BookOpen, ShoppingCart, Sparkles } from "lucide-react";

export default function CourseShowcase({
  categories = [],
  subjects = [],
  user,
  onOpenStore,
  onOpenAuth,
}) {
  // 'সকল বিভাগ' বাদে সব কোর্স সিরিয়াল অনুযায়ী সাজানো
  const availableCourses = [...categories]
    .filter((cat) => !cat.name.includes("সকল বিভাগ"))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      {/* হেডার ব্যানার */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 md:p-10 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> পাঠ্য একাডেমি • অনলাইন লার্নিং
          </span>
          <h1 className="text-2xl md:text-3xl font-bold">
            তোমার পছন্দের শ্রেণি বা কোর্স বেছে নাও
          </h1>
          <p className="text-sm text-indigo-100 max-w-xl">
            অধ্যায়ভিত্তিক গোছানো স্টাডি নোটস, সৃজনশীল প্রশ্নোত্তর (CQ) এবং MCQ
            কুইজের মাধ্যমে সেরা প্রস্তুতি নাও।
          </p>
        </div>

        <button
          onClick={() => (user ? onOpenStore() : onOpenAuth())}
          className="bg-white text-indigo-700 hover:bg-indigo-50 px-6 py-3 rounded-2xl font-bold text-sm shadow-md shrink-0 transition"
        >
          {user ? "কার্ট ও পেমেন্ট দেখুন →" : "লগইন / অ্যাকাউন্ট খুলুন →"}
        </button>
      </div>

      {/* সব কোর্সের গ্রিড তালিকা */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          চলমান কোর্স ও শ্রেণিসমূহ ({availableCourses.length}টি)
        </h2>

        {availableCourses.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border text-center text-slate-400 text-sm">
            শীঘ্রই নতুন কোর্স যুক্ত করা হবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {availableCourses.map((course) => {
              // এই কোর্সের মোট বিষয় সংখ্যা গণনা (কমন বিষয়সহ)
              let commonCat = "";
              if (course.name.includes("একাদশ-দ্বাদশ"))
                commonCat = "একাদশ-দ্বাদশ (সকল বিভাগ)";
              else if (course.name.includes("নবম-দশম"))
                commonCat = "নবম-দশম (সকল বিভাগ)";

              const subCount = subjects.filter(
                (s) =>
                  s.category === course.name ||
                  (commonCat && s.category === commonCat),
              ).length;

              return (
                <div
                  key={course.id}
                  onClick={() => (user ? onOpenStore() : onOpenAuth())}
                  className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-5 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                        <BookOpen className="w-5 h-5" />
                      </span>
                      <span className="text-sm font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {Number(course.price) > 0 ? `৳${course.price}` : "ফ্রি"}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition">
                        {course.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        মোট বিষয়: {subCount}টি • স্টাডি নোটস, CQ ও MCQ
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full py-2.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {user
                      ? "কোর্সটি কিনুন / কার্টে নিন"
                      : "লগইন করে কোর্সটি নিন"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
