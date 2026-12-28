export const DEFAULT_ENDING_RULES = [
  { id: 'rule-ung', ending: '-ung', article: 'die', example: 'die Wohnung', note: 'Có ngoại lệ' },
  { id: 'rule-heit', ending: '-heit', article: 'die', example: 'die Freiheit', note: 'Có ngoại lệ' },
  { id: 'rule-keit', ending: '-keit', article: 'die', example: 'die Möglichkeit', note: 'Có ngoại lệ' },
  { id: 'rule-schaft', ending: '-schaft', article: 'die', example: 'die Freundschaft', note: 'Có ngoại lệ' },
  { id: 'rule-ion', ending: '-ion', article: 'die', example: 'die Information', note: 'Có ngoại lệ' },
  { id: 'rule-taet', ending: '-tät', article: 'die', example: 'die Universität', note: 'Có ngoại lệ' },
  { id: 'rule-chen', ending: '-chen', article: 'das', example: 'das Mädchen', note: 'Có ngoại lệ' },
  { id: 'rule-lein', ending: '-lein', article: 'das', example: 'das Fräulein', note: 'Có ngoại lệ' },
  { id: 'rule-ling', ending: '-ling', article: 'der', example: 'der Liebling', note: 'Có ngoại lệ' },
  { id: 'rule-ismus', ending: '-ismus', article: 'der', example: 'der Tourismus', note: 'Có ngoại lệ' }
];

export const DEFAULT_SETTINGS = {
  new_per_day: 10,
  session_size: 20,
  leech_threshold: 4,
  lenient_spelling: true,
  shuffle_sessions: true,
  reminder_enabled: false,
  reminder_time: '20:00',
  theme: 'dark',
  ai_provider: 'none',
  ai_api_key: '',
  ai_model: '',
  ai_analysis_model: '',
  ai_base_url: ''
};

export function createSeedDataset() {
  const now = new Date().toISOString();
  const deckId = 'deck-a1-core';

  const decks = [
    { id: deckId, name: 'Tiếng Đức A1 Cơ bản', created_at: now }
  ];

  const entries = [
    // Multi-sense noun example: der See / die See
    {
      lemma: 'See', pos: 'noun', ipa: '/zeː/', stress: 'ˈSee',
      senses: [
        {
          article: 'der', plural: 'Seen', meaning_vi: ['hồ', 'cái hồ'],
          example_de: 'Der See ist sehr schön.', example_target: 'See', example_vi: 'Cái hồ này rất đẹp.',
          plural_only: false, singular_only: false
        },
        {
          article: 'die', plural: 'Seen', meaning_vi: ['biển', 'đại dương'],
          example_de: 'Wir fahren an die See.', example_target: 'See', example_vi: 'Chúng tôi đi ra biển.',
          plural_only: false, singular_only: false
        }
      ]
    },
    // Noun with related verb
    {
      lemma: 'Arbeit', pos: 'noun', ipa: '/ˈaʁbaɪ̯t/', stress: 'ˈAr-beit',
      senses: [{
        article: 'die', plural: 'Arbeiten', meaning_vi: ['công việc', 'việc làm'],
        example_de: 'Die Arbeit macht Spaß.', example_target: 'Arbeit', example_vi: 'Công việc mang lại niềm vui.',
        related_verb_lemma: 'arbeiten', related_verb_meaning_vi: 'làm việc',
        related_verb_example_de: 'Ich arbeite in Berlin.', related_verb_example_vi: 'Tôi làm việc ở Berlin.',
        plural_only: false, singular_only: false
      }]
    },
    // Ending rule nouns
    {
      lemma: 'Wohnung', pos: 'noun', ipa: '/ˈvoːnʊŋ/', stress: 'ˈWoh-nung',
      senses: [{
        article: 'die', plural: 'Wohnungen', meaning_vi: ['căn hộ'],
        example_de: 'Meine Wohnung ist groß.', example_target: 'Wohnung', example_vi: 'Căn hộ của tôi rộng.',
        related_verb_lemma: 'wohnen', related_verb_meaning_vi: 'sống, cư trú',
        related_verb_example_de: 'Er wohnt in München.', related_verb_example_vi: 'Anh ấy sống ở Munich.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Freiheit', pos: 'noun', ipa: '/ˈfʁaɪ̯haɪ̯t/', stress: 'ˈFrei-heit',
      senses: [{
        article: 'die', plural: 'Freiheiten', meaning_vi: ['sự tự do', 'tự do'],
        example_de: 'Freiheit ist wichtig.', example_target: 'Freiheit', example_vi: 'Sự tự do rất quan trọng.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Möglichkeit', pos: 'noun', ipa: '/ˈmøːklɪçkaɪ̯t/', stress: 'ˈMög-lich-keit',
      senses: [{
        article: 'die', plural: 'Möglichkeiten', meaning_vi: ['cơ hội', 'khả năng'],
        example_de: 'Das ist eine gute Möglichkeit.', example_target: 'Möglichkeit', example_vi: 'Đó là một cơ hội tốt.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Freundschaft', pos: 'noun', ipa: '/ˈfʁɔɪ̯ntʃaft/', stress: 'ˈFreund-schaft',
      senses: [{
        article: 'die', plural: 'Freundschaften', meaning_vi: ['tình bạn'],
        example_de: 'Unsere Freundschaft ist stark.', example_target: 'Freundschaft', example_vi: 'Tình bạn của chúng tôi bền chặt.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Universität', pos: 'noun', ipa: '/univɛʁziˈtɛːt/', stress: 'U-ni-ver-si-ˈtät',
      senses: [{
        article: 'die', plural: 'Universitäten', meaning_vi: ['trường đại học', 'đại học'],
        example_de: 'Sie studiert an der Universität.', example_target: 'Universität', example_vi: 'Cô ấy học ở trường đại học.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Mädchen', pos: 'noun', ipa: '/ˈmɛːtçən/', stress: 'ˈMäd-chen',
      senses: [{
        article: 'das', plural: 'Mädchen', meaning_vi: ['cô bé', 'bé gái'],
        example_de: 'Das Mädchen liest ein Buch.', example_target: 'Mädchen', example_vi: 'Cô bé đang đọc một quyển sách.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Brötchen', pos: 'noun', ipa: '/ˈbʁøːtçən/', stress: 'ˈBröt-chen',
      senses: [{
        article: 'das', plural: 'Brötchen', meaning_vi: ['bánh mì nhỏ', 'bánh mì tròn'],
        example_de: 'Ich kaufe frische Brötchen.', example_target: 'Brötchen', example_vi: 'Tôi mua bánh mì nhỏ tươi.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Liebling', pos: 'noun', ipa: '/ˈliːplɪŋ/', stress: 'ˈLieb-ling',
      senses: [{
        article: 'der', plural: 'Lieblinge', meaning_vi: ['người yêu quý', 'thứ yêu thích'],
        example_de: 'Du bist mein Liebling.', example_target: 'Liebling', example_vi: 'Bạn là người tôi yêu quý.',
        plural_only: false, singular_only: false
      }]
    },
    // Core everyday nouns
    {
      lemma: 'Haus', pos: 'noun', ipa: '/haʊ̯s/', stress: 'ˈHaus',
      senses: [{
        article: 'das', plural: 'Häuser', meaning_vi: ['ngôi nhà', 'nhà'],
        example_de: 'Das Haus hat einen Garten.', example_target: 'Haus', example_vi: 'Ngôi nhà có một khu vườn.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Buch', pos: 'noun', ipa: '/buːx/', stress: 'ˈBuch',
      senses: [{
        article: 'das', plural: 'Bücher', meaning_vi: ['quyển sách', 'sách'],
        example_de: 'Das Buch ist interessant.', example_target: 'Buch', example_vi: 'Quyển sách rất thú vị.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Tisch', pos: 'noun', ipa: '/tɪʃ/', stress: 'ˈTisch',
      senses: [{
        article: 'der', plural: 'Tische', meaning_vi: ['cái bàn', 'bàn'],
        example_de: 'Der Tisch steht im Zimmer.', example_target: 'Tisch', example_vi: 'Cái bàn đặt trong phòng.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Apfel', pos: 'noun', ipa: '/ˈapfl̩/', stress: 'ˈAp-fel',
      senses: [{
        article: 'der', plural: 'Äpfel', meaning_vi: ['quả táo', 'táo'],
        example_de: 'Der Apfel ist rot.', example_target: 'Apfel', example_vi: 'Quả táo màu đỏ.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Straße', pos: 'noun', ipa: '/ˈʃtʁaːsə/', stress: 'ˈStra-ße',
      senses: [{
        article: 'die', plural: 'Straßen', meaning_vi: ['con đường', 'đường phố'],
        example_de: 'Die Straße ist lang.', example_target: 'Straße', example_vi: 'Con đường rất dài.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Kaffee', pos: 'noun', ipa: '/ˈkafe/', stress: 'ˈKaf-fee',
      senses: [{
        article: 'der', plural: 'Kaffees', meaning_vi: ['cà phê'],
        example_de: 'Ich trinke morgens Kaffee.', example_target: 'Kaffee', example_vi: 'Buổi sáng tôi uống cà phê.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'Wasser', pos: 'noun', ipa: '/ˈvasɐ/', stress: 'ˈWas-ser',
      senses: [{
        article: 'das', plural: '', meaning_vi: ['nước'],
        example_de: 'Ein Glas Wasser, bitte.', example_target: 'Wasser', example_vi: 'Làm ơn cho một cốc nước.',
        plural_only: false, singular_only: true
      }]
    },
    {
      lemma: 'Eltern', pos: 'noun', ipa: '/ˈɛltɐn/', stress: 'ˈEl-tern',
      senses: [{
        article: 'die', plural: 'Eltern', meaning_vi: ['bố mẹ', 'cha mẹ'],
        example_de: 'Meine Eltern wohnen in Hanoi.', example_target: 'Eltern', example_vi: 'Bố mẹ tôi sống ở Hà Nội.',
        plural_only: true, singular_only: false
      }]
    },
    // Core verbs (haben/sein & separable)
    {
      lemma: 'lernen', pos: 'verb', ipa: '/ˈlɛʁnən/', stress: 'ˈler-nen',
      senses: [{
        article: '', plural: '', meaning_vi: ['học', 'học tập'],
        example_de: 'Ich lerne jeden Tag Deutsch.', example_target: 'lerne', example_vi: 'Tôi học tiếng Đức mỗi ngày.',
        praesens_er: 'lernt', praeteritum: 'lernte', partizip2: 'gelernt', aux: 'haben', separable: false,
        example_perfekt_de: 'Ich habe Deutsch gelernt.', example_perfekt_vi: 'Tôi đã học tiếng Đức.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'gehen', pos: 'verb', ipa: '/ˈɡeːən/', stress: 'ˈge-hen',
      senses: [{
        article: '', plural: '', meaning_vi: ['đi', 'đi bộ'],
        example_de: 'Wir gehen heute in den Park.', example_target: 'gehen', example_vi: 'Hôm nay chúng tôi đi công viên.',
        praesens_er: 'geht', praeteritum: 'ging', partizip2: 'gegangen', aux: 'sein', separable: false,
        example_perfekt_de: 'Er ist nach Hause gegangen.', example_perfekt_vi: 'Anh ấy đã đi về nhà.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'fahren', pos: 'verb', ipa: '/ˈfaːʁən/', stress: 'ˈfah-ren',
      senses: [{
        article: '', plural: '', meaning_vi: ['lái xe', 'đi bằng phương tiện'],
        example_de: 'Er fährt mit dem Zug.', example_target: 'fährt', example_vi: 'Anh ấy đi bằng tàu hỏa.',
        praesens_er: 'fährt', praeteritum: 'fuhr', partizip2: 'gefahren', aux: 'sein', separable: false,
        example_perfekt_de: 'Wir sind nach Hamburg gefahren.', example_perfekt_vi: 'Chúng tôi đã đi đến Hamburg.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'aufstehen', pos: 'verb', ipa: '/ˈaʊ̯fˌʃteːən/', stress: 'ˈauf-ste-hen',
      senses: [{
        article: '', plural: '', meaning_vi: ['thức dậy'],
        example_de: 'Ich stehe um sieben Uhr auf.', example_target: 'stehe', example_vi: 'Tôi thức dậy lúc bảy giờ.',
        praesens_er: 'steht auf', praeteritum: 'stand auf', partizip2: 'aufgestanden', aux: 'sein', separable: true,
        example_perfekt_de: 'Ich bin früh aufgestanden.', example_perfekt_vi: 'Tôi đã thức dậy sớm.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'einkaufen', pos: 'verb', ipa: '/ˈaɪ̯nˌkaʊ̯fn̩/', stress: 'ˈein-kau-fen',
      senses: [{
        article: '', plural: '', meaning_vi: ['mua sắm', 'đi chợ'],
        example_de: 'Mama kauft im Supermarkt ein.', example_target: 'kauft', example_vi: 'Mẹ đi mua sắm ở siêu thị.',
        praesens_er: 'kauft ein', praeteritum: 'kaufte ein', partizip2: 'eingekauft', aux: 'haben', separable: true,
        example_perfekt_de: 'Wir haben Obst eingekauft.', example_perfekt_vi: 'Chúng tôi đã mua hoa quả.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'essen', pos: 'verb', ipa: '/ˈɛsn̩/', stress: 'ˈes-sen',
      senses: [{
        article: '', plural: '', meaning_vi: ['ăn'],
        example_de: 'Was isst du gern?', example_target: 'isst', example_vi: 'Bạn thích ăn gì?',
        praesens_er: 'isst', praeteritum: 'aß', partizip2: 'gegessen', aux: 'haben', separable: false,
        example_perfekt_de: 'Ich habe einen Apfel gegessen.', example_perfekt_vi: 'Tôi đã ăn một quả táo.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'trinken', pos: 'verb', ipa: '/ˈtʁɪŋkn̩/', stress: 'ˈtrin-ken',
      senses: [{
        article: '', plural: '', meaning_vi: ['uống'],
        example_de: 'Sie trinkt gern Tee.', example_target: 'trinkt', example_vi: 'Cô ấy thích uống trà.',
        praesens_er: 'trinkt', praeteritum: 'trank', partizip2: 'getrunken', aux: 'haben', separable: false,
        example_perfekt_de: 'Er hat Kaffee getrunken.', example_perfekt_vi: 'Anh ấy đã uống cà phê.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'sprechen', pos: 'verb', ipa: '/ˈʃpʁɛçn̩/', stress: 'ˈspre-chen',
      senses: [{
        article: '', plural: '', meaning_vi: ['nói', 'nói chuyện'],
        example_de: 'Du sprichst sehr gut Deutsch.', example_target: 'sprichst', example_vi: 'Bạn nói tiếng Đức rất giỏi.',
        praesens_er: 'spricht', praeteritum: 'sprach', partizip2: 'gesprochen', aux: 'haben', separable: false,
        example_perfekt_de: 'Wir haben lange gesprochen.', example_perfekt_vi: 'Chúng tôi đã nói chuyện rất lâu.',
        plural_only: false, singular_only: false
      }]
    },
    // Adjectives & adverbs
    {
      lemma: 'schön', pos: 'adj', ipa: '/ʃøːn/', stress: 'ˈschön',
      senses: [{
        article: '', plural: '', meaning_vi: ['đẹp', 'hay'],
        example_de: 'Das Wetter ist heute schön.', example_target: 'schön', example_vi: 'Thời tiết hôm nay đẹp.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'schnell', pos: 'adj', ipa: '/ʃnɛl/', stress: 'ˈschnell',
      senses: [{
        article: '', plural: '', meaning_vi: ['nhanh'],
        example_de: 'Das Auto ist sehr schnell.', example_target: 'schnell', example_vi: 'Chiếc xe hơi rất nhanh.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'groß', pos: 'adj', ipa: '/ɡʁoːs/', stress: 'ˈgroß',
      senses: [{
        article: '', plural: '', meaning_vi: ['lớn', 'to', 'cao'],
        example_de: 'Berlin ist eine große Stadt.', example_target: 'große', example_vi: 'Berlin là một thành phố lớn.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'heute', pos: 'adv', ipa: '/ˈhɔɪ̯tə/', stress: 'ˈheu-te',
      senses: [{
        article: '', plural: '', meaning_vi: ['hôm nay'],
        example_de: 'Heute habe ich Zeit.', example_target: 'Heute', example_vi: 'Hôm nay tôi có thời gian.',
        plural_only: false, singular_only: false
      }]
    },
    {
      lemma: 'immer', pos: 'adv', ipa: '/ˈɪmɐ/', stress: 'ˈim-mer',
      senses: [{
        article: '', plural: '', meaning_vi: ['luôn luôn', 'lúc nào cũng'],
        example_de: 'Sie kommt immer pünktlich.', example_target: 'immer', example_vi: 'Cô ấy luôn đến đúng giờ.',
        plural_only: false, singular_only: false
      }]
    }
  ];

  const words = [];
  const senses = [];
  const cardStates = [];

  entries.forEach((entry, wIdx) => {
    const wordId = `word-seed-${wIdx + 1}`;
    words.push({
      id: wordId,
      deck_id: deckId,
      lemma: entry.lemma,
      pos: entry.pos,
      ipa: entry.ipa,
      stress: entry.stress,
      created_at: now
    });

    entry.senses.forEach((s, sIdx) => {
      const senseId = `sense-seed-${wIdx + 1}-${sIdx + 1}`;
      const senseObj = {
        id: senseId,
        word_id: wordId,
        deck_id: deckId,
        meaning_vi: s.meaning_vi,
        example_de: s.example_de || '',
        example_target: s.example_target || '',
        example_vi: s.example_vi || '',
        article: s.article || '',
        plural: s.plural || '',
        plural_only: !!s.plural_only,
        singular_only: !!s.singular_only,
        related_verb_lemma: s.related_verb_lemma || '',
        related_verb_meaning_vi: s.related_verb_meaning_vi || '',
        related_verb_example_de: s.related_verb_example_de || '',
        related_verb_example_vi: s.related_verb_example_vi || '',
        praesens_er: s.praesens_er || '',
        praeteritum: s.praeteritum || '',
        partizip2: s.partizip2 || '',
        aux: s.aux || '',
        separable: !!s.separable,
        example_perfekt_de: s.example_perfekt_de || '',
        example_perfekt_vi: s.example_perfekt_vi || '',
        uncertain: [],
        verified: true,
        mnemonic: ''
      };
      senses.push(senseObj);

      const facets = getValidFacetsForSense(senseObj, entry.pos);
      facets.forEach((facet) => {
        cardStates.push({
          id: `cs-${senseId}-${facet}`,
          sense_id: senseId,
          deck_id: deckId,
          facet,
          due: now,
          interval_days: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0
        });
      });
    });
  });

  return {
    decks,
    words,
    senses,
    cardStates,
    reviewLogs: [],
    endingRules: DEFAULT_ENDING_RULES,
    settings: { ...DEFAULT_SETTINGS },
    learnedDailyWords: []
  };
}

export function getValidFacetsForSense(sense, pos) {
  const facets = ['recognition', 'production'];
  if (pos === 'noun' && sense.article && !sense.plural_only) {
    facets.push('gender');
  }
  if (sense.plural && !sense.plural_only) {
    facets.push('plural');
  }
  if (pos === 'verb') {
    facets.push('verbForms');
  }
  return facets;
}

// Curated bank of 24+ DISTINCT words for "Everyday New Word" (Prompt 3)
export const EVERYDAY_NEW_WORD_BANK = [
  { lemma: 'Bahnhof', pos: 'noun', ipa: '/ˈbaːnhoːf/', stress: 'ˈBahn-hof', article: 'der', plural: 'Bahnhöfe', meaning_vi: ['nhà ga', 'ga tàu'], example_de: 'Der Zug kommt am Bahnhof an.', example_target: 'Bahnhof', example_vi: 'Tàu đến nhà ga.' },
  { lemma: 'Flughafen', pos: 'noun', ipa: '/ˈfluːkhaːfn̩/', stress: 'ˈFlug-ha-fen', article: 'der', plural: 'Flughäfen', meaning_vi: ['sân bay'], example_de: 'Wir treffen uns am Flughafen.', example_target: 'Flughafen', example_vi: 'Chúng ta gặp nhau ở sân bay.' },
  { lemma: 'Küche', pos: 'noun', ipa: '/ˈkʏçə/', stress: 'ˈKü-che', article: 'die', plural: 'Küchen', meaning_vi: ['nhà bếp', 'gian bếp'], example_de: 'In der Küche riecht es gut.', example_target: 'Küche', example_vi: 'Trong bếp có mùi rất thơm.' },
  { lemma: 'Schlüssel', pos: 'noun', ipa: '/ˈʃlʏsl̩/', stress: 'ˈSchlüs-sel', article: 'der', plural: 'Schlüssel', meaning_vi: ['chìa khóa'], example_de: 'Wo ist mein Schlüssel?', example_target: 'Schlüssel', example_vi: 'Chìa khóa của tôi ở đâu?' },
  { lemma: 'Zeitung', pos: 'noun', ipa: '/ˈtsaɪ̯tʊŋ/', stress: 'ˈZei-tung', article: 'die', plural: 'Zeitungen', meaning_vi: ['tờ báo', 'báo'], example_de: 'Opa liest jeden Morgen Zeitung.', example_target: 'Zeitung', example_vi: 'Ông đọc báo mỗi sáng.' },
  { lemma: 'Geschenk', pos: 'noun', ipa: '/ɡəˈʃɛŋk/', stress: 'Ge-ˈschenk', article: 'das', plural: 'Geschenke', meaning_vi: ['món quà', 'quà tặng'], example_de: 'Danke für das schöne Geschenk!', example_target: 'Geschenk', example_vi: 'Cảm ơn vì món quà đẹp!' },
  { lemma: 'Nachbar', pos: 'noun', ipa: '/ˈnaxbaːɐ̯/', stress: 'ˈNach-bar', article: 'der', plural: 'Nachbarn', meaning_vi: ['hàng xóm'], example_de: 'Unser Nachbar ist sehr freundlich.', example_target: 'Nachbar', example_vi: 'Hàng xóm của chúng tôi rất thân thiện.' },
  { lemma: 'Wetter', pos: 'noun', ipa: '/ˈvɛtɐ/', stress: 'ˈWet-ter', article: 'das', plural: '', singular_only: true, meaning_vi: ['thời tiết'], example_de: 'Wie ist das Wetter morgen?', example_target: 'Wetter', example_vi: 'Ngày mai thời tiết thế nào?' },
  { lemma: 'Uhr', pos: 'noun', ipa: '/uːɐ̯/', stress: 'ˈUhr', article: 'die', plural: 'Uhren', meaning_vi: ['đồng hồ', 'giờ'], example_de: 'Es ist acht Uhr.', example_target: 'Uhr', example_vi: 'Bây giờ là tám giờ.' },
  { lemma: 'Frühstück', pos: 'noun', ipa: '/ˈfʁyːʃtʏk/', stress: 'ˈFrüh-stück', article: 'das', plural: 'Frühstücke', meaning_vi: ['bữa sáng'], example_de: 'Das Frühstück ist fertig.', example_target: 'Frühstück', example_vi: 'Bữa sáng đã sẵn sàng.', related_verb_lemma: 'frühstücken', related_verb_meaning_vi: 'ăn sáng', related_verb_example_de: 'Wir frühstücken um sieben Uhr.', related_verb_example_vi: 'Chúng tôi ăn sáng lúc bảy giờ.' },
  { lemma: 'Reise', pos: 'noun', ipa: '/ˈʁaɪ̯zə/', stress: 'ˈRei-se', article: 'die', plural: 'Reisen', meaning_vi: ['chuyến đi', 'du lịch'], example_de: 'Die Reise war wunderschön.', example_target: 'Reise', example_vi: 'Chuyến đi thật tuyệt vời.', related_verb_lemma: 'reisen', related_verb_meaning_vi: 'đi du lịch', related_verb_example_de: 'Sie reist gern nach Italien.', related_verb_example_vi: 'Cô ấy thích đi du lịch Ý.' },
  { lemma: 'Schule', pos: 'noun', ipa: '/ˈʃuːlə/', stress: 'ˈSchu-le', article: 'die', plural: 'Schulen', meaning_vi: ['trường học'], example_de: 'Die Kinder gehen in die Schule.', example_target: 'Schule', example_vi: 'Bọn trẻ đi đến trường.' },
  { lemma: 'anrufen', pos: 'verb', ipa: '/ˈanˌʁuːfn̩/', stress: 'ˈan-ru-fen', article: '', plural: '', meaning_vi: ['gọi điện thoại'], example_de: 'Ich rufe dich später an.', example_target: 'rufe', example_vi: 'Tôi sẽ gọi cho bạn sau.', praesens_er: 'ruft an', praeteritum: 'rief an', partizip2: 'angerufen', aux: 'haben', separable: true, example_perfekt_de: 'Er hat mich gestern angerufen.', example_perfekt_vi: 'Hôm qua anh ấy đã gọi cho tôi.' },
  { lemma: 'kochen', pos: 'verb', ipa: '/ˈkɔxn̩/', stress: 'ˈko-chen', article: '', plural: '', meaning_vi: ['nấu ăn'], example_de: 'Mein Vater kocht gern Suppe.', example_target: 'kocht', example_vi: 'Bố tôi thích nấu súp.', praesens_er: 'kocht', praeteritum: 'kochte', partizip2: 'gekocht', aux: 'haben', separable: false, example_perfekt_de: 'Wir haben zusammen gekocht.', example_perfekt_vi: 'Chúng tôi đã nấu ăn cùng nhau.' },
  { lemma: 'schlafen', pos: 'verb', ipa: '/ˈʃlaːfn̩/', stress: 'ˈschla-fen', article: '', plural: '', meaning_vi: ['ngủ'], example_de: 'Das Baby schläft ruhig.', example_target: 'schläft', example_vi: 'Em bé ngủ yên bình.', praesens_er: 'schläft', praeteritum: 'schlief', partizip2: 'geschlafen', aux: 'haben', separable: false, example_perfekt_de: 'Ich habe acht Stunden geschlafen.', example_perfekt_vi: 'Tôi đã ngủ tám tiếng.' },
  { lemma: 'schwimmen', pos: 'verb', ipa: '/ˈʃvɪmən/', stress: 'ˈschwim-men', article: '', plural: '', meaning_vi: ['bơi', 'bơi lội'], example_de: 'Im Sommer schwimmen wir oft.', example_target: 'schwimmen', example_vi: 'Vào mùa hè chúng tôi hay đi bơi.', praesens_er: 'schwimmt', praeteritum: 'schwamm', partizip2: 'geschwommen', aux: 'sein', separable: false, example_perfekt_de: 'Sie ist im See geschwommen.', example_perfekt_vi: 'Cô ấy đã bơi ở hồ.' },
  { lemma: 'lesen', pos: 'verb', ipa: '/ˈleːzn̩/', stress: 'ˈle-sen', article: '', plural: '', meaning_vi: ['đọc'], example_de: 'Er liest jeden Abend.', example_target: 'liest', example_vi: 'Anh ấy đọc sách mỗi tối.', praesens_er: 'liest', praeteritum: 'las', partizip2: 'gelesen', aux: 'haben', separable: false, example_perfekt_de: 'Ich habe das Buch gelesen.', example_perfekt_vi: 'Tôi đã đọc quyển sách đó.' },
  { lemma: 'schreiben', pos: 'verb', ipa: '/ˈʃʁaɪ̯bn̩/', stress: 'ˈschrei-ben', article: '', plural: '', meaning_vi: ['viết'], example_de: 'Ich schreibe eine E-Mail.', example_target: 'schreibe', example_vi: 'Tôi viết một bức email.', praesens_er: 'schreibt', praeteritum: 'schrieb', partizip2: 'geschrieben', aux: 'haben', separable: false, example_perfekt_de: 'Sie hat einen Brief geschrieben.', example_perfekt_vi: 'Cô ấy đã viết một bức thư.' },
  { lemma: 'helfen', pos: 'verb', ipa: '/ˈhɛlfn̩/', stress: 'ˈhel-fen', article: '', plural: '', meaning_vi: ['giúp đỡ'], example_de: 'Kannst du mir helfen?', example_target: 'helfen', example_vi: 'Bạn có thể giúp tôi không?', praesens_er: 'hilft', praeteritum: 'half', partizip2: 'geholfen', aux: 'haben', separable: false, example_perfekt_de: 'Er hat mir sehr geholfen.', example_perfekt_vi: 'Anh ấy đã giúp tôi rất nhiều.' },
  { lemma: 'freundlich', pos: 'adj', ipa: '/ˈfʁɔɪ̯ntlɪç/', stress: 'ˈfreund-lich', article: '', plural: '', meaning_vi: ['thân thiện'], example_de: 'Die Verkäuferin ist freundlich.', example_target: 'freundlich', example_vi: 'Cô bán hàng rất thân thiện.' },
  { lemma: 'gemütlich', pos: 'adj', ipa: '/ɡəˈmyːtlɪç/', stress: 'ge-ˈmüt-lich', article: '', plural: '', meaning_vi: ['ấm cúng', 'thoải mái'], example_de: 'Das Café ist sehr gemütlich.', example_target: 'gemütlich', example_vi: 'Quán cà phê rất ấm cúng.' },
  { lemma: 'wichtig', pos: 'adj', ipa: '/ˈvɪçtɪç/', stress: 'ˈwich-tig', article: '', plural: '', meaning_vi: ['quan trọng'], example_de: 'Gesundheit ist wichtig.', example_target: 'wichtig', example_vi: 'Sức khỏe rất quan trọng.' },
  { lemma: 'manchmal', pos: 'adv', ipa: '/ˈmançmaːl/', stress: 'ˈmanch-mal', article: '', plural: '', meaning_vi: ['thỉnh thoảng'], example_de: 'Manchmal gehe ich ins Kino.', example_target: 'Manchmal', example_vi: 'Thỉnh thoảng tôi đi xem phim.' },
  { lemma: 'zusammen', pos: 'adv', ipa: '/tsuˈzamən/', stress: 'zu-ˈsam-men', article: '', plural: '', meaning_vi: ['cùng nhau'], example_de: 'Wir lernen zusammen Deutsch.', example_target: 'zusammen', example_vi: 'Chúng tôi học tiếng Đức cùng nhau.' }
];
