import { createSeedDataset, DEFAULT_ENDING_RULES, DEFAULT_SETTINGS, getValidFacetsForSense } from '../data/seedData.js';

const DB_NAME = 'wortschatz_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'main';
const FALLBACK_KEY = 'wortschatz_backup_v1';
const SETTINGS_MIRROR_KEY = 'wortschatz_settings_v1';

let memoryCache = null;

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(STATE_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(data) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(data, STATE_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function normalizeState(raw) {
  const seed = createSeedDataset();
  if (!raw || typeof raw !== 'object') return seed;
  return {
    decks: Array.isArray(raw.decks) && raw.decks.length ? raw.decks : seed.decks,
    words: Array.isArray(raw.words) ? raw.words : [],
    senses: Array.isArray(raw.senses) ? raw.senses : [],
    cardStates: Array.isArray(raw.cardStates) ? raw.cardStates : [],
    reviewLogs: Array.isArray(raw.reviewLogs) ? raw.reviewLogs : [],
    endingRules: Array.isArray(raw.endingRules) && raw.endingRules.length ? raw.endingRules : DEFAULT_ENDING_RULES,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
    learnedDailyWords: Array.isArray(raw.learnedDailyWords) ? raw.learnedDailyWords : []
  };
}

function loadMirroredSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_MIRROR_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function loadAppState() {
  if (memoryCache) return memoryCache;
  const mirrored = loadMirroredSettings();
  try {
    const stored = await idbGet();
    if (stored) {
      memoryCache = normalizeState(stored);
      if (mirrored) memoryCache.settings = { ...memoryCache.settings, ...mirrored };
      return memoryCache;
    }
  } catch {
    // fallback to localStorage
  }

  try {
    const ls = localStorage.getItem(FALLBACK_KEY);
    if (ls) {
      memoryCache = normalizeState(JSON.parse(ls));
      if (mirrored) memoryCache.settings = { ...memoryCache.settings, ...mirrored };
      return memoryCache;
    }
  } catch {
    // ignore corrupted localStorage
  }

  memoryCache = createSeedDataset();
  if (mirrored) memoryCache.settings = { ...memoryCache.settings, ...mirrored };
  saveAppState(memoryCache);
  return memoryCache;
}

let saveTimer = null;
export function saveAppState(state) {
  memoryCache = state;
  try {
    localStorage.setItem(SETTINGS_MIRROR_KEY, JSON.stringify(state.settings || {}));
  } catch {
    // ignore
  }
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await idbSet(state);
    } catch {
      try {
        localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
      } catch {
        // quota exceeded on fallback
      }
    }
  }, 60);
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function exportBackupJson(state) {
  const payload = {
    app: 'Wortschatz',
    version: 1,
    exported_at: new Date().toISOString(),
    decks: state.decks,
    words: state.words,
    senses: state.senses,
    cardStates: state.cardStates,
    reviewLogs: state.reviewLogs,
    endingRules: state.endingRules,
    settings: state.settings,
    learnedDailyWords: state.learnedDailyWords || []
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadTextFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Parse and validate an imported full backup JSON file.
 * Reports exact errors per item without crashing.
 */
export function parseBackupImport(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return { ok: false, error: `File JSON không hợp lệ: ${err.message}` };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Cấu trúc JSON phải là một đối tượng (object).' };
  }
  // Support both our backup format and Base44 camelCase/snake_case variations
  const decks = Array.isArray(parsed.decks || parsed.Deck) ? (parsed.decks || parsed.Deck) : [];
  const words = Array.isArray(parsed.words || parsed.Word) ? (parsed.words || parsed.Word) : [];
  const senses = Array.isArray(parsed.senses || parsed.Sense) ? (parsed.senses || parsed.Sense) : [];
  const cardStates = Array.isArray(parsed.cardStates || parsed.card_states || parsed.CardState)
    ? (parsed.cardStates || parsed.card_states || parsed.CardState)
    : [];
  const reviewLogs = Array.isArray(parsed.reviewLogs || parsed.review_logs || parsed.ReviewLog)
    ? (parsed.reviewLogs || parsed.review_logs || parsed.ReviewLog)
    : [];

  if (!decks.length && !words.length && !senses.length) {
    return { ok: false, error: 'Không tìm thấy dữ liệu decks, words hoặc senses trong file.' };
  }

  const now = new Date().toISOString();
  const safeCardStates = cardStates.length ? cardStates : [];
  if (!safeCardStates.length && senses.length) {
    const wordsMap = new Map(words.map((w) => [w.id, w]));
    senses.forEach((s) => {
      const w = wordsMap.get(s.word_id);
      const facets = getValidFacetsForSense(s, w?.pos || 'other');
      facets.forEach((facet) => {
        safeCardStates.push({
          id: uid('cs'),
          sense_id: s.id,
          deck_id: s.deck_id,
          facet,
          due: now,
          interval_days: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0
        });
      });
    });
  }

  return {
    ok: true,
    data: normalizeState({
      decks,
      words,
      senses,
      cardStates: safeCardStates,
      reviewLogs,
      endingRules: parsed.endingRules || parsed.ending_rules || DEFAULT_ENDING_RULES,
      settings: parsed.settings || DEFAULT_SETTINGS,
      learnedDailyWords: parsed.learnedDailyWords || []
    })
  };
}
