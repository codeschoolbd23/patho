import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ShoppingCart, BookOpen, ChevronDown } from 'lucide-react';
import ChapterSidebar from './ChapterSidebar';
import ChapterQuiz from './ChapterQuiz';
import ChapterCq from './ChapterCq';
import TopicViewer from './TopicViewer';
import CourseShowcase from './CourseShowcase';

const normalizeChapters = (rawList) => {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    if (typeof item === 'string') {
      return { chapter: item, topics: [], mcqs: [], cqs: [] };
    }
    const name = item?.chapter || item?.chapterName || item?.title || item?.name || `অধ্যায় ${idx + 1}`;
    return {
      chapter: name,
      topics: Array.isArray(item?.topics) ? item.topics : [],
      mcqs: Array.isArray(item?.mcqs) ? item.mcqs : [],
      cqs: Array.isArray(item?.cqs) ? item.cqs : [],
    };
  });
};

export default function UserPortal({ subjects = [], categories = [] }) {
  const { user, userProfile, openStore, openAuth } = useOutletContext() || {};

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [viewMode, setViewMode] = useState("notes");

  // ১. অনুমোদিত বিভাগ/কোর্স তালিকা
  const orderedCategories = useMemo(() => {
    if (!user || !userProfile) return [];
    const approved = Array.isArray(userProfile.approvedCourses)
      ? userProfile.approvedCourses
      : [];
    return [...categories]
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .map((c) => c.name)
      .filter((name) => !name.includes("সকল বিভাগ") && approved.includes(name));
  }, [categories, user, userProfile]);

  const activeCategory = orderedCategories.includes(selectedCategory)
    ? selectedCategory
    : orderedCategories[0] || "";

  // ২. নির্বাচিত বিভাগের বিষয় + কমন বিষয়সমূহ
  const filteredSubjects = useMemo(() => {
    if (!activeCategory) return [];

    let commonCategory = "";
    if (activeCategory.includes("একাদশ-দ্বাদশ")) {
      commonCategory = "একাদশ-দ্বাদশ (সকল বিভাগ)";
    } else if (activeCategory.includes("নবম-দশম")) {
      commonCategory = "নবম-দশম (সকল বিভাগ)";
    }

    return subjects
      .filter(
        (s) =>
          s.category === activeCategory ||
          (commonCategory && s.category === commonCategory),
      )
      .sort((a, b) => {
        if (a.category === commonCategory && b.category !== commonCategory)
          return -1;
        if (a.category !== commonCategory && b.category === commonCategory)
          return 1;
        return (a.order ?? 999) - (b.order ?? 999);
      });
  }, [subjects, activeCategory]);

  const activeSubject =
    filteredSubjects.find((s) => s.id === selectedSubjectId) ||
    filteredSubjects[0] ||
    null;

  const chaptersData = useMemo(() => {
    if (!activeSubject) return [];
    return normalizeChapters(activeSubject.customData);
  }, [activeSubject]);

  const activeChapter =
    chaptersData[selectedChapterIdx] || chaptersData[0] || null;
  const activeTopic =
    activeChapter?.topics?.[selectedTopicIdx] ||
    activeChapter?.topics?.[0] ||
    null;

    if (orderedCategories.length === 0) {
      return (
        <CourseShowcase
          categories={categories}
          subjects={subjects}
          user={user}
          onOpenStore={openStore}
          onOpenAuth={openAuth}
        />
      );
    }
      
  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      {/* এক লাইনেই বাম পাশে শ্রেণি/কোর্স ও ডান পাশে বিষয়ের ড্রপডাউন */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* বাম পাশ: অনুমোদিত কোর্স বাটনসমূহ */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                তোমার অনুমোদিত কোর্সসমূহ
              </span>
              <button
                onClick={openStore}
                className="text-[11px] font-bold text-indigo-600 hover:underline"
              >
                + আরও কোর্স কিনুন
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {orderedCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedSubjectId("");
                    setSelectedChapterIdx(0);
                    setSelectedTopicIdx(0);
                    setViewMode("notes");
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                    activeCategory === cat
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-50 text-slate-700 border border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* ডান পাশ: বিষয় (Subject) ড্রপডাউন সিলেক্টর */}
          <div className="w-full lg:w-72 shrink-0 space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              বিষয় নির্বাচন করুন ({filteredSubjects.length}টি)
            </label>
            <div className="relative">
              <BookOpen className="w-4 h-4 text-indigo-600 absolute left-3.5 top-3 pointer-events-none" />
              <select
                value={activeSubject?.id || ""}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedChapterIdx(0);
                  setSelectedTopicIdx(0);
                  setViewMode("notes");
                }}
                disabled={filteredSubjects.length === 0}
                className="w-full appearance-none pl-10 pr-9 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/70 text-slate-900 font-bold text-xs sm:text-sm outline-none focus:border-indigo-500 cursor-pointer transition"
              >
                {filteredSubjects.length === 0 ? (
                  <option value="">কোনো বিষয় যুক্ত নেই</option>
                ) : (
                  filteredSubjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subjectName}
                    </option>
                  ))
                )}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* অধ্যায় এবং ডান পাশে কন্টেন্ট ভিউ */}
      {activeSubject &&
        (chaptersData.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border text-center text-slate-500 text-sm">
            এই বিষয়ে এখনো কোনো অধ্যায় বা কনটেন্ট যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <ChapterSidebar
              chapters={chaptersData}
              selectedChapterIdx={selectedChapterIdx}
              selectedTopicIdx={selectedTopicIdx}
              viewMode={viewMode}
              onSelectChapter={(idx) => {
                setSelectedChapterIdx(idx);
                setSelectedTopicIdx(0);
              }}
              onSelectTopic={(tIdx) => {
                setSelectedTopicIdx(tIdx);
                setViewMode("notes");
              }}
            />

            <div className="lg:col-span-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => setViewMode("notes")}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    viewMode === "notes"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
                  }`}
                >
                  📖 স্টাডি নোটস ({activeChapter?.topics?.length || 0})
                </button>

                <button
                  onClick={() => setViewMode("cq")}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    viewMode === "cq"
                      ? "bg-teal-600 text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-teal-300"
                  }`}
                >
                  ✍️ CQ ({activeChapter?.cqs?.length || 0})
                </button>

                <button
                  onClick={() => setViewMode("quiz")}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    viewMode === "quiz"
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-purple-300"
                  }`}
                >
                  📝 MCQ কুইজ ({activeChapter?.mcqs?.length || 0})
                </button>
              </div>

              {viewMode === "cq" ? (
                <ChapterCq
                  cqs={activeChapter?.cqs || []}
                  chapterTitle={activeChapter?.chapter}
                />
              ) : viewMode === "quiz" ? (
                <ChapterQuiz
                  key={activeChapter?.chapter}
                  mcqs={activeChapter?.mcqs || []}
                  chapterTitle={activeChapter?.chapter}
                />
              ) : (
                <TopicViewer
                  category={activeCategory}
                  chapterTitle={activeChapter?.chapter}
                  topic={activeTopic}
                />
              )}
            </div>
          </div>
        ))}
    </main>
  );
}
