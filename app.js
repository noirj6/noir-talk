'use strict';
/* NOIR Talk — house two of the NOIR family.
   Short Spanish lessons: vocabulary, translation and sentence building.
   Progress is stored locally in this browser only (localStorage). */

const STORAGE_KEY = 'noir-talk-v1';
const XP_PER_CORRECT = 10;
const LEVELS = [
  { xp: 0, rank: 'Newcomer' },
  { xp: 200, rank: 'Word Hunter' },
  { xp: 500, rank: 'Phrase Walker' },
  { xp: 900, rank: 'Sentence Builder' },
  { xp: 1400, rank: 'Fluent Shadow' },
  { xp: 2100, rank: 'NOIR Scholar' },
];

const SPANISH_UNITS = [
  {
    id: 'u1', title: 'Greetings & Basics', goal: 'Say hello like a local',
    desc: 'The words you need in the first minute of every conversation.',
    lessons: [
      { id: 'u1l1', title: 'Saying hello', sub: 'Greetings and polite words',
        words: [
          ['hola', 'hello'], ['gracias', 'thank you'], ['por favor', 'please'],
          ['buenos días', 'good morning'], ['buenas tardes', 'good afternoon'], ['adiós', 'goodbye'],
        ] },
      { id: 'u1l2', title: 'Asking & answering', sub: 'Questions and short replies',
        words: [
          ['sí', 'yes'], ['no', 'no'], ['perdón', 'excuse me'], ['claro', 'of course'],
          ['¿cómo estás?', 'how are you?'], ['muy bien', 'very well'],
        ] },
      { id: 'u1l3', title: 'Names & introductions', sub: 'Introduce yourself',
        words: [
          ['me llamo…', 'my name is…'], ['¿cuál es tu nombre?', 'what is your name?'],
          ['encantado', 'pleased to meet you'], ['bienvenido', 'welcome'],
          ['hasta luego', 'see you later'], ['buenas noches', 'good night'],
        ] },
    ],
  },
  {
    id: 'u2', title: 'Everyday Words', goal: 'Food, water and the little things',
    desc: 'The vocabulary of daily life — at the table, in the city, at home.',
    lessons: [
      { id: 'u2l1', title: 'Food & drink', sub: 'At the table',
        words: [
          ['el agua', 'water'], ['el pan', 'bread'], ['el café', 'coffee'],
          ['la comida', 'food'], ['la cena', 'dinner'], ['delicioso', 'delicious'],
        ] },
      { id: 'u2l2', title: 'Home & things', sub: 'Around the house',
        words: [
          ['la casa', 'house'], ['la puerta', 'door'], ['la mesa', 'table'],
          ['el libro', 'book'], ['la llave', 'key'], ['la luz', 'light'],
        ] },
      { id: 'u2l3', title: 'People', sub: 'Family and friends',
        words: [
          ['el amigo', 'friend (m)'], ['la amiga', 'friend (f)'], ['la familia', 'family'],
          ['el hermano', 'brother'], ['la hermana', 'sister'], ['el niño', 'boy'],
        ] },
    ],
  },
  {
    id: 'u3', title: 'Numbers, Time & Place', goal: 'Count, plan and find your way',
    desc: 'Numbers, days and directions — practical words for real days.',
    lessons: [
      { id: 'u3l1', title: 'First numbers', sub: 'Count out loud',
        words: [
          ['uno', 'one'], ['dos', 'two'], ['tres', 'three'],
          ['cuatro', 'four'], ['cinco', 'five'], ['diez', 'ten'],
        ] },
      { id: 'u3l2', title: 'Days & time', sub: 'Today, tomorrow, always',
        words: [
          ['hoy', 'today'], ['mañana', 'tomorrow'], ['ayer', 'yesterday'],
          ['ahora', 'now'], ['siempre', 'always'], ['nunca', 'never'],
        ] },
      { id: 'u3l3', title: 'Where things are', sub: 'Here, there and near',
        words: [
          ['aquí', 'here'], ['allí', 'there'], ['cerca', 'near'],
          ['lejos', 'far'], ['izquierda', 'left'], ['derecha', 'right'],
        ] },
    ],
  },
  {
    id: 'u4', title: 'Sentences in the Wild', goal: 'Build real sentences',
    desc: 'Put the words together. Short sentences you can use out loud.',
    lessons: [
      { id: 'u4l1', title: 'I want & I need', sub: 'Get what you need',
        words: [
          ['quiero agua', 'I want water'], ['necesito ayuda', 'I need help'],
          ['busco la puerta', 'I am looking for the door'], ['tengo hambre', 'I am hungry'],
          ['tengo sed', 'I am thirsty'], ['quiero café', 'I want coffee'],
        ],
        builds: [
          { es: ['quiero', 'agua'], en: 'I want water.' },
          { es: ['necesito', 'ayuda'], en: 'I need help.' },
          { es: ['tengo', 'hambre'], en: 'I am hungry.' },
        ] },
      { id: 'u4l2', title: 'Where is…?', sub: 'Ask your way',
        words: [
          ['¿dónde está…?', 'where is…?'], ['¿dónde está la casa?', 'where is the house?'],
          ['está cerca', 'it is near'], ['está lejos', 'it is far'],
          ['a la izquierda', 'to the left'], ['a la derecha', 'to the right'],
        ],
        builds: [
          { es: ['¿dónde', 'está', 'la', 'casa?'], en: 'Where is the house?' },
          { es: ['la', 'casa', 'está', 'cerca'], en: 'The house is near.' },
        ] },
      { id: 'u4l3', title: 'My day, my words', sub: 'Talk about your day',
        words: [
          ['hoy quiero aprender', 'today I want to learn'], ['me gusta el café', 'I like coffee'],
          ['mañana es otro día', 'tomorrow is another day'], ['aprender es divertido', 'learning is fun'],
          ['practico cada día', 'I practice every day'], ['ya casi lo tengo', 'I almost have it'],
        ],
        builds: [
          { es: ['hoy', 'quiero', 'aprender'], en: 'Today I want to learn.' },
          { es: ['practico', 'cada', 'día'], en: 'I practice every day.' },
          { es: ['me', 'gusta', 'el', 'café'], en: 'I like coffee.' },
        ] },
    ],
  },
  {
    id: 'u5', title: 'Boss Level', goal: 'Everything together',
    desc: 'A final round through greetings, food, numbers and sentences.',
    lessons: [
      { id: 'u5l1', title: 'The grand mix', sub: 'Best of everything',
        words: [
          ['buenos días, amigo', 'good morning, friend'], ['la comida está deliciosa', 'the food is delicious'],
          ['gracias por todo', 'thank you for everything'], ['nos vemos mañana', 'see you tomorrow'],
          ['la práctica hace al maestro', 'practice makes perfect'], ['bienvenido a casa', 'welcome home'],
        ],
        builds: [
          { es: ['nos', 'vemos', 'mañana'], en: 'See you tomorrow.' },
          { es: ['gracias', 'por', 'todo'], en: 'Thank you for everything.' },
        ] },
      { id: 'u5l2', title: 'Championship', sub: 'The last lesson',
        words: [
          ['lo logré', 'I did it'], ['estoy listo', 'I am ready'],
          ['nunca te rindas', 'never give up'], ['cada día mejor', 'better every day'],
          ['hablo español', 'I speak Spanish'], ['bien hecho', 'well done'],
        ],
        builds: [
          { es: ['nunca', 'te', 'rindas'], en: 'Never give up.' },
          { es: ['hablo', 'español'], en: 'I speak Spanish.' },
        ] },
      { id: 'u5l3', title: 'Graduation', sub: 'Prove it',
        words: [
          ['felicidades', 'congratulations'], ['eres increíble', 'you are amazing'],
          ['esto es solo el principio', 'this is only the beginning'],
          ['sigue así', 'keep it up'], ['orgullo', 'pride'], ['victoria', 'victory'],
        ],
        builds: [
          { es: ['esto', 'es', 'solo', 'el', 'principio'], en: 'This is only the beginning.' },
        ] },
    ],
  },
];

const COURSES = [
  { code: 'es', name: 'Spanish', native: 'Español', speech: 'es-ES', units: SPANISH_UNITS },
  ...(globalThis.NOIR_EXTRA_FRJA || []),
  ...(globalThis.NOIR_EXTRA_KOARZH || []),
];
const SPEECH_CODES = { es: 'es-ES', fr: 'fr-FR', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA', zh: 'zh-CN' };
let currentCourse = COURSES[0];
let UNITS = [], ALL_LESSONS = [], ALL_WORDS = [], TOTAL_LESSONS = 0;
function setCourse(code) {
  currentCourse = COURSES.find((c) => c.code === code) || COURSES[0];
  UNITS = currentCourse.units;
  ALL_LESSONS = [];
  ALL_WORDS = [];
  UNITS.forEach((u) => u.lessons.forEach((l) => {
    ALL_LESSONS.push({ ...l, unitId: u.id, unitTitle: u.title });
    l.words.forEach(([es, en]) => ALL_WORDS.push({ es, en, unit: u.title, lessonId: l.id }));
  }));
  TOTAL_LESSONS = ALL_LESSONS.length;
}

/* ---------- State ---------- */
function todayKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function defaultState() {
  return {
    course: 'es',
    showPronunciation: true,
    startedAt: todayKey(),
    spokenSeconds: 0,
    recallCount: 0,
    shadowDays: {},
    xp: 0,
    stars: {},          // lessonId -> 1..3
    attempts: {},       // lessonId -> { correct, total }
    dailyGoal: 50,
    dailyXp: {},        // date -> xp earned
    activeDays: {},     // date -> true (a lesson finished that day)
    bestStreak: 0,
    lastDay: null,
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch { return defaultState(); }
}
let state = loadState();
if (!state.startedAt) state.startedAt = todayKey();
setCourse(state.course);
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

/* ---------- Progress helpers ---------- */
function levelFor(xp) {
  let idx = 0;
  LEVELS.forEach((lv, i) => { if (xp >= lv.xp) idx = i; });
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const span = next ? next.xp - cur.xp : 0;
  const pct = next ? Math.min(100, Math.round(((xp - cur.xp) / span) * 100)) : 100;
  return { idx, level: idx + 1, rank: cur.rank, next, pct, into: xp - cur.xp, needed: next ? next.xp - xp : 0 };
}
function currentStreak() {
  return window.NoirRhythm.currentStreak(state.activeDays, todayKey());
}
function trainingForToday() {
  return window.NoirRhythm.trainingToday(ALL_LESSONS, state.activeDays, state.startedAt, todayKey())
    || ALL_LESSONS.find((l) => l.id === firstUnfinishedLessonId()) || ALL_LESSONS[0];
}
function earnedToday() { return state.dailyXp[todayKey(0)] || 0; }
function firstUnfinishedLessonId() {
  const found = ALL_LESSONS.find((l) => !state.stars[l.id]);
  return found ? found.id : ALL_LESSONS[ALL_LESSONS.length - 1].id;
}
function learnedWordCount() {
  const ids = new Set(Object.keys(state.stars));
  return ALL_WORDS.filter((w) => ids.has(w.lessonId)).length;
}
function accuracy() {
  let c = 0, t = 0;
  Object.values(state.attempts).forEach((a) => { c += a.correct; t += a.total; });
  return t ? Math.round((c / t) * 100) : null;
}

/* ---------- DOM helpers ---------- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
}
function speak(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_CODES[currentCourse.code] || 'en-US';
    const voices = speechSynthesis.getVoices();
    if (voices.length && !voices.some((v) => v.lang.toLowerCase().startsWith(u.lang.split('-')[0].toLowerCase()))) {
      toast(`A ${currentCourse.name} voice is not available on this device.`);
      return;
    }
    u.rate = 0.92;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch { toast('Speech is not available on this device.'); }
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 14.6 9.4 21.5 9.9 16.2 14.3 17.8 21.2 12 17.3 6.2 21.2 7.8 14.3 2.5 9.9 9.4 9.4Z"/></svg>';
function starsHtml(n) {
  return [1, 2, 3].map((i) => `<span class="${i <= n ? 'is-lit' : ''}">${STAR_SVG}</span>`).join('');
}

/* ---------- Rendering: header / hero ---------- */
function renderStats() {
  $('#heroLanguage').textContent = currentCourse.name;
  $('#statStreak').textContent = currentStreak();
  $('#statXp').textContent = state.xp;
  $('#statGoal').textContent = state.activeDays[todayKey()] ? '1/1' : '0/1';
  $('#spokenMinutes').textContent = Math.round((state.spokenSeconds || 0) / 60 * 10) / 10;
  $('#recalledSentences').textContent = state.recallCount || 0;
  $('#learnedDays').textContent = window.NoirRhythm.totalDays(state.activeDays);
  $('#dailyMessage').textContent = state.activeDays[todayKey()]
    ? 'Your short session is complete today. Return whenever you like.'
    : 'One short session is enough for today.';
  $('#continueBtn').textContent = state.activeDays[todayKey()] ? 'Practice today’s shadow again' : 'Start today’s shadow';
  $('#path').hidden = false;
}
function pulsePill(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove('is-pulse');
  void el.offsetWidth;
  el.classList.add('is-pulse');
}

/* ---------- Rendering: learning path ---------- */
function renderPath() {
  const nextId = firstUnfinishedLessonId();
  const wrap = $('#path');
  wrap.innerHTML = '';
  UNITS.forEach((unit) => {
    const section = document.createElement('section');
    section.className = 'unit reveal';
    const doneCount = unit.lessons.filter((l) => state.stars[l.id]).length;
    section.innerHTML = `
      <div class="unit-head">
        <div>
          <p class="section-kicker">${unit.goal}</p>
          <h2>${unit.title}<span class="red-period">.</span></h2>
        </div>
        <span class="unit-goal">${doneCount}/${unit.lessons.length} lessons</span>
      </div>
      <p class="unit-desc">${unit.desc}</p>
      <div class="path-trail"></div>`;
    const trail = section.querySelector('.path-trail');
    unit.lessons.forEach((lesson, i) => {
      const stars = state.stars[lesson.id] || 0;
      const isNext = lesson.id === nextId && !stars;
      const done = stars > 0;
      const row = document.createElement('div');
      row.className = 'trail-row';
      row.style.setProperty('--off', [0, 44, 62, 34, -10, -48, -34, 0][i % 8] + 'px');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `trail-node${isNext ? ' is-current' : ''}${done ? ' is-done' : ''}`;
      btn.setAttribute('aria-label', `Lesson ${i + 1}: ${lesson.title}${isNext ? ' (up next)' : done ? ' (completed)' : ''}`);
      btn.innerHTML = `
        ${isNext ? '<span class="node-state is-next">Start here</span>' : ''}
        <span class="node-disc">${done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : `<span>${i + 1}</span>`}</span>
        <span class="node-caption"><strong>${lesson.title}</strong><span>${lesson.sub}</span></span>
        <span class="node-stars">${starsHtml(stars)}</span>`;
      btn.addEventListener('click', () => startLesson(lesson.id));
      row.appendChild(btn);
      trail.appendChild(row);
    });
    wrap.appendChild(section);
  });
}
/* ---------- Rendering: words ---------- */
function pronunciationFor(text) {
  return globalThis.NOIR_PRONUNCIATION?.[currentCourse.code]?.[text] || '';
}
function configurePronunciationToggle(id, rerender) {
  const button = $(id);
  button.hidden = !['ja', 'zh'].includes(currentCourse.code);
  button.textContent = `${state.showPronunciation ? 'Hide' : 'Show'} ${currentCourse.code === 'ja' ? 'romaji' : 'pinyin'}`;
  button.setAttribute('aria-pressed', String(!!state.showPronunciation));
  button.onclick = () => { state.showPronunciation = !state.showPronunciation; saveState(); rerender(); };
}
function renderWords(filter = '') {
  configurePronunciationToggle('#wordPronounceToggle', () => renderWords($('#wordSearch').value));
  const q = filter.trim().toLowerCase();
  const learned = new Set(Object.keys(state.stars));
  const list = ALL_WORDS.filter((w) => !q || w.es.toLowerCase().includes(q) || w.en.toLowerCase().includes(q));
  $('#wordCount').textContent = `${list.length} of ${ALL_WORDS.length} words`;
  $('#wordEmpty').hidden = list.length > 0;
  const grid = $('#wordGrid');
  grid.innerHTML = '';
  list.forEach((w) => {
    const card = document.createElement('div');
    card.className = 'word-card';
    const isLearned = learned.has(w.lessonId);
    card.innerHTML = `
      <div class="word-card-top">
        <span class="word-es">${w.es}</span>
        <button class="speaker-button" type="button" aria-label="Listen to ${w.es}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.5 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>
        </button>
      </div>
      <span class="word-en">${w.en}</span>
      <span class="word-unit">${w.unit}</span>
      ${isLearned ? '<span class="word-learned"><i></i>Studied</span>' : ''}`;
    const reading = pronunciationFor(w.es);
    if (reading && state.showPronunciation) { const helper = document.createElement('span'); helper.className = 'reading-hint'; helper.textContent = reading; card.querySelector('.word-en').before(helper); }
    card.querySelector('.word-es').setAttribute('dir', 'auto');
    card.querySelector('.word-es').setAttribute('lang', currentCourse.code);
    card.querySelector('.speaker-button').addEventListener('click', () => speak(w.es));
    grid.appendChild(card);
  });
}

/* ---------- Rendering: progress ---------- */
function renderProgress() {
  const lv = levelFor(state.xp);
  $('#levelBadge').textContent = lv.level;
  $('#levelRank').textContent = lv.rank;
  $('#levelText').textContent = lv.next ? `${state.xp} XP — ${lv.needed} XP to the next level` : `${state.xp} XP — highest level reached`;
  $('#levelBar').style.width = `${lv.pct}%`;
  $('#levelTrack').setAttribute('aria-valuenow', lv.pct);
  const streak = currentStreak();
  $('#streakBig').textContent = streak;
  $('#streakNote').textContent = streak > 0
    ? (state.activeDays[todayKey(0)] ? 'A session today counts. Two rest days per week are included.' : 'A short session counts. Two rest days per week are included.')
    : 'Finish a lesson today to start your streak. Two rest days per week are included.';
  const week = $('#weekRow');
  week.innerHTML = '';
  for (let i = 6; i >= 0; i--) {
    const key = todayKey(-i);
    const d = new Date(key + 'T12:00:00');
    const label = d.toLocaleDateString('en-GB', { weekday: 'narrow' });
    const cell = document.createElement('div');
    cell.className = `week-day${state.activeDays[key] ? ' is-done' : ''}${i === 0 ? ' is-today' : ''}`;
    cell.innerHTML = `<span class="week-dot">${state.activeDays[key] ? '✓' : ''}</span><span class="week-label">${label}</span>`;
    week.appendChild(cell);
  }
  $$('.goal-choice button').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.goal) === state.dailyGoal);
    b.setAttribute('aria-pressed', String(Number(b.dataset.goal) === state.dailyGoal));
  });
  $('#ovXp').textContent = state.xp;
  $('#ovLessons').textContent = `${ALL_LESSONS.filter((l) => state.stars[l.id]).length} / ${TOTAL_LESSONS}`;
  $('#ovWords').textContent = `${learnedWordCount()} / ${ALL_WORDS.length}`;
  const acc = accuracy();
  $('#ovAccuracy').textContent = acc === null ? '—' : `${acc}%`;
  $('#ovBestStreak').textContent = `${state.bestStreak} day${state.bestStreak === 1 ? '' : 's'}`;
}

/* ---------- Views ---------- */
function showView(name) {
  ['learn', 'words', 'progress'].forEach((v) => {
    document.getElementById(`view-${v}`).hidden = v !== name;
  });
  $$('[data-view]').forEach((el) => {
    if (el.classList.contains('nav-link') || el.classList.contains('bottom-link')) {
      el.classList.toggle('is-active', el.dataset.view === name);
    }
  });
  $('#lessonView').hidden = true;
  $('#mainView').hidden = false;
  document.body.dataset.viewName = name;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'words') renderWords($('#wordSearch').value);
  if (name === 'progress') renderProgress();
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-view]');
  if (t) { e.preventDefault(); showView(t.dataset.view); }
});

/* ---------- Lesson engine ---------- */
let lesson = null; // { data, questions, index, correct, total, selected, answered, built, buildPoolRefs }

function buildQuestions(data) {
  const qs = [];
  const enPool = [...new Set(ALL_WORDS.map((w) => w.en))];
  const targetPool = [...new Set(ALL_WORDS.map((w) => w.es))];
  data.words.forEach(([es, en]) => {
    const wrongs = shuffle(enPool.filter((x) => x !== en)).slice(0, 3);
    qs.push({ kind: 'choice', promptLang: 'es', prompt: es, answer: en, choices: shuffle([en, ...wrongs]), speakText: es });
  });
  data.words.slice(0, 4).forEach(([es, en]) => {
    const wrongs = shuffle(targetPool.filter((x) => x !== es)).slice(0, 3);
    qs.push({ kind: 'choice', promptLang: 'en', prompt: en, answer: es, choices: shuffle([es, ...wrongs]), speakText: es });
  });
  (data.builds || []).forEach((b) => {
    const distractors = shuffle(ALL_WORDS.map((w) => w.es.split(' ')[0]).filter((x) => !b.es.includes(x))).slice(0, 2);
    qs.push({ kind: 'build', prompt: b.en, answerWords: b.es, answerText: b.es.join(' '), tiles: shuffle([...b.es, ...distractors]), speakText: b.es.join(' ') });
  });
  return shuffle(qs);
}

function startLesson(lessonId) {
  const data = ALL_LESSONS.find((l) => l.id === lessonId);
  if (!data) return;
  lesson = {
    data, questions: buildQuestions(data), index: 0,
    correct: 0, total: 0, selected: null, answered: false,
    built: [], poolState: [],
  };
  $('#mainView').hidden = true;
  $('#lessonView').hidden = false;
  document.body.classList.add('is-in-lesson');
  document.documentElement.classList.add('is-in-lesson');
  window.scrollTo({ top: 0 });
  renderLessonIntro();
}

function renderLessonIntro() {
  $('#lessonBar').style.width = '0%';
  $('#lessonTrack').setAttribute('aria-valuenow', '0');
  $('#lessonCount').textContent = `${lesson.questions.length} questions`;
  $('#lessonMeta').textContent = `${lesson.data.unitTitle} · ${lesson.data.title}`;
  $('#questionArea').hidden = true;
  $('#lessonFooter').hidden = true;
  $('#lessonComplete').hidden = true;
  $('#lessonIntro').hidden = false;
  configurePronunciationToggle('#introPronounceToggle', renderLessonIntro);
  const list = $('#introWords');
  list.innerHTML = '';
  lesson.data.words.forEach(([phrase, translation]) => {
    const row = document.createElement('div');
    row.className = 'intro-word';
    const text = document.createElement('div');
    const original = document.createElement('strong');
    original.textContent = phrase;
    original.setAttribute('dir', 'auto');
    const meaning = document.createElement('span');
    meaning.textContent = translation;
    text.append(original);
    const reading = pronunciationFor(phrase);
    if (reading && state.showPronunciation) { const helper = document.createElement('span'); helper.className = 'reading-hint'; helper.textContent = reading; text.append(helper); }
    text.append(meaning);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'speaker-button';
    button.setAttribute('aria-label', `Listen to ${phrase}`);
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.5 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
    button.addEventListener('click', () => speak(phrase));
    row.append(text, button);
    list.appendChild(row);
  });
}

function renderQuestion() {
  const q = lesson.questions[lesson.index];
  $('#questionPrompt').setAttribute('dir', 'auto');
  $('#buildLine').setAttribute('dir', currentCourse.code === 'ar' ? 'rtl' : 'ltr');
  const total = lesson.questions.length;
  $('#lessonBar').style.width = `${Math.round((lesson.index / total) * 100)}%`;
  $('#lessonTrack').setAttribute('aria-valuenow', Math.round((lesson.index / total) * 100));
  $('#lessonCount').textContent = `${lesson.index + 1} / ${total}`;
  $('#lessonMeta').textContent = `${lesson.data.unitTitle} · ${lesson.data.title}`;
  $('#lessonIntro').hidden = true;
  $('#questionArea').hidden = false;
  $('#lessonComplete').hidden = true;
  $('#lessonFooter').hidden = false;
  $('#feedback').hidden = true;
  const check = $('#checkBtn');
  check.hidden = false;
  check.disabled = true;
  lesson.selected = null;
  lesson.answered = false;
  lesson.built = [];

  if (q.kind === 'choice') {
    $('#questionKind').textContent = q.promptLang === 'es'
      ? `What does this ${currentCourse.name} mean?`
      : `How do you say this in ${currentCourse.name}?`;
    $('#questionPrompt').textContent = q.prompt;
    const speakBtn = $('#speakBtn');
    speakBtn.hidden = q.promptLang !== 'es';
    speakBtn.onclick = () => speak(q.speakText);
    $('#choiceList').hidden = false;
    $('#buildArea').hidden = true;
    const list = $('#choiceList');
    list.innerHTML = '';
    q.choices.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `<span class="choice-key">${i + 1}</span><span></span>`;
      btn.lastChild.textContent = c;
      btn.lastChild.setAttribute('dir', 'auto');
      btn.addEventListener('click', () => {
        if (lesson.answered) return;
        lesson.selected = c;
        list.querySelectorAll('.choice').forEach((el) => { el.classList.remove('is-selected'); el.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
        check.disabled = false;
      });
      list.appendChild(btn);
    });
  } else {
    $('#questionKind').textContent = `Build the ${currentCourse.name} sentence`;
    $('#questionPrompt').textContent = q.prompt;
    $('#speakBtn').hidden = true;
    $('#choiceList').hidden = true;
    $('#buildArea').hidden = false;
    $('#buildHint').textContent = 'Tap the tiles in the right order.';
    renderBuild(q);
  }
}

function renderBuild(q) {
  const line = $('#buildLine');
  const pool = $('#buildPool');
  line.innerHTML = '';
  pool.innerHTML = '';
  lesson.poolState = q.tiles.map((word, i) => ({ id: i, word, used: false }));
  lesson.built = [];
  $('#checkBtn').disabled = true;
  lesson.poolState.forEach((tile) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile';
    btn.textContent = tile.word;
    btn.dataset.tileId = tile.id;
    btn.addEventListener('click', () => {
      if (lesson.answered || tile.used) return;
      tile.used = true;
      lesson.built.push(tile);
      drawBuild();
    });
    pool.appendChild(btn);
  });
  drawBuild();
}
function drawBuild() {
  const line = $('#buildLine');
  line.innerHTML = '';
  lesson.built.forEach((tile) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile';
    btn.textContent = tile.word;
    btn.addEventListener('click', () => {
      if (lesson.answered) return;
      tile.used = false;
      lesson.built = lesson.built.filter((t) => t.id !== tile.id);
      drawBuild();
    });
    line.appendChild(btn);
  });
  $$(`#buildPool .tile`).forEach((el) => {
    const tile = lesson.poolState.find((t) => t.id === Number(el.dataset.tileId));
    el.classList.toggle('is-used', !!tile?.used);
  });
  $('#checkBtn').disabled = lesson.built.length === 0;
}

function checkAnswer() {
  if (!lesson || lesson.answered) return;
  const q = lesson.questions[lesson.index];
  lesson.answered = true;
  lesson.total++;
  let ok = false;
  if (q.kind === 'choice') {
    ok = lesson.selected === q.answer;
    $$('#choiceList .choice').forEach((el) => {
      const txt = el.lastChild.textContent;
      el.classList.remove('is-selected');
      if (txt === q.answer) el.classList.add('is-correct');
      else if (txt === lesson.selected) el.classList.add('is-wrong');
      else el.classList.add('is-dim');
    });
  } else {
    const guess = lesson.built.map((t) => t.word).join(' ');
    ok = guess === q.answerText;
  }
  if (!ok && window.NoirReview) {
    const meaning = q.kind === 'build' ? q.prompt : (q.promptLang === 'es' ? q.answer : q.prompt);
    window.NoirReview.recordMistake({ course: currentCourse, phrase: q.speakText, meaning });
  }
  if (ok) {
    lesson.correct++;
    state.xp += XP_PER_CORRECT;
    const tk = todayKey(0);
    state.dailyXp[tk] = (state.dailyXp[tk] || 0) + XP_PER_CORRECT;
    pulsePill('#pillXp');
    pulsePill('#pillGoal');
  }
  const att = state.attempts[lesson.data.id] || { correct: 0, total: 0 };
  att.correct += ok ? 1 : 0;
  att.total += 1;
  state.attempts[lesson.data.id] = att;
  saveState();
  renderStats();

  const fb = $('#feedback');
  fb.hidden = false;
  fb.classList.toggle('is-wrong', !ok);
  $('#checkBtn').hidden = true;
  $('#feedbackTitle').textContent = ok ? 'Correct — well done.' : 'Not quite.';
  $('#feedbackText').textContent = ok
    ? (q.kind === 'build' ? `“${q.answerText}” — +${XP_PER_CORRECT} XP.` : `+${XP_PER_CORRECT} XP. Keep going.`)
    : (q.kind === 'build'
      ? `The sentence is: “${q.answerText}” (${q.prompt})`
      : `The correct answer is: “${q.answer}”.`);
  $('#practicePhrase').textContent = q.speakText;
  $('#practiceSpeak').onclick = () => speak(q.speakText);
  $('#feedbackNext').focus();
}

function nextQuestion() {
  lesson.index++;
  if (lesson.index >= lesson.questions.length) {
    finishLesson();
  } else {
    renderQuestion();
  }
}

function finishLesson() {
  const data = lesson.data;
  const pct = lesson.total ? lesson.correct / lesson.total : 0;
  const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
  const prev = state.stars[data.id] || 0;
  state.stars[data.id] = Math.max(prev, stars);
  const tk = todayKey(0);
  state.activeDays[tk] = true;
  const streak = currentStreak();
  if (streak > state.bestStreak) state.bestStreak = streak;
  state.lastDay = tk;
  saveState();

  $('#questionArea').hidden = true;
  $('#lessonFooter').hidden = true;
  $('#lessonComplete').hidden = false;
  $('#completeStars').innerHTML = starsHtml(stars);
  $('#completeTitle').textContent = stars === 3 ? 'Perfect lesson.' : stars === 2 ? 'Lesson complete.' : 'Lesson finished.';
  $('#completeCopy').textContent = streak > 1
    ? `${data.title} is done. ${streak}-day streak — keep the chain alive.`
    : `${data.title} is done. Come back tomorrow to grow your streak.`;
  $('#completeXp').textContent = `+${lesson.correct * XP_PER_CORRECT} XP`;
  $('#completeAccuracy').textContent = `${lesson.correct} of ${lesson.total} correct first try`;
  const idx = ALL_LESSONS.findIndex((l) => l.id === data.id);
  const nextLesson = ALL_LESSONS[idx + 1] || null;
  const nextBtn = $('#completeNext');
  if (nextLesson) {
    nextBtn.hidden = false;
    nextBtn.textContent = `Next: ${nextLesson.title}`;
    nextBtn.onclick = () => startLesson(nextLesson.id);
  } else {
    nextBtn.hidden = true;
  }
  renderStats();
  renderPath();
  pulsePill('#pillStreak');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function leaveLesson() {
  lesson = null;
  $('#lessonView').hidden = true;
  $('#mainView').hidden = false;
  document.body.classList.remove('is-in-lesson');
  document.documentElement.classList.remove('is-in-lesson');
  renderStats();
  renderPath();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Events ---------- */
function finishDailySession(xp) {
  const tk = todayKey();
  state.activeDays[tk] = true;
  state.bestStreak = Math.max(state.bestStreak, currentStreak());
  state.lastDay = tk;
  if (xp) { state.xp += xp; state.dailyXp[tk] = (state.dailyXp[tk] || 0) + xp; }
  saveState();
  renderStats();
  renderProgress();
}
function todayPhrases() {
  return trainingForToday().words.slice(0, 5).map(([es,en]) => ({ es,en }));
}
$('#continueBtn').addEventListener('click', () => {
  window.NoirShadow.open({ course: currentCourse, phrases: todayPhrases(), onComplete: (result) => {
    state.spokenSeconds += Math.max(0, Number(result.secondsSpoken) || 0);
    state.recallCount += Math.max(0, Number(result.recallCount) || 0);
    const tk = todayKey();
    const xp = state.shadowDays[tk] ? 0 : 30;
    state.shadowDays[tk] = true;
    finishDailySession(xp);
  }});
});
$('#openDictation').addEventListener('click', () => {
  window.NoirDictation.open({ course: currentCourse, phrases: todayPhrases(),
    onMistake: (data) => window.NoirReview.recordMistake(data),
    onComplete: (result) => finishDailySession(Math.max(0, Number(result.correct) || 0) * 10)
  });
});
$('#moreBtn').addEventListener('click', (e) => { const open = document.body.classList.toggle('show-practice'); e.currentTarget.setAttribute('aria-expanded', String(open)); e.currentTarget.textContent = open ? 'Hide today’s practice' : 'Today’s practice & modes'; });
$('#openScene').addEventListener('click', () => window.NoirScene.open());
$('#openReview').addEventListener('click', () => window.NoirReview.open({ course: currentCourse }));
$('#introStart').addEventListener('click', renderQuestion);
$('#checkBtn').addEventListener('click', checkAnswer);
$('#feedbackNext').addEventListener('click', nextQuestion);
$('#lessonClose').addEventListener('click', leaveLesson);
$('#completeBack').addEventListener('click', leaveLesson);
$('#wordSearch').addEventListener('input', (e) => renderWords(e.target.value));
$$('.goal-choice button').forEach((b) => {
  b.addEventListener('click', () => {
    state.dailyGoal = Number(b.dataset.goal);
    saveState();
    renderStats();
    renderProgress();
    toast(`Optional XP target set to ${state.dailyGoal} XP.`);
  });
});
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all NOIR Talk progress on this device?')) return;
  state = defaultState();
  setCourse(state.course);
  languageSelect.value = state.course;
  saveState();
  renderStats();
  renderPath();
  renderProgress();
  toast('Progress reset. Fresh start.');
});

/* ---------- Course selection ---------- */
const languageSelect = $('#languageSelect');
COURSES.forEach((course) => {
  const option = document.createElement('option');
  option.value = course.code;
  option.textContent = `${course.name} · ${course.native}`;
  languageSelect.appendChild(option);
});
languageSelect.value = currentCourse.code;
languageSelect.addEventListener('change', (event) => {
  setCourse(event.target.value);
  state.course = currentCourse.code;
  saveState();
  lesson = null;
  $('#wordSearch').value = '';
  renderStats();
  renderPath();
  renderWords();
  renderProgress();
  showView('learn');
  toast(`${currentCourse.name} selected.`);
});

/* ---------- Init ---------- */
saveState();
renderStats();
renderPath();
renderWords();
renderProgress();
