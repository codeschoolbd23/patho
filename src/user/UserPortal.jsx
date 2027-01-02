import React, { useState, useMemo, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import ChapterSidebar from "./ChapterSidebar";
import ChapterQuiz from "./ChapterQuiz";
import ChapterCq from "./ChapterCq";
import TopicViewer from "./TopicViewer";
import CourseShowcase from "./CourseShowcase";

const normalizeChapters = (rawList) => {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    if (typeof item === "string") {
      return { chapter: item, topics: [], mcqs: [], cqs: [] };
    }
    const name =
      item?.chapter ||
      item?.chapterName ||
      item?.title ||
      item?.name ||
      `অধ্যায় ${idx + 1}`;
    return {
      chapter: name,
      topics: Array.isArray(item?.topics) ? item.topics : [],
      mcqs: Array.isArray(item?.mcqs) ? item.mcqs : [],
      cqs: Array.isArray(item?.cqs) ? item.cqs : [],
    };
  });
};

export default function UserPortal({ subjects = [], categories = [] }) {
  const {
    user,
    userProfile,
    activeCategory = "",
    approvedCategories = [],
    openStore,
    openAuth,
  } = useOutletContext() || {};

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [viewMode, setViewMode] = useState("notes");

  useEffect(() => {
    setSelectedSubjectId("");
    setSelectedChapterIdx(0);
    setSelectedTopicIdx(0);
    setViewMode("notes");
  }, [activeCategory]);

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

  if (approvedCategories.length === 0) {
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ChapterSidebar
          subjects={filteredSubjects}
          activeSubjectId={activeSubject?.id || ""}
          onSelectSubject={(subId) => {
            setSelectedSubjectId(subId);
            setSelectedChapterIdx(0);
            setSelectedTopicIdx(0);
            setViewMode("notes");
          }}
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
          {!activeSubject || chaptersData.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border text-center text-slate-500 text-sm">
              এই বিষয়ে এখনো কোনো অধ্যায় বা কনটেন্ট যুক্ত করা হয়নি।
            </div>
          ) : (
            <>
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
                  ✍️ CQ Content ({activeChapter?.cqs?.length || 0})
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
                  subjectName={activeSubject?.subjectName}
                  className={activeCategory}
                  user={user}
                  userProfile={userProfile}
                />
              ) : (
                <TopicViewer
                  category={activeCategory}
                  chapterTitle={activeChapter?.chapter}
                  topic={activeTopic}
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
