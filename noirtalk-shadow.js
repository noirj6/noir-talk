/* NOIR Talk Shadowing — isolated browser module
 * API: window.NoirShadow.open({course: {code, name}, phrases: [{es, en}, ...], onComplete})
 * No network requests. Recordings and metadata stay in IndexedDB when supported.
 */
(function () {
  'use strict';

  var LANGS = ['es', 'fr', 'ja', 'ko', 'ar', 'zh'];
  var MAX_PHRASES = 5;
  var active = null;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function safeCourse(course) {
    course = course || {};
    var code = String(course.code || '').toLowerCase();
    if (LANGS.indexOf(code) === -1) code = 'es';
    return { code: code, name: String(course.name || 'NOIR Talk').slice(0, 120) };
  }
  function validPhrases(list) {
    return (Array.isArray(list) ? list : []).slice(0, MAX_PHRASES).map(function (p) {
      return { es: String((p && p.es) || '').trim(), en: String((p && p.en) || '').trim() };
    }).filter(function (p) { return p.es; });
  }
  function langName(code) {
    return ({ es: 'Spanish', fr: 'French', ja: 'Japanese', ko: 'Korean', ar: 'Arabic', zh: 'Chinese' })[code] || code;
  }
  function announce(el, text) { if (el) el.textContent = text; }

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('IndexedDB is not available.'));
      var req = indexedDB.open('noir-talk-shadow', 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('recordings')) {
          var store = db.createObjectStore('recordings', { keyPath: 'id', autoIncrement: true });
          store.createIndex('language', 'language', { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('The local database could not be opened.')); };
    });
  }
  function dbAdd(record) {
    return openDb().then(function (db) { return new Promise(function (resolve, reject) {
      var tx = db.transaction('recordings', 'readwrite');
      var req = tx.objectStore('recordings').add(record);
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('The recording could not be saved.')); };
    }); });
  }
  function dbList(language) {
    return openDb().then(function (db) { return new Promise(function (resolve, reject) {
      var out = [], tx = db.transaction('recordings', 'readonly');
      var req = tx.objectStore('recordings').index('language').openCursor(IDBKeyRange.only(language));
      req.onsuccess = function () { var c = req.result; if (c) { out.push(c.value); c.continue(); } else resolve(out.sort(function (a, b) { return a.createdAt - b.createdAt; })); };
      req.onerror = function () { reject(req.error || new Error('The local recordings could not be read.')); };
    }); });
  }
  function dbDelete(id) {
    return openDb().then(function (db) { return new Promise(function (resolve, reject) {
      var tx = db.transaction('recordings', 'readwrite'), req = tx.objectStore('recordings').delete(id);
      req.onsuccess = resolve; req.onerror = function () { reject(req.error || new Error('The recording could not be deleted.')); };
    }); });
  }

  function createStyle() {
    if (document.getElementById('noir-shadow-style')) return;
    var link = document.createElement('link');
    link.id = 'noir-shadow-style'; link.rel = 'stylesheet'; link.href = 'noirtalk-shadow.css';
    document.head.appendChild(link);
  }

  function open(options) {
    options = options || {};
    var course = safeCourse(options.course), phrases = validPhrases(options.phrases);
    if (!phrases.length) throw new Error('NoirShadow.open requires at least one phrase with target text.');
    var root = document.createElement('div');
    root.className = 'ns-host'; root.innerHTML = '<div class="ns-backdrop" data-close="1"></div><section class="ns-modal" role="dialog" aria-modal="true" aria-labelledby="ns-title" tabindex="-1"><button class="ns-close" type="button" aria-label="Close shadowing">×</button><div class="ns-kicker">NOIR TALK · 2–5 MINUTE FOCUSED PRACTICE</div><h1 id="ns-title"></h1><p class="ns-note">Three passes — 2–5 minutes is a guide, not a guaranteed measurement. Set your own pace. One confirmed session counts as one daily lesson.</p><div class="ns-progress" aria-live="polite"></div><div class="ns-stage"></div><div class="ns-status" role="status" aria-live="polite"></div></section></div>';
    document.body.appendChild(root); createStyle();
    var modal = root.querySelector('.ns-modal'), stage = root.querySelector('.ns-stage'), status = root.querySelector('.ns-status'), progress = root.querySelector('.ns-progress');
    root.querySelector('#ns-title').textContent = course.name;
    var state = { stage: 0, index: 0, speed: 0.75, loop: false, lang: course.code, stream: null, recorder: null, chunks: [], closed: false, recallConfirmed: {}, completed: false, loopTimer: null, playbackToken: 0 };
    var previousFocus = document.activeElement;
    active = { close: close };

    function stopPlayback() {
      state.playbackToken += 1;
      if (state.loopTimer) { clearTimeout(state.loopTimer); state.loopTimer = null; }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
    function close() {
      if (state.closed) return; state.closed = true;
      stopPlayback(); state.loop = false;
      if (state.recorder && state.recorder.state !== 'inactive') state.recorder.stop();
      if (state.stream) state.stream.getTracks().forEach(function (t) { t.stop(); });
      document.removeEventListener('keydown', keyHandler); root.remove();
      if (previousFocus && previousFocus.focus) previousFocus.focus();
      if (active && active.close === close) active = null;
    }
    function keyHandler(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = modal.querySelectorAll('button,select,audio,[tabindex]:not([tabindex="-1"])'), first = f[0], last = f[f.length - 1]; if (!f.length) return; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    }
    root.querySelector('.ns-close').addEventListener('click', close); root.querySelector('[data-close]').addEventListener('click', close); document.addEventListener('keydown', keyHandler);

    function speak(text, speed, done) {
      var token = state.playbackToken;
      if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { announce(status, 'Speech playback is not supported by this browser. Please read the phrase aloud yourself.'); if (done) done(token); return; }
      var voices = window.speechSynthesis.getVoices(), matching = voices.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(state.lang) === 0; });
      if (!matching.length) announce(status, 'No matching voice for ' + langName(state.lang) + ' was found. You can still practice aloud.');
      var u = new SpeechSynthesisUtterance(text); u.lang = state.lang; u.rate = speed; if (matching[0]) u.voice = matching[0];
      u.onend = function () { if (done && token === state.playbackToken && !state.closed) done(token); };
      u.onerror = function () { announce(status, 'Speech playback failed. Please read the phrase aloud yourself.'); if (done && token === state.playbackToken && !state.closed) done(token); };
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    }
    function scheduleLoop(p) {
      if (!state.loop || state.closed) return;
      var token = state.playbackToken;
      state.loopTimer = setTimeout(function () {
        state.loopTimer = null;
        if (state.loop && !state.closed && token === state.playbackToken && phrases[state.index] === p) speak(p.es, state.speed, function () { scheduleLoop(p); });
      }, 300);
    }
    function render() {
      progress.textContent = state.stage < 3 ? 'Pass ' + (state.stage + 1) + ' of 3 · Phrase ' + (state.index + 1) + ' of ' + phrases.length : 'Recall · Phrase ' + (state.index + 1) + ' of ' + phrases.length;
      if (state.stage < 3) renderShadow(); else renderRecall();
    }
    function renderShadow() {
      stopPlayback();
      var p = phrases[state.index], showTranslation = false, slow = state.stage === 0, stageThree = state.stage === 2;
      stage.innerHTML = '<div class="ns-stage-chip">' + (slow ? 'Slow · 0.75× · with translation' : state.stage === 1 ? 'Normal · 1× · with translation' : 'Normal · 1× · translation hidden') + '</div><div class="ns-phrase" lang="' + state.lang + '"' + (stageThree ? ' hidden' : '') + '>' + esc(p.es) + '</div>' + (stageThree ? '<button class="ns-show-target" type="button" aria-expanded="false">Show target text</button>' : '') + '<button class="ns-translation" type="button" aria-expanded="false">Translation · tap to reveal</button><div class="ns-controls"><button type="button" class="ns-play">▶ Play</button><button type="button" class="ns-loop" aria-pressed="' + state.loop + '">' + (state.loop ? '↻ Loop on' : '↻ Loop off') + '</button><label>Speed <select class="ns-speed"><option value="0.75" ' + (state.speed === 0.75 ? 'selected' : '') + '>0.75×</option><option value="1" ' + (state.speed === 1 ? 'selected' : '') + '>1×</option></select></label></div><div class="ns-nav"><button type="button" class="ns-prev">Back</button><button type="button" class="ns-next">' + (state.index === phrases.length - 1 ? 'Next pass' : 'Next phrase') + '</button></div>';
      var trans = stage.querySelector('.ns-translation'); trans.addEventListener('click', function () { var visible = trans.getAttribute('aria-expanded') === 'true'; trans.setAttribute('aria-expanded', String(!visible)); trans.textContent = visible ? 'Translation · tap to reveal' : (p.en || 'No English translation provided.'); });
      var targetToggle = stage.querySelector('.ns-show-target'); if (targetToggle) targetToggle.addEventListener('click', function () { var phrase = stage.querySelector('.ns-phrase'), hidden = phrase.hidden; phrase.hidden = !hidden; targetToggle.setAttribute('aria-expanded', String(hidden)); targetToggle.textContent = hidden ? 'Hide target text' : 'Show target text'; });
      stage.querySelector('.ns-play').addEventListener('click', function () { speak(p.es, state.speed, function () { scheduleLoop(p); }); });
      stage.querySelector('.ns-loop').addEventListener('click', function () { state.loop = !state.loop; if (!state.loop) stopPlayback(); render(); });
      stage.querySelector('.ns-speed').addEventListener('change', function (e) { state.speed = Number(e.target.value); });
      stage.querySelector('.ns-prev').addEventListener('click', function () { state.index = Math.max(0, state.index - 1); render(); });
      stage.querySelector('.ns-next').addEventListener('click', function () { state.index < phrases.length - 1 ? state.index++ : (state.stage++, state.index = 0); render(); });
    }
    function renderRecall() {
      stopPlayback();
      var p = phrases[state.index], confirmed = !!state.recallConfirmed[state.index];
      stage.innerHTML = '<div class="ns-stage-chip">Say the English translation first — then reveal the target text</div><div class="ns-recall-prompt" lang="en">' + esc(p.en || 'No English translation provided.') + '</div><p class="ns-note">There is no automatic scoring and no simulated speech understanding.</p><button type="button" class="ns-reveal">Reveal target text</button><div class="ns-answer" hidden lang="' + state.lang + '">' + esc(p.es) + '</div><button type="button" class="ns-confirm-recall" hidden' + (confirmed ? ' disabled' : '') + '>' + (confirmed ? 'Marked correct' : 'I recalled it correctly') + '</button><div class="ns-nav"><button type="button" class="ns-prev">Back</button><button type="button" class="ns-next">' + (state.index === phrases.length - 1 ? 'Recordings & completion' : 'Next recall phrase') + '</button></div>';
      stage.querySelector('.ns-reveal').addEventListener('click', function () { stage.querySelector('.ns-answer').hidden = false; this.disabled = true; stage.querySelector('.ns-confirm-recall').hidden = false; });
      stage.querySelector('.ns-confirm-recall').addEventListener('click', function () { if (!state.recallConfirmed[state.index]) { state.recallConfirmed[state.index] = true; this.disabled = true; this.textContent = 'Marked correct'; } });
      stage.querySelector('.ns-prev').addEventListener('click', function () { state.index = Math.max(0, state.index - 1); render(); });
      stage.querySelector('.ns-next').addEventListener('click', function () { state.index < phrases.length - 1 ? (state.index++, render()) : renderRecordings(); });
    }
    function recallTotal() { return Object.keys(state.recallConfirmed).filter(function (key) { return state.recallConfirmed[key]; }).length; }
    function renderRecordings() {
      stopPlayback(); progress.textContent = 'Optional local recording comparison · ' + langName(state.lang); stage.innerHTML = '<div class="ns-stage-chip">Stored only on this device</div><p>Recordings are not understood, transcribed, or uploaded. Microphone access starts only after your click.</p><div class="ns-record-actions"><button type="button" class="ns-record">● Start recording</button></div><div class="ns-record-list"><p class="ns-muted">Loading local recordings…</p></div><div class="ns-complete"><label for="ns-seconds">Seconds actually spoken aloud</label><input id="ns-seconds" type="number" min="0" step="1" value="0"><label><input class="ns-confirm-time" type="checkbox"> I confirm this self-entered time.</label><p>Recall phrases explicitly marked correct: <strong>' + recallTotal() + '</strong> of ' + phrases.length + '</p><button type="button" class="ns-complete-button" disabled>Complete practice</button></div><div class="ns-nav"><button type="button" class="ns-prev">Back</button><button type="button" class="ns-done">Close</button></div>';
      stage.querySelector('.ns-done').addEventListener('click', close); stage.querySelector('.ns-prev').addEventListener('click', function () { state.stage = 2; state.index = phrases.length - 1; render(); }); stage.querySelector('.ns-record').addEventListener('click', toggleRecord); stage.querySelector('.ns-confirm-time').addEventListener('change', updateCompletion); stage.querySelector('#ns-seconds').addEventListener('input', updateCompletion); stage.querySelector('.ns-complete-button').addEventListener('click', complete); loadRecordings();
    }
    function updateCompletion() { var checked = stage.querySelector('.ns-confirm-time').checked, value = Number(stage.querySelector('#ns-seconds').value); stage.querySelector('.ns-complete-button').disabled = !checked || !Number.isFinite(value) || value < 0; }
    function complete() { if (state.completed) return; state.completed = true; var secondsSpoken = Math.max(0, Math.floor(Number(stage.querySelector('#ns-seconds').value) || 0)); if (typeof options.onComplete === 'function') { try { options.onComplete({ secondsSpoken: secondsSpoken, recallCount: recallTotal() }); } catch (e) { announce(status, 'Completion was saved, but onComplete reported an error.'); } } announce(status, 'Completion confirmed: ' + secondsSpoken + ' seconds, ' + recallTotal() + ' recall phrases.'); stage.querySelector('.ns-complete-button').disabled = true; }
    function loadRecordings() { var list = stage.querySelector('.ns-record-list'); dbList(state.lang).then(function (items) { if (!items.length) { list.innerHTML = '<p class="ns-muted">No recording for ' + langName(state.lang) + ' yet.</p>'; return; } list.innerHTML = items.map(function (r) { return '<article class="ns-record-item"><strong>' + (r.day === 'day7' ? 'Day 7' : 'Day 1') + ' · ' + new Date(r.createdAt).toLocaleString() + '</strong><audio controls preload="none" src="' + URL.createObjectURL(r.blob) + '"></audio><button type="button" data-delete="' + r.id + '">Delete</button></article>'; }).join(''); Array.prototype.forEach.call(list.querySelectorAll('[data-delete]'), function (b) { b.addEventListener('click', function () { dbDelete(Number(b.dataset.delete)).then(loadRecordings); }); }); }).catch(function () { list.innerHTML = '<p class="ns-warn">IndexedDB is unavailable or blocked. Recordings are disabled.</p>'; }); }
    function toggleRecord() {
      var button = stage.querySelector('.ns-record');
      if (state.recorder && state.recorder.state === 'recording') { state.recorder.stop(); button.textContent = '● Start recording'; return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { announce(status, 'Microphone recording is not supported by this browser. You can continue without recording.'); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) { if (state.closed) { stream.getTracks().forEach(function (t) { t.stop(); }); return; } state.stream = stream; state.chunks = []; var mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''; state.recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); state.recorder.ondataavailable = function (e) { if (e.data.size) state.chunks.push(e.data); }; state.recorder.onstop = function () { stream.getTracks().forEach(function (t) { t.stop(); }); state.stream = null; var blob = new Blob(state.chunks, { type: mime || 'audio/webm' }); var now = Date.now(); dbList(state.lang).then(function (old) { var hasDay1 = old.some(function (x) { return x.day === 'day1'; }); var day = hasDay1 && old.some(function (x) { return x.day === 'day1' && now - x.createdAt >= 6 * 24 * 60 * 60 * 1000; }) ? 'day7' : 'day1'; return dbAdd({ language: state.lang, course: course.code, createdAt: now, day: day, blob: blob }); }).then(loadRecordings).catch(function () { announce(status, 'The recording could not be saved locally.'); }); }; state.recorder.start(); button.textContent = '■ Stop recording'; }).catch(function () { announce(status, 'Microphone access was not granted. Shadowing still works without recording.'); });
    }
    render(); setTimeout(function () { modal.focus(); }, 0); return { close: close };
  }
  window.NoirShadow = { open: open, supportedLanguages: LANGS.slice() };
})();
