/* NOIR Talk Dictation — isolated, dependency-free component. */
(function (global) {
  'use strict';

  var STYLE_ID = 'noir-dictation-inline-style';
  var SUPPORTED_LANGUAGES = ['es', 'fr', 'ja', 'ko', 'ar', 'zh'];
  var LANGUAGE_LOCALES = {
    es: 'es-ES',
    fr: 'fr-FR',
    ja: 'ja-JP',
    ko: 'ko-KR',
    ar: 'ar-SA',
    zh: 'zh-CN'
  };
  var state = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function languageFromCourse(course) {
    var source = course && typeof course === 'object' ? String(course.code || '') : '';
    var match = /(?:^|[^a-z])(es|fr|ja|ko|ar|zh)(?:$|[^a-z])/i.exec(source.toLowerCase());
    return match ? match[1].toLowerCase() : null;
  }

  function normalizeAnswer(value) {
    // Preserve diacritics/vocalization and punctuation; only normalize width/case and whitespace.
    return String(value == null ? '' : value)
      .normalize('NFKC')
      .replace(/\s+/gu, ' ')
      .trim()
      .toLocaleLowerCase();
  }

  function makeCloze(phrase) {
    var text = String(phrase == null ? '' : phrase).trim();
    if (!text) return { text: '', answer: '', before: '', after: '', whole: true };

    // A phrase without whitespace separators must be answered as one whole phrase.
    if (!/[\s]/u.test(text)) {
      return { text: text, answer: text, before: '', after: '', whole: true };
    }

    // Keep combining marks with Arabic (and every other Unicode) letters/numbers.
    var token = /[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}]|[’'\-](?=[\p{L}\p{N}]))*/u;
    var match = token.exec(text);
    if (!match) return { text: text, answer: text, before: '', after: '', whole: true };
    return {
      text: text,
      answer: match[0],
      before: text.slice(0, match.index),
      after: text.slice(match.index + match[0].length),
      whole: false
    };
  }

  function getVoice(language) {
    if (!language || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') return null;
    var voices = typeof global.speechSynthesis.getVoices === 'function' ? global.speechSynthesis.getVoices() : [];
    var prefix = language.toLowerCase() + '-';
    for (var i = 0; i < voices.length; i += 1) {
      var voiceLanguage = String(voices[i].lang || '').toLowerCase();
      if (voiceLanguage === language || voiceLanguage.indexOf(prefix) === 0) return voices[i];
    }
    return null;
  }

  function showSpeechHelp(message) {
    if (!state || !state.speechHelp) return;
    state.speechHelp.textContent = message;
    state.speechHelp.hidden = false;
  }

  function clearSpeechHelp() {
    if (state && state.speechHelp) {
      state.speechHelp.hidden = true;
      state.speechHelp.textContent = '';
    }
  }

  function speak(text) {
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') {
      showSpeechHelp('Speech playback is not supported by this browser. Please read the phrase yourself.');
      return;
    }
    var voice = getVoice(state && state.language);
    if (!voice) {
      showSpeechHelp('No matching voice is available for this language. Please install a matching voice or read the phrase yourself.');
      return;
    }
    global.speechSynthesis.cancel();
    var utterance = new global.SpeechSynthesisUtterance(String(text));
    utterance.voice = voice;
    utterance.lang = voice.lang || LANGUAGE_LOCALES[state.language];
    utterance.rate = 0.88;
    utterance.onerror = function () {
      showSpeechHelp('The matching voice could not play the phrase. Please read it yourself.');
    };
    global.speechSynthesis.speak(utterance);
  }

  function current() { return state && state.items[state.index]; }

  function render() {
    var item = current();
    if (!item) return;
    var cloze = item.cloze;
    state.progress.textContent = 'PHRASE ' + (state.index + 1) + ' / ' + state.items.length;
    state.original.textContent = cloze.text;
    state.translation.textContent = item.en ? 'English: ' + item.en : '';
    state.before.textContent = cloze.before;
    state.after.textContent = cloze.after;
    state.answer.value = '';
    state.answer.disabled = false;
    state.answer.placeholder = cloze.whole ? 'Enter the whole phrase' : 'Enter the missing word';
    state.answer.setAttribute('aria-label', cloze.whole ? 'Whole phrase' : 'Missing word');
    state.feedback.hidden = true;
    state.feedback.className = 'noir-dictation__feedback';
    state.feedback.textContent = '';
    state.result.hidden = true;
    state.result.textContent = '';
    state.check.disabled = false;
    state.next.disabled = true;
    state.next.textContent = state.index === state.items.length - 1 ? 'Finish' : 'Next';
    state.clozeLabel.textContent = cloze.whole ? 'Whole phrase' : 'Phrase with one missing word';
    clearSpeechHelp();
    state.answer.focus();
  }

  function check() {
    var item = current();
    if (!item || state.check.disabled) return;
    var actual = normalizeAnswer(state.answer.value);
    var expected = normalizeAnswer(item.cloze.answer);
    var validUserMatch = actual !== '' && expected !== '';
    var correct = validUserMatch && actual === expected;

    if (correct) {
      state.correct += 1;
    } else if (validUserMatch && typeof state.onMistake === 'function') {
      try {
        state.onMistake({ course: state.course, phrase: item.es, meaning: item.en });
      } catch (error) {
        /* Consumer callbacks are isolated from the component. */
      }
    }
    state.feedback.hidden = false;
    state.feedback.className = 'noir-dictation__feedback ' + (correct ? 'is-correct' : 'is-wrong');
    state.feedback.textContent = correct ? 'Correct.' : 'Not quite. Check the phrase and try again next time.';
    state.result.hidden = false;
    state.result.innerHTML = '<span class="noir-dictation__result-label">Correct phrase</span><strong>' + escapeHtml(item.cloze.text) + '</strong>';
    state.answer.disabled = true;
    state.check.disabled = true;
    state.next.disabled = false;
    state.replay.focus();
  }

  function next() {
    if (!state || state.next.disabled) return;
    if (state.index >= state.items.length - 1) {
      if (typeof state.onComplete === 'function') {
        try {
          state.onComplete({ correct: state.correct, total: state.items.length });
        } catch (error) {
          /* Consumer callbacks are isolated from the component. */
        }
      }
      close();
      return;
    }
    state.index += 1;
    render();
  }

  function close() {
    if (!state) return;
    if (global.speechSynthesis) global.speechSynthesis.cancel();
    if (state.overlay && state.overlay.parentNode) state.overlay.parentNode.removeChild(state.overlay);
    if (state.previousFocus && typeof state.previousFocus.focus === 'function') state.previousFocus.focus();
    state = null;
  }

  function build(course, phrases, callbacks) {
    if (state) close();
    var language = languageFromCourse(course);
    if (SUPPORTED_LANGUAGES.indexOf(language) === -1) return null;
    var safeCourse = course && typeof course === 'object' ? course : {};
    var raw = Array.isArray(phrases) ? phrases : [];
    var items = raw.slice(0, 5).map(function (phrase) {
      var row = phrase && typeof phrase === 'object' ? phrase : {};
      return { es: String(row.es == null ? '' : row.es).trim(), en: String(row.en == null ? '' : row.en).trim() };
    }).filter(function (row) { return row.es; }).map(function (row) {
      row.cloze = makeCloze(row.es);
      return row;
    });
    if (!items.length || !global.document || !global.document.body) return null;

    var overlay = global.document.createElement('div');
    overlay.className = 'noir-dictation__overlay';
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML = '<section class="noir-dictation" role="dialog" aria-modal="true" aria-labelledby="noir-dictation-title">' +
      '<div class="noir-dictation__top"><div><p class="noir-dictation__eyebrow">NOIR TALK · DICTATION</p><h2 id="noir-dictation-title"></h2></div><button class="noir-dictation__close" type="button" aria-label="Close dictation">×</button></div>' +
      '<p class="noir-dictation__progress" aria-live="polite"></p>' +
      '<div class="noir-dictation__card"><p class="noir-dictation__instruction">Listen to the phrase, complete the prompt, and check your answer.</p><button class="noir-dictation__listen" type="button">▶ Listen to phrase</button><p class="noir-dictation__speech-help" hidden></p>' +
      '<p class="noir-dictation__translation" aria-label="English translation"></p><p class="noir-dictation__cloze-label"></p><div class="noir-dictation__cloze" aria-label="Phrase prompt"><span class="noir-dictation__before"></span><input class="noir-dictation__answer" type="text" autocomplete="off" autocapitalize="none" spellcheck="false"><span class="noir-dictation__after"></span></div>' +
      '<p class="noir-dictation__original" hidden></p><div class="noir-dictation__feedback" hidden aria-live="polite"></div><div class="noir-dictation__result" hidden></div>' +
      '<div class="noir-dictation__actions"><button class="noir-dictation__check" type="button">Check</button><button class="noir-dictation__replay" type="button">↻ Listen again</button><button class="noir-dictation__next" type="button" disabled>Next</button></div>' +
      '<p class="noir-dictation__speak-note">Repeat the correct phrase aloud. Pronunciation is not evaluated.</p></div>' +
      '<p class="noir-dictation__footer"></p></section>';
    global.document.body.appendChild(overlay);

    callbacks = callbacks || {};
    state = {
      overlay: overlay,
      items: items,
      index: 0,
      correct: 0,
      course: { code: String(safeCourse.code == null ? '' : safeCourse.code), name: String(safeCourse.name == null ? '' : safeCourse.name) },
      language: language,
      onMistake: typeof callbacks.onMistake === 'function' ? callbacks.onMistake : null,
      onComplete: typeof callbacks.onComplete === 'function' ? callbacks.onComplete : null,
      previousFocus: global.document.activeElement,
      progress: overlay.querySelector('.noir-dictation__progress'),
      original: overlay.querySelector('.noir-dictation__original'),
      before: overlay.querySelector('.noir-dictation__before'),
      after: overlay.querySelector('.noir-dictation__after'),
      answer: overlay.querySelector('.noir-dictation__answer'),
      feedback: overlay.querySelector('.noir-dictation__feedback'),
      result: overlay.querySelector('.noir-dictation__result'),
      speechHelp: overlay.querySelector('.noir-dictation__speech-help'),
      translation: overlay.querySelector('.noir-dictation__translation'),
      clozeLabel: overlay.querySelector('.noir-dictation__cloze-label'),
      check: overlay.querySelector('.noir-dictation__check'),
      replay: overlay.querySelector('.noir-dictation__replay'),
      next: overlay.querySelector('.noir-dictation__next')
    };
    overlay.querySelector('#noir-dictation-title').textContent = String(safeCourse.name || safeCourse.code || 'Dictation');
    overlay.querySelector('.noir-dictation__footer').textContent = String(safeCourse.code || '') + (safeCourse.code ? ' · ' : '') + 'local in your browser';
    overlay.querySelector('.noir-dictation__close').addEventListener('click', close);
    overlay.querySelector('.noir-dictation__listen').addEventListener('click', function () { clearSpeechHelp(); speak(current().es); });
    state.replay.addEventListener('click', function () { clearSpeechHelp(); speak(current().es); });
    state.check.addEventListener('click', check);
    state.next.addEventListener('click', next);
    state.answer.addEventListener('keydown', function (event) { if (event.key === 'Enter') check(); });
    overlay.addEventListener('click', function (event) { if (event.target === overlay) close(); });
    overlay.addEventListener('keydown', function (event) { if (event.key === 'Escape') close(); });
    render();
    return { close: close };
  }

  function open(options) {
    options = options || {};
    return build(options.course, options.phrases, { onMistake: options.onMistake, onComplete: options.onComplete });
  }

  global.NoirDictation = {
    open: open,
    _normalizeAnswer: normalizeAnswer,
    _makeCloze: makeCloze,
    _languageFromCourse: languageFromCourse
  };
}(window));
