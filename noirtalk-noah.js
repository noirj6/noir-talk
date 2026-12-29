'use strict';
/* NOIR Talk — Noah, the local learning helper.
   Noah runs entirely on this device: no server, no API key, nothing is sent.
   Every answer comes from the words and sentences already inside NOIR Talk
   (all courses). If a word is not in the lessons, Noah says so honestly and
   suggests nearby words instead of inventing a translation. */
(function () {
  const HISTORY_KEY = 'noir-talk-noah-v1';
  const $ = (s, r) => (r || document).querySelector(s);

  /* ---------- Safe access to app.js globals (loaded before this file) ---------- */
  function course() {
    try { return currentCourse; } catch { return COURSES[0]; }
  }
  function allWords() {
    try { return ALL_WORDS || []; } catch { return []; }
  }
  function currentLesson() {
    try { return (typeof lesson !== 'undefined' && lesson) ? lesson : null; } catch { return null; }
  }
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function norm(s) {
    try { return normText(s || ''); } catch {
      return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
  }
  function pronOf(text) {
    try {
      const map = (globalThis.NOIR_PRONUNCIATION || {})[course().code];
      return map ? (map[text] || '') : '';
    } catch { return ''; }
  }
  function speakWord(text) {
    try { if (typeof speak === 'function') speak(text); } catch { /* voice is optional */ }
  }

  /* ---------- Knowledge from the built-in lessons ---------- */
  function buildIndex() {
    // Flatten every lesson of the CURRENT course: words + sentence builds.
    const c = course();
    const words = [];
    const builds = [];
    (c.units || []).forEach((u) => (u.lessons || []).forEach((l) => {
      (l.words || []).forEach(([target, en]) => words.push({ target, en, lesson: l.title, unit: u.title, lessonId: l.id }));
      (l.builds || []).forEach((b) => builds.push({ target: (b.es || []).join(' '), en: b.en || '', lesson: l.title, unit: u.title }));
    }));
    if (!words.length) allWords().forEach((w) => words.push({ target: w.es, en: w.en, lesson: '', unit: w.unit || '', lessonId: w.lessonId }));
    return { words, builds };
  }

  function findWord(query) {
    const q = norm(query);
    if (!q) return null;
    const { words } = buildIndex();
    const exact = words.find((w) => norm(w.target) === q || norm(w.en) === q);
    if (exact) return exact;
    const starts = words.find((w) => norm(w.target).startsWith(q) || norm(w.en).startsWith(q));
    if (starts) return starts;
    return words.find((w) => norm(w.target).includes(q) || norm(w.en).includes(q)) || null;
  }

  function exampleFor(word) {
    const { builds } = buildIndex();
    const t = norm(word.target);
    const hit = builds.find((b) => norm(b.target).split(' ').some((tok) => tok && t.includes(tok))) ||
      builds.find((b) => norm(b.en) && norm(word.en) && norm(b.en).includes(norm(word.en).split(' ')[0]));
    return hit || null;
  }

  function suggestionsFor(query) {
    const { words } = buildIndex();
    const q = norm(query);
    const scored = words.map((w) => {
      const a = norm(w.target), b = norm(w.en);
      let score = 0;
      if (q && a.includes(q[0]) && q.length > 1 && a.startsWith(q.slice(0, 2))) score += 2;
      if (q && b.startsWith(q.slice(0, 2))) score += 2;
      if (q && (a.includes(q) || b.includes(q))) score += 3;
      return { w, score };
    }).filter((x) => x.score > 0).sort((x, y) => y.score - x.score);
    const picks = scored.slice(0, 3).map((x) => x.w);
    if (picks.length < 3) {
      const extra = shuffleArr(words).slice(0, 3 - picks.length);
      extra.forEach((w) => { if (!picks.includes(w)) picks.push(w); });
    }
    return picks.slice(0, 3);
  }

  /* ---------- Answer builders (always from lesson data) ---------- */
  function explainWord(word) {
    const c = course();
    const lines = [];
    lines.push(`“${word.target}” means “${word.en}” in ${c.name}.`);
    const pron = pronOf(word.target);
    if (pron) lines.push(`Say it like: ${pron}.`);
    const ex = exampleFor(word);
    if (ex) lines.push(`Example from your lessons: “${ex.target}” — “${ex.en}”`);
    if (word.lesson) lines.push(`You learn it in “${word.lesson}”${word.unit ? ` (${word.unit})` : ''}.`);
    // Small grammar note, derived only from the phrase itself.
    if (c.code === 'es' && /^(el|la|los|las) /.test(word.target)) {
      lines.push(`Tiny grammar tip: “${word.target.split(' ')[0]}” is the Spanish article (the) in front of the word.`);
    }
    if (c.code === 'es' && (word.target.startsWith('¿') || word.target.startsWith('¡'))) {
      lines.push(`Tiny grammar tip: Spanish questions start with “¿” and end with “?” — the marks come in pairs.`);
    }
    if (c.code === 'fr' && /^l['’]/.test(word.target)) {
      lines.push(`Tiny grammar tip: “${word.target.split(/[\s']/)[0]}'” is short for “le/la” before a vowel sound.`);
    }
    return lines.join('\n');
  }

  function lessonHint() {
    const les = currentLesson();
    const c = course();
    if (!les || !les.questions || les.index >= les.questions.length) {
      return `You are on the ${c.name} path right now, not inside a lesson. Ask me about any word from your lessons — for example type: what does hello mean? Or tap “Quiz me”.`;
    }
    const q = les.questions[les.index];
    // Hard rule: a hint never quotes the current question's answer text.
    // (The lesson title is shown on the path screen, so it is safe to name;
    //  the actual answer phrase/word is never included here.)
    const lines = [`Hint for this ${c.name} question (no solution yet):`];
    if (q.kind === 'choice') lines.push(`Look at the choices and think which meaning you already know. Listen again if there is a speaker button.`);
    else if (q.kind === 'listen') lines.push(`Listen first, then choose. Say the sound quietly to yourself before you tap.`);
    else if (q.kind === 'dictation') lines.push(`Listen, picture the word shape, then type it. Break it into syllables in your head.`);
    else if (q.kind === 'build') lines.push(`Build it step by step: who does it, then what. Tap a tile, check the line, fix the order.`);
    else lines.push(`Take your time — use Listen, then say it aloud.`);
    lines.push(`Try your answer first. If you are stuck after trying, ask me again and I will explain the phrase.`);
    return lines.join('\n');
  }

  function translateAsk(text) {
    const c = course();
    // "how do i say X" / "how to say X" / "say X in spanish"
    let m = text.match(/how (?:do i|to|can i) say (.+?)(?:\s+in\s+\w+)?\??$/i);
    if (!m) m = text.match(/say (.+?) in \w+\??$/i);
    if (!m) m = text.match(/translate (.+?)\??$/i);
    if (!m) return null;
    const query = m[1].trim();
    const word = findWord(query);
    if (!word) return unknownAnswer(query);
    const pron = pronOf(word.target);
    return `In ${c.name} you say “${word.en}” as:\n“${word.target}”${pron ? `  (${pron})` : ''}\nTap the speaker on the word in Words to hear it, or find it in “${word.lesson}”.`;
  }

  function unknownAnswer(query) {
    const c = course();
    const sug = suggestionsFor(query);
    let out = `“${query}” is not in your ${c.name} lessons yet, so I will not invent a translation.\n`;
    if (sug.length) {
      out += `Closest words you do learn:\n` + sug.map((w) => `• “${w.target}” = “${w.en}”`).join('\n');
      out += `\nAsk me about one of those, or tap “Quiz me” to practice them.`;
    }
    return out;
  }

  function exampleAnswer() {
    const { builds, words } = buildIndex();
    const pool = builds.length ? builds : words.map((w) => ({ target: w.target, en: w.en, lesson: w.lesson }));
    if (!pool.length) return `I have no ${course().name} phrases loaded right now.`;
    const ex = pool[Math.floor(Math.random() * pool.length)];
    const pron = pronOf(ex.target);
    return `Here is a real sentence from your lessons (“${ex.lesson}”):\n“${ex.target}” — “${ex.en}”${pron ? `\nSay it like: ${pron}` : ''}\nTry saying it aloud, then tap “Give me a hint” if you want help.`;
  }

  function startQuiz(container) {
    const words = buildIndex().words;
    if (words.length < 4) return `I need a few more ${course().name} words for a quiz. Finish a lesson first, then ask again.`;
    const pick = words[Math.floor(Math.random() * words.length)];
    const wrongs = shuffleArr(words.filter((w) => w.en !== pick.en)).slice(0, 3).map((w) => w.en);
    const options = shuffleArr([pick.en, ...wrongs]);
    const qText = `Quiz time — no XP, just practice.\nWhat does “${pick.target}” mean?`;
    addBot(qText, container);
    const row = document.createElement('div');
    row.className = 'noah-quiz';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'noah-quiz-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        row.querySelectorAll('.noah-quiz-btn').forEach((b) => { b.disabled = true; });
        if (opt === pick.en) {
          btn.classList.add('is-right');
          const pron = pronOf(pick.target);
          addBot(`Correct — “${pick.target}” means “${pick.en}”.${pron ? ` Say it like: ${pron}.` : ''} Well done. Tap “Quiz me” for another one.`, container);
          speakWord(pick.target);
        } else {
          btn.classList.add('is-wrong');
          addBot(`Not quite — “${pick.target}” means “${pick.en}”. Listen once, say it aloud, then tap “Quiz me” to try again.`, container);
          speakWord(pick.target);
        }
      });
      row.appendChild(btn);
    });
    container.appendChild(row);
    scrollDown(container);
    return null; // question already added
  }

  function answerFor(rawText) {
    const text = (rawText || '').trim();
    const low = text.toLowerCase();
    const c = course();
    if (!text) return `Type a question, tap a chip below, or tap “Quiz me”.`;
    if (/^(hi|hello|hey)\b/.test(low) && text.length < 20) {
      return `Hello — I am Noah, your ${c.name} learning helper. Ask me what a word means, how to say something, or tap “Quiz me”.`;
    }
    if (/\bquiz\b/.test(low)) return 'quiz'; // handled specially (needs container)
    if (/\bnoir\b/i.test(text) && /(mean|french|franz|schwarz|black|bedeut)/i.test(text)) {
      return `NOIR means “black” in French — “schwarz”. It is the name of this whole house family: NOIR Talk, NOIR Manhwa and NOIR Music.`;
    }
    if (/\bhint\b|help me|stuck|how do i answer/.test(low)) return lessonHint();
    const translated = translateAsk(text);
    if (translated) return translated;
    // "what does X mean" / "explain X" / "meaning of X"
    let m = text.match(/what does (.+?) mean/i) || text.match(/explain (.+?)(?:\s+please)?\??$/i) ||
      text.match(/meaning of (.+?)\??$/i) || text.match(/^(.+?) means\??$/i) ||
      text.match(/^what is (.+?)\??$/i);
    if (m) {
      const query = m[1].trim();
      const word = findWord(query);
      return word ? explainWord(word) : unknownAnswer(query);
    }
    if (/example|sentence/.test(low)) return exampleAnswer();
    if (/show answer|give (me )?the answer|solution/.test(low)) {
      const les = currentLesson();
      if (les && les.questions && les.index < les.questions.length) {
        // Only explain after the learner explicitly asks for the solution.
        const q = les.questions[les.index];
        const pair = (typeof mistakePair === 'function') ? mistakePair(q) : [q.speakText || q.answerText || q.answer, q.answer || q.prompt];
        return `Okay, here is the explanation for this one:\n“${pair[0]}” = “${pair[1]}”\nNow say it aloud once, then continue — that is how it sticks.`;
      }
      return `We are not inside a lesson right now. Ask me about a word, for example: what does water mean?`;
    }
    // Bare word or phrase: treat as a lookup.
    if (text.split(/\s+/).length <= 5) {
      const word = findWord(text);
      if (word) return explainWord(word);
      return unknownAnswer(text);
    }
    return `I can help best with words from your ${c.name} lessons. Try: “what does hello mean?”, “how do I say thank you?”, “explain gracias”, or tap “Quiz me”.`;
  }

  /* ---------- UI ---------- */
  let panel = null, logEl = null, inputEl = null, fab = null, lastFocus = null;

  function saveHistory() {
    try {
      const items = Array.from(logEl.children).slice(-40).map((el) => ({
        who: el.classList.contains('noah-user') ? 'u' : 'b',
        text: el.dataset.plain || el.textContent || '',
      }));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch { /* storage is optional */ }
  }
  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }
  function scrollDown() {
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }
  function addMsg(who, text, container) {
    const box = container || logEl;
    if (!box) return null;
    const div = document.createElement('div');
    div.className = who === 'u' ? 'noah-msg noah-user' : 'noah-msg noah-bot';
    div.dataset.plain = text;
    text.split('\n').forEach((line, i) => {
      if (i > 0) div.appendChild(document.createElement('br'));
      div.appendChild(document.createTextNode(line));
    });
    box.appendChild(div);
    scrollDown();
    return div;
  }
  function addBot(text, container) { return addMsg('b', text, container); }

  function welcomeText() {
    const c = course();
    const les = currentLesson();
    let ctxLine = `You are learning ${c.name}.`;
    if (les && les.data && les.data.title) ctxLine = `You are in “${les.data.title}” (${c.name}). I will give hints first, not solutions.`;
    return `Hi, I am Noah. ${ctxLine}\nAsk me what a word means, how to say something, or tap “Quiz me”.\nI only use the words inside your NOIR Talk lessons — if a word is not there yet, I will tell you honestly.`;
  }

  let sending = false;
  const pendingQueue = [];
  function processOne(clean) {
    addMsg('u', clean);
    const answer = answerFor(clean);
    if (answer === 'quiz') {
      const note = startQuiz(logEl);
      if (note) addBot(note);
    } else {
      addBot(answer);
    }
    saveHistory();
  }
  function sendText(text) {
    const clean = (text || '').trim();
    if (!clean) return;
    if (sending) {
      // Never drop or overwrite a question: queue it visibly and send next.
      pendingQueue.push(clean);
      showQueued();
      return;
    }
    sending = true;
    try {
      processOne(clean);
      while (pendingQueue.length) processOne(pendingQueue.shift());
    } finally {
      sending = false;
      showQueued();
    }
  }
  function showQueued() {
    const el = document.querySelector('.noah-queue-note');
    if (!el) return;
    el.textContent = pendingQueue.length ? `Will send next: “${pendingQueue[0]}”` : '';
    el.hidden = !pendingQueue.length;
  }

  function buildPanel() {
    const wrap = document.createElement('div');
    wrap.className = 'noah-wrap';
    wrap.innerHTML = `
      <div class="noah-backdrop" data-noah-close="1"></div>
      <section class="noah-panel" role="dialog" aria-modal="true" aria-labelledby="noah-title">
        <header class="noah-head">
          <div class="noah-head-text">
            <h2 id="noah-title">Noah</h2>
            <p class="noah-sub">Your learning helper · <span data-noah-course></span></p>
          </div>
          <div class="noah-head-actions">
            <button type="button" class="noah-clear" data-noah-clear>Clear</button>
            <button type="button" class="noah-close" data-noah-close aria-label="Close Noah">×</button>
          </div>
        </header>
        <div class="noah-log" aria-live="polite"></div>
        <p class="noah-queue-note" hidden></p>
        <div class="noah-chips" role="group" aria-label="Quick questions">
          <button type="button" class="noah-chip" data-noah-chip="hint">Give me a hint</button>
          <button type="button" class="noah-chip" data-noah-chip="quiz">Quiz me</button>
          <button type="button" class="noah-chip" data-noah-chip="example">Show an example</button>
          <button type="button" class="noah-chip" data-noah-chip="explain">Explain a phrase</button>
          <button type="button" class="noah-chip" data-noah-chip="translate">Translate a word</button>
          <button type="button" class="noah-chip" data-noah-chip="howto">How do I say…?</button>
        </div>
        <form class="noah-form">
          <label class="noah-sr" for="noah-input">Ask Noah</label>
          <input id="noah-input" class="noah-input" type="text" autocomplete="off" autocapitalize="none"
            placeholder="Ask about a word… e.g. what does hola mean?" enterkeyhint="send">
          <button type="submit" class="noah-send">Send</button>
        </form>
        <p class="noah-fine">Noah runs on this device. Nothing is sent. Answers come from the lessons in NOIR Talk.</p>
      </section>`;
    document.body.appendChild(wrap);
    panel = wrap;
    logEl = $('.noah-log', wrap);
    inputEl = $('#noah-input', wrap);
    const courseEl = $('[data-noah-course]', wrap);
    if (courseEl) courseEl.textContent = course().name;

    const history = loadHistory();
    if (history.length) {
      history.forEach((h) => addMsg(h.who === 'u' ? 'u' : 'b', h.text));
    } else {
      addBot(welcomeText());
    }

    wrap.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-noah-close]');
      if (closer) { closeNoah(); return; }
      if (e.target.closest('[data-noah-clear]')) {
        logEl.innerHTML = '';
        try { localStorage.removeItem(HISTORY_KEY); } catch { /* optional */ }
        addBot(welcomeText());
        saveHistory();
        return;
      }
      const chip = e.target.closest('[data-noah-chip]');
      if (chip) {
        const kind = chip.dataset.noahChip;
        if (kind === 'quiz') sendText('Quiz me');
        else if (kind === 'hint') sendText('Give me a hint');
        else if (kind === 'example') sendText('Show an example');
        else if (kind === 'explain') {
          const les = currentLesson();
          if (les && les.questions && les.index < les.questions.length) {
            sendText('Give me a hint');
          } else {
            const first = buildIndex().words[0];
            sendText(first ? `What does ${first.target} mean?` : 'Show an example');
          }
        } else if (kind === 'translate') {
          const first = buildIndex().words.find((w) => w.en === 'hello') || buildIndex().words[0];
          sendText(first ? `How do I say ${first.en}?` : 'Show an example');
        } else if (kind === 'howto') {
          addBot(`Tell me the word in English and I will look it up in your ${course().name} lessons — for example type: how do I say thank you?`);
          if (inputEl) inputEl.focus({ preventScroll: true });
        }
      }
    });

    $('.noah-form', wrap).addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value;
      sendText(val); // question enters the history first...
      if (inputEl.value === val) inputEl.value = ''; // ...only then clear the field
      if (inputEl) inputEl.focus({ preventScroll: true });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel && !panel.hidden) closeNoah();
    });
    return wrap;
  }

  function openNoah() {
    lastFocus = document.activeElement;
    if (!panel) buildPanel();
    panel.hidden = false;
    document.body.classList.add('noah-open');
    const courseEl = $('[data-noah-course]', panel);
    if (courseEl) courseEl.textContent = course().name;
    scrollDown();
    if (inputEl) inputEl.focus({ preventScroll: true });
  }
  function closeNoah() {
    if (!panel) return;
    panel.hidden = true;
    document.body.classList.remove('noah-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  function buildFab() {
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'noah-fab';
    fab.setAttribute('aria-label', 'Ask Noah');
    fab.innerHTML = '<span>Ask Noah</span>';
    fab.addEventListener('click', openNoah);
    document.body.appendChild(fab);
  }

  function syncVisibility() {
    if (!fab) return;
    const inLesson = document.body.classList.contains('is-in-lesson');
    const onboarding = document.body.classList.contains('is-onboarding');
    const show = !inLesson && !onboarding;
    fab.hidden = !show;
    // During a lesson the FAB hides (it would cover the fixed feedback
    // footer). The small "Ask Noah" button in the lesson header stays
    // available instead, and the panel may open as an intentional overlay.
    if (onboarding && panel && !panel.hidden) closeNoah();
  }

  function init() {
    buildFab();
    syncVisibility();
    const obs = new MutationObserver(syncVisibility);
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const lessonBtn = document.getElementById('noahLessonBtn');
    if (lessonBtn) lessonBtn.addEventListener('click', openNoah);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.NoirNoah = { open: openNoah, close: closeNoah };
})();
