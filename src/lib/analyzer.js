import { EVERYDAY_NEW_WORD_BANK } from '../data/seedData.js';
import { findEndingRule } from './srs.js';
import { aiSetupMessage, callAiJson, isAiConfigured } from './ai.js';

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
        mnemonic: s.mnemonic || '',
        usage_note: s.usage_note || '',
        gender_reason: s.gender_reason || '',
        common_mistake: s.common_mistake || '',
        collocations: Array.isArray(s.collocations) ? s.collocations.map(String).filter(Boolean) : []
      });
    }

    if (!senses.length) return;

    items.push({
      lemma: pos === 'noun' ? capitalize(cleanLemma) : cleanLemma,
      pos,
      ipa: raw.ipa || '',
      stress: raw.stress || '',
      level: raw.level || '',
      source: 'ai',
      senses
    });
  });

  return { items, errors };
}

const ANALYSIS_SYSTEM = `You are a careful German lexicographer (Duden/DWDS standard) writing dictionary entries for Vietnamese learners.
Accuracy is mandatory:
- Noun gender and plural must be the standard dictionary forms. Never guess a gender.
- If a lemma has unrelated meanings or more than one gender (der See / die See, der Band / das Band), emit one sense per meaning.
- IPA is standard German. Stress uses ˈ before the stressed syllable and hyphens between syllables (ˈAr-beit).
- Verbs need the real er/sie/es Präsens, Präteritum, Partizip II, haben vs sein, and whether the verb is separable.
- Vietnamese meanings should sound natural, not like a word-for-word gloss.
- Examples must be short, grammatical, everyday German, and example_target must be the exact form used in example_de.
- mnemonic, usage_note, gender_reason and common_mistake are written in Vietnamese.
- If you are not sure about a field, leave it empty and put the field name in uncertain. Do not invent.
Return only JSON.`;

const ANALYSIS_SCHEMA = `{
  "words": [
    {
      "lemma": "nouns capitalized, NO article inside lemma",
      "pos": "noun|verb|adj|adv|other",
      "level": "A1|A2|B1|B2|C1",
      "ipa": "/ˈaʁbaɪ̯t/",
      "stress": "ˈAr-beit",
      "senses": [
        {
          "article": "der|die|das or empty",
          "plural": "plural without article, or empty",
          "plural_only": false,
          "singular_only": false,
          "meaning_vi": ["nghĩa tiếng Việt"],
          "example_de": "câu A1/A2 đúng ngữ pháp",
          "example_target": "đúng dạng từ xuất hiện trong example_de",
          "example_vi": "dịch tự nhiên",
          "related_verb_lemma": "",
          "related_verb_meaning_vi": "",
          "related_verb_example_de": "",
          "related_verb_example_vi": "",
          "praesens_er": "",
          "praeteritum": "",
          "partizip2": "",
          "aux": "haben|sein or empty",
          "separable": false,
          "example_perfekt_de": "",
          "example_perfekt_vi": "",
          "mnemonic": "1-2 câu mẹo nhớ tiếng Việt",
          "usage_note": "1 câu tiếng Việt: giới từ, cách, sắc thái",
          "gender_reason": "vì sao giống này, hoặc quy tắc đuôi, hoặc để trống",
          "common_mistake": "lỗi người Việt hay mắc, hoặc để trống",
          "collocations": ["cụm hay gặp"],
          "uncertain": [],
          "verified": false
        }
      ]
    }
  ]
}`;

function entryNeedsRepair(item) {
  if (!item?.lemma || !item.senses?.length) return true;
  if (!item.ipa || !item.stress) return true;
  return item.senses.some((s) => {
    if (!s.meaning_vi?.length || !s.example_de || !s.example_vi) return true;
    if (item.pos === 'noun' && !s.plural_only && !s.article) return true;
    if (item.pos === 'verb' && (!s.praesens_er || !s.partizip2 || !s.aux)) return true;
    return false;
  });
}

function crossCheckWithLocal(item, endingRules) {
  const hit = LOCAL_DICT.get(String(item.lemma || '').toLowerCase());
  item.senses = item.senses.map((sense) => {
    const uncertain = new Set(sense.uncertain || []);
    if (hit) {
      if (hit.pos && item.pos && hit.pos !== item.pos) uncertain.add('pos');
      if (hit.article && sense.article && hit.article !== sense.article) uncertain.add('article');
      if (hit.plural && sense.plural && hit.plural.toLowerCase() !== sense.plural.toLowerCase()) uncertain.add('plural');
      if (hit.aux && sense.aux && hit.aux !== sense.aux) uncertain.add('aux');
    }
    if (item.pos === 'noun' && sense.article) {
      const rule = findEndingRule(item.lemma, endingRules);
      if (rule && rule.article !== sense.article) uncertain.add('article');
    }
    return { ...sense, uncertain: [...uncertain], verified: false };
  });
  item.source = 'ai';
  return item;
}

async function analyzeBatchWithAi(batch, settings) {
  const prompt = `Analyze these German headwords for a Vietnamese learner. One object per headword. Multiple senses when gender or meaning really splits.
Schema:
${ANALYSIS_SCHEMA}
Headwords: ${batch.join(' | ')}`;
  const aiData = await callAiJson({
    settings,
    prompt,
    systemPrompt: ANALYSIS_SYSTEM,
    purpose: 'analysis',
    temperature: 0.15
  });
  const parsed = parseVocabJsonImport(aiData);
  if (!parsed.items.length) {
    throw new Error(parsed.errors[0]?.message || 'AI trả về danh sách từ rỗng.');
  }
  return parsed.items;
}

/**
 * Analyze a raw word list with the strong analysis model.
 * Does not substitute a dictionary or machine translation when AI is missing or fails.
 */
export async function analyzeRawWordList(rawLines, endingRules, settings = {}, onProgress) {
  if (!isAiConfigured(settings)) {
    throw new Error(aiSetupMessage());
  }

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
  if (!unique.length) return [];

  const results = [];
  const batchSize = 5;
  for (let i = 0; i < unique.length; i += batchSize) {
    const batch = unique.slice(i, i + batchSize);
    onProgress?.({ done: i, total: unique.length, label: batch[0] });

    let items;
    try {
      items = await analyzeBatchWithAi(batch, settings);
    } catch (batchErr) {
      items = [];
      for (const line of batch) {
        try {
          const single = await analyzeBatchWithAi([line], settings);
          items.push(...single);
        } catch (err) {
          throw new Error(`Không phân tích được "${line}": ${err.message || batchErr.message}`);
        }
      }
    }

    for (const item of items) {
      let next = item;
      if (entryNeedsRepair(item)) {
        try {
          const repaired = await analyzeBatchWithAi([item.lemma || batch[0]], settings);
          if (repaired[0] && !entryNeedsRepair(repaired[0])) next = repaired[0];
        } catch {
          // Keep the first AI result and let the learner verify empty fields.
        }
      }
      results.push(crossCheckWithLocal(next, endingRules));
    }
  }

  onProgress?.({ done: unique.length, total: unique.length, label: '' });
  return results;
}

/**
 * Generate 20 brand-new German A1/A2 words via AI excluding words the user already has.
 */
export async function generateDailyWordsAI({ existingLemmas = [], settings = {}, count = 20 }) {
  if (!isAiConfigured(settings)) {
    throw new Error(aiSetupMessage());
  }
  const existingSet = new Set(existingLemmas.map((x) => x.toLowerCase()));
  const collected = [];

  while (collected.length < count) {
    const chunkSize = Math.min(10, count - collected.length);
    const excluded = [
      ...existingLemmas.slice(0, 140),
      ...collected.map((c) => c.lemma)
    ].join(', ');

    const prompt = `Generate exactly ${chunkSize} useful everyday German A1/A2 vocabulary words for a Vietnamese learner.
Do NOT include any of these already-known words: ${excluded || '(none)'}.
Mix nouns (real gender and plural), verbs (real Perfekt), adjectives and adverbs. No duplicates.
Omit empty fields to keep JSON compact.
Return JSON: {"words":[{
  "lemma": "capitalized if noun, NO article",
  "pos": "noun|verb|adj|adv",
  "level": "A1|A2",
  "ipa": "/.../",
  "stress": "syllables with ˈ",
  "article": "der|die|das (nouns only)",
  "plural": "plural without article (nouns only)",
  "meaning_vi": ["nghĩa tiếng Việt"],
  "example_de": "câu tiếng Đức đúng",
  "example_target": "đúng dạng trong câu",
  "example_vi": "dịch tiếng Việt",
  "praesens_er": "(verbs only)",
  "praeteritum": "(verbs only)",
  "partizip2": "(verbs only)",
  "aux": "haben|sein (verbs only)",
  "separable": false,
  "example_perfekt_de": "(verbs only)",
  "example_perfekt_vi": "(verbs only)",
  "mnemonic": "mẹo nhớ ngắn tiếng Việt"
}]}`;

    const data = await callAiJson({
      settings,
      prompt,
      systemPrompt: ANALYSIS_SYSTEM,
      purpose: 'general',
      temperature: 0.4
    });
    const arr = Array.isArray(data) ? data : (data?.words || data?.items || []);
    if (!arr.length) break;

    let addedInChunk = 0;
    for (const w of arr) {
      if (!w || !w.lemma) continue;
      const clean = stripArticle(w.lemma).lemma;
      if (!clean || existingSet.has(clean.toLowerCase())) continue;
      existingSet.add(clean.toLowerCase());
      collected.push(w);
      addedInChunk++;
    }
    if (addedInChunk === 0) break;
  }

  return collected.slice(0, count).map((w) => ({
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
      example_perfekt_vi: w.example_perfekt_vi || '',
      mnemonic: w.mnemonic || '',
      usage_note: w.usage_note || '',
      gender_reason: w.gender_reason || '',
      common_mistake: w.common_mistake || '',
      level: w.level || 'A1',
      source: 'ai'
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
