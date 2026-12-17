import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS, SIGNS, signArtwork } from "../src/signs.js";
import { chooseHardExercises, chooseLessonQuestions, QUESTIONS_PER_LESSON } from "../src/review.js";
import { freshProgress, recordAnswer } from "../src/progress.js";

test("the course covers six lessons with an expanded sign set", () => {
  assert.equal(LESSONS.length, 6);
  assert.equal(SIGNS.length, 72);
  assert.equal(new Set(SIGNS.map((sign) => sign.id)).size, SIGNS.length);
  const expectedCounts = { "speed-turns": 10, "parking-priority": 10, "road-hazards": 14, "people-cycles": 12, "routes-services": 16, "stop-entry": 10 };
  for (const lesson of LESSONS) {
    assert.equal(SIGNS.filter((sign) => sign.lesson === lesson.id).length, expectedCounts[lesson.id], lesson.title);
  }
});

test("every sign uses a Wikipedia-linked Commons image and provides a UK comparison", () => {
  for (const sign of SIGNS) {
    assert.ok(sign.name && sign.japanese && sign.reading && sign.meaning, sign.id);
    assert.ok(sign.uk && sign.ukSign, sign.id);
    assert.match(sign.imageUrl, /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//, sign.id);
    assert.match(sign.imageSource, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, sign.id);
    assert.ok(sign.imageFilename, sign.id);
    const artwork = signArtwork(sign);
    assert.match(artwork, /<img\b/);
    assert.ok(artwork.includes(`src="${sign.imageUrl}"`), sign.id);
    assert.ok(artwork.includes(`alt="${sign.name} Japanese road sign"`), sign.id);
    assert.doesNotMatch(artwork, /undefined/);
  }
});

test("the added Japan-specific signs link to their matching Commons originals", () => {
  const expectedFiles = {
    "no-pedestrian-crossing": "Japan_road_sign_332.svg",
    "honk-horn": "Japan_road_sign_328.svg",
    "bicycle-one-way": "Japan_road_sign_326-2-A-L.svg",
    "bus-only-lane": "Japanese_road_sign_327-4.svg",
    "bus-priority-lane": "Japanese_road_sign_327-5.svg",
    "road-restriction-ahead": "Japanese_road_sign_409-A.svg",
    "falling-rocks": "Japan_road_sign_209-2.svg",
    "steep-ascent": "Japan_road_sign_212-3.svg",
    "snow-chains-required": "Japan_road_sign_310-3.svg",
    "supplement-100m": "Japan_road_sign_501_100m.svg",
    "supplement-except-sundays": "Japan_road_sign_502_exc_Sunday_and_Holiday.svg",
    "supplement-time-8-20": "Japan_road_sign_502_8-20.svg"
  };
  for (const [id, filename] of Object.entries(expectedFiles)) {
    assert.equal(SIGNS.find((sign) => sign.id === id)?.imageFilename, filename, id);
  }
  assert.equal(SIGNS.find((sign) => sign.id === "no-pedestrian-crossing")?.name, "No jaywalking");
  assert.ok(!SIGNS.some((sign) => sign.id.startsWith("moped-")));
});

test("lesson quizzes revisit known signs while introducing new signs", () => {
  const progress = SIGNS.filter((sign) => sign.lesson === "stop-entry").slice(0, 8)
    .reduce((state, sign) => recordAnswer(state, sign.id, true, "2026-12-17"), freshProgress());
  const questions = chooseLessonQuestions("speed-turns", SIGNS, progress, "2026-12-18");
  assert.equal(questions.length, QUESTIONS_PER_LESSON);
  assert.equal(new Set(questions.map((sign) => sign.id)).size, QUESTIONS_PER_LESSON);
  assert.equal(questions.filter((sign) => sign.lesson === "stop-entry").length, 1);
  assert.equal(questions.filter((sign) => sign.lesson === "speed-turns" && !progress.signs[sign.id]).length, 7);
});

test("overdue signs are selected for review ahead of later-scheduled signs", () => {
  let progress = freshProgress();
  for (const sign of SIGNS.filter((item) => item.lesson === "stop-entry").slice(0, 8)) {
    progress = recordAnswer(progress, sign.id, true, "2026-12-17");
  }
  progress.signs.stop["nextReview"] = "2026-12-17";
  progress.signs["no-entry"].nextReview = "2026-12-25";
  const questions = chooseLessonQuestions("speed-turns", SIGNS, progress, "2026-12-18");
  assert.ok(questions.some((sign) => sign.id === "stop"));
});

test("hard exercises prioritize signs missed in earlier lessons and exclude the current lesson", () => {
  let progress = freshProgress();
  progress = recordAnswer(progress, "no-entry", false, "2026-12-17");
  progress = recordAnswer(progress, "max-speed", false, "2026-12-17");
  for (const sign of SIGNS.filter((item) => item.lesson === "stop-entry" && ["no-trucks", "no-buses", "no-motorcycles"].includes(item.id))) {
    progress = recordAnswer(progress, sign.id, false, "2026-12-17");
  }
  progress = recordAnswer(progress, "stop", true, "2026-12-17");
  progress = recordAnswer(progress, "stop", true, "2026-12-18");

  const hardExercises = chooseHardExercises("speed-turns", SIGNS, progress);
  assert.equal(hardExercises.length, 3);
  assert.ok(hardExercises.some((sign) => sign.id === "no-entry"));
  assert.ok(hardExercises.every((sign) => sign.lesson !== "speed-turns"));
  assert.ok(!hardExercises.some((sign) => sign.id === "max-speed"));
});
