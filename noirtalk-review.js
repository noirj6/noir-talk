/* NOIR Talk review book — isolated, dependency-free, no network. */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'noir-talk-review-v1';
  var DAY = 24 * 60 * 60 * 1000;
  var SUCCESS_INTERVALS = [3, 7, 14];
  var state = { dialog: null, course: null };

  function now() { return Date.now(); }
  function makeId() { return (now().toString(36) + Math.random().toString(36).slice(2, 8)); }
  function asCourse(course) {
    if (typeof course === 'string') return { code: course, name: course };
    if (course && typeof course === 'object') return {
      code: String(course.code || ''),
      name: String(course.name || course.code || '')
    };
    return { code: '', name: '' };
  }
  function cleanText(value) { return String(value == null ? '' : value).trim(); }
  function safeRead() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error('stored value is not an array');
      return parsed.filter(function (x) { return x && x.id && x.phrase; });
    } catch (error) {
      showStorageNotice('Your review book could not be read. Nothing was changed.');
      return [];
    }
  }
  function safeWrite(items) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch (error) {
      showStorageNotice('Your review book could not be saved in this browser.');
      return false;
    }
  }
  function showStorageNotice(message) {
    if (!global.document || !global.document.body) return;
    var existing = global.document.querySelector('[data-noir-storage-error]');
    if (existing) existing.textContent = message;
    else {
      var node = global.document.createElement('p');
      node.setAttribute('data-noir-storage-error', '');
      node.className = 'noir-review__storage-error';
      node.setAttribute('role', 'alert');
      node.textContent = message;
      global.document.body.appendChild(node);
    }
  }
  function dueAt(days) { return now() + days * DAY; }
  function formatDue(timestamp) {
    var diff = timestamp - now();
    if (diff <= 0) return 'Due now';
    var days = Math.ceil(diff / DAY);
    return 'Due in ' + days + (days === 1 ? ' day' : ' days');
  }
  function courseMatches(item, course) {
    return !course || !course.code || item.course.code === course.code;
  }
  function sorted(items) {
    return items.slice().sort(function (a, b) { return a.nextReview - b.nextReview || b.updatedAt - a.updatedAt; });
  }
  function makeRecord(course, phrase, meaning) {
    var c = asCourse(course);
    return {
      id: makeId(), course: c, phrase: phrase, meaning: meaning,
      nextReview: now(), successCount: 0, createdAt: now(), updatedAt: now()
    };
  }
  function recordMistake(input) {
    input = input || {};
    var phrase = cleanText(input.phrase), meaning = cleanText(input.meaning), course = asCourse(input.course);
    if (!course.code || !phrase || !meaning) throw new TypeError('course, phrase and meaning are required');
    var items = safeRead();
    var record = makeRecord(course, phrase, meaning);
    items.push(record);
    safeWrite(items);
    if (state.dialog) render();
    return { id: record.id, nextReview: record.nextReview };
  }
  function updateReview(id, remembered) {
    var items = safeRead();
    var item = items.find(function (x) { return x.id === id; });
    if (!item) return false;
    if (remembered) {
      item.successCount = Math.min((item.successCount || 0) + 1, SUCCESS_INTERVALS.length);
      var interval = SUCCESS_INTERVALS[Math.max(0, item.successCount - 1)];
      item.nextReview = dueAt(interval);
    } else {
      item.successCount = 0;
      item.nextReview = dueAt(1);
    }
    item.updatedAt = now();
    safeWrite(items);
    render();
    return true;
  }
  function remove(id) {
    var items = safeRead();
    safeWrite(items.filter(function (x) { return x.id !== id; }));
    render();
  }
  function speak(item) {
    if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) {
      showStorageNotice('Audio is not available in this browser.');
      return;
    }
    var code = item.course.code || '';
    var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
    var voice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf(code.toLowerCase().split('-')[0]) === 0; });
    var utterance = new global.SpeechSynthesisUtterance(item.phrase);
    utterance.lang = voice ? voice.lang : (code || 'en-US');
    if (voice) utterance.voice = voice;
    global.speechSynthesis.cancel();
    global.speechSynthesis.speak(utterance);
  }
  function button(label, className, handler) {
    var b = global.document.createElement('button');
    b.type = 'button'; b.className = className; b.textContent = label; b.addEventListener('click', handler); return b;
  }
  function render() {
    if (!state.dialog) return;
    var list = state.dialog.querySelector('[data-noir-list]');
    if (!list) return;
    list.textContent = '';
    var items = sorted(safeRead().filter(function (x) { return courseMatches(x, state.course); }));
    var due = items.filter(function (x) { return x.nextReview <= now(); });
    var summary = state.dialog.querySelector('[data-noir-summary]');
    summary.textContent = items.length ? (due.length + ' due now · ' + items.length + ' total') : '';
    if (!items.length) {
      var empty = global.document.createElement('p'); empty.className = 'noir-review__empty'; empty.textContent = 'No review notes yet. Keep going — mistakes are useful practice.'; list.appendChild(empty); return;
    }
    items.forEach(function (item) {
      var card = global.document.createElement('article'); card.className = 'noir-review__card';
      var meta = global.document.createElement('div'); meta.className = 'noir-review__meta';
      var course = global.document.createElement('span'); course.textContent = item.course.name || item.course.code; meta.appendChild(course);
      var dueLabel = global.document.createElement('span'); dueLabel.className = item.nextReview <= now() ? 'is-due' : ''; dueLabel.textContent = formatDue(item.nextReview); meta.appendChild(dueLabel); card.appendChild(meta);
      var phrase = global.document.createElement('p'); phrase.className = 'noir-review__phrase'; phrase.textContent = item.phrase; card.appendChild(phrase);
      var audio = button('Listen', 'noir-review__audio', function () { speak(item); }); audio.setAttribute('aria-label', 'Listen to phrase: ' + item.phrase); card.appendChild(audio);
      var recall = global.document.createElement('p'); recall.className = 'noir-review__recall'; recall.textContent = 'Recall first — say it aloud before revealing.'; card.appendChild(recall);
      var reveal = button('Reveal', 'noir-review__reveal', function () { meaning.hidden = false; reveal.hidden = true; assessment.hidden = false; }); card.appendChild(reveal);
      var meaning = global.document.createElement('p'); meaning.className = 'noir-review__meaning'; meaning.textContent = item.meaning; meaning.hidden = true; card.appendChild(meaning);
      var assessment = global.document.createElement('div'); assessment.className = 'noir-review__assessment'; assessment.hidden = true;
      assessment.appendChild(button('I remembered', 'noir-review__remembered', function () { updateReview(item.id, true); }));
      assessment.appendChild(button('Review again', 'noir-review__again', function () { updateReview(item.id, false); })); card.appendChild(assessment);
      card.appendChild(button('Remove', 'noir-review__remove', function () { remove(item.id); })); list.appendChild(card);
    });
  }
  function open(options) {
    options = options || {};
    state.course = options.course ? asCourse(options.course) : null;
    if (state.dialog) state.dialog.remove();
    var dialog = global.document.createElement('dialog'); dialog.className = 'noir-review'; dialog.setAttribute('aria-labelledby', 'noir-review-title');
    var heading = global.document.createElement('h2'); heading.id = 'noir-review-title'; heading.textContent = 'NOIR Talk · Review book'; dialog.appendChild(heading);
    var close = button('Close', 'noir-review__close', function () { dialog.close(); state.dialog = null; }); dialog.appendChild(close);
    var summary = global.document.createElement('p'); summary.className = 'noir-review__summary'; summary.setAttribute('data-noir-summary', ''); dialog.appendChild(summary);
    var list = global.document.createElement('section'); list.setAttribute('data-noir-list', ''); list.setAttribute('aria-live', 'polite'); dialog.appendChild(list);
    global.document.body.appendChild(dialog); state.dialog = dialog; render();
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    return dialog;
  }
  global.NoirReview = { recordMistake: recordMistake, open: open };
})(window);
