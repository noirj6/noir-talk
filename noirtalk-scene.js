/* NOIR Talk — original standalone micro-scene.
 * Usage: load /tmp/noirtalk-scene.css and this file, then call window.NoirScene.open().
 * No network requests, external assets, or episode/video claims.
 */
(function (window, document) {
  'use strict';

  var phrases = [
    {
      jp: 'おはよう、ミナ。',
      en: 'Good morning, Mina.',
      speaker: 'アオ',
      note: 'おはよう = good morning'
    },
    {
      jp: '今日は静かですね。',
      en: 'It is quiet today, isn’t it?',
      speaker: 'ミナ',
      note: '今日は = today · 静か = quiet'
    },
    {
      jp: 'コーヒーを一つお願いします。',
      en: 'One coffee, please.',
      speaker: 'アオ',
      note: '一つ = one (item) · お願いします = please'
    },
    {
      jp: 'はい、ゆっくりどうぞ。',
      en: 'Yes, take your time.',
      speaker: 'ミナ',
      note: 'はい = yes · ゆっくり = slowly / take your time'
    }
  ];

  var sections = [
    { label: '01 / ARRIVAL', title: 'A small hello', text: 'The first light rests on the counter.' },
    { label: '02 / PAUSE', title: 'A quiet morning', text: 'Two voices leave room for the room itself.' },
    { label: '03 / ORDER', title: 'One small request', text: 'A simple phrase can carry a whole rhythm.' },
    { label: '04 / RECALL', title: 'Say it back', text: 'Your turn: keep the last line in the air.' }
  ];

  var state = { root: null, index: 0, paused: false, timer: null, reveal: false };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.86;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (error) { return false; }
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function close() {
    window.clearTimeout(state.timer);
    stopSpeech();
    if (state.root) state.root.remove();
    state.root = null;
    state.paused = false;
  }

  function sectionMarkup(i) {
    var section = sections[i];
    var phrase = phrases[i];
    var isRecall = i === 3;
    return '<div class="noir-scene__section-label">' + esc(section.label) + '</div>' +
      '<h2 id="noir-scene-title">' + esc(section.title) + '</h2>' +
      '<p class="noir-scene__scene-text">' + esc(section.text) + '</p>' +
      '<div class="noir-scene__dialogue" aria-live="polite">' +
        '<div class="noir-scene__speaker">' + esc(phrase.speaker) + '</div>' +
        '<p class="noir-scene__jp">' + (isRecall && !state.reveal ? '<span class="noir-scene__hidden-answer">Say it in Japanese from memory.</span>' : esc(phrase.jp)) + '</p>' +
        '<p class="noir-scene__en">' + esc(phrase.en) + '</p>' +
        '<p class="noir-scene__note">' + esc(phrase.note) + '</p>' +
        '<div class="noir-scene__phrase-actions">' +
          '<button type="button" class="noir-scene__button noir-scene__button--small" data-action="speak">' + (isRecall ? 'Repeat' : 'Practice') + '</button>' +
          (isRecall ? '<button type="button" class="noir-scene__button noir-scene__button--small" data-action="reveal">Reveal</button>' : '') +
        '</div>' +
      '</div>';
  }

  function render() {
    if (!state.root) return;
    var panel = state.root.querySelector('[data-scene-panel]');
    panel.innerHTML = sectionMarkup(state.index);
    state.root.querySelector('[data-progress]').style.width = (((state.index + 1) / sections.length) * 100) + '%';
    state.root.querySelector('[data-counter]').textContent = (state.index + 1) + ' / ' + sections.length;
    state.root.querySelector('[data-pause]').textContent = state.paused ? 'Resume' : 'Pause';
    state.root.querySelector('[data-pause]').setAttribute('aria-pressed', String(state.paused));
    state.root.classList.toggle('is-paused', state.paused);
    var title = state.root.querySelector('#noir-scene-title');
    if (title) title.focus({ preventScroll: true });
    scheduleNext();
  }

  function scheduleNext() {
    window.clearTimeout(state.timer);
    if (state.paused || state.index >= sections.length - 1) return;
    state.timer = window.setTimeout(function () {
      state.index += 1;
      state.reveal = false;
      render();
    }, 8500);
  }

  function handleClick(event) {
    var action = event.target && event.target.getAttribute('data-action');
    if (!action) return;
    if (action === 'close') return close();
    if (action === 'pause') {
      state.paused = !state.paused;
      render();
      return;
    }
    if (action === 'speak') {
      var didSpeak = speak(phrases[state.index].jp);
      if (!didSpeak) event.target.textContent = 'Repeat (TTS unavailable)';
      return;
    }
    if (action === 'reveal') {
      state.reveal = true;
      render();
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') close();
    if (event.key === ' ' && event.target === state.root.querySelector('[data-pause]')) {
      event.preventDefault();
      state.paused = !state.paused;
      render();
    }
  }

  function open() {
    if (state.root) return;
    state.index = 0;
    state.paused = false;
    state.reveal = false;
    var root = document.createElement('div');
    root.className = 'noir-scene';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'noir-scene-title');
    root.innerHTML =
      '<div class="noir-scene__backdrop" data-action="close"></div>' +
      '<div class="noir-scene__card" role="document">' +
        '<div class="noir-scene__orb noir-scene__orb--one" aria-hidden="true"></div><div class="noir-scene__orb noir-scene__orb--two" aria-hidden="true"></div>' +
        '<header class="noir-scene__header"><div><p class="noir-scene__eyebrow">NOIR TALK · ORIGINAL MICRO-SCENE</p><p class="noir-scene__disclaimer">Self-designed scene — not a real episode.</p></div><button type="button" class="noir-scene__close" data-action="close" aria-label="Close scene">×</button></header>' +
        '<div class="noir-scene__progress" aria-label="Scene progress"><span data-progress></span></div>' +
        '<main class="noir-scene__panel" data-scene-panel tabindex="-1"></main>' +
        '<footer class="noir-scene__footer"><span data-counter aria-live="polite"></span><div class="noir-scene__controls"><button type="button" class="noir-scene__button" data-action="pause" data-pause aria-pressed="false">Pause</button><a class="noir-scene__link" href="https://timothynjeri078-stack.github.io/">Visit NOIR streaming home</a></div></footer>' +
      '</div>';
    document.body.appendChild(root);
    state.root = root;
    root.addEventListener('click', handleClick);
    root.addEventListener('keydown', handleKeydown);
    render();
    var closeButton = root.querySelector('[data-action="close"]:not(.noir-scene__backdrop)');
    if (closeButton) closeButton.focus();
    return { close: close };
  }

  window.NoirScene = { open: open, close: close };
})(window, document);
