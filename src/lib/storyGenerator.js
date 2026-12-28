import { EVERYDAY_NEW_WORD_BANK } from '../data/seedData.js';
import { shuffleArray } from './srs.js';
import { callAiJson, isAiConfigured } from './ai.js';

const STORY_SYSTEM = `You write short, logical German A1/A2 stories for Vietnamese learners.
Every German sentence must be grammatical. Vietnamese lines are natural translations of that exact sentence.
New words must be real, useful, and fully analyzed (correct gender, plural, IPA, verb forms). Return only JSON.`;

/**
 * Generates a coherent, logical bilingual short story (German + Vietnamese line-by-line)
 * using the user's learned words AND highlighted new words.
 * - Uses AI automatically when configured (Gemini / OpenAI / Ollama / .env VITE_GEMINI_API_KEY)
 * - Gracefully falls back to the offline template generator otherwise.
 */
export async function generateBilingualStoryAI({ words, senses, cardStates, settings = {} }) {
  const wordsById = new Map(words.map((w) => [w.id, w]));
  const learnedSenseIds = new Set(
    cardStates.filter((cs) => cs.reps > 0).map((cs) => cs.sense_id)
  );

  let poolSenses = senses.filter((s) => learnedSenseIds.has(s.id));
  if (poolSenses.length < 4) poolSenses = senses;

  const pickedLearned = shuffleArray(poolSenses).slice(0, 10).map((s) => ({
    word: wordsById.get(s.word_id),
    sense: s
  })).filter((x) => x.word);

  if (isAiConfigured(settings) && pickedLearned.length > 0) {
    try {
      const learnedListText = pickedLearned
        .map((x) => `${x.sense.article ? x.sense.article + ' ' : ''}${x.word.lemma} (${(x.sense.meaning_vi || []).join('/')})`)
        .join(', ');

      const prompt = `Write a short, logical, coherent German A1/A2 story (6 to 8 sentences) for a Vietnamese learner.
MUST naturally include at least 5 of these learned words: ${learnedListText}.
Also introduce 3 to 4 useful NEW German words (not in the learned list) and return their full analysis so the learner can click them.
Return ONLY valid JSON matching this schema:
{
  "titleDe": "German title",
  "titleVi": "Vietnamese title",
  "lines": [
    { "de": "German sentence 1.", "vi": "Vietnamese translation of sentence 1." }
  ],
  "newWords": [
    {
      "lemma": "string (capitalized if noun, NO article)",
      "pos": "noun|verb|adj|adv",
      "article": "der|die|das or empty",
      "plural": "plural or empty",
      "ipa": "/.../",
      "stress": "syllables with ˈ stress mark",
      "meaning_vi": ["Vietnamese meaning"],
      "example_de": "simple A1 sentence",
      "example_target": "word in sentence",
      "example_vi": "Vietnamese translation",
      "praesens_er": "",
      "praeteritum": "",
      "partizip2": "",
      "aux": "haben|sein or empty",
      "separable": false,
      "example_perfekt_de": "",
      "example_perfekt_vi": ""
    }
  ]
}`;

      const aiStory = await callAiJson({
        settings,
        prompt,
        systemPrompt: STORY_SYSTEM,
        purpose: 'general',
        temperature: 0.7
      });
      if (aiStory && Array.isArray(aiStory.lines) && aiStory.lines.length >= 3) {
        const newWords = Array.isArray(aiStory.newWords) ? aiStory.newWords : [];
        const newMap = new Map(newWords.map((nw) => [String(nw.lemma || '').toLowerCase(), nw]));
        const learnedTokens = new Map();
        pickedLearned.forEach((x) => {
          learnedTokens.set(x.word.lemma.toLowerCase(), {
            isNew: false,
            word: x.word,
            sense: x.sense
          });
        });

        return {
          titleDe: aiStory.titleDe || 'Eine kurze Geschichte',
          titleVi: aiStory.titleVi || 'Một câu chuyện ngắn',
          lines: aiStory.lines,
          newWords,
          newMap,
          learnedTokens,
          source: 'ai'
        };
      }
    } catch (err) {
      const offline = generateBilingualStoryOffline({ words, senses, cardStates });
      offline.warning = err.message || 'AI không viết được truyện.';
      return offline;
    }
  }

  const offline = generateBilingualStoryOffline({ words, senses, cardStates });
  if (!isAiConfigured(settings)) {
    offline.warning = 'Chưa có API key — đây là mẫu offline, không phải truyện AI.';
  }
  return offline;
}

export function generateBilingualStoryOffline({ words, senses, cardStates }) {
  const wordsById = new Map(words.map((w) => [w.id, w]));
  const learnedSenseIds = new Set(
    cardStates.filter((cs) => cs.reps > 0).map((cs) => cs.sense_id)
  );

  let poolSenses = senses.filter((s) => learnedSenseIds.has(s.id));
  if (poolSenses.length < 4) poolSenses = senses;

  const userLemmas = new Set(words.map((w) => w.lemma.toLowerCase()));
  const newCandidates = shuffleArray(
    EVERYDAY_NEW_WORD_BANK.filter((item) => !userLemmas.has(item.lemma.toLowerCase()))
  );
  const pickedNew = newCandidates.slice(0, 3);
  const newMap = new Map(pickedNew.map((item) => [item.lemma.toLowerCase(), item]));

  const nouns = shuffleArray(
    poolSenses
      .map((s) => ({ sense: s, word: wordsById.get(s.word_id) }))
      .filter((x) => x.word && x.word.pos === 'noun' && !x.sense.plural_only)
  );
  const verbs = shuffleArray(
    poolSenses
      .map((s) => ({ sense: s, word: wordsById.get(s.word_id) }))
      .filter((x) => x.word && x.word.pos === 'verb')
  );
  const adjs = shuffleArray(
    poolSenses
      .map((s) => ({ sense: s, word: wordsById.get(s.word_id) }))
      .filter((x) => x.word && x.word.pos === 'adj')
  );

  const n1 = nouns[0] || { word: { lemma: 'Haus' }, sense: { article: 'das', meaning_vi: ['ngôi nhà'] } };
  const n2 = nouns[1] || { word: { lemma: 'Buch' }, sense: { article: 'das', meaning_vi: ['quyển sách'] } };
  const n3 = nouns[2] || { word: { lemma: 'Kaffee' }, sense: { article: 'der', meaning_vi: ['cà phê'] } };
  const v1 = verbs[0] || { word: { lemma: 'lernen' }, sense: { meaning_vi: ['học'] } };
  const a1 = adjs[0] || { word: { lemma: 'schön' }, sense: { meaning_vi: ['đẹp'] } };

  const nw1 = pickedNew[0] || EVERYDAY_NEW_WORD_BANK[0];
  const nw2 = pickedNew[1] || EVERYDAY_NEW_WORD_BANK[5];
  const nw3 = pickedNew[2] || EVERYDAY_NEW_WORD_BANK[9];

  const artCap = (art) => (art ? art.charAt(0).toUpperCase() + art.slice(1) : 'Das');
  const artLower = (art) => art || 'das';

  const titleDe = `Ein ${a1.word.lemma}er Tag in Berlin`;
  const titleVi = `Một ngày ${a1.sense.meaning_vi[0]} ở Berlin`;

  const lines = [
    {
      de: `Heute ist ein ${a1.word.lemma}er Tag, und ich wache früh auf.`,
      vi: `Hôm nay là một ngày ${a1.sense.meaning_vi[0]}, và tôi thức dậy sớm.`
    },
    {
      de: `Zuerst mache ich ${nw3.article ? nw3.article + ' ' : ''}${nw3.lemma} und trinke eine Tasse ${n3.word.lemma}.`,
      vi: `Đầu tiên tôi chuẩn bị ${nw3.meaning_vi[0]} và uống một tách ${n3.sense.meaning_vi[0]}.`
    },
    {
      de: `Danach nehme ich ${artLower(n2.sense.article)} ${n2.word.lemma} mit und gehe nach draußen.`,
      vi: `Sau đó tôi mang theo ${n2.sense.meaning_vi[0]} và đi ra ngoài.`
    },
    {
      de: `Mein Ziel ist ${nw1.article ? nw1.article + ' ' : ''}${nw1.lemma}, weil mein Freund dort wartet.`,
      vi: `Điểm đến của tôi là ${nw1.meaning_vi[0]}, vì bạn tôi đang đợi ở đó.`
    },
    {
      de: `Ich möchte heute noch mehr Deutsch ${v1.word.lemma} und neue Wörter üben.`,
      vi: `Hôm nay tôi muốn ${v1.sense.meaning_vi[0]} thêm nhiều tiếng Đức và luyện từ mới.`
    },
    {
      de: `Als Geschenk bringt mein Freund ${nw2.article ? nw2.article + ' ' : ''}${nw2.lemma} mit.`,
      vi: `Như một món quà, bạn tôi mang theo ${nw2.meaning_vi[0]}.`
    },
    {
      de: `${artCap(n1.sense.article)} ${n1.word.lemma} und der ganze Nachmittag sind einfach wunderbar.`,
      vi: `${n1.sense.meaning_vi[0].charAt(0).toUpperCase() + n1.sense.meaning_vi[0].slice(1)} và cả buổi chiều thật tuyệt vời.`
    }
  ];

  const learnedTokens = new Map();
  [n1, n2, n3, v1, a1].forEach((x) => {
    if (x.word && x.sense) {
      learnedTokens.set(x.word.lemma.toLowerCase(), {
        isNew: false,
        word: x.word,
        sense: x.sense
      });
    }
  });

  return {
    titleDe,
    titleVi,
    lines,
    newWords: pickedNew,
    newMap,
    learnedTokens,
    source: 'offline'
  };
}
