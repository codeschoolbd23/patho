// ইউজারের অনুমোদিত কোর্স এবং সকল বিভাগের (All Group) এক্সেস চেক করার ফাংশন
export function getAccessibleCourses(approvedCourses = [], allCategories = []) {
  if (!Array.isArray(approvedCourses) || approvedCourses.length === 0)
    return [];

  const unlocked = new Set(approvedCourses);

  // ১. "একাদশ-দ্বাদশ (সকল বিভাগ)" থাকলে এর সব উপ-বিভাগ আনলক হবে
  const hasHscAll = approvedCourses.some(
    (c) => c.includes("একাদশ-দ্বাদশ") && c.includes("সকল বিভাগ"),
  );
  if (hasHscAll) {
    allCategories.forEach((cat) => {
      const name = typeof cat === "string" ? cat : cat.name;
      if (
        name.includes("একাদশ-দ্বাদশ") &&
        (name.includes("বিজ্ঞান") ||
          name.includes("মানবিক") ||
          name.includes("হিসাববিজ্ঞান") ||
          name.includes("ব্যবসায়"))
      ) {
        unlocked.add(name);
      }
    });
  }

  // ২. "নবম-দশম (সকল বিভাগ)" থাকলে এর সব উপ-বিভাগ আনলক হবে
  const hasSscAll = approvedCourses.some(
    (c) => c.includes("নবম-দশম") && c.includes("সকল বিভাগ"),
  );
  if (hasSscAll) {
    allCategories.forEach((cat) => {
      const name = typeof cat === "string" ? cat : cat.name;
      if (
        name.includes("নবম-দশম") &&
        (name.includes("বিজ্ঞান") ||
          name.includes("মানবিক") ||
          name.includes("হিসাববিজ্ঞান") ||
          name.includes("ব্যবসায়"))
      ) {
        unlocked.add(name);
      }
    });
  }

  return Array.from(unlocked);
}
