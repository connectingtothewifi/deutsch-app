import { EVERYDAY_NEW_WORD_BANK } from '../data/seedData.js';
import { findEndingRule } from './srs.js';
import { callAiJson, isAiConfigured } from './ai.js';

const LOCAL_DICT = new Map();
EVERYDAY_NEW_WORD_BANK.forEach((entry) => {
  LOCAL_DICT.set(entry.lemma.toLowerCase(), entry);
});

const EXTRA_DICT = [
  { lemma: 'Auto', pos: 'noun', ipa: '/ˈaʊ̯to/', stress: 'ˈAu-to', article: 'das', plural: 'Autos', meaning_vi: ['ô tô', 'xe hơi'], example_de: 'Das Auto ist neu.', example_target: 'Auto', example_vi: 'Chiếc xe hơi còn mới.' },
  { lemma: 'Freund', pos: 'noun', ipa: '/fʁɔɪ̯nt/', stress: 'ˈFreund', article: 'der', plural: 'Freunde', meaning_vi: ['bạn nam', 'người bạn'], example_de: 'Er ist mein bester Freund.', example_target: 'Freund', example_vi: 'Anh ấy là bạn thân nhất của tôi.' },
  { lemma: 'Freundin', pos: 'noun', ipa: '/ˈfʁɔɪ̯ndɪn/', stress: 'ˈFreun-din', article: 'die', plural: 'Freundinnen', meaning_vi: ['bạn gái', 'bạn nữ'], example_de: 'Meine Freundin kommt heute.', example_target: 'Freundin', example_vi: 'Bạn gái tôi hôm nay đến.' },
  { lemma: 'Zeit', pos: 'noun', ipa: '/tsaɪ̯t/', stress: 'ˈZeit', article: 'die', plural: 'Zeiten', meaning_vi: ['thời gian'], example_de: 'Ich habe keine Zeit.', example_target: 'Zeit', example_vi: 'Tôi không có thời gian.' },
  { lemma: 'Stadt', pos: 'noun', ipa: '/ʃtat/', stress: 'ˈStadt', article: 'die', plural: 'Städte', meaning_vi: ['thành phố'], example_de: 'Die Stadt ist sehr groß.', example_target: 'Stadt', example_vi: 'Thành phố rất lớn.' },
  { lemma: 'Land', pos: 'noun', ipa: '/lant/', stress: 'ˈLand', article: 'das', plural: 'Länder', meaning_vi: ['đất nước', 'vùng quê'], example_de: 'Vietnam ist ein schönes Land.', example_target: 'Land', example_vi: 'Việt Nam là một đất nước đẹp.' },
  { lemma: 'Kind', pos: 'noun', ipa: '/kɪnt/', stress: 'ˈKind', article: 'das', plural: 'Kinder', meaning_vi: ['đứa trẻ', 'con'], example_de: 'Das Kind spielt im Garten.', example_target: 'Kind', example_vi: 'Đứa trẻ đang chơi trong vườn.' },
  { lemma: 'Tag', pos: 'noun', ipa: '/taːk/', stress: 'ˈTag', article: 'der', plural: 'Tage', meaning_vi: ['ngày'], example_de: 'Guten Tag!', example_target: 'Tag', example_vi: 'Chào ngày tốt lành!' },
  { lemma: 'Geld', pos: 'noun', ipa: '/ɡɛlt/', stress: 'ˈGeld', article: 'das', plural: '', singular_only: true, meaning_vi: ['tiền'], example_de: 'Ich brauche Geld.', example_target: 'Geld', example_vi: 'Tôi cần tiền.' },
  { lemma: 'Musik', pos: 'noun', ipa: '/muˈziːk/', stress: 'Mu-ˈsik', article: 'die', plural: '', singular_only: true, meaning_vi: ['âm nhạc'], example_de: 'Ich höre gern Musik.', example_target: 'Musik', example_vi: 'Tôi thích nghe nhạc.' },
  { lemma: 'kommen', pos: 'verb', ipa: '/ˈkɔmən/', stress: 'ˈkom-men', meaning_vi: ['đến'], example_de: 'Woher kommst du?', example_target: 'kommst', example_vi: 'Bạn đến từ đâu?', praesens_er: 'kommt', praeteritum: 'kam', partizip2: 'gekommen', aux: 'sein', separable: false, example_perfekt_de: 'Er ist spät gekommen.', example_perfekt_vi: 'Anh ấy đã đến muộn.' },
  { lemma: 'machen', pos: 'verb', ipa: '/ˈmaxn̩/', stress: 'ˈma-chen', meaning_vi: ['làm'], example_de: 'Was machst du heute?', example_target: 'machst', example_vi: 'Hôm nay bạn làm gì?', praesens_er: 'macht', praeteritum: 'machte', partizip2: 'gemacht', aux: 'haben', separable: false, example_perfekt_de: 'Ich habe Sport gemacht.', example_perfekt_vi: 'Tôi đã tập thể thao.' },
  { lemma: 'kaufen', pos: 'verb', ipa: '/ˈkaʊ̯fn̩/', stress: 'ˈkau-fen', meaning_vi: ['mua'], example_de: 'Wir kaufen ein Buch.', example_target: 'kaufen', example_vi: 'Chúng tôi mua một quyển sách.', praesens_er: 'kauft', praeteritum: 'kaufte', partizip2: 'gekauft', aux: 'haben', separable: false, example_perfekt_de: 'Sie hat Brot gekauft.', example_perfekt_vi: 'Cô ấy đã mua bánh mì.' },
  { lemma: 'wohnen', pos: 'verb', ipa: '/ˈvoːnən/', stress: 'ˈwoh-nen', meaning_vi: ['sống', 'cư trú'], example_de: 'Ich wohne in Köln.', example_target: 'wohne', example_vi: 'Tôi sống ở Cologne.', praesens_er: 'wohnt', praeteritum: 'wohnte', partizip2: 'gewohnt', aux: 'haben', separable: false, example_perfekt_de: 'Wir haben hier gewohnt.', example_perfekt_vi: 'Chúng tôi đã sống ở đây.' },
  { lemma: 'gut', pos: 'adj', ipa: '/ɡuːt/', stress: 'ˈgut', meaning_vi: ['tốt', 'ngon', 'giỏi'], example_de: 'Das schmeckt sehr gut.', example_target: 'gut', example_vi: 'Món này rất ngon.' },
  { lemma: 'klein', pos: 'adj', ipa: '/klaɪ̯n/', stress: 'ˈklein', meaning_vi: ['nhỏ', 'bé'], example_de: 'Die Wohnung ist klein.', example_target: 'klein', example_vi: 'Căn hộ nhỏ.' },
  { lemma: 'morgen', pos: 'adv', ipa: '/ˈmɔʁɡn̩/', stress: 'ˈmor-gen', meaning_vi: ['ngày mai'], example_de: 'Bis morgen!', example_target: 'morgen', example_vi: 'Hẹn gặp ngày mai!' }
];
EXTRA_DICT.forEach((entry) => LOCAL_DICT.set(entry.lemma.toLowerCase(), entry));

function stripArticle(raw) {
  const trimmed = String(raw || '').trim();
  const match = trimmed.match(/^(der|die|das)\s+(.+)$/i);
  if (match) {
    return { article: match[1].toLowerCase(), lemma: match[2].trim() };
  }
  return { article: '', lemma: trimmed };
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Free no-key German -> Vietnamese translation fallback using MyMemory API
 */
async function lookupMeaningOnline(word) {
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=de|vi`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (translated && translated.toLowerCase() !== word.toLowerCase()) {
      return translated.trim();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Parse a structured JSON import for vocabulary items, reporting per-item errors.
 */
export function parseVocabJsonImport(text) {
  let parsed;
  try {
    parsed = typeof text === 'string' ? JSON.parse(text) : text;
  } catch (err) {
    return { items: [], errors: [{ index: 0, message: `Lỗi cú pháp JSON: ${err.message}` }] };
  }

  const arr = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.words)
      ? parsed.words
      : Array.isArray(parsed?.items)
        ? parsed.items
        : null;

  if (!arr) {
    return { items: [], errors: [{ index: 0, message: 'JSON phải là mảng các từ hoặc có thuộc tính "words" / "items".' }] };
  }

  const validPos = ['noun', 'verb', 'adj', 'adv', 'other'];
  const items = [];
  const errors = [];

  arr.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') {
      errors.push({ index: index + 1, message: 'Mục này không phải đối tượng hợp lệ.' });
      return;
    }
    const { article: parsedArticle, lemma: cleanLemma } = stripArticle(raw.lemma);
    if (!cleanLemma) {
      errors.push({ index: index + 1, message: 'Thiếu trường bắt buộc "lemma".' });
      return;
    }
    const pos = validPos.includes(raw.pos) ? raw.pos : 'other';
    if (raw.pos && !validPos.includes(raw.pos)) {
      errors.push({ index: index + 1, message: `"${cleanLemma}": loại từ "${raw.pos}" không hợp lệ (dùng noun|verb|adj|adv|other).` });
      return;
    }

    const rawSenses = Array.isArray(raw.senses) && raw.senses.length ? raw.senses : [raw];
    const senses = [];
    for (let sIdx = 0; sIdx < rawSenses.length; sIdx++) {
      const s = rawSenses[sIdx];
      if (!s || typeof s !== 'object') {
        errors.push({ index: index + 1, message: `"${cleanLemma}" (nghĩa ${sIdx + 1}): dữ liệu nghĩa không hợp lệ.` });
        continue;
      }
      const meaning = Array.isArray(s.meaning_vi)
        ? s.meaning_vi.filter(Boolean).map(String)
        : s.meaning_vi
          ? [String(s.meaning_vi)]
          : [];
      if (!meaning.length) {
        errors.push({ index: index + 1, message: `"${cleanLemma}" (nghĩa ${sIdx + 1}): thiếu nghĩa tiếng Việt "meaning_vi".` });
        continue;
      }
      const art = ['der', 'die', 'das'].includes((s.article || parsedArticle || '').toLowerCase())
        ? (s.article || parsedArticle).toLowerCase()
        : '';
      senses.push({
        article: pos === 'noun' ? art : '',
        plural: s.plural || '',
        plural_only: !!s.plural_only,
        singular_only: !!s.singular_only,
        meaning_vi: meaning,
        example_de: s.example_de || '',
        example_target: s.example_target || cleanLemma,
        example_vi: s.example_vi || '',
        related_verb_lemma: s.related_verb_lemma || '',
        related_verb_meaning_vi: s.related_verb_meaning_vi || '',
        related_verb_example_de: s.related_verb_example_de || '',
        related_verb_example_vi: s.related_verb_example_vi || '',
        praesens_er: s.praesens_er || '',
        praeteritum: s.praeteritum || '',
        partizip2: s.partizip2 || '',
        aux: s.aux === 'haben' || s.aux === 'sein' ? s.aux : '',
        separable: !!s.separable,
        example_perfekt_de: s.example_perfekt_de || '',
        example_perfekt_vi: s.example_perfekt_vi || '',
        uncertain: Array.isArray(s.uncertain) ? s.uncertain : [],
        verified: !!s.verified,
        mnemonic: s.mnemonic || ''
      });
    }

    if (!senses.length) return;

    items.push({
      lemma: pos === 'noun' ? capitalize(cleanLemma) : cleanLemma,
      pos,
      ipa: raw.ipa || '',
      stress: raw.stress || '',
      senses
    });
  });

  return { items, errors };
}

/**
 * Analyze a raw word list in batches of ~20.
 * - If AI is configured (Gemini / OpenAI / Ollama / .env VITE_GEMINI_API_KEY):
 *   calls AI automatically and fills ALL fields including word stress!
 * - Otherwise: uses local dictionary + free no-key MyMemory translation fallback.
 * Always sets verified = false and marks unsure fields in uncertain.
 */
export async function analyzeRawWordList(rawLines, endingRules, settings = {}) {
  const cleaned = rawLines
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  const unique = [];
  const seen = new Set();
  for (const line of cleaned) {
    const key = line.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(line);
    }
  }

  if (isAiConfigured(settings)) {
    const results = [];
    const batchSize = 20;
    for (let i = 0; i < unique.length; i += batchSize) {
      const batch = unique.slice(i, i + batchSize);
      const prompt = `Analyze these German words for a Vietnamese A1 learner.
Return ONLY a JSON array matching this exact schema:
[
  {
    "lemma": "string (nouns capitalized, NO article in lemma)",
    "pos": "noun|verb|adj|adv|other",
    "ipa": "standard German IPA like /ˈaʁbaɪ̯t/",
    "stress": "syllables with primary stress marker like ˈAr-beit",
    "senses": [
      {
        "article": "der|die|das or empty string",
        "plural": "plural form without article or empty string",
        "plural_only": false,
        "singular_only": false,
        "meaning_vi": ["Vietnamese meaning 1", "meaning 2"],
        "example_de": "simple A1 German sentence",
        "example_target": "exact word form appearing in example_de",
        "example_vi": "Vietnamese translation of example_de",
        "related_verb_lemma": "optional related verb for noun",
        "related_verb_meaning_vi": "Vietnamese meaning of related verb",
        "related_verb_example_de": "simple German sentence",
        "related_verb_example_vi": "Vietnamese translation",
        "praesens_er": "for verbs: er/sie/es form",
        "praeteritum": "for verbs",
        "partizip2": "for verbs",
        "aux": "haben|sein or empty string",
        "separable": false,
        "example_perfekt_de": "for verbs: A1 Perfekt sentence",
        "example_perfekt_vi": "Vietnamese translation",
        "uncertain": ["list field names you are unsure about"],
        "verified": false
      }
    ]
  }
]
Rules: do NOT invent unknown values (put field names in uncertain). If a word has multiple genders/meanings (like der See / die See), create multiple objects in senses. Words to analyze: ${batch.join(', ')}`;

      try {
        const aiData = await callAiJson({ settings, prompt });
        const parsed = parseVocabJsonImport(aiData);
        if (parsed.items.length) {
          parsed.items.forEach((item) => {
            item.senses = item.senses.map((s) => ({ ...s, verified: false }));
            results.push(item);
          });
          continue;
        }
      } catch {
        // Fall through cleanly to local + online lookup for this batch
      }

      for (const line of batch) {
        results.push(await analyzeSingleWithFallback(line, endingRules));
      }
    }
    return results;
  }

  const results = [];
  for (const line of unique) {
    results.push(await analyzeSingleWithFallback(line, endingRules));
  }
  return results;
}

/**
 * Generate 20 brand-new German A1/A2 words via AI excluding words the user already has.
 */
export async function generateDailyWordsAI({ existingLemmas = [], settings = {}, count = 20 }) {
  if (!isAiConfigured(settings)) {
    throw new Error('Cần cấu hình AI API key trong Cài đặt để tạo từ mới tự động.');
  }
  const excluded = existingLemmas.slice(0, 180).join(', ');
  const prompt = `Generate exactly ${count} useful everyday German A1/A2 vocabulary words for a Vietnamese learner.
Do NOT include any of these already-added words: ${excluded || '(none)'}.
Include a good mix of nouns (with gender & plural), verbs (with Perfekt forms), adjectives, and adverbs.
Return ONLY a JSON array of objects with fields:
{
  "lemma": "string (capitalized if noun, NO article)",
  "pos": "noun|verb|adj|adv",
  "ipa": "/.../",
  "stress": "syllables with ˈ stress mark",
  "article": "der|die|das or empty",
  "plural": "plural without article or empty",
  "plural_only": false,
  "singular_only": false,
  "meaning_vi": ["Vietnamese meaning"],
  "example_de": "simple A1 German sentence",
  "example_target": "exact word form inside example_de",
  "example_vi": "Vietnamese translation",
  "praesens_er": "",
  "praeteritum": "",
  "partizip2": "",
  "aux": "haben|sein or empty",
  "separable": false,
  "example_perfekt_de": "",
  "example_perfekt_vi": ""
}`;

  const data = await callAiJson({ settings, prompt });
  const arr = Array.isArray(data) ? data : (data?.words || data?.items || []);
  const existingSet = new Set(existingLemmas.map((x) => x.toLowerCase()));
  return arr
    .filter((w) => w && w.lemma && !existingSet.has(String(w.lemma).toLowerCase()))
    .map((w) => ({
      lemma: w.pos === 'noun' ? capitalize(stripArticle(w.lemma).lemma) : stripArticle(w.lemma).lemma,
      pos: ['noun', 'verb', 'adj', 'adv', 'other'].includes(w.pos) ? w.pos : 'other',
      ipa: w.ipa || '',
      stress: w.stress || '',
      article: w.pos === 'noun' ? (w.article || '') : '',
      plural: w.plural || '',
      plural_only: !!w.plural_only,
      singular_only: !!w.singular_only,
      meaning_vi: Array.isArray(w.meaning_vi) ? w.meaning_vi : [String(w.meaning_vi || '')].filter(Boolean),
      example_de: w.example_de || '',
      example_target: w.example_target || w.lemma,
      example_vi: w.example_vi || '',
      praesens_er: w.praesens_er || '',
      praeteritum: w.praeteritum || '',
      partizip2: w.partizip2 || '',
      aux: w.aux === 'haben' || w.aux === 'sein' ? w.aux : '',
      separable: !!w.separable,
      example_perfekt_de: w.example_perfekt_de || '',
      example_perfekt_vi: w.example_perfekt_vi || ''
    }));
}

async function analyzeSingleWithFallback(rawLine, endingRules) {
  const { article: typedArticle, lemma: rawLemma } = stripArticle(rawLine);
  const key = rawLemma.toLowerCase();

  // Handle classic multi-sense example
  if (key === 'see') {
    return {
      lemma: 'See',
      pos: 'noun',
      ipa: '/zeː/',
      stress: 'ˈSee',
      senses: [
        {
          article: 'der', plural: 'Seen', plural_only: false, singular_only: false,
          meaning_vi: ['hồ', 'cái hồ'],
          example_de: 'Der See ist sehr schön.', example_target: 'See', example_vi: 'Cái hồ này rất đẹp.',
          uncertain: [], verified: false, mnemonic: ''
        },
        {
          article: 'die', plural: 'Seen', plural_only: false, singular_only: false,
          meaning_vi: ['biển'],
          example_de: 'Wir fahren an die See.', example_target: 'See', example_vi: 'Chúng tôi đi ra biển.',
          uncertain: [], verified: false, mnemonic: ''
        }
      ]
    };
  }

  const dictHit = LOCAL_DICT.get(key);
  if (dictHit) {
    return {
      lemma: dictHit.lemma,
      pos: dictHit.pos,
      ipa: dictHit.ipa || '',
      stress: dictHit.stress || '',
      senses: [{
        article: dictHit.article || typedArticle || '',
        plural: dictHit.plural || '',
        plural_only: !!dictHit.plural_only,
        singular_only: !!dictHit.singular_only,
        meaning_vi: [...dictHit.meaning_vi],
        example_de: dictHit.example_de || '',
        example_target: dictHit.example_target || dictHit.lemma,
        example_vi: dictHit.example_vi || '',
        related_verb_lemma: dictHit.related_verb_lemma || '',
        related_verb_meaning_vi: dictHit.related_verb_meaning_vi || '',
        related_verb_example_de: dictHit.related_verb_example_de || '',
        related_verb_example_vi: dictHit.related_verb_example_vi || '',
        praesens_er: dictHit.praesens_er || '',
        praeteritum: dictHit.praeteritum || '',
        partizip2: dictHit.partizip2 || '',
        aux: dictHit.aux || '',
        separable: !!dictHit.separable,
        example_perfekt_de: dictHit.example_perfekt_de || '',
        example_perfekt_vi: dictHit.example_perfekt_vi || '',
        uncertain: [],
        verified: false,
        mnemonic: ''
      }]
    };
  }

  // Fallback with free no-key online German -> Vietnamese lookup
  const looksLikeNoun = typedArticle !== '' || /^[A-ZÄÖÜ]/.test(rawLemma);
  const looksLikeVerb = !looksLikeNoun && /(en|ern|eln)$/.test(rawLemma.toLowerCase());
  const pos = looksLikeNoun ? 'noun' : looksLikeVerb ? 'verb' : 'other';
  const lemma = pos === 'noun' ? capitalize(rawLemma) : rawLemma;

  let article = typedArticle;
  const uncertain = ['ipa', 'stress', 'example_de', 'example_vi'];

  const onlineMeaning = await lookupMeaningOnline(lemma);
  if (!onlineMeaning) uncertain.push('meaning_vi');

  if (pos === 'noun') {
    if (!article) {
      const rule = findEndingRule(lemma, endingRules);
      if (rule) {
        article = rule.article;
      }
      uncertain.push('article');
    }
    uncertain.push('plural');
  } else if (pos === 'verb') {
    uncertain.push('praesens_er', 'praeteritum', 'partizip2', 'aux', 'example_perfekt_de', 'example_perfekt_vi');
  }

  return {
    lemma,
    pos,
    ipa: '',
    stress: '',
    senses: [{
      article: pos === 'noun' ? article : '',
      plural: '',
      plural_only: false,
      singular_only: false,
      meaning_vi: [onlineMeaning || '(cần điền nghĩa)'],
      example_de: '',
      example_target: lemma,
      example_vi: '',
      related_verb_lemma: '',
      related_verb_meaning_vi: '',
      related_verb_example_de: '',
      related_verb_example_vi: '',
      praesens_er: '',
      praeteritum: '',
      partizip2: '',
      aux: '',
      separable: false,
      example_perfekt_de: '',
      example_perfekt_vi: '',
      uncertain,
      verified: false,
      mnemonic: ''
    }]
  };
}
