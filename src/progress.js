export const STORAGE_KEY = "roadlingo.progress.v1";

export function freshProgress() {
  return {
    version: 1,
    xp: 0,
    streak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    completedLessons: [],
    dailyAnswers: 0,
    dailyAnswersDate: null,
    answers: { attempted: 0, correct: 0 },
    signs: {}
  };
}

export function loadProgress(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return freshProgress();
    const saved = JSON.parse(raw);
    if (!saved || saved.version !== 1 || !Array.isArray(saved.completedLessons)) return freshProgress();
    const base = freshProgress();
    const attempted = count(saved.answers?.attempted);
    const validSigns = saved.signs && typeof saved.signs === "object" && !Array.isArray(saved.signs)
      ? Object.fromEntries(Object.entries(saved.signs).map(([id, sign]) => {
        const seen = count(sign?.seen);
        const correct = Math.min(seen, count(sign?.correct));
        return [id, {
          seen,
          correct,
          streak: Math.min(correct, count(sign?.streak)),
          intervalDays: count(sign?.intervalDays),
          lastSeen: validDateKey(sign?.lastSeen) ? sign.lastSeen : null,
          nextReview: validDateKey(sign?.nextReview) ? sign.nextReview : null
        }];
      }))
      : {};
    return {
      ...base,
      xp: count(saved.xp),
      streak: count(saved.streak),
      longestStreak: count(saved.longestStreak),
      lastStudyDate: validDateKey(saved.lastStudyDate) ? saved.lastStudyDate : null,
      completedLessons: [...new Set(saved.completedLessons.filter((id) => typeof id === "string"))],
      dailyAnswers: count(saved.dailyAnswers),
      dailyAnswersDate: validDateKey(saved.dailyAnswersDate) ? saved.dailyAnswersDate : null,
      answers: {
        attempted,
        correct: Math.min(attempted, count(saved.answers?.correct))
      },
      signs: validSigns
    };
  } catch {
    return freshProgress();
  }
}

export function recordAnswer(progress, signId, correct, today = localDateKey()) {
  const previous = progress.signs[signId] ?? { seen: 0, correct: 0, streak: 0, lastSeen: null };
  const streak = correct ? previous.streak + 1 : 0;
  const intervalDays = correct ? Math.min(30, Math.max(1, previous.intervalDays ?? 0) * (previous.intervalDays ? 2 : 1)) : 0;
  const next = {
    ...progress,
    xp: progress.xp + (correct ? 10 : 2),
    dailyAnswers: progress.dailyAnswersDate === today ? progress.dailyAnswers + 1 : 1,
    dailyAnswersDate: today,
    answers: {
      attempted: progress.answers.attempted + 1,
      correct: progress.answers.correct + (correct ? 1 : 0)
    },
    signs: {
      ...progress.signs,
      [signId]: {
        seen: previous.seen + 1,
        correct: previous.correct + (correct ? 1 : 0),
        streak,
        intervalDays,
        lastSeen: today,
        nextReview: shiftDate(today, intervalDays)
      }
    }
  };
  return next;
}

export function completeLesson(progress, lessonId, today = localDateKey()) {
  const alreadyCompleted = progress.completedLessons.includes(lessonId);
  let streak = progress.streak;
  if (progress.lastStudyDate !== today) {
    const yesterday = shiftDate(today, -1);
    streak = progress.lastStudyDate === yesterday ? streak + 1 : 1;
  }
  return {
    ...progress,
    streak,
    longestStreak: Math.max(progress.longestStreak, streak),
    lastStudyDate: today,
    completedLessons: alreadyCompleted ? progress.completedLessons : [...progress.completedLessons, lessonId],
    xp: progress.xp + (alreadyCompleted ? 0 : 20)
  };
}

export function saveProgress(storage, progress) {
  storage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(dateKey, days) {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

function count(value) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
}

function validDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}
