'use strict';
/* NOIR Talk — house two of the NOIR family.
   Short Spanish lessons: vocabulary, translation and sentence building.
   Progress is stored locally in this browser only (localStorage). */

const STORAGE_KEY = 'noir-talk-v1';
const ACCOUNTS_KEY = 'noir-talk-accounts-v1';
const SESSION_KEY = 'noir-talk-session-v1';
const XP_PER_CORRECT = 10;
const LEVELS = [
  { xp: 0, rank: 'Starter' },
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


const ENGLISH_UNITS = [
  { id:'en-u1', title:'Greetings & Basics', goal:'Say hello like a local',
    desc:'The words you need in the first minute of every conversation.',
    lessons:[
      { id:'en-u1l1', title:'Saying hello', sub:'Greetings and polite words', tip:'In English, word order is fixed: subject first, then verb. “I am learning” = I + am + learning.',
        words:[['hello','Hallo'],['thank you','Danke'],['please','bitte'],['good morning','Guten Morgen'],['good evening','Guten Abend'],['goodbye','Auf Wiedersehen']] },
      { id:'en-u1l2', title:'Asking & answering', sub:'Questions and short replies', tip:'Questions often start with a helper word: Do you...? Are you...? Can you...?',
        words:[['yes','ja'],['no','nein'],['excuse me','Entschuldigung'],['of course','natürlich'],['how are you?','wie geht es dir?'],['very well','sehr gut']] },
      { id:'en-u1l3', title:'Names & introductions', sub:'Introduce yourself', tip:'“My name is ...” introduces you. “Nice to meet you” is the friendly standard reply.',
        words:[['my name is…','ich heiße…'],['what is your name?','wie heißt du?'],['nice to meet you','freut mich'],['welcome','willkommen'],['see you later','bis später'],['good night','gute Nacht']] },
    ]},
  { id:'en-u2', title:'Everyday Words', goal:'Food, water and the little things',
    desc:'The vocabulary of daily life — at the table, in the city, at home.',
    lessons:[
      { id:'en-u2l1', title:'Food & drink', sub:'At the table', tip:'“I would like ...” is the polite way to order or ask for something.',
        words:[['water','Wasser'],['bread','Brot'],['coffee','Kaffee'],['food','Essen'],['dinner','Abendessen'],['delicious','lecker']] },
      { id:'en-u2l2', title:'Home & things', sub:'Around the house', tip:'“The” points to one specific thing (the house). “A/an” means one of many (a book).',
        words:[['house','Haus'],['door','Tür'],['table','Tisch'],['book','Buch'],['key','Schlüssel'],['light','Licht']] },
      { id:'en-u2l3', title:'People', sub:'Family and friends', tip:'English verbs do not change much: I go, he goes, they go. Only he/she/it adds an -s.',
        words:[['friend','Freund'],['family','Familie'],['brother','Bruder'],['sister','Schwester'],['teacher','Lehrer'],['boy','Junge']] },
    ]},
  { id:'en-u3', title:'Numbers, Time & Place', goal:'Count, plan and find your way',
    desc:'Numbers, days and directions — practical words for real days.',
    lessons:[
      { id:'en-u3l1', title:'First numbers', sub:'Count out loud', tip:'English numbers group by thousands: one thousand, two thousand...',
        words:[['one','eins'],['two','zwei'],['three','drei'],['four','vier'],['five','fünf'],['ten','zehn']] },
      { id:'en-u3l2', title:'Days & time', sub:'Today, tomorrow, always', tip:'“Today I learn, tomorrow I practice” — adverbs of time usually go at the end or the beginning.',
        words:[['today','heute'],['tomorrow','morgen'],['yesterday','gestern'],['now','jetzt'],['always','immer'],['never','nie']] },
      { id:'en-u3l3', title:'Where things are', sub:'Here, there and near', tip:'“Where is ...?” + place. Answer with “It is near/far” or “on the left/right”.',
        words:[['here','hier'],['there','dort'],['near','nah'],['far','weit'],['left','links'],['right','rechts']] },
    ]},
  { id:'en-u4', title:'Sentences in the Wild', goal:'Build real sentences',
    desc:'Put the words together. Short sentences you can use out loud.',
    lessons:[
      { id:'en-u4l1', title:'I want & I need', sub:'Get what you need', tip:'“I want” + noun, “I need” + noun. Add “please” to sound polite.',
        words:[['I want water','ich möchte Wasser'],['I need help','ich brauche Hilfe'],['I am looking for the door','ich suche die Tür'],['I am hungry','ich habe Hunger'],['I am thirsty','ich habe Durst'],['I want coffee','ich möchte Kaffee']],
        builds:[ {es:['I','want','water'],en:'Ich möchte Wasser.'}, {es:['I','need','help'],en:'Ich brauche Hilfe.'}, {es:['I','am','hungry'],en:'Ich habe Hunger.'} ] },
      { id:'en-u4l2', title:'Where is…?', sub:'Ask your way', tip:'“Where is the station?” — then answer: “It is near / on the left.”',
        words:[['where is…?','wo ist…?'],['where is the house?','wo ist das Haus?'],['it is near','es ist nah'],['it is far','es ist weit'],['to the left','nach links'],['to the right','nach rechts']],
        builds:[ {es:['Where','is','the','house?'],en:'Wo ist das Haus?'}, {es:['The','house','is','near.'],en:'Das Haus ist nah.'} ] },
      { id:'en-u4l3', title:'My day, my words', sub:'Talk about your day', tip:'Present simple for routines: “I practice every day.” No helper needed.',
        words:[['today I want to learn','heute möchte ich lernen'],['I like coffee','ich mag Kaffee'],['tomorrow is another day','morgen ist ein neuer Tag'],['learning is fun','Lernen macht Spaß'],['I practice every day','ich übe jeden Tag'],['I almost have it','ich habe es fast']],
        builds:[ {es:['Today','I','want','to','learn.'],en:'Heute möchte ich lernen.'}, {es:['I','practice','every','day.'],en:'Ich übe jeden Tag.'}, {es:['I','like','coffee.'],en:'Ich mag Kaffee.'} ] },
    ]},
  { id:'en-u5', title:'Boss Level', goal:'Everything together',
    desc:'A final round through greetings, food, numbers and sentences.',
    lessons:[
      { id:'en-u5l1', title:'The grand mix', sub:'Best of everything', tip:'Mixing is learning: greetings, food and thanks in one breath.',
        words:[['good morning, friend','guten Morgen, Freund'],['the food is delicious','das Essen ist lecker'],['thank you for everything','danke für alles'],['see you tomorrow','bis morgen'],['practice makes perfect','Übung macht den Meister'],['welcome home','willkommen zu Hause']],
        builds:[ {es:['See','you','tomorrow.'],en:'Bis morgen.'}, {es:['Thank','you','for','everything.'],en:'Danke für alles.'} ] },
      { id:'en-u5l2', title:'Championship', sub:'The last lesson', tip:'Short strong sentences stick best. Say them out loud once.',
        words:[['I did it','ich habe es geschafft'],['I am ready','ich bin bereit'],['never give up','gib niemals auf'],['better every day','jeden Tag besser'],['I speak English','ich spreche Englisch'],['well done','gut gemacht']],
        builds:[ {es:['Never','give','up.'],en:'Gib niemals auf.'}, {es:['I','speak','English.'],en:'Ich spreche Englisch.'} ] },
      { id:'en-u5l3', title:'Graduation', sub:'Prove it', tip:'You know more than you think. Keep the streak, keep it calm.',
        words:[['congratulations','Glückwunsch'],['you are amazing','du bist großartig'],['this is only the beginning','das ist erst der Anfang'],['keep it up','weiter so'],['pride','Stolz'],['victory','Sieg']],
        builds:[ {es:['This','is','only','the','beginning.'],en:'Das ist erst der Anfang.'} ] },
    ]},
];

const COURSES = [
  { code: 'en', name: 'English', native: 'English', speech: 'en-US', units: ENGLISH_UNITS },
  { code: 'es', name: 'Spanish', native: 'Español', speech: 'es-ES', units: SPANISH_UNITS },
  ...(globalThis.NOIR_EXTRA_FRJA || []),
  ...(globalThis.NOIR_EXTRA_KOARZH || []),
];
const SPEECH_CODES = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA', zh: 'zh-CN' };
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
    profile: null, // { method, email, why, heard, at }; passwords are never stored in state
    showPronunciation: true,
    startedAt: todayKey(),
    spokenSeconds: 0,
    recallCount: 0,
    shadowDays: {},
    xp: 0,
    stars: {},          // lessonId -> 1..3
    attempts: {},       // lessonId -> { correct, total }
    dailyGoal: 50,       // legacy XP goal (kept for compatibility)
    goalMode: 'lesson',  // 'lesson' = 1 lesson/day (main), XP still counted
    lessonsToday: {},    // date -> lessons finished
    freezeUsedWeek: null,// 'YYYY-Www' week key when the weekly freeze was used
    freezeDays: {},      // date -> true (day covered by freeze)
    mistakes: {},        // wordKey -> count (error notebook, internal)
    dailyXp: {},        // date -> xp earned
    activeDays: {},     // date -> true (a lesson finished that day)
    bestStreak: 0,
    lastDay: null,
    aloudSeconds: 0,        // approx. seconds practised aloud (shadowing)
    sentencesFromMemory: 0,// build/dictation correct first try
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch { return defaultState(); }
}
function normalizeEmail(v) { return String(v || '').trim().toLowerCase(); }
const RESERVED_EMAIL_ENDINGS = ['invalid', 'test', 'local', 'example', 'localhost', 'onion', 'internal', 'home', 'lan', 'corp'];
function validEmail(v) {
  const email = normalizeEmail(v);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  const domain = email.split('@')[1] || '';
  const labels = domain.split('.').filter(Boolean);
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,}$/.test(tld)) return false;
  if (RESERVED_EMAIL_ENDINGS.includes(tld)) return false;
  if (domain.endsWith('.example') || domain === 'localhost' || domain.endsWith('.localhost')) return false;
  return true;
}
async function hashPassword(email, password) {
  const salt = `noir-talk:${normalizeEmail(email)}`;
  const data = new TextEncoder().encode(`${salt}\n${password}`);
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261;
  const text = `${salt}\n${password}`;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `fnv:${(h >>> 0).toString(16).padStart(8, '0')}`;
}
function loadAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}') || {}; } catch { return {}; }
}
function saveAccounts(accounts) {
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch { /* private mode */ }
}
function accountProgressKey(email) { return `${STORAGE_KEY}:${normalizeEmail(email)}`; }
function loadProgressForEmail(email) {
  try {
    const raw = localStorage.getItem(accountProgressKey(email));
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch { /* fall through */ }
  return defaultState();
}
function activateAccountState(email, method) {
  const next = loadProgressForEmail(email);
  next.profile = { ...(next.profile || {}), method: method || next.profile?.method || 'google', email: normalizeEmail(email) };
  state = next;
  setCourse(state.course || 'es');
  if (typeof languageSelect !== 'undefined') languageSelect.value = currentCourse.code;
  try { localStorage.setItem(SESSION_KEY, normalizeEmail(email)); } catch { /* private mode */ }
  saveState();
  renderStats(); renderPath(); renderWords(); renderProgress();
}
let state = loadState();
if (!state.startedAt) state.startedAt = todayKey();
setCourse(state.course);
function saveState() {
  try {
    // Progress is stored per account email on this device. Passwords are
    // never written into state; account credentials live only as a hash in
    // the separate accounts record.
    const stored = { ...state };
    if (stored.profile) {
      const { password: _password, ...profile } = stored.profile;
      stored.profile = profile;
    }
    const key = stored.profile?.email ? accountProgressKey(stored.profile.email) : STORAGE_KEY;
    localStorage.setItem(key, JSON.stringify(stored));
    if (stored.profile?.email) localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch { /* private mode */ }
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
function weekKey(offsetDays = 0) {
  const d = new Date(); d.setDate(d.getDate() + offsetDays);
  const day = (d.getDay() + 6) % 7; // Mon=0
  const monday = new Date(d); monday.setDate(d.getDate() - day);
  return `${monday.getFullYear()}-W${String(monday.getMonth()+1).padStart(2,'0')}-${String(monday.getDate()).padStart(2,'0')}`;
}
function applyWeeklyFreeze() {
  // 1 missed day per week is covered automatically (calm protection, no pressure).
  const wk = weekKey(0);
  if (state.freezeUsedWeek === wk) return false;
  const yesterday = todayKey(-1);
  if (state.activeDays[yesterday] || state.freezeDays[yesterday]) return false;
  // only protect if there is a streak to protect (active day 2 days ago)
  if (!state.activeDays[todayKey(-2)] && !state.freezeDays[todayKey(-2)]) return false;
  state.freezeDays[yesterday] = true;
  state.freezeUsedWeek = wk;
  saveState();
  return true;
}
function currentStreak() {
  return window.NoirRhythm.currentStreak(state.activeDays, todayKey());
}
function trainingForToday() {
  return window.NoirRhythm.trainingToday(ALL_LESSONS, state.activeDays, state.startedAt, todayKey())
    || ALL_LESSONS.find((l) => l.id === firstUnfinishedLessonId()) || ALL_LESSONS[0];
}
function lessonsDoneToday() { return state.lessonsToday[todayKey(0)] || 0; }
function goalReachedToday() {
  return state.goalMode === 'lesson' ? lessonsDoneToday() >= 1 : earnedToday() >= state.dailyGoal;
}
function milestoneText(streak) {
  if (streak >= 30) return '30 days — that is a real habit now.';
  if (streak >= 7) return '7 days reached. The first week is the hardest — you passed it.';
  if (streak === 1) return 'Day 1 done. Tomorrow keeps it alive.';
  return '';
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
function speak(text, rate = 0.92, onend = null) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_CODES[currentCourse.code] || 'en-US';
    u.rate = rate;
    if (onend) u.onend = onend;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    return true;
  } catch { /* speech not available */ return false; }
}
function normText(s) {
  return (s || '').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
}

/* ---------- Speaking exercise (free practice, real microphone) ---------- */
let speakRecognition = null;
function speakSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}
function setSpeakResult(text, state) {
  const el = $('#speakResult');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('is-ok', state === 'ok');
  el.classList.toggle('is-retry', state === 'retry');
}
function stopSpeakingListen() {
  if (speakRecognition) {
    try { speakRecognition.onresult = null; speakRecognition.onerror = null; speakRecognition.onend = null; speakRecognition.stop(); } catch { /* already stopped */ }
    speakRecognition = null;
  }
  const btn = $('#speakMicBtn');
  if (btn) { btn.classList.remove('is-listening'); btn.textContent = '🎙 Tap & speak'; btn.disabled = false; }
}
function startSpeaking(q) {
  const target = (q && (q.speakText || q.answerText || q.answer)) || '';
  if (!target) return;
  const btn = $('#speakMicBtn');
  const note = $('#speakNote');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    // No speech recognition in this browser: honest Beta fallback that still
    // works — listen to the voice, say it aloud yourself, then tap again.
    setSpeakResult('Beta: this browser cannot check your voice. Listen once more, then say it aloud yourself.', 'retry');
    if (note) note.textContent = 'Tip: open NOIR Talk in Chrome on Android for voice checking. Listening and repeating aloud still trains you here.';
    speak(target);
    return;
  }
  stopSpeakingListen();
  let rec;
  try {
    rec = new SR();
  } catch {
    setSpeakResult('Speaking could not start here. Listen and repeat aloud instead.', 'retry');
    return;
  }
  speakRecognition = rec;
  rec.lang = SPEECH_CODES[currentCourse.code] || 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  if (btn) { btn.classList.add('is-listening'); btn.textContent = '● Listening… tap to stop'; btn.disabled = false; }
  setSpeakResult('Listening… say it now.', '');
  if (note) note.textContent = 'Your browser will ask for microphone permission once. Nothing is recorded or sent by NOIR Talk.';
  btn && btn.addEventListener('click', function stopOnce() {
    btn.removeEventListener('click', stopOnce);
    try { rec.stop(); } catch { /* noop */ }
  });
  rec.onresult = (e) => {
    const heard = ((e.results[0] && e.results[0][0] && e.results[0][0].transcript) || '').trim();
    const ok = !!heard && normText(heard) === normText(target);
    if (ok) {
      // The learner just said it correctly themselves — now the target
      // text may appear (it stays hidden until a correct answer).
      revealSpeakingTarget(target);
      setSpeakResult(`✓ Yes! You said: “${heard}” — that matches. Well spoken.`, 'ok');
    } else if (heard) {
      // Usable next step without leaking the answer text: compare word
      // counts only (the phrase text stays hidden until correct/2nd miss).
      const heardWords = normText(heard).split(' ').filter(Boolean).length;
      const targetWords = normText(target).split(' ').filter(Boolean).length;
      setSpeakResult(`Heard: “${heard}” (${heardWords} word${heardWords === 1 ? '' : 's'}). Not quite yet — the phrase has ${targetWords} word${targetWords === 1 ? '' : 's'}. Listen slowly, then try again.`, 'retry');
    } else {
      setSpeakResult('Nothing heard. Tap the microphone and say it clearly.', 'retry');
    }
  };
  rec.onerror = (e) => {
    const err = (e && e.error) || '';
    if (err === 'not-allowed' || err === 'service-not-allowed') {
      setSpeakResult('Microphone permission was blocked. Allow microphone access for this site in your browser settings, then tap again.', 'retry');
    } else if (err === 'no-speech') {
      setSpeakResult('Nothing heard. Tap the microphone and say it clearly.', 'retry');
    } else if (err === 'audio-capture') {
      setSpeakResult('No microphone found. Listen and repeat aloud instead.', 'retry');
    } else if (err === 'network') {
      setSpeakResult('Voice checking needs internet in this browser. Listen and repeat aloud, then try again.', 'retry');
    } else {
      setSpeakResult('Listening stopped. Tap the microphone to try again.', 'retry');
    }
  };
  rec.onend = () => {
    if (speakRecognition === rec) speakRecognition = null;
    if (btn) { btn.classList.remove('is-listening'); btn.textContent = '🎙 Tap & speak'; }
    const res = $('#speakResult');
    if (res && res.textContent === 'Listening… say it now.') setSpeakResult('Finished listening. Tap the microphone to try again.', 'retry');
  };
  try {
    rec.start();
  } catch {
    speakRecognition = null;
    if (btn) { btn.classList.remove('is-listening'); btn.textContent = '🎙 Tap & speak'; }
    setSpeakResult('Speaking could not start here. Listen and repeat aloud instead.', 'retry');
  }
}
function wireSpeaking(q) {
  stopSpeakingListen();
  const area = $('#speakArea');
  if (!area) return;
  area.hidden = false;
  const target = (q && (q.speakText || q.answerText || q.answer)) || '';
  const label = $('#speakTargetLabel');
  const targetEl = $('#speakTarget');
  const meaningEl = $('#speakMeaning');
  const note = $('#speakNote');
  const listenBtn = $('#speakListenBtn');
  const slowBtn = $('#speakSlowBtn');
  const micBtn = $('#speakMicBtn');
  if (label) label.textContent = q.kind === 'dictation' ? 'Listen, then say it aloud' : `Say it aloud — ${currentCourse.name}`;
  // The target phrase must never be readable before the learner answers —
  // showing it here would give the answer away. The speak area stays
  // audio-only: listen + microphone compare against the hidden target.
  // The phrase text appears later in the feedback card after a correct
  // answer or the second miss.
  if (targetEl) { targetEl.textContent = ''; targetEl.classList.add('is-hidden-phrase'); targetEl.setAttribute('aria-hidden', 'true'); }
  if (meaningEl) meaningEl.textContent = '';
  setSpeakResult('', '');
  if (note) note.textContent = speakSupported()
    ? 'Tap the microphone, allow access once if asked, and say it aloud. You get instant feedback.'
    : 'Beta: this browser has no voice checking. Listen, then say it aloud yourself.';
  if (listenBtn) {
    listenBtn.onclick = () => {
      stopSpeakingListen();
      speak(target);
      setSpeakResult('Listen… now tap the microphone and say it aloud yourself.', '');
    };
  }
  if (slowBtn) {
    slowBtn.onclick = () => {
      stopSpeakingListen();
      speak(target, 0.62);
      setSpeakResult('Listen slowly… then tap the microphone and say it aloud.', '');
    };
  }
  if (micBtn) {
    micBtn.onclick = () => {
      if (speakRecognition) { stopSpeakingListen(); setSpeakResult('Stopped. Tap again when ready.', 'retry'); return; }
      startSpeaking(q);
    };
  }
  const hint = $('#answerHint');
  if (hint && q.kind !== 'dictation') hint.textContent = 'Answer above, or tap “Tap & speak” and say it aloud.';
}

// Reveal the speaking target only after a correct answer or the second miss.
function revealSpeakingTarget(text) {
  const targetEl = $('#speakTarget');
  if (!targetEl) return;
  if (text) targetEl.textContent = text;
  targetEl.classList.remove('is-hidden-phrase');
  targetEl.setAttribute('aria-hidden', 'false');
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
  const learnTitle = $('#learnTitle');
  if (learnTitle) learnTitle.textContent = currentCourse.name;
  $('#statStreak').textContent = currentStreak();
  $('#statXp').textContent = state.xp;
  $('#statGoal').textContent = state.activeDays[todayKey()] ? '1/1' : '0/1';
  const doneCount = ALL_LESSONS.filter((l) => state.stars[l.id]).length;
  const line = $('#learnProgressLine');
  if (line) line.textContent = doneCount
    ? `${doneCount} of ${TOTAL_LESSONS} lessons finished · ${state.xp} XP`
    : `Lesson 1 is open. Finish it to unlock the next one.`;
  const continueBtn = $('#continueBtn');
  if (continueBtn) continueBtn.textContent = state.activeDays[todayKey()] ? 'Practice today’s shadow again' : 'Start today’s shadow';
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
  // Strong left/right swing. The pattern runs across ALL units (not reset per
  // unit), so even units with only 3 lessons swing to both sides.
  const BASE_OFFSETS = [0, 140, -140, 90, -90, 140, -140];
  const scale = window.innerWidth <= 640 ? 0.5 : window.innerWidth <= 900 ? 0.8 : 1;
  const offsets = BASE_OFFSETS.map((v) => Math.round(v * scale));
  let globalIndex = 0;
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
      const off = offsets[globalIndex % offsets.length];
      globalIndex += 1;
      const stars = state.stars[lesson.id] || 0;
      const isNext = lesson.id === nextId && !stars;
      const done = stars > 0;
      const locked = !done && !isNext;
      const row = document.createElement('div');
      row.className = 'trail-row';
      row.style.setProperty('--off', off + 'px');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `trail-node${isNext ? ' is-current' : ''}${done ? ' is-done' : ''}${locked ? ' is-locked' : ''}`;
      btn.setAttribute('aria-label', `Lesson ${i + 1}: ${lesson.title}${isNext ? ' (up next)' : done ? ' (completed)' : locked ? ' (locked — finish the lesson before it)' : ''}`);
      btn.innerHTML = `
        ${isNext ? '<span class="node-state is-next">Start here</span>' : ''}
        <span class="node-disc">${done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : locked ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="5" y="10" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="15" r="1.8" fill="currentColor"/></svg>' : `<span>${i + 1}</span>`}</span>
        <span class="node-caption"><strong>${lesson.title}</strong><span>${lesson.sub}</span></span>
        <span class="node-stars">${starsHtml(stars)}</span>`;
      btn.addEventListener('click', () => {
        if (locked) { toast('Locked — finish the lesson before this one first.'); return; }
        startLesson(lesson.id);
      });
      row.appendChild(btn);
      trail.appendChild(row);
    });
    // One continuous curve through every node centre, drawn behind the discs.
    requestAnimationFrame(() => {
      trail.querySelectorAll('.trail-link').forEach((el) => el.remove());
      const rows = [...trail.querySelectorAll('.trail-row')];
      if (rows.length < 2) return;
      const trailRect = trail.getBoundingClientRect();
      const points = rows.map((row) => {
        const disc = row.querySelector('.node-disc');
        if (!disc) return null;
        const r = disc.getBoundingClientRect();
        return { x: r.left + r.width / 2 - trailRect.left, y: r.top + r.height / 2 - trailRect.top };
      }).filter(Boolean);
      if (points.length < 2) return;
      const width = Math.ceil(Math.max(...points.map((p) => p.x)) + 8);
      const height = Math.ceil(Math.max(...points.map((p) => p.y)) + 8);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'trail-link');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.style.width = width + 'px';
      svg.style.height = height + 'px';
      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let k = 1; k < points.length; k++) {
        const p0 = points[k - 1];
        const p1 = points[k];
        const midY = (p0.y + p1.y) / 2;
        d += ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      curve.setAttribute('d', d);
      svg.appendChild(curve);
      trail.appendChild(svg);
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
  const streakUnit = $('#streakUnit');
  if (streakUnit) streakUnit.textContent = streak === 1 ? 'day' : 'days';
  $('#streakNote').textContent = streak > 0
    ? 'The last 7 days — a tick means a lesson was finished that day.'
    : 'Your learning days will appear here.';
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
  const ovR = $('#ovReview'); if (ovR) ovR.textContent = dueMistakeCount();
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

const REVIEW_INTERVALS = [1, 3, 7, 14]; // wrong -> tomorrow, then +3, +7, +14 days
function wordKey(target, gloss) { return `${currentCourse.code}:${target}||${gloss}`; }
function mistakePair(q) {
  if (q.kind === 'build') return [q.answerText, q.prompt];
  if (q.kind === 'dictation') return [q.answer, q.gloss];
  if (q.kind === 'listen') return [q.speakText, q.answer];
  return q.promptLang === currentCourse.code ? [q.prompt, q.answer] : [q.answer, q.prompt];
}
function normalizeMistakes() {
  let changed = false;
  Object.keys(state.mistakes || {}).forEach((k) => {
    const v = state.mistakes[k];
    if (typeof v === 'number') { state.mistakes[k] = { c: v, stage: 0, due: todayKey(0) }; changed = true; }
  });
  if (changed) saveState();
}
function dueMistakeCount() {
  normalizeMistakes();
  const today = todayKey(0);
  return Object.entries(state.mistakes || {}).filter(([k, v]) => k.startsWith(`${currentCourse.code}:`) && (!v.due || v.due <= today)).length;
}
function recordMistake(q) {
  if (!q) return;
  normalizeMistakes();
  const [target, gloss] = mistakePair(q);
  if (!target || !gloss) return;
  const k = wordKey(target, gloss);
  const prev = state.mistakes[k] || { c: 0, stage: 0 };
  state.mistakes[k] = { c: (prev.c || 0) + 1, stage: 0, due: todayKey(REVIEW_INTERVALS[0]) };
  saveState();
}
function clearMistake(q) {
  if (!q) return;
  normalizeMistakes();
  const [target, gloss] = mistakePair(q);
  if (!target || !gloss) return;
  const k = wordKey(target, gloss);
  const entry = state.mistakes[k];
  if (!entry) return;
  const stage = (entry.stage || 0) + 1;
  if (stage >= REVIEW_INTERVALS.length) { delete state.mistakes[k]; }
  else { state.mistakes[k] = { c: entry.c || 0, stage, due: todayKey(REVIEW_INTERVALS[stage]) }; }
  saveState();
}
function reviewQuestions(limit = 3) {
  normalizeMistakes();
  const qs = [];
  const today = todayKey(0);
  const prefix = `${currentCourse.code}:`;
  const entries = Object.entries(state.mistakes)
    .filter(([k, v]) => k.startsWith(prefix) && (!v.due || v.due <= today))
    .sort((a, b) => (b[1].c || 0) - (a[1].c || 0))
    .slice(0, limit);
  entries.forEach(([k]) => {
    const [target, gloss] = k.slice(prefix.length).split('||');
    if (!target || !gloss) return;
    if (target.includes(' ')) {
      qs.push({ kind: 'build', prompt: gloss, answerWords: target.split(' '), answerText: target, tiles: shuffle(target.split(' ')), speakText: target, review: true });
    } else {
      const wrongs = shuffle(ALL_WORDS.map((w) => w.en).filter((x) => x !== gloss)).slice(0, 3);
      qs.push({ kind: 'choice', promptLang: currentCourse.code, prompt: target, answer: gloss, choices: shuffle([gloss, ...wrongs]), speakText: target, review: true });
    }
  });
  return qs;
}

function buildQuestions(data) {
  const qs = [];
  const enPool = [...new Set(ALL_WORDS.map((w) => w.en))];
  const targetPool = [...new Set(ALL_WORDS.map((w) => w.es))];
  data.words.forEach(([es, en]) => {
    const wrongs = shuffle(enPool.filter((x) => x !== en)).slice(0, 3);
    qs.push({ kind: 'choice', promptLang: currentCourse.code, prompt: es, answer: en, choices: shuffle([en, ...wrongs]), speakText: es });
  });
  data.words.slice(0, 4).forEach(([es, en]) => {
    const wrongs = shuffle(targetPool.filter((x) => x !== es)).slice(0, 3);
    qs.push({ kind: 'choice', promptLang: 'gloss', prompt: en, answer: es, choices: shuffle([es, ...wrongs]), speakText: es });
  });
  const builds = [...(data.builds || [])];
  if (!builds.length) {
    // Every lesson (including Lesson 1) gets tappable sentence-building tiles:
    // build a short phrase from the lesson words themselves.
    const multi = data.words.filter(([es]) => es.trim().split(/\s+/).length >= 2);
    const source = multi.length ? multi : data.words;
    source.slice(0, 2).forEach(([es, en]) => {
      const words = es.trim().split(/\s+/).filter(Boolean);
      if (words.length >= 2) builds.push({ es: words, en });
    });
    if (!builds.length && data.words.length >= 2) {
      const [a, b] = data.words;
      builds.push({ es: [a[0], b[0]], en: `${a[1]} + ${b[1]}` });
    }
  }
  builds.forEach((b) => {
    const distractors = shuffle(ALL_WORDS.map((w) => w.es.split(' ')[0]).filter((x) => !b.es.includes(x))).slice(0, 2);
    qs.push({ kind: 'build', prompt: b.en, answerWords: b.es, answerText: b.es.join(' '), tiles: shuffle([...b.es, ...distractors]), speakText: b.es.join(' ') });
  });
  return shuffle(qs);
}

function startLesson(lessonId) {
  const data = ALL_LESSONS.find((l) => l.id === lessonId);
  if (!data) return;
  // Lessons unlock in order: a lesson can only start when every lesson
  // before it in the current course is finished (no skipping ahead).
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  const blockedBy = idx > 0 ? ALL_LESSONS.slice(0, idx).find((l) => !state.stars[l.id]) : null;
  if (blockedBy) {
    toast(`Locked — finish “${blockedBy.title}” first.`);
    return;
  }
  const questions = buildQuestions(data);
  // 2 listening questions: hear the word, choose its meaning (text fallback if no voice).
  shuffle(data.words).slice(0, 2).forEach((listenWord) => {
    const wrongs = shuffle(ALL_WORDS.map((w) => w.en).filter((x) => x !== listenWord[1])).slice(0, 3);
    questions.push({ kind: 'listen', prompt: 'Listen, then choose the meaning.', answer: listenWord[1], choices: shuffle([listenWord[1], ...wrongs]), speakText: listenWord[0] });
  });
  // 1 dictation: hear a phrase, type it, check, hear again (honest fallback: play button).
  const dictSource = (data.builds && data.builds.length)
    ? (() => { const b = data.builds[Math.floor(Math.random() * data.builds.length)]; const w = data.words.find((x) => normText(x[0]) === normText(b.es.join(' '))); return { target: b.es.join(' '), gloss: w ? w[1] : b.en }; })()
    : (() => { const w = [...data.words].sort((a, b) => b[0].length - a[0].length)[0]; return w ? { target: w[0], gloss: w[1] } : null; })();
  if (dictSource && dictSource.target) {
    questions.push({ kind: 'dictation', prompt: 'Listen and type what you hear.', answer: dictSource.target, gloss: dictSource.gloss, speakText: dictSource.target });
  }
  // Due mistakes come back first (error book: tomorrow, +3, +7, +14 days).
  const reviews = reviewQuestions(3);
  lesson = {
    data, questions: [...reviews, ...shuffle(questions)], index: 0,
    correct: 0, total: 0, selected: null, answered: false,
    built: [], poolState: [], xpStart: state.xp, showTip: !!data.tip, retried: false, lastOk: null,
  };
  $('#mainView').hidden = true;
  $('#lessonView').hidden = false;
  document.body.classList.add('is-in-lesson');
  document.documentElement.classList.add('is-in-lesson');
  window.scrollTo({ top: 0 });
  // Direct start: one tap on the path node opens the first question
  // immediately (no intro gate). The word list stays in the Words tab and
  // must never block the first tap.
  renderQuestion();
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

function setAnswerHint(text) {
  const el = $('#answerHint');
  if (el) el.textContent = text || '';
}
function renderQuestion() {
  $('#lessonView').classList.remove('feedback-open');
  $('#lessonIntro').hidden = true;
  // No tip screen before the first exercise: one tap on the path starts
  // practising immediately.
  lesson.tipScreen = false;
  $('#lessonIntro').hidden = true;
  $('#checkBtn').textContent = 'Check answer';
  const q = lesson.questions[lesson.index];
  $('#questionPrompt').setAttribute('dir', 'auto');
  $('#buildLine').setAttribute('dir', currentCourse.code === 'ar' ? 'rtl' : 'ltr');
  const total = lesson.questions.length;
  $('#lessonBar').style.width = `${Math.round((lesson.index / total) * 100)}%`;
  $('#lessonTrack').setAttribute('aria-valuenow', Math.round((lesson.index / total) * 100));
  $('#lessonCount').textContent = `${lesson.index + 1} / ${total}`;
  $('#lessonMeta').textContent = `${lesson.data.unitTitle} · ${lesson.data.title} · +${Math.max(0, state.xp - (typeof lesson.xpStart === 'number' ? lesson.xpStart : state.xp))} XP` + (q.review ? ' · Review' : '');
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

  if (q.kind === 'dictation') {
    $('#questionKind').textContent = 'Dictation — listen, type, check, repeat aloud';
    $('#questionPrompt').textContent = 'Tap play, listen, then type what you hear.';
    const speakBtn = $('#speakBtn');
    speakBtn.hidden = false;
    speakBtn.textContent = '▶ Play';
    speakBtn.onclick = () => speak(q.speakText);
    $('#choiceList').hidden = true;
    $('#buildArea').hidden = true;
    $('#dictationArea').hidden = false;
    const din = $('#dictationInput');
    din.value = '';
    din.disabled = false;
    din.addEventListener('input', () => { check.disabled = din.value.trim().length === 0; setAnswerHint(din.value.trim() ? 'Now tap Check answer.' : 'Listen first, then type what you hear.'); });
    setAnswerHint('Listen first, then type what you hear.');
    setTimeout(() => speak(q.speakText), 450);
    setTimeout(() => { try { din.focus({ preventScroll: true }); } catch { /* noop */ } }, 60);
  } else if (q.kind === 'choice' || q.kind === 'listen') {
    if (q.kind === 'listen') {
      $('#questionKind').textContent = 'Listening — tap play, then choose';
      $('#questionPrompt').textContent = 'Tap play and listen carefully.';
    } else {
      $('#questionKind').textContent = q.promptLang === currentCourse.code
        ? `What does this ${currentCourse.name} mean?`
        : `How do you say this in ${currentCourse.name}?`;
      $('#questionPrompt').textContent = q.prompt;
    }
    const speakBtn = $('#speakBtn');
    speakBtn.hidden = false;
    if (q.kind === 'listen' || q.kind === 'dictation') { speakBtn.textContent = '▶ Play'; } else { speakBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.5 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>'; }
    speakBtn.onclick = () => speak(q.speakText);
    setAnswerHint(q.kind === 'listen' ? 'Tap play, listen, choose an answer, then tap Check answer.' : 'Tap an answer, then tap Check answer.');
    if (q.kind === 'listen') setTimeout(() => speak(q.speakText), 450);
    $('#choiceList').hidden = false;
    $('#buildArea').hidden = true;
    $('#dictationArea').hidden = true;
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
        setAnswerHint('Selected: ' + c + ' — now tap Check answer.');
      });
      list.appendChild(btn);
    });
  } else {
    $('#questionKind').textContent = `Build the ${currentCourse.name} sentence`;
    $('#questionPrompt').textContent = q.prompt;
    $('#speakBtn').hidden = true;
    $('#choiceList').hidden = true;
    $('#dictationArea').hidden = true;
    $('#buildArea').hidden = false;
    $('#buildHint').textContent = 'Tap the tiles in the right order.';
    const clearBtn = $('#buildClear');
    if (clearBtn && !clearBtn.dataset.wired) {
      clearBtn.dataset.wired = '1';
      clearBtn.addEventListener('click', () => {
        if (!lesson || lesson.answered) return;
        lesson.poolState.forEach((t) => { t.used = false; });
        lesson.built = [];
        drawBuild();
      });
    }
    setAnswerHint('Tap the tiles in the right order, then tap Check answer.');
    renderBuild(q);
  }
  // Free speaking practice on every question: always available before and
  // after checking (never locked by a first miss). The learner can listen
  // and speak into the microphone right inside the exercise.
  wireSpeaking(q);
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
  const nPlaced = lesson.built.length;
  const bhEl = $('#buildHint');
  if (bhEl) bhEl.textContent = nPlaced === 0 ? 'Tap the tiles in the right order. Tap a placed word to remove it.' : nPlaced + (nPlaced === 1 ? ' word' : ' words') + ' placed — tap a placed word to take it back.';
  setAnswerHint(nPlaced === 0 ? 'Tap the tiles in the right order, then tap Check answer.' : 'Now tap Check answer — or tap a placed word to take it back.');
}

function checkAnswer() {
  if (!lesson || lesson.answered) return;
  if (lesson.tipScreen) { lesson.tipScreen = false; renderQuestion(); return; }
  const q = lesson.questions[lesson.index];
  lesson.answered = true;
  const isRetry = !!lesson.retried;
  if (!isRetry) lesson.total++;
  let ok = false;
  if (q.kind === 'dictation') {
    const typed = normText($('#dictationInput').value);
    ok = typed.length > 0 && typed === normText(q.answer);
    $('#dictationInput').disabled = true;
  } else if (q.kind === 'choice' || q.kind === 'listen') {
    ok = lesson.selected === q.answer;
    // First miss must not turn the correct card green — that gives the answer
    // away. Green reveal only on a correct answer or on the second miss
    // (retry). A first miss only marks the learner's own pick as wrong.
    const mayReveal = ok || !!lesson.retried;
    $$('#choiceList .choice').forEach((el) => {
      const txt = el.lastChild.textContent;
      el.classList.remove('is-selected');
      if (mayReveal && txt === q.answer) el.classList.add('is-correct');
      else if (txt === lesson.selected) el.classList.add('is-wrong');
      else if (mayReveal) el.classList.add('is-dim');
    });
  } else {
    const guess = lesson.built.map((t) => t.word).join(' ');
    ok = guess === q.answerText;
  }
  if (!ok && window.NoirReview) {
    const meaning = q.kind === 'build' ? q.prompt : (q.promptLang === 'es' ? q.answer : q.prompt);
    window.NoirReview.recordMistake({ course: currentCourse, phrase: q.speakText, meaning });
  }
  lesson.lastOk = ok;
  if (ok && !isRetry) {
    lesson.correct++;
    state.xp += XP_PER_CORRECT;
    const tk = todayKey(0);
    state.dailyXp[tk] = (state.dailyXp[tk] || 0) + XP_PER_CORRECT;
    pulsePill('#pillXp');
    pulsePill('#pillGoal');
  }
  if (!isRetry) {
    const att = state.attempts[lesson.data.id] || { correct: 0, total: 0 };
    att.correct += ok ? 1 : 0;
    att.total += 1;
    state.attempts[lesson.data.id] = att;
  }
  saveState();
  renderStats();
  const metaNow = $('#lessonMeta');
  if (metaNow) metaNow.textContent = `${lesson.data.unitTitle} · ${lesson.data.title} · +${Math.max(0, state.xp - (typeof lesson.xpStart === 'number' ? lesson.xpStart : state.xp))} XP` + (q.review ? ' · Review' : '');

  const fb = $('#feedback');
  fb.hidden = false;
  fb.classList.toggle('is-wrong', !ok);
  $('#checkBtn').hidden = true;
  setAnswerHint('');
  $('#feedbackTitle').textContent = ok ? '✓ Correct — well done.' : '✗ Not quite.';
  // First miss: do not reveal the answer. The learner gets the same question
  // again via Try again and finds it themselves. Only a second miss (on the
  // retry) reveals the correct answer, then Continue moves on without XP.
  const revealAnswer = !ok && isRetry;
  if (ok) {
    $('#feedbackText').textContent = isRetry
      ? 'Nice recovery. Keep going.'
      : q.kind === 'build' ? `“${q.answerText}” — +${XP_PER_CORRECT} XP.`
      : q.kind === 'dictation' ? `You typed it right — +${XP_PER_CORRECT} XP. Now say it aloud once.`
      : `+${XP_PER_CORRECT} XP. Keep going.`;
  } else if (!revealAnswer) {
    $('#feedbackText').textContent = q.kind === 'dictation'
      ? 'Listen again, then try again — you can do this.'
      : q.kind === 'build'
        ? 'Not in that order yet. Tap “Try again”, move the tiles, and build it step by step.'
        : 'Look at the choices again and tap “Try again”.';
  } else {
    $('#feedbackText').textContent = q.kind === 'build'
      ? `The sentence is: “${q.answerText}” (${q.prompt}). Tap Continue when ready.`
      : q.kind === 'dictation'
        ? `It was: “${q.answer}”. Listen again and say it aloud, then tap Continue.`
        : `The correct answer is: “${q.answer}”. Tap Continue when ready.`;
  }
  const phraseEl = $('#practicePhrase');
  // First miss: the practice phrase must not give the answer away either.
  // Hide the phrase text (and disable its audio buttons) until the learner
  // has answered correctly or missed twice. Only then is it shown for
  // listen-and-repeat practice.
  const firstMiss = !ok && !isRetry;
  phraseEl.textContent = firstMiss ? '' : q.speakText;
  phraseEl.classList.toggle('is-hidden-phrase', firstMiss);
  phraseEl.setAttribute('aria-hidden', firstMiss ? 'true' : 'false');
  // Same rule for the free speaking area: the target text appears only
  // after a correct answer or the second miss — never before answering.
  if (!firstMiss) revealSpeakingTarget(q.speakText);
  const speakBtnEl = $('#practiceSpeak');
  // Listening stays available on a first miss too (audio only, no text shown).
  speakBtnEl.disabled = false;
  speakBtnEl.title = firstMiss ? 'Listen — the text stays hidden until your next try' : '';
  speakBtnEl.onclick = () => speak(q.speakText);
  const slowBtnEl = $('#practiceSlow');
  if (slowBtnEl) slowBtnEl.onclick = () => speak(q.speakText, 0.62);
  const micBtn = $('#practiceMic');
  const micOut = $('#practiceResult');
  if (micOut) micOut.textContent = '';
  if (micBtn) {
    // Speaking stays a free exercise — never locked. On a first miss the
    // buttons stay enabled, but they never show the target phrase: listening
    // plays audio only (no text) and the mic compares against the hidden
    // target without printing it. The phrase text itself only appears after
    // a correct answer or the second miss.
    if (firstMiss) {
      micBtn.disabled = false;
      micBtn.title = 'Say it aloud — your answer stays hidden until your next try';
      micBtn.textContent = '🎙 Say it aloud';
      micBtn.onclick = () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          if (micOut) micOut.textContent = 'Beta: this browser cannot check your voice. Listen once more, then say it aloud yourself — your answer stays hidden until your next try.';
          speak(q.speakText);
          return;
        }
        if (micOut) micOut.textContent = 'Listening… say your answer now.';
        const rec = new SR();
        rec.lang = SPEECH_CODES[currentCourse.code] || 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onresult = (e) => {
          const heard = (e.results[0][0].transcript || '').trim();
          const match = !!heard && normText(heard) === normText(q.speakText);
          if (micOut) micOut.textContent = match
            ? `✓ Heard: “${heard}” — that matches. Well spoken.`
            : heard ? `Heard: “${heard}”. Not quite yet — listen again and try once more.` : 'Nothing heard. Tap again and say it clearly.';
        };
        rec.onerror = (e) => {
          const err = (e && e.error) || '';
          if (micOut) micOut.textContent = (err === 'not-allowed' || err === 'service-not-allowed')
            ? 'Microphone permission was blocked. Allow microphone access for this site, then tap again.'
            : 'Microphone did not hear anything. Allow mic access and try again — or just repeat aloud after listening.';
        };
        rec.onend = () => { if (micOut && micOut.textContent === 'Listening… say your answer now.') micOut.textContent = 'Finished listening. Tap the mic to try again.'; };
        try { rec.start(); } catch { if (micOut) micOut.textContent = 'Could not start the microphone here. Listening and repeating aloud still works.'; }
      };
    }
    else {
    micBtn.textContent = '🎙 Say it (Beta)';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      micBtn.disabled = false;
      micBtn.title = 'Say it aloud practice (Beta)';
      micBtn.onclick = () => {
        if (micOut) micOut.textContent = 'Say-it (Beta): voice recognition is not available in this browser. Listen once more, then say “' + q.speakText + '” aloud yourself.';
        speak(q.speakText);
      };
    } else {
      micBtn.disabled = false;
      micBtn.onclick = () => {
        if (micOut) micOut.textContent = 'Listening… say the phrase now.';
        const rec = new SR();
        rec.lang = SPEECH_CODES[currentCourse.code] || 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onresult = (e) => {
          const heard = (e.results[0][0].transcript || '').trim();
          const normalizedHeard = normText(heard);
          const match = !!normalizedHeard && normalizedHeard === normText(q.speakText);
          if (micOut) micOut.textContent = match
            ? `Heard: “${heard}” — that matches. Well spoken.`
            : `Heard: “${heard}”. Target: “${q.speakText}”. Listen once more and try again.`;
        };
        rec.onerror = () => { if (micOut) micOut.textContent = 'Microphone did not hear anything. Allow mic access and try again — or just repeat aloud after listening.'; };
        rec.onend = () => { if (micOut && micOut.textContent === 'Listening… say the phrase now.') micOut.textContent = 'Finished listening. Tap the mic to try again.'; };
        try { rec.start(); } catch { if (micOut) micOut.textContent = 'Could not start the microphone here. Listening and repeating aloud still works.'; }
      };
    }
    }
  }
  const shadowBtn = $('#practiceShadow');
  if (shadowBtn) {
    if (firstMiss) {
      // Shadow stays available (audio passes only); the phrase text stays
      // hidden the whole time so nothing is given away on a first miss.
      shadowBtn.disabled = false;
      shadowBtn.title = 'Shadow practice — text stays hidden until your next try';
      shadowBtn.onclick = () => {
        const phrase = q.speakText;
        const passes = [
          { rate: 0.75, label: 'Shadow 1/3 — slow. Listen and repeat aloud.' },
          { rate: 1.0, label: 'Shadow 2/3 — normal speed. Repeat aloud.' },
          { rate: 1.0, label: 'Shadow 3/3 — from memory. Say it without looking.' },
        ];
        let i = 0;
        const playPass = () => {
          if (i >= passes.length) {
            if (micOut) micOut.textContent = 'Shadowing done — that counts as speaking practice. (Beta: device voice, not a native speaker.)';
            return;
          }
          const pass = passes[i];
          phraseEl.classList.add('is-hidden-phrase');
          phraseEl.textContent = '';
          if (micOut) micOut.textContent = pass.label;
          const started = speak(phrase, pass.rate, () => { i++; setTimeout(playPass, 450); });
          if (!started) { i++; setTimeout(playPass, 1200); }
        };
        playPass();
      };
    }
    else {
    shadowBtn.onclick = () => {
      const phrase = q.speakText;
      const words = phrase.split(/\s+/).filter(Boolean).length || 1;
      const passes = [
        { rate: 0.75, hide: false, label: 'Shadow 1/3 — slow, with the text. Say it with the voice.' },
        { rate: 1.0, hide: false, label: 'Shadow 2/3 — normal speed, with the text.' },
        { rate: 1.0, hide: true, label: 'Shadow 3/3 — normal speed, text hidden. Say it from memory.' },
      ];
      let i = 0;
      const playPass = () => {
        if (i >= passes.length) {
          phraseEl.classList.remove('is-hidden-phrase');
          if (micOut) micOut.textContent = 'Shadowing done — that counts as speaking practice. (Beta: device voice, not a native speaker.)';
          return;
        }
        const pass = passes[i];
        phraseEl.classList.toggle('is-hidden-phrase', pass.hide);
        if (micOut) micOut.textContent = pass.label;
        state.aloudSeconds = (state.aloudSeconds || 0) + Math.max(2, Math.round(words / (2.4 * pass.rate)));
        saveState();
        const started = speak(phrase, pass.rate, () => { i++; setTimeout(playPass, 450); });
        if (!started) { i++; setTimeout(playPass, 1200); }
      };
      playPass();
    };
    }
  }
  const fbNext = $('#feedbackNext');
  fbNext.textContent = (!ok && !isRetry) ? 'Try again' : 'Continue';
  // The feedback card is pinned at the bottom — scroll the free speaking
  // area to the top of the question scroller (extra bottom room comes
  // from .feedback-open) so Listen / Tap & speak stay fully tappable
  // and nothing is covered.
  $('#lessonView').classList.add('feedback-open');
  const speakAreaEl = $('#speakArea');
  if (speakAreaEl) {
    // On very short phones the pinned feedback card is tall; scrolling the
    // speak area to the very top can still leave its buttons under the
    // card. Scroll so the LAST speak button ends above the feedback card.
    requestAnimationFrame(() => {
      const fbCard = $('#feedback');
      const cardTop = fbCard ? fbCard.getBoundingClientRect().top : window.innerHeight;
      const areaRect = speakAreaEl.getBoundingClientRect();
      const buttons = speakAreaEl.querySelectorAll('.speak-actions .button');
      const lastBtn = buttons[buttons.length - 1];
      // The question area is the scroller (window stays put on phones),
      // so adjust ITS scrollTop until the last speak button is clear.
      const scroller = $('#questionArea');
      if (lastBtn && scroller) {
        const overflow = lastBtn.getBoundingClientRect().bottom - cardTop + 12;
        if (overflow > 0) {
          scroller.scrollBy({ top: overflow, behavior: 'smooth' });
        } else if (areaRect.top < 8) {
          speakAreaEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      } else {
        speakAreaEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    });
  }
  fbNext.focus({ preventScroll: true });
}

function nextQuestion() {
  if (lesson.lastOk === false && !lesson.retried) {
    lesson.retried = true;
    lesson.lastOk = null;
    renderQuestion();
    return;
  }
  lesson.retried = false;
  lesson.lastOk = null;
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
  state.lessonsToday[tk] = (state.lessonsToday[tk] || 0) + 1;
  const streak = currentStreak();
  if (streak > state.bestStreak) state.bestStreak = streak;
  state.lastDay = tk;
  // One XP rule for every display: 10 XP per first-try correct answer,
  // credited immediately when answering (no retry XP, no end bonus).
  // The running lesson header, the completion card and the total XP pill
  // therefore always show exactly the same earned value.
  const earnedXp = lesson.correct * XP_PER_CORRECT;
  saveState();

  const totalQuestions = lesson.questions.length;
  $('#lessonBar').style.width = '100%';
  $('#lessonTrack').setAttribute('aria-valuenow', 100);
  $('#lessonCount').textContent = `${totalQuestions} / ${totalQuestions}`;
  // Header line on the completion screen must show the same earned XP as
  // the card (previously it lagged one question/bonus behind).
  const metaEl = $('#lessonMeta');
  if (metaEl) metaEl.textContent = `${data.unitTitle} · ${data.title} · +${earnedXp} XP`;
  $('#questionArea').hidden = true;
  $('#lessonFooter').hidden = true;
  $('#lessonComplete').hidden = false;
  $('#completeStars').innerHTML = starsHtml(stars);
  $('#completeTitle').textContent = stars === 3 ? 'Perfect lesson.' : stars === 2 ? 'Lesson complete.' : 'Lesson finished.';
  $('#completeCopy').textContent = `${data.title} is complete. Return whenever you like.`;
  $('#completeXp').textContent = `+${earnedXp} XP`;
  $('#completeAccuracy').textContent = `${lesson.correct} of ${lesson.total} correct first try · ${totalQuestions} questions`;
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
  stopSpeakingListen();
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
$('#continueBtn')?.addEventListener('click', () => {
  window.NoirShadow.open({ course: currentCourse, phrases: todayPhrases(), onComplete: (result) => {
    state.spokenSeconds += Math.max(0, Number(result.secondsSpoken) || 0);
    state.recallCount += Math.max(0, Number(result.recallCount) || 0);
    const tk = todayKey();
    const xp = state.shadowDays[tk] ? 0 : 30;
    state.shadowDays[tk] = true;
    finishDailySession(xp);
  }});
});
$('#openDictation')?.addEventListener('click', () => {
  window.NoirDictation.open({ course: currentCourse, phrases: todayPhrases(),
    onMistake: (data) => window.NoirReview.recordMistake(data),
    onComplete: (result) => finishDailySession(Math.max(0, Number(result.correct) || 0) * 10)
  });
});
$('#openScene')?.addEventListener('click', () => window.NoirScene.open());
$('#openReview')?.addEventListener('click', () => window.NoirReview.open({ course: currentCourse }));
$('#introStart').addEventListener('click', renderQuestion);
$('#checkBtn').addEventListener('click', checkAnswer);
$('#feedbackNext').addEventListener('click', nextQuestion);
$('#lessonClose').addEventListener('click', leaveLesson);
$('#completeBack').addEventListener('click', leaveLesson);
$('#wordSearch').addEventListener('input', (e) => renderWords(e.target.value));
$$('.goal-choice button').forEach((b) => {
  b.addEventListener('click', () => {
    state.dailyGoal = Number(b.dataset.goal);
    state.goalMode = 'xp';
    saveState();
    renderStats();
    renderProgress();
    toast(`Optional XP target set to ${state.dailyGoal} XP.`);
  });
});
$('#resetBtn').addEventListener('click', () => {
  // Some in-app browsers block native confirm() dialogs; fall back to a
  // two-tap arm so the reset button always does something visible.
  const btn = $('#resetBtn');
  if (btn && btn.dataset.armed !== '1') {
    btn.dataset.armed = '1';
    btn.textContent = 'Tap again to really reset';
    toast('Reset armed — tap “Tap again to really reset” to clear progress on this device.');
    setTimeout(() => { if (btn) { btn.dataset.armed = ''; btn.textContent = 'Reset progress'; } }, 4000);
    return;
  }
  if (btn) { btn.dataset.armed = ''; btn.textContent = 'Reset progress'; }
  state = defaultState();
  setCourse(state.course);
  languageSelect.value = state.course;
  saveState();
  renderStats();
  renderPath();
  renderProgress();
  toast('Progress reset. Fresh start.');
});

/* ---------- Logout (keeps per-email progress on this device) ---------- */
function logOut() {
  // Save the current account's progress first, then drop only the session.
  // The account (hashed password) and its per-email progress stay untouched,
  // so logging back in with the same e-mail restores everything.
  saveState();
  try { localStorage.removeItem(SESSION_KEY); } catch { /* private mode */ }
  window.location.href = window.location.pathname;
}
['#logoutBtn', '#logoutBtnProgress'].forEach((sel) => {
  const btn = $(sel);
  if (btn) btn.addEventListener('click', logOut);
});
const accountLine = $('#accountEmailLine');
if (accountLine && state.profile?.email) {
  accountLine.textContent = `Signed in as ${state.profile.email}. Log out keeps your progress saved on this device for this e-mail.`;
}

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

/* Local account on this device only: GitHub Pages has no server, so there is
   no real Apple/Google sign-in and no email is sent. For Google/Email the
   user registers locally with email + password (min. 8 chars, repeated);
   only a SHA-256 hash (email as salt) is stored locally. For Apple/iCloud
   only the email is checked locally; no Apple password is ever asked. */
const ONBOARD_STEPS = ['account', 'why', 'heard', 'language'];
let onboardDraft = { method: 'google', mode: 'signup', email: '', why: null, heard: null, course: null };
let onboardBusy = false;
function setOnboardBusy(busy, label) {
  onboardBusy = busy;
  const btn = $('#onboardContinue');
  if (!btn) return;
  btn.disabled = busy;
  const signup = onboardDraft.mode === 'signup';
  btn.textContent = busy ? (label || 'Checking…') : (signup ? 'Create account' : 'Log in');
  btn.setAttribute('aria-busy', String(busy));
}
function setAuthMode(mode) {
  onboardDraft.mode = mode;
  const signup = mode === 'signup';
  const title = $('#authTitle');
  if (title) title.textContent = signup ? 'Create your account' : 'Welcome back';
  const copy = $('#authCopy');
  if (copy) copy.textContent = signup
    ? 'Create an account with your e-mail and a password. Your progress is saved on this device.'
    : 'Log in with the e-mail and password you created on this device.';
  if (onboardDraft.method === 'apple') {
    if (copy) copy.textContent = signup
      ? 'Continue with your Apple ID e-mail. No Apple password is asked or stored in this app.'
      : 'Log in with the Apple ID e-mail you used on this device. No Apple password is asked here.';
  }
  const confirmBlock = $('#passwordConfirmBlock');
  if (confirmBlock) confirmBlock.hidden = !signup || onboardDraft.method === 'apple';
  const su = $('#modeSignup');
  const li = $('#modeLogin');
  if (su) { su.classList.toggle('is-selected', signup); su.setAttribute('aria-checked', String(signup)); }
  if (li) { li.classList.toggle('is-selected', !signup); li.setAttribute('aria-checked', String(!signup)); }
  const err = $('#authError');
  if (err) err.hidden = true;
  setOnboardBusy(false);
}

function setAuthMethod(method) {
  onboardDraft.method = method;
  const apple = method === 'apple';
  const g = $('#methodGoogle');
  const a = $('#methodApple');
  if (g) { g.classList.toggle('is-selected', !apple); g.setAttribute('aria-checked', String(!apple)); }
  if (a) { a.classList.toggle('is-selected', apple); a.setAttribute('aria-checked', String(apple)); }
  const fields = $('#passwordFields');
  if (fields) fields.hidden = apple;
  const note = $('#providerNote');
  if (note) note.textContent = apple
    ? 'Local demo on this device: your Apple ID e-mail is only checked and saved locally. No Apple account is connected, no Apple password is asked, and nothing is sent.'
    : 'Local demo on this device: no real Google or Apple account is connected and nothing is sent. GitHub Pages has no server.';
  setAuthMode(onboardDraft.mode);
}
function onboardShow(step) {
  ONBOARD_STEPS.forEach((s) => {
    const el = document.querySelector(`#onboarding .onboard-step[data-step="${s}"]`);
    if (el) el.hidden = s !== step;
  });
  const idx = ONBOARD_STEPS.indexOf(step);
  const bar = $('#onboardBar');
  if (bar) bar.style.width = `${Math.round(((idx + 1) / ONBOARD_STEPS.length) * 100)}%`;
  const first = document.querySelector(`#onboarding .onboard-step[data-step="${step}"] input, #onboarding .onboard-step[data-step="${step}"] button:not([disabled])`);
  if (first) first.focus({ preventScroll: true });
}
function onboardFinish() {
  state.profile = {
    method: onboardDraft.method,
    email: onboardDraft.email,
    why: onboardDraft.why,
    heard: onboardDraft.heard,
    at: todayKey(),
  };
  if (onboardDraft.course) {
    state.course = onboardDraft.course;
    setCourse(state.course);
    languageSelect.value = state.course;
  }
  saveState();
  renderStats();
  renderPath();
  renderWords();
  renderProgress();
  // Straight to the course path — no extra welcome page in between.
  const root = $('#onboarding');
  if (root) root.hidden = true;
  document.body.classList.remove('is-onboarding');
  showView('learn');
  toast(`Your first ${currentCourse.name} lesson is unlocked.`);
}
function onboardPick(container, onPick) {
  if (!container) return;
  container.querySelectorAll('.onboard-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.onboard-option').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
      onPick(btn.dataset.value);
    });
  });
}
function initOnboarding() {
  const root = $('#onboarding');
  if (!root) return;
  const sessionEmail = localStorage.getItem(SESSION_KEY);
  if (sessionEmail && loadAccounts()[sessionEmail]) {
    activateAccountState(sessionEmail, 'google');
    return;
  }
  if (sessionEmail) return;
  if (state.profile && state.profile.email) {
    const known = loadAccounts()[normalizeEmail(state.profile.email)];
    if (!known) return;
  }
  root.hidden = false;
  document.body.classList.add('is-onboarding');
  // Language options (all six courses).
  const langWrap = $('#onboardLanguages');
  if (langWrap) {
    COURSES.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'onboard-option onboard-language';
      b.dataset.value = c.code;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.innerHTML = `<span class="onboard-lang-name">${c.name}</span><span class="onboard-lang-native">${c.native}</span>`;
      langWrap.appendChild(b);
    });
  }
  $('#modeSignup')?.addEventListener('click', () => setAuthMode('signup'));
  $('#modeLogin')?.addEventListener('click', () => setAuthMode('login'));
  // Provider choice cards (Apple/iCloud vs Google/Email) at the top.
  $('#methodGoogle')?.addEventListener('click', () => setAuthMethod('google'));
  $('#methodApple')?.addEventListener('click', () => setAuthMethod('apple'));
  const wirePasswordToggle = (inputId, buttonId) => {
    const input = $(inputId);
    const btn = $(buttonId);
    if (!input || !btn) return;
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      input.focus({ preventScroll: true });
    });
  };
  wirePasswordToggle('#onboardPassword', '#passwordToggle');
  wirePasswordToggle('#onboardPasswordConfirm', '#passwordConfirmToggle');
  // Clear only the touched field's own error while typing (a real app
  // keeps the other messages until their fields are fixed).
  const fieldErrors = {
    '#onboardEmail': ['#emailError', '#authError'],
    '#onboardPassword': ['#passwordError', '#passwordConfirmError', '#authError'],
    '#onboardPasswordConfirm': ['#passwordConfirmError', '#authError'],
  };
  Object.entries(fieldErrors).forEach(([sel, ids]) => {
    const el = $(sel);
    if (!el) return;
    el.addEventListener('input', () => {
      ids.forEach((id) => { const e2 = $(id); if (e2) e2.hidden = true; });
    });
  });
  const continueDemo = async () => {
    if (onboardBusy) return;
    const signup = onboardDraft.mode === 'signup';
    const emailInput = $('#onboardEmail');
    const password = $('#onboardPassword');
    const confirmInput = $('#onboardPasswordConfirm');
    const emailError = $('#emailError');
    const passwordError = $('#passwordError');
    const confirmError = $('#passwordConfirmError');
    const authError = $('#authError');
    const showAuthError = (msg, focusEl) => {
      if (authError) { authError.textContent = msg; authError.hidden = false; }
      focusEl?.focus({ preventScroll: true });
    };
    if (emailError) emailError.hidden = true;
    if (passwordError) passwordError.hidden = true;
    if (confirmError) confirmError.hidden = true;
    const email = normalizeEmail(emailInput?.value || '');
    if (!validEmail(email)) {
      if (emailError) emailError.hidden = false;
      emailInput?.focus({ preventScroll: true });
      return;
    }
    const apple = onboardDraft.method === 'apple';
    if (apple) {
      // Apple/iCloud path: only the e-mail is checked locally. No Apple
      // password is ever asked, and no real Apple account is connected
      // (GitHub Pages has no server). One account per e-mail: if this
      // e-mail already has a password account, the local app password is
      // required first (the Apple card only re-labels the account).
      const accounts = loadAccounts();
      const existingApple = accounts[email];
      if (existingApple && existingApple.hash) {
        // Show the password fields now (they were hidden for Apple) so the
        // learner can type the local password for this account.
        const fieldsNow = $('#passwordFields');
        if (fieldsNow) fieldsNow.hidden = false;
        const pwNow = password?.value || '';
        if (pwNow.length < 8) {
          if (passwordError) passwordError.hidden = false;
          password?.focus({ preventScroll: true });
          return;
        }
        setOnboardBusy(true, 'Checking…');
        try {
          const h = await hashPassword(email, pwNow);
          if (h !== existingApple.hash) {
            setOnboardBusy(false);
            showAuthError('Wrong password for this e-mail. Try again.', password);
            return;
          }
        } catch {
          setOnboardBusy(false);
          showAuthError('Something went wrong. Please try again.', password);
          return;
        }
        setOnboardBusy(false);
        if (password) password.value = '';
        accounts[email] = { ...existingApple, method: 'apple' };
        saveAccounts(accounts);
        onboardDraft.email = email;
        activateAccountState(email, 'apple');
        if (state.profile && state.profile.why) onboardFinish();
        else onboardShow('why');
        return;
      }
      if (signup && existingApple) {
        showAuthError('This e-mail already has an account on this device. Switch to “Log in”.', emailInput);
        return;
      }
      if (!signup && !existingApple) {
        showAuthError('No account with this e-mail on this device yet. Create one first.', emailInput);
        return;
      }
      if (!existingApple) {
        accounts[email] = { method: 'apple', email, hash: '', createdAt: todayKey() };
        saveAccounts(accounts);
      }
      onboardDraft.email = email;
      activateAccountState(email, 'apple');
      if (state.profile && state.profile.why) onboardFinish();
      else onboardShow('why');
      return;
    }
    const pw = password?.value || '';
    if (pw.length < 8) {
      if (passwordError) passwordError.hidden = false;
      password?.focus({ preventScroll: true });
      return;
    }
    if (signup && (confirmInput?.value || '') !== pw) {
      if (confirmError) confirmError.hidden = false;
      confirmInput?.focus({ preventScroll: true });
      return;
    }
    setOnboardBusy(true, 'Checking…');
    try {
      const hash = await hashPassword(email, pw);
      const accounts = loadAccounts();
      const existing = accounts[email];
      if (signup) {
        if (existing) {
          setOnboardBusy(false);
          showAuthError('This e-mail already has an account on this device. Switch to “Log in”.', password);
          return;
        }
        accounts[email] = { method: 'google', email, hash, createdAt: todayKey() };
        saveAccounts(accounts);
        onboardDraft.email = email;
        activateAccountState(email, 'google');
        if (password) password.value = '';
        if (confirmInput) confirmInput.value = '';
        setOnboardBusy(false);
        onboardShow('why');
      } else {
        if (!existing) {
          setOnboardBusy(false);
          showAuthError('No account with this e-mail on this device yet. Create one first.', emailInput);
          return;
        }
        if (existing.hash !== hash) {
          setOnboardBusy(false);
          showAuthError('Wrong password for this e-mail. Try again.', password);
          return;
        }
        onboardDraft.email = email;
        activateAccountState(email, 'google');
        if (password) password.value = '';
        setOnboardBusy(false);
        if (state.profile && state.profile.why) onboardFinish();
        else onboardShow('why');
      }
    } catch {
      setOnboardBusy(false);
      showAuthError('Something went wrong. Please try again.', password);
    }
  };
  $('#onboardContinue')?.addEventListener('click', continueDemo);
  $('#onboardEmail')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') continueDemo();
  });
  $('#onboardPassword')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') continueDemo();
  });
  $('#onboardPasswordConfirm')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') continueDemo();
  });
  $('#onboardPasswordConfirm')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') continueDemo();
  });
  onboardPick(document.querySelector('#onboarding .onboard-step[data-step="why"] .onboard-options'), (v) => {
    onboardDraft.why = v;
    const btn = $('#whyContinue');
    if (btn) btn.disabled = false;
  });
  $('#whyContinue')?.addEventListener('click', () => onboardShow('heard'));
  $('#whySkip')?.addEventListener('click', () => { onboardDraft.why = 'skip'; onboardShow('heard'); });
  onboardPick(document.querySelector('#onboarding .onboard-step[data-step="heard"] .onboard-options'), (v) => {
    onboardDraft.heard = v;
    const btn = $('#heardContinue');
    if (btn) btn.disabled = false;
  });
  $('#heardContinue')?.addEventListener('click', () => onboardShow('language'));
  $('#heardSkip')?.addEventListener('click', () => { onboardDraft.heard = 'skip'; onboardShow('language'); });
  onboardPick(langWrap, (v) => {
    onboardDraft.course = v;
    const btn = $('#languageContinue');
    if (btn) btn.disabled = false;
  });
  $('#languageContinue')?.addEventListener('click', onboardFinish);
  setAuthMethod('google');
  onboardShow('account');
}
initOnboarding();
/* Rebuild the winding path when the viewport crosses a breakpoint, so the
   offsets and the connector curve always match the current width. */
let lastPathScale = window.innerWidth <= 640 ? 0.5 : window.innerWidth <= 900 ? 0.8 : 1;
let pathResizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(pathResizeTimer);
  pathResizeTimer = setTimeout(() => {
    const scale = window.innerWidth <= 640 ? 0.5 : window.innerWidth <= 900 ? 0.8 : 1;
    if (scale !== lastPathScale) {
      lastPathScale = scale;
      if (!document.body.classList.contains('is-in-lesson')) renderPath();
    }
  }, 180);
});
