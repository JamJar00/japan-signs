import { LESSONS, SIGNS, signArtwork } from "./signs.js";
import { completeLesson, loadProgress, recordAnswer, saveProgress } from "./progress.js";
import { chooseHardExercises, chooseLessonQuestions, QUESTIONS_PER_LESSON } from "./review.js";

const root = document.querySelector("#view-root");
const dialogRoot = document.querySelector("#dialog-root");
const notice = document.querySelector("#storage-notice");
const mobileMenuToggle = document.querySelector("#mobile-menu-toggle");
const navBackdrop = document.querySelector("#nav-backdrop");
let browserStorage = null;
try {
  browserStorage = window.localStorage;
} catch {
  browserStorage = null;
}
let progress = loadProgress(browserStorage);
let activeView = "home";
let session = null;
let sessionQuestion = null;

const questionMark = (sign) => progress.signs[sign.id]?.seen ?? 0;
const percentCorrect = () => progress.answers.attempted
  ? Math.round((progress.answers.correct / progress.answers.attempted) * 100)
  : 0;

function persist() {
  try {
    saveProgress(browserStorage, progress);
    notice.hidden = true;
  } catch {
    notice.hidden = false;
    notice.textContent = "Progress could not be saved in this browser. Check your storage or privacy settings.";
  }
  updateHeader();
}

function updateHeader() {
  document.querySelector("#streak-value").textContent = progress.streak;
  document.querySelector("#xp-value").textContent = progress.xp;
}

function setView(view) {
  setMobileMenu(false);
  activeView = view;
  document.querySelectorAll("[data-view]").forEach((link) => {
    link.classList.toggle("active", link.dataset.view === view);
  });
  if (view === "signs") renderLibrary();
  else if (view === "progress") renderProgress();
  else renderHome();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
  const completed = progress.completedLessons.length;
  const nextLesson = LESSONS.find((lesson) => !progress.completedLessons.includes(lesson.id)) ?? LESSONS[0];
  const recent = [...SIGNS]
    .filter((sign) => questionMark(sign) > 0)
    .sort((a, b) => (progress.signs[b.id]?.seen ?? 0) - (progress.signs[a.id]?.seen ?? 0))
    .slice(0, 3);
  root.innerHTML = `
    <section class="welcome-row">
      <div>
        <p class="eyebrow">YOUR JAPAN ROAD TRIP STARTS HERE</p>
        <h1>Read the road.<br><span>Find your way.</span></h1>
        <p class="welcome-copy">Learn Japan’s road signs, one tiny lesson at a time.<br>UK comparisons included. No driving test required.</p>
      </div>
      <div class="welcome-sticker" aria-hidden="true"><span class="sticker-sun">✳</span><span class="sticker-mountain">▰</span><span class="sticker-torii">⛩</span><span class="sticker-label">日本へ<br>いこう!</span></div>
    </section>
    <div class="dashboard-grid">
      <section class="learning-column" aria-label="Your lessons">
        <div class="continue-card">
          <div class="continue-text">
            <div class="eyebrow light-eyebrow">${completed ? `LESSON ${completed + 1} · ${LESSONS.length} UNITS` : "YOUR FIRST LESSON"}</div>
            <h2>${completed === LESSONS.length ? "Keep your road smarts sharp" : `Ready for ${nextLesson.title.toLowerCase()}?`}</h2>
            <p>${completed === LESSONS.length ? "All signs unlocked. Keep practising and grow your streak." : nextLesson.subtitle}</p>
            <button class="button button-white" data-start-lesson="${nextLesson.id}">${completed === LESSONS.length ? "Practice again" : "Start learning"} <span aria-hidden="true">→</span></button>
          </div>
          <div class="continue-art" aria-hidden="true"><div class="road-swoop"></div><div class="road-sign">止</div><div class="road-sun">☀</div></div>
        </div>
        <div class="section-heading">
          <div><p class="eyebrow">THE LEARNING PATH</p><h2>Choose your next sign</h2></div>
          <span class="unit-count">${completed}/${LESSONS.length} complete</span>
        </div>
        <div class="lesson-list">${LESSONS.map((lesson, index) => {
          const isComplete = progress.completedLessons.includes(lesson.id);
          const isNext = lesson.id === nextLesson.id;
          const known = SIGNS.filter((sign) => sign.lesson === lesson.id && questionMark(sign) > 0).length;
          return `<article class="lesson-row">
            <button class="lesson-node ${lesson.color} ${isComplete ? "completed" : ""} ${isNext ? "is-next" : ""}" data-start-lesson="${lesson.id}" aria-label="${isComplete ? "Review" : "Start"} ${lesson.title}"><span>${isComplete ? "✓" : lesson.emoji}</span></button>
            <button class="lesson-copy" data-start-lesson="${lesson.id}">
              <span class="lesson-heading">${lesson.title} ${isComplete ? '<span class="done-label">Complete</span>' : ""}</span>
              <span class="lesson-meta">${known} of ${SIGNS.filter((sign) => sign.lesson === lesson.id).length} signs met · ${QUESTIONS_PER_LESSON} questions · spaced review</span>
            </button>
            <span class="lesson-chevron" aria-hidden="true">›</span>
          </article>`;
        }).join("")}</div>
      </section>
      <aside class="right-column">
        <section class="streak-card">
          <div class="card-title-row"><span class="section-icon fire-icon">🔥</span><span class="streak-tag">DAILY STREAK</span></div>
          <div class="streak-number">${progress.streak}<span> days</span></div>
          <p>${progress.streak ? "A little practice keeps the road familiar." : "Finish a lesson today to start your streak."}</p>
          <div class="week-strip">${weekDays()}</div>
        </section>
        <section class="goal-card">
          <div class="card-title-row"><span class="section-icon goal-icon">✦</span><strong>Today's progress</strong></div>
          <div class="goal-progress">          <div class="goal-ring" style="--progress:${Math.min(100, progress.dailyAnswers * 10)}%"><span>${Math.min(10, progress.dailyAnswers)}<small>/10</small></span></div><div><strong>${Math.min(10, progress.dailyAnswers)} of 10 questions</strong><span>Quick practice adds up.</span></div></div>
        </section>
        <section class="recent-card">
          <div class="card-title-row"><span class="section-icon learn-icon">↗</span><strong>Recently spotted</strong></div>
          ${recent.length ? `<div class="recent-signs">${recent.map((sign) => `<button class="recent-sign" data-sign-detail="${sign.id}">${signArtwork(sign, true)}<span>${sign.name}</span></button>`).join("")}</div>` : `<p class="empty-note">Your sign collection will appear here as you learn.</p>`}
          <button class="text-button" data-navigate="signs">Explore all ${SIGNS.length} signs <span>→</span></button>
        </section>
      </aside>
    </div>`;
  bindViewActions();
}

function weekDays() {
  const today = new Date();
  const dayIndex = (today.getDay() + 6) % 7;
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  return labels.map((label, index) => `<span class="week-day ${index === dayIndex ? "today" : ""} ${index < dayIndex && progress.streak > dayIndex - index ? "streak-day" : ""}"><i>${index < dayIndex && progress.streak > dayIndex - index ? "✓" : label}</i></span>`).join("");
}

function renderLibrary() {
  root.innerHTML = `<section class="page-heading"><div><p class="eyebrow">THE SIGN LIBRARY</p><h1>Signs to know <span>by heart.</span></h1><p class="page-subtitle">A pocket guide to ${SIGNS.length} common Japanese road signs, with the closest UK comparison.</p></div><div class="library-count"><strong>${SIGNS.length}</strong><span>signs</span></div></section>
    <div class="filter-row"><label class="search-wrap"><span aria-hidden="true">⌕</span><input id="sign-search" type="search" placeholder="Search signs or Japanese…" autocomplete="off"></label><label class="select-wrap"><span class="sr-only">Filter by lesson</span><select id="lesson-filter"><option value="all">All topics</option>${LESSONS.map((lesson) => `<option value="${lesson.id}">${lesson.title}</option>`).join("")}</select></label></div>
    <div id="sign-grid" class="sign-grid">${signCards(SIGNS)}</div>
    <p class="source-note">Sign images are from <a href="https://en.wikipedia.org/wiki/Road_signs_in_Japan" target="_blank" rel="noreferrer">Wikipedia’s overview of Japanese road signs</a> and Wikimedia Commons. Open a sign to see its file page, creator and license. Always follow local signs and regulations.</p>`;
  const search = document.querySelector("#sign-search");
  const filter = document.querySelector("#lesson-filter");
  const update = () => {
    const query = search.value.trim().toLocaleLowerCase();
    const results = SIGNS.filter((sign) => (filter.value === "all" || sign.lesson === filter.value)
      && `${sign.name} ${sign.japanese} ${sign.reading} ${sign.meaning}`.toLocaleLowerCase().includes(query));
    document.querySelector("#sign-grid").innerHTML = signCards(results);
    bindViewActions();
  };
  search.addEventListener("input", update);
  filter.addEventListener("change", update);
  bindViewActions();
}

function signCards(signs) {
  if (!signs.length) return `<div class="no-results">No signs match that search. Try another word.</div>`;
  return signs.map((sign) => {
    const attempts = progress.signs[sign.id];
    return `<button class="sign-card${sign.type === "supplementary" ? " sign-card-supplementary" : ""}" data-sign-detail="${sign.id}" aria-label="Learn about ${sign.name}">
      <span class="sign-art-wrap">${signArtwork(sign)}<span class="sign-mastery">${attempts ? `${attempts.correct}/${attempts.seen}` : "NEW"}</span></span>
      <span class="sign-card-body"><span class="sign-title">${sign.name}</span><span class="sign-japanese">${sign.japanese} <i>${sign.reading}</i></span><span class="sign-lesson">${lessonFor(sign.lesson).title}</span></span><span class="card-arrow">↗</span>
    </button>`;
  }).join("");
}

function renderProgress() {
  const accuracy = percentCorrect();
  const learned = SIGNS.filter((sign) => questionMark(sign) > 0).length;
  const signRows = SIGNS.filter((sign) => questionMark(sign) > 0).sort((a, b) => questionMark(b) - questionMark(a));
  root.innerHTML = `<section class="page-heading"><div><p class="eyebrow">YOUR ROAD SO FAR</p><h1>Look how far <span>you’ve come.</span></h1><p class="page-subtitle">Your learning stats are saved privately on this browser.</p></div><div class="progress-award">道<span>MY JOURNEY</span></div></section>
    <div class="stats-grid">
      <article class="stat-card stat-card-xp"><span class="stat-symbol">✦</span><span class="stat-value">${progress.xp}</span><span class="stat-name">total XP</span></article>
      <article class="stat-card stat-card-streak"><span class="stat-symbol">🔥</span><span class="stat-value">${progress.streak}</span><span class="stat-name">day streak</span></article>
      <article class="stat-card stat-card-correct"><span class="stat-symbol">✓</span><span class="stat-value">${accuracy}%</span><span class="stat-name">answer accuracy</span></article>
      <article class="stat-card stat-card-signs"><span class="stat-symbol">▦</span><span class="stat-value">${learned}<small>/${SIGNS.length}</small></span><span class="stat-name">signs practised</span></article>
    </div>
    <div class="progress-content">
      <section class="progress-panel"><div class="section-heading"><div><p class="eyebrow">UNIT CHECKLIST</p><h2>Your learning path</h2></div><span class="unit-count">${progress.completedLessons.length}/${LESSONS.length}</span></div>
        <div class="unit-progress-list">${LESSONS.map((lesson) => `<div class="unit-progress-row"><span class="unit-dot ${lesson.color}">${progress.completedLessons.includes(lesson.id) ? "✓" : lesson.emoji}</span><div class="unit-progress-copy"><strong>${lesson.title}</strong><span>${SIGNS.filter((sign) => sign.lesson === lesson.id && questionMark(sign) > 0).length} of ${SIGNS.filter((sign) => sign.lesson === lesson.id).length} signs practised</span></div><span class="${progress.completedLessons.includes(lesson.id) ? "complete-check" : "incomplete-check"}">${progress.completedLessons.includes(lesson.id) ? "Complete" : "In progress"}</span></div>`).join("")}</div>
      </section>
      <section class="progress-panel"><div class="section-heading"><div><p class="eyebrow">YOUR FLASHCARDS</p><h2>Signs you’ve met</h2></div><span class="unit-count">${learned} signs</span></div>
        ${signRows.length ? `<div class="mastery-list">${signRows.slice(0, 10).map((sign) => { const stats = progress.signs[sign.id]; const ratio = stats.seen ? Math.round(stats.correct / stats.seen * 100) : 0; return `<div class="mastery-row">${signArtwork(sign, true)}<div class="mastery-copy"><strong>${sign.name}</strong><div class="mastery-track"><span style="width:${ratio}%"></span></div></div><span class="mastery-score">${ratio}%</span></div>`; }).join("")}</div>` : `<p class="empty-note">Complete a quiz to see your sign-by-sign practice here.</p>`}
      </section>
    </div>
    <div class="progress-footer"><span>🔥</span> Your longest streak: <strong>${progress.longestStreak} ${progress.longestStreak === 1 ? "day" : "days"}</strong><span class="footer-divider">·</span><span>${progress.answers.attempted} questions answered</span><button class="reset-button" id="reset-progress">Reset progress</button></div>`;
  document.querySelector("#reset-progress").addEventListener("click", confirmReset);
  bindViewActions();
}

function startLesson(lessonId) {
  const lesson = lessonFor(lessonId);
  const signs = chooseLessonQuestions(lesson.id, SIGNS, progress);
  session = { lesson, signs, baseSigns: signs, index: 0, answered: false, correct: 0, phase: "lesson", missedSigns: [], hardSigns: [], xpAtStart: progress.xp };
  renderQuestion();
}

function renderQuestion() {
  const sign = session.signs[session.index];
  sessionQuestion = sign;
  session.answered = false;
  const questionCount = session.signs.length;
  const options = createOptions(sign);
  const roundLabel = session.phase === "mistakes" ? "MISTAKE REVIEW" : session.phase === "hard" ? "HARD EXERCISE" : progress.signs[sign.id]?.seen ? "SPACED REVIEW" : "NEW SIGN";
  dialogRoot.innerHTML = `<div class="quiz-backdrop"><section class="quiz-dialog" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
    <header class="quiz-header"><button class="icon-button" id="close-quiz" aria-label="Exit lesson">×</button><div class="quiz-progress"><div class="quiz-progress-track"><span style="width:${session.index / questionCount * 100}%"></span></div><span>${session.index + 1}<small> / ${questionCount}</small></span></div><span class="quiz-xp">+10 XP</span></header>
    <div class="quiz-content"><p class="eyebrow">${escapeHtml(session.lesson.title.toUpperCase())} · ${roundLabel} · QUESTION ${session.index + 1}</p>
      <h2 id="quiz-title">What does this sign mean?</h2>
      <p class="quiz-japanese">${sign.japanese} <i>${sign.reading}</i></p>
      <div class="quiz-sign">${signArtwork(sign)}</div>
      <div class="answer-options">${options.map((option, index) => `<button class="answer-option" data-answer="${escapeHtml(option.id)}"><span class="option-key">${String.fromCharCode(65 + index)}</span>${option.name}</button>`).join("")}</div>
      <div id="answer-feedback" class="answer-feedback" aria-live="polite"></div>
      <button id="quiz-continue" class="button button-primary quiz-continue" disabled>${session.index === questionCount - 1 ? lastQuestionLabel() : "Check answer"}</button>
    </div></section></div>`;
  document.querySelector("#close-quiz").addEventListener("click", closeQuiz);
  document.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => submitAnswer(button.dataset.answer)));
  document.querySelector("#quiz-continue").addEventListener("click", continueQuiz);
}

function createOptions(correct) {
  const distractors = shuffle(SIGNS.filter((sign) => sign.id !== correct.id && sign.name !== correct.name)).slice(0, 3);
  return shuffle([correct, ...distractors]);
}

function submitAnswer(answerId) {
  if (session.answered) return;
  session.answered = true;
  const sign = sessionQuestion;
  const isCorrect = answerId === sign.id;
  if (isCorrect && session.phase === "lesson") session.correct += 1;
  if (!isCorrect && session.phase === "lesson") session.missedSigns.push(sign);
  progress = recordAnswer(progress, sign.id, isCorrect);
  persist();
  document.querySelectorAll("[data-answer]").forEach((button) => {
    button.disabled = true;
    if (button.dataset.answer === sign.id) button.classList.add("answer-correct");
    else if (button.dataset.answer === answerId) button.classList.add("answer-wrong");
  });
  const feedback = document.querySelector("#answer-feedback");
  feedback.className = `answer-feedback visible ${isCorrect ? "feedback-correct" : "feedback-wrong"}`;
  feedback.innerHTML = `<strong>${isCorrect ? "That’s right! Nice spot." : `Not quite — it means “${escapeHtml(sign.name)}.”`}</strong><span>${escapeHtml(sign.uk)}</span>`;
  const continueButton = document.querySelector("#quiz-continue");
  continueButton.disabled = false;
  continueButton.textContent = session.index === session.signs.length - 1 ? lastQuestionLabel() : "Continue";
}

function continueQuiz() {
  if (!session.answered) return;
  if (session.index < session.signs.length - 1) {
    session.index += 1;
    renderQuestion();
    return;
  }
  if (session.phase === "lesson" && session.missedSigns.length) {
    renderRoundIntro("mistakes");
  } else if (session.phase === "lesson" || session.phase === "mistakes") {
    showHardExercisesOrComplete();
  } else {
    finishLessonSession();
  }
}

function renderRoundIntro(kind) {
  const isMistakeReview = kind === "mistakes";
  const signs = isMistakeReview ? session.missedSigns : session.hardSigns;
  const title = isMistakeReview ? "Mistake review" : "Hard exercises";
  const eyebrow = isMistakeReview ? "REVISIT THE SIGNS YOU MISSED" : "OPTIONAL HARD EXERCISES";
  const description = isMistakeReview
    ? "Before you finish, take another look at each sign you got wrong. You’ll get a fresh question for every one."
    : "A few signs from earlier lessons have been tricky. Give them another try, or finish this lesson for now.";
  dialogRoot.innerHTML = `<div class="quiz-backdrop"><section class="quiz-dialog review-intro-dialog" role="dialog" aria-modal="true" aria-labelledby="review-intro-title">
    <button class="icon-button completion-close" id="close-quiz" aria-label="Exit lesson">×</button><div class="review-intro-icon">${isMistakeReview ? "↻" : "!"}</div>
    <p class="eyebrow">${eyebrow}</p><h2 id="review-intro-title">${title}</h2><p class="review-intro-copy">${description}</p>
    <div class="review-sign-list">${signs.map((sign) => `<div class="review-sign">${signArtwork(sign, true)}<span>${escapeHtml(sign.name)}</span></div>`).join("")}</div>
    <button class="button button-primary completion-button" id="start-review">${isMistakeReview ? "Review my mistakes" : "Start hard exercises"} <span>→</span></button>
    ${isMistakeReview ? "" : '<button class="text-button review-skip" id="skip-review">Finish lesson</button>'}
  </section></div>`;
  document.querySelector("#close-quiz").addEventListener("click", closeQuiz);
  document.querySelector("#start-review").addEventListener("click", () => {
    session.phase = isMistakeReview ? "mistakes" : "hard";
    session.signs = signs;
    session.index = 0;
    renderQuestion();
  });
  document.querySelector("#skip-review")?.addEventListener("click", finishLessonSession);
}

function showHardExercisesOrComplete() {
  session.hardSigns = chooseHardExercises(session.lesson.id, SIGNS, progress);
  if (session.hardSigns.length) renderRoundIntro("hard");
  else finishLessonSession();
}

function finishLessonSession() {
  progress = completeLesson(progress, session.lesson.id);
  persist();
  renderLessonComplete();
}

function renderLessonComplete() {
  const percent = Math.round(session.correct / session.baseSigns.length * 100);
  const xpEarned = progress.xp - session.xpAtStart;
  dialogRoot.innerHTML = `<div class="quiz-backdrop"><section class="quiz-dialog completion-dialog" role="dialog" aria-modal="true" aria-labelledby="complete-title">
    <button class="icon-button completion-close" id="close-complete" aria-label="Close">×</button><div class="completion-confetti" aria-hidden="true">✦　✳　✧</div>
    <div class="completion-badge">道</div><p class="eyebrow">LESSON COMPLETE</p><h2 id="complete-title">Road signs? You’re<br><span>on the right track.</span></h2>
    <p class="completion-copy">You finished <strong>${escapeHtml(session.lesson.title)}</strong>. ${session.correct} out of ${session.baseSigns.length} lesson answers correct.</p>
    <div class="completion-stats"><div><strong>+${xpEarned}</strong><span>XP earned</span></div><div><strong>${percent}%</strong><span>this lesson</span></div><div><strong>🔥 ${progress.streak}</strong><span>day streak</span></div></div>
    <button class="button button-primary completion-button" id="complete-done">Keep learning <span>→</span></button></section></div>`;
  document.querySelector("#close-complete").addEventListener("click", () => finishLesson(false));
  document.querySelector("#complete-done").addEventListener("click", () => finishLesson(true));
}

function finishLesson(next) {
  dialogRoot.innerHTML = "";
  session = null;
  if (!next) return;
  const nextLesson = LESSONS.find((lesson) => !progress.completedLessons.includes(lesson.id));
  if (nextLesson) startLesson(nextLesson.id);
  else setView("home");
}

function closeQuiz() {
  dialogRoot.innerHTML = "";
  session = null;
}

function showSignDetail(signId) {
  const sign = SIGNS.find((item) => item.id === signId);
  if (!sign) return;
  dialogRoot.innerHTML = `<div class="quiz-backdrop detail-backdrop"><section class="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <button class="icon-button detail-close" id="close-detail" aria-label="Close">×</button>
    <div class="detail-art">${signArtwork(sign)}</div><div class="detail-copy"><p class="eyebrow">${escapeHtml(lessonFor(sign.lesson).title.toUpperCase())}</p><h2 id="detail-title">${escapeHtml(sign.name)}</h2>
    <p class="detail-japanese">${escapeHtml(sign.japanese)} <i>${escapeHtml(sign.reading)}</i></p><p>${escapeHtml(sign.meaning)}</p>
    <div class="uk-comparison"><span class="uk-flag">UK</span><div><strong>British equivalent</strong><p>${escapeHtml(sign.uk)}</p><span>${escapeHtml(sign.ukSign)}</span></div></div>
    <a class="image-source" href="${sign.imageSource}" target="_blank" rel="noreferrer">Image: ${escapeHtml(sign.imageFilename)} · Wikimedia Commons ↗</a>
    <button class="button button-primary detail-practice" id="practice-sign">Practise this sign</button></div>
  </section></div>`;
  document.querySelector("#close-detail").addEventListener("click", closeQuiz);
  document.querySelector("#practice-sign").addEventListener("click", () => {
    dialogRoot.innerHTML = "";
    const signs = [sign, ...shuffle(SIGNS.filter((entry) => entry.id !== sign.id && entry.lesson === sign.lesson)).slice(0, 4)];
    session = { lesson: lessonFor(sign.lesson), signs, baseSigns: signs, index: 0, answered: false, correct: 0, phase: "lesson", missedSigns: [], hardSigns: [], xpAtStart: progress.xp };
    renderQuestion();
  });
}

function bindViewActions() {
  document.querySelectorAll("[data-start-lesson]").forEach((button) => button.addEventListener("click", () => startLesson(button.dataset.startLesson)));
  document.querySelectorAll("[data-navigate]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.navigate)));
  document.querySelectorAll("[data-sign-detail]").forEach((button) => button.addEventListener("click", () => showSignDetail(button.dataset.signDetail)));
}

function confirmReset() {
  dialogRoot.innerHTML = `<div class="quiz-backdrop"><section class="reset-dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><div class="reset-icon">↻</div><h2 id="reset-title">Start fresh?</h2><p>This will erase your lessons, streak, and stats from this browser.</p><div class="reset-actions"><button class="button button-quiet" id="cancel-reset">Keep my progress</button><button class="button button-danger" id="confirm-reset">Reset everything</button></div></section></div>`;
  document.querySelector("#cancel-reset").addEventListener("click", closeQuiz);
  document.querySelector("#confirm-reset").addEventListener("click", () => {
    progress = loadProgress({ getItem: () => null });
    persist();
    dialogRoot.innerHTML = "";
    setView("progress");
  });
}

function lessonFor(id) {
  return LESSONS.find((lesson) => lesson.id === id);
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function lastQuestionLabel() {
  if (session.phase === "mistakes") return "Finish mistake review";
  if (session.phase === "hard") return "Finish hard exercises";
  return "Finish lesson";
}

function setMobileMenu(open) {
  document.querySelector("#main-navigation").classList.toggle("mobile-open", open);
  mobileMenuToggle.setAttribute("aria-expanded", String(open));
  mobileMenuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  navBackdrop.hidden = !open;
  document.body.classList.toggle("menu-open", open);
}

document.querySelectorAll("[data-view]").forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  setView(link.dataset.view);
}));
mobileMenuToggle.addEventListener("click", () => setMobileMenu(mobileMenuToggle.getAttribute("aria-expanded") !== "true"));
navBackdrop.addEventListener("click", () => setMobileMenu(false));
document.querySelector("#profile-button").addEventListener("click", () => setView("progress"));
window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (dialogRoot.innerHTML) closeQuiz();
  else setMobileMenu(false);
});
updateHeader();
renderHome();
