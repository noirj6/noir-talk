/* noirtalk-rhythm.js — standalone, no app dependencies */
(function (root, factory) {
  const api = factory();
  if (root) root.NoirRhythm = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const DAY_MS = 86400000;

  function parseDate(value) {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) throw new TypeError('Invalid date');
      return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
    }
    if (typeof value !== 'string' || !DATE_RE.test(value)) {
      throw new TypeError('Expected YYYY-MM-DD');
    }
    const [year, month, day] = value.split('-').map(Number);
    const ms = Date.UTC(year, month - 1, day);
    const check = new Date(ms);
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      throw new RangeError('Invalid calendar date');
    }
    return ms;
  }

  function dateKey(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  function isoWeekKey(ms) {
    const d = new Date(ms);
    const weekday = d.getUTCDay() || 7; // Monday=1 ... Sunday=7
    const monday = ms - (weekday - 1) * DAY_MS;
    return dateKey(monday);
  }

  function dayIndex(startDate, todayDate) {
    const start = parseDate(startDate);
    const today = parseDate(todayDate);
    const delta = Math.floor((today - start) / DAY_MS) + 1;
    if (delta <= 0) return 0;
    return Math.min(delta, 8);
  }

  function activeDateKeys(activeDays) {
    if (!activeDays || typeof activeDays !== 'object') return [];
    return Object.keys(activeDays).filter(function (key) {
      return activeDays[key] === true && DATE_RE.test(key);
    }).filter(function (key) {
      try { parseDate(key); return true; } catch (_) { return false; }
    });
  }

  function currentStreak(activeDays, todayDate) {
    const active = new Set(activeDateKeys(activeDays));
    if (active.size === 0) return 0;
    const today = parseDate(todayDate);
    const oldest = Math.min.apply(null, Array.from(active, parseDate));
    let cursor = active.has(dateKey(today)) ? today : today - DAY_MS;
    let learned = 0;
    const missedWeeks = new Map();

    while (cursor >= oldest) {
      const key = dateKey(cursor);
      if (active.has(key)) {
        learned += 1;
      } else {
        const week = isoWeekKey(cursor);
        const missed = (missedWeeks.get(week) || 0) + 1;
        if (missed > 2) break;
        // Up to two automatic rest days are permitted in this ISO week.
        missedWeeks.set(week, missed);
      }
      cursor -= DAY_MS;
    }
    return learned;
  }

  function totalDays(activeDays) {
    return activeDateKeys(activeDays).length;
  }

  function trainingToday(lessons, activeDays, startDate, todayDate) {
    if (!Array.isArray(lessons) || lessons.length === 0) return null;
    const index = dayIndex(startDate, todayDate);
    if (index < 1 || index > 7) return null;
    return lessons[(index - 1) % lessons.length] || null;
  }

  return {
    dayIndex,
    currentStreak,
    totalDays,
    trainingToday,
    __test: {
      parseDate,
      dateKey,
      isoWeekKey,
      activeDateKeys,
      DAY_MS
    }
  };
});
