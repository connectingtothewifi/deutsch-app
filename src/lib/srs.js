/**
 * SM-2-style per-facet spaced repetition algorithm (Prompt 1)
 * Ratings:
 *   1 = Again: review after 10 minutes, ease - 0.2 (min 1.3), lapses + 1
 *   2 = Hard:  interval * ease * 0.8 (first review: 1 day)
 *   3 = Good:  interval * ease       (first review: 1 day)
 *   4 = Easy:  interval * ease * 1.3 (first review: 3 days), ease + 0.1
 */
export function applyReview(cardState, rating) {
  const now = new Date();
  const prevInterval = cardState.interval_days || 0;
  const prevEase = cardState.ease || 2.5;
  const prevReps = cardState.reps || 0;
  const prevLapses = cardState.lapses || 0;

  let interval_days = prevInterval;
  let ease = prevEase;
  let reps = prevReps;
  let lapses = prevLapses;
  let dueDate = new Date(now);

  if (rating === 1) {
    ease = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    lapses = prevLapses + 1;
    interval_days = 0;
    reps = 0;
    dueDate = new Date(now.getTime() + 10 * 60 * 1000);
  } else if (rating === 2) {
    if (prevReps === 0) {
      interval_days = 1;
    } else {
      interval_days = Math.max(1, Math.round(prevInterval * prevEase * 0.8));
    }
    reps = prevReps + 1;
    dueDate = new Date(now.getTime() + interval_days * 24 * 60 * 60 * 1000);
  } else if (rating === 3) {
    if (prevReps === 0) {
      interval_days = 1;
    } else {
      interval_days = Math.max(1, Math.round(prevInterval * prevEase));
    }
    reps = prevReps + 1;
    dueDate = new Date(now.getTime() + interval_days * 24 * 60 * 60 * 1000);
  } else if (rating === 4) {
    if (prevReps === 0) {
      interval_days = 3;
    } else {
      interval_days = Math.max(3, Math.round(prevInterval * prevEase * 1.3));
    }
    ease = Number((prevEase + 0.1).toFixed(2));
    reps = prevReps + 1;
    dueDate = new Date(now.getTime() + interval_days * 24 * 60 * 60 * 1000);
  }

  return {
    ...cardState,
    interval_days,
    ease,
    reps,
    lapses,
    due: dueDate.toISOString()
  };
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Check spelling with optional lenient mode (case-insensitive + ss <-> ß)
 */
export function checkSpelling(input, target, lenient = true) {
  const clean = (s) => String(s || '').trim().replace(/\s+/g, ' ');
  const a = clean(input);
  const b = clean(target);
  if (!lenient) return a === b;
  const norm = (s) => s.toLowerCase().replace(/ß/g, 'ss');
  return norm(a) === norm(b);
}

/**
 * Check ending rule for a German noun (never infers from -er)
 */
export function findEndingRule(lemma, endingRules) {
  if (!lemma) return null;
  const lower = lemma.toLowerCase();
  const sorted = [...endingRules].sort((a, b) => b.ending.length - a.ending.length);
  for (const rule of sorted) {
    const suffix = rule.ending.replace(/^-/, '').toLowerCase();
    if (suffix && suffix !== 'er' && lower.endsWith(suffix)) {
      return rule;
    }
  }
  return null;
}

/**
 * Build a study session queue:
 * - Due cards (longest overdue first)
 * - Then new cards up to new_per_day
 * - Respects user-selected session_size (0 = all)
 * - Respects shuffle option
 */
export function buildSessionQueue({
  cardStates,
  sensesById,
  wordsById,
  deckId,
  facet,
  modeFilter,
  newPerDay = 10,
  sessionSize = 20,
  shuffle = true
}) {
  const nowMs = Date.now();
  const eligible = cardStates.filter((cs) => {
    if (deckId && deckId !== 'all' && cs.deck_id !== deckId) return false;
    if (facet && cs.facet !== facet) return false;
    const sense = sensesById.get(cs.sense_id);
    if (!sense) return false;
    const word = wordsById.get(sense.word_id);
    if (!word) return false;
    if (modeFilter && !modeFilter(sense, word, cs)) return false;
    return true;
  });

  const dueCards = eligible
    .filter((cs) => cs.reps > 0 && new Date(cs.due).getTime() <= nowMs)
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());

  const newCards = eligible.filter((cs) => cs.reps === 0);
  const pickedNew = shuffle ? shuffleArray(newCards).slice(0, newPerDay) : newCards.slice(0, newPerDay);

  let combined = [...dueCards, ...pickedNew];

  // If user wants larger sessions / shuffle practice beyond due+new, include remaining cards shuffled
  if (shuffle && (sessionSize === 0 || combined.length < sessionSize) && eligible.length > combined.length) {
    const existingIds = new Set(combined.map((c) => c.id));
    const extras = shuffleArray(eligible.filter((c) => !existingIds.has(c.id)));
    combined = [...combined, ...extras];
  }

  const limit = sessionSize === 0 ? combined.length : sessionSize;
  const sliced = combined.slice(0, limit);
  return shuffle ? shuffleArray(sliced) : sliced;
}

/**
 * Compute statistics required by Prompt 1:
 * - streak (consecutive days studied)
 * - weeklyMastered (words with max interval >= 7 days grouped by last 4 weeks)
 * - recallRate7d (correct rate on reviews occurring >= 7 days after previous interval)
 * - avgTimeNewMs (average time spent per new card review)
 */
export function computeStats(cardStates, reviewLogs, senses, words) {
  const dayKey = (d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  // Streak
  const studiedDays = new Set(reviewLogs.map((l) => dayKey(l.timestamp)));
  let streak = 0;
  const cursor = new Date();
  if (!studiedDays.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (studiedDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // 7-day recall rate
  const matureReviews = reviewLogs.filter((l) => (l.interval_before || 0) >= 7);
  const recallRate7d =
    matureReviews.length > 0
      ? Math.round((matureReviews.filter((l) => l.correct).length / matureReviews.length) * 100)
      : null;

  // Average time per new word
  const newReviews = reviewLogs.filter((l) => (l.interval_before || 0) === 0 && l.duration_ms > 0 && l.duration_ms < 120000);
  const avgTimeNewSec =
    newReviews.length > 0
      ? Number((newReviews.reduce((sum, l) => sum + l.duration_ms, 0) / newReviews.length / 1000).toFixed(1))
      : null;

  // Mastered count (cardState interval_days >= 7)
  const masteredSenseIds = new Set(
    cardStates.filter((cs) => (cs.interval_days || 0) >= 7).map((cs) => cs.sense_id)
  );
  const masteredWordsCount = new Set(
    senses.filter((s) => masteredSenseIds.has(s.id)).map((s) => s.word_id)
  ).size;

  // Weekly chart (last 4 weeks of unique cards mastered/reviewed positively)
  const now = Date.now();
  const weeklyData = [];
  for (let w = 3; w >= 0; w--) {
    const start = now - (w + 1) * 7 * 86400000;
    const end = now - w * 7 * 86400000;
    const logsInWeek = reviewLogs.filter((l) => {
      const t = new Date(l.timestamp).getTime();
      return t >= start && t < end && l.correct;
    });
    const uniqueSenses = new Set(logsInWeek.map((l) => l.sense_id)).size;
    weeklyData.push({
      label: w === 0 ? 'Tuần này' : `${w}T trước`,
      count: uniqueSenses
    });
  }

  return {
    streak,
    totalWords: words.length,
    totalSenses: senses.length,
    totalReviews: reviewLogs.length,
    masteredWordsCount,
    recallRate7d,
    avgTimeNewSec,
    weeklyData,
    todayReviews: reviewLogs.filter((l) => dayKey(l.timestamp) === dayKey(new Date())).length
  };
}
