import { localDateKey } from "./progress.js";

export const QUESTIONS_PER_LESSON = 8;
export const HARD_EXERCISE_LIMIT = 3;

export function chooseLessonQuestions(lessonId, signs, progress, today = localDateKey()) {
  const lessonSigns = signs.filter((sign) => sign.lesson === lessonId);
  const unseen = shuffle(lessonSigns.filter((sign) => !progress.signs[sign.id]?.seen));
  const fresh = unseen.slice(0, Math.min(7, QUESTIONS_PER_LESSON));
  const selectedIds = new Set(fresh.map((sign) => sign.id));
  const reviewCandidates = signs
    .filter((sign) => {
      const stats = progress.signs[sign.id];
      return sign.lesson !== lessonId && stats?.seen && stats.nextReview && stats.nextReview <= today && !selectedIds.has(sign.id);
    })
    .sort((a, b) => compareReviewPriority(a, b, progress, today));
  const reviewCount = Math.min(reviewCandidates.length, 2, QUESTIONS_PER_LESSON - fresh.length);
  const selected = [...fresh, ...reviewCandidates.slice(0, reviewCount)];
  const remainingInLesson = lessonSigns
    .filter((sign) => !selectedIds.has(sign.id) && !selected.some((item) => item.id === sign.id))
    .sort((a, b) => compareReviewPriority(a, b, progress, today));
  const remainingReviews = reviewCandidates.slice(reviewCount);
  for (const sign of [...remainingInLesson, ...remainingReviews]) {
    if (selected.length >= QUESTIONS_PER_LESSON) break;
    selected.push(sign);
  }
  return selected;
}

export function chooseHardExercises(lessonId, signs, progress, limit = HARD_EXERCISE_LIMIT) {
  return signs
    .filter((sign) => {
      const stats = progress.signs[sign.id];
      return sign.lesson !== lessonId && stats?.seen && stats.correct < stats.seen && stats.streak < 2;
    })
    .sort((a, b) => compareHardPriority(a, b, progress))
    .slice(0, limit);
}

function compareHardPriority(a, b, progress) {
  const aStats = progress.signs[a.id];
  const bStats = progress.signs[b.id];
  const aAccuracy = aStats.correct / aStats.seen;
  const bAccuracy = bStats.correct / bStats.seen;
  if (aAccuracy !== bAccuracy) return aAccuracy - bAccuracy;
  if (aStats.streak !== bStats.streak) return aStats.streak - bStats.streak;
  return a.id.localeCompare(b.id);
}

function compareReviewPriority(a, b, progress, today) {
  const aStats = progress.signs[a.id] ?? { seen: 0, correct: 0, nextReview: null };
  const bStats = progress.signs[b.id] ?? { seen: 0, correct: 0, nextReview: null };
  const aDue = aStats.nextReview && aStats.nextReview <= today;
  const bDue = bStats.nextReview && bStats.nextReview <= today;
  if (aDue !== bDue) return aDue ? -1 : 1;
  if (aStats.nextReview !== bStats.nextReview) return (aStats.nextReview ?? "9999").localeCompare(bStats.nextReview ?? "9999");
  return (aStats.seen ? aStats.correct / aStats.seen : 0) - (bStats.seen ? bStats.correct / bStats.seen : 0);
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
