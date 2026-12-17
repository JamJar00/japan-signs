import test from "node:test";
import assert from "node:assert/strict";
import { completeLesson, freshProgress, loadProgress, recordAnswer, saveProgress, STORAGE_KEY } from "../src/progress.js";

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (key, next) => {
      assert.equal(key, STORAGE_KEY);
      value = next;
    }
  };
}

test("progress survives storage round-trips and malformed data starts safely", () => {
  const storage = memoryStorage();
  const progress = { ...freshProgress(), xp: 48, completedLessons: ["stop-entry"] };
  saveProgress(storage, progress);
  assert.deepEqual(loadProgress(storage), progress);
  assert.deepEqual(loadProgress(memoryStorage("{bad json")), freshProgress());
  assert.deepEqual(loadProgress(memoryStorage('{"version":99}')), freshProgress());
  const malformedStats = loadProgress(memoryStorage(JSON.stringify({
    version: 1,
    completedLessons: ["stop-entry", "stop-entry", 1],
    xp: "<img src=x>",
    answers: { attempted: 2, correct: 5 },
    signs: { stop: { seen: 1, correct: 4, streak: 7 } }
  })));
  assert.equal(malformedStats.xp, 0);
  assert.deepEqual(malformedStats.completedLessons, ["stop-entry"]);
  assert.deepEqual(malformedStats.answers, { attempted: 2, correct: 2 });
  assert.deepEqual(malformedStats.signs.stop, { seen: 1, correct: 1, streak: 1, intervalDays: 0, lastSeen: null, nextReview: null });
});

test("correct answers schedule increasingly spaced reviews and mistakes come due again today", () => {
  let progress = recordAnswer(freshProgress(), "stop", true, "2026-12-17");
  assert.equal(progress.signs.stop.intervalDays, 1);
  assert.equal(progress.signs.stop.nextReview, "2026-12-18");
  progress = recordAnswer(progress, "stop", true, "2026-12-18");
  assert.equal(progress.signs.stop.intervalDays, 2);
  assert.equal(progress.signs.stop.nextReview, "2026-12-20");
  progress = recordAnswer(progress, "stop", false, "2026-12-20");
  assert.equal(progress.signs.stop.intervalDays, 0);
  assert.equal(progress.signs.stop.nextReview, "2026-12-20");
});

test("answers award XP and maintain per-sign and daily practice stats", () => {
  let progress = recordAnswer(freshProgress(), "stop", true, "2026-12-17");
  progress = recordAnswer(progress, "stop", false, "2026-12-17");
  assert.equal(progress.xp, 12);
  assert.equal(progress.answers.attempted, 2);
  assert.equal(progress.answers.correct, 1);
  assert.deepEqual(progress.signs.stop, { seen: 2, correct: 1, streak: 0, intervalDays: 0, lastSeen: "2026-12-17", nextReview: "2026-12-17" });
  assert.equal(progress.dailyAnswers, 2);
  progress = recordAnswer(progress, "stop", true, "2026-12-18");
  assert.equal(progress.dailyAnswers, 1);
  assert.equal(progress.dailyAnswersDate, "2026-12-18");
});

test("lesson completions track consecutive-day streaks and avoid repeat completion XP", () => {
  let progress = completeLesson(freshProgress(), "stop-entry", "2026-12-17");
  assert.equal(progress.streak, 1);
  assert.equal(progress.xp, 20);
  progress = completeLesson(progress, "speed-turns", "2026-12-18");
  assert.equal(progress.streak, 2);
  assert.equal(progress.longestStreak, 2);
  progress = completeLesson(progress, "stop-entry", "2026-12-18");
  assert.equal(progress.streak, 2);
  assert.equal(progress.xp, 40);
  progress = completeLesson(progress, "road-hazards", "2026-12-20");
  assert.equal(progress.streak, 1);
  assert.equal(progress.longestStreak, 2);
});
