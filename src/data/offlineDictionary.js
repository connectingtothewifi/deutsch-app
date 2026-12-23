/**
 * Comprehensive Offline German A1/A2 Dictionary Library for Vietnamese Learners
 * Includes: lemma, pos, topic, level, ipa, stress, article, plural, meanings,
 * A1/A2 examples, verb conjugations (Präsens, Präteritum, Partizip II, aux), and related verbs.
 */

export const DICTIONARY_TOPICS = [
  'Tất cả',
  'Cơ bản & Giao tiếp',
  'Gia đình & Con người',
  'Nhà cửa & Đồ vật',
  'Ăn uống',
  'Du lịch & Giao thông',
  'Công việc & Học tập',
  'Thời gian & Thời tiết',
  'Động từ thiết yếu',
  'Tính từ & Trạng từ'
];

export const OFFLINE_DICTIONARY = [
  // === Cơ bản & Giao tiếp / Multi-sense ===
  {
    lemma: 'See', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/zeː/', stress: 'ˈSee', article: 'der', plural: 'Seen',
    meaning_vi: ['hồ', 'cái hồ'],
    example_de: 'Der See ist sehr schön.', example_target: 'See', example_vi: 'Cái hồ này rất đẹp.'
  },
  {
    lemma: 'See (biển)', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A2',
    ipa: '/zeː/', stress: 'ˈSee', article: 'die', plural: 'Seen',
    meaning_vi: ['biển', 'đại dương'],
    example_de: 'Wir fahren an die See.', example_target: 'See', example_vi: 'Chúng tôi đi ra biển.'
  },
  {
    lemma: 'Name', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ˈnaːmə/', stress: 'ˈNa-me', article: 'der', plural: 'Namen',
    meaning_vi: ['tên'],
    example_de: 'Mein Name ist Minh.', example_target: 'Name', example_vi: 'Tên tôi là Minh.'
  },
  {
    lemma: 'Sprache', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ˈʃpʁaːxə/', stress: 'ˈSpra-che', article: 'die', plural: 'Sprachen',
    meaning_vi: ['ngôn ngữ', 'tiếng nói'],
    example_de: 'Deutsch ist eine schöne Sprache.', example_target: 'Sprache', example_vi: 'Tiếng Đức là một ngôn ngữ đẹp.',
    related_verb_lemma: 'sprechen', related_verb_meaning_vi: 'nói', related_verb_example_de: 'Ich spreche Vietnamesisch.', related_verb_example_vi: 'Tôi nói tiếng Việt.'
  },
  {
    lemma: 'Wort', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/vɔʁt/', stress: 'ˈWort', article: 'das', plural: 'Wörter',
    meaning_vi: ['từ', 'từ vựng'],
    example_de: 'Wie heißt das Wort auf Deutsch?', example_target: 'Wort', example_vi: 'Từ này trong tiếng Đức là gì?'
  },
  {
    lemma: 'Frage', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ˈfʁaːɡə/', stress: 'ˈFra-ge', article: 'die', plural: 'Fragen',
    meaning_vi: ['câu hỏi'],
    example_de: 'Ich habe eine Frage.', example_target: 'Frage', example_vi: 'Tôi có một câu hỏi.',
    related_verb_lemma: 'fragen', related_verb_meaning_vi: 'hỏi', related_verb_example_de: 'Darf ich etwas fragen?', related_verb_example_vi: 'Tôi hỏi một chút được không?'
  },
  {
    lemma: 'Antwort', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ˈantvɔʁt/', stress: 'ˈAnt-wort', article: 'die', plural: 'Antworten',
    meaning_vi: ['câu trả lời'],
    example_de: 'Die Antwort ist richtig.', example_target: 'Antwort', example_vi: 'Câu trả lời đúng rồi.',
    related_verb_lemma: 'antworten', related_verb_meaning_vi: 'trả lời', related_verb_example_de: 'Bitte antworten Sie mir.', related_verb_example_vi: 'Xin hãy trả lời tôi.'
  },
  {
    lemma: 'Information', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ɪnfɔʁmaˈtsi̯oːn/', stress: 'In-for-ma-ti-ˈon', article: 'die', plural: 'Informationen',
    meaning_vi: ['thông tin'],
    example_de: 'Wo finde ich die Information?', example_target: 'Information', example_vi: 'Tôi tìm quầy thông tin ở đâu?'
  },
  {
    lemma: 'Hilfe', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ˈhɪlfə/', stress: 'ˈHil-fe', article: 'die', plural: '', singular_only: true,
    meaning_vi: ['sự giúp đỡ'],
    example_de: 'Vielen Dank für Ihre Hilfe!', example_target: 'Hilfe', example_vi: 'Cảm ơn rất nhiều vì sự giúp đỡ của bạn!'
  },
  {
    lemma: 'Geld', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/ɡɛlt/', stress: 'ˈGeld', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['tiền'],
    example_de: 'Ich habe nicht genug Geld.', example_target: 'Geld', example_vi: 'Tôi không có đủ tiền.'
  },
  {
    lemma: 'Preis', pos: 'noun', topic: 'Cơ bản & Giao tiếp', level: 'A1',
    ipa: '/pʁaɪ̯s/', stress: 'ˈPreis', article: 'der', plural: 'Preise',
    meaning_vi: ['giá cả', 'giải thưởng'],
    example_de: 'Der Preis ist sehr gut.', example_target: 'Preis', example_vi: 'Mức giá này rất tốt.'
  },

  // === Gia đình & Con người ===
  {
    lemma: 'Familie', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/faˈmiːli̯ə/', stress: 'Fa-ˈmi-lie', article: 'die', plural: 'Familien',
    meaning_vi: ['gia đình'],
    example_de: 'Meine Familie lebt in Vietnam.', example_target: 'Familie', example_vi: 'Gia đình tôi sống ở Việt Nam.'
  },
  {
    lemma: 'Eltern', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈɛltɐn/', stress: 'ˈEl-tern', article: 'die', plural: 'Eltern', plural_only: true,
    meaning_vi: ['bố mẹ', 'cha mẹ'],
    example_de: 'Meine Eltern wohnen in Hanoi.', example_target: 'Eltern', example_vi: 'Bố mẹ tôi sống ở Hà Nội.'
  },
  {
    lemma: 'Mutter', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈmʊtɐ/', stress: 'ˈMut-ter', article: 'die', plural: 'Mütter',
    meaning_vi: ['mẹ'],
    example_de: 'Meine Mutter kocht sehr gut.', example_target: 'Mutter', example_vi: 'Mẹ tôi nấu ăn rất ngon.'
  },
  {
    lemma: 'Vater', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈfaːtɐ/', stress: 'ˈVa-ter', article: 'der', plural: 'Väter',
    meaning_vi: ['bố', 'cha'],
    example_de: 'Mein Vater arbeitet als Ingenieur.', example_target: 'Vater', example_vi: 'Bố tôi làm kỹ sư.'
  },
  {
    lemma: 'Kind', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/kɪnt/', stress: 'ˈKind', article: 'das', plural: 'Kinder',
    meaning_vi: ['đứa trẻ', 'con'],
    example_de: 'Das Kind spielt im Garten.', example_target: 'Kind', example_vi: 'Đứa trẻ đang chơi trong vườn.'
  },
  {
    lemma: 'Bruder', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈbʁuːdɐ/', stress: 'ˈBru-der', article: 'der', plural: 'Brüder',
    meaning_vi: ['anh trai', 'em trai'],
    example_de: 'Mein Bruder studiert Medizin.', example_target: 'Bruder', example_vi: 'Anh trai tôi học ngành y.'
  },
  {
    lemma: 'Schwester', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈʃvɛstɐ/', stress: 'ˈSchwes-ter', article: 'die', plural: 'Schwestern',
    meaning_vi: ['chị gái', 'em gái'],
    example_de: 'Meine Schwester wohnt in Berlin.', example_target: 'Schwester', example_vi: 'Chị gái tôi sống ở Berlin.'
  },
  {
    lemma: 'Freund', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/fʁɔɪ̯nt/', stress: 'ˈFreund', article: 'der', plural: 'Freunde',
    meaning_vi: ['bạn nam', 'người bạn'],
    example_de: 'Er ist mein bester Freund.', example_target: 'Freund', example_vi: 'Anh ấy là bạn thân nhất của tôi.'
  },
  {
    lemma: 'Freundin', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈfʁɔɪ̯ndɪn/', stress: 'ˈFreun-din', article: 'die', plural: 'Freundinnen',
    meaning_vi: ['bạn gái', 'bạn nữ'],
    example_de: 'Meine Freundin kommt heute.', example_target: 'Freundin', example_vi: 'Bạn gái tôi hôm nay đến.'
  },
  {
    lemma: 'Freundschaft', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈfʁɔɪ̯ntʃaft/', stress: 'ˈFreund-schaft', article: 'die', plural: 'Freundschaften',
    meaning_vi: ['tình bạn'],
    example_de: 'Unsere Freundschaft ist stark.', example_target: 'Freundschaft', example_vi: 'Tình bạn của chúng tôi bền chặt.'
  },
  {
    lemma: 'Mädchen', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈmɛːtçən/', stress: 'ˈMäd-chen', article: 'das', plural: 'Mädchen',
    meaning_vi: ['cô bé', 'bé gái'],
    example_de: 'Das Mädchen liest ein Buch.', example_target: 'Mädchen', example_vi: 'Cô bé đang đọc một quyển sách.'
  },
  {
    lemma: 'Mann', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/man/', stress: 'ˈMann', article: 'der', plural: 'Männer',
    meaning_vi: ['người đàn ông', 'chồng'],
    example_de: 'Der Mann liest die Zeitung.', example_target: 'Mann', example_vi: 'Người đàn ông đang đọc báo.'
  },
  {
    lemma: 'Frau', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/fʁaʊ̯/', stress: 'ˈFrau', article: 'die', plural: 'Frauen',
    meaning_vi: ['phụ nữ', 'vợ', 'bà/cô'],
    example_de: 'Die Frau arbeitet im Büro.', example_target: 'Frau', example_vi: 'Người phụ nữ làm việc ở văn phòng.'
  },
  {
    lemma: 'Nachbar', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈnaxbaːɐ̯/', stress: 'ˈNach-bar', article: 'der', plural: 'Nachbarn',
    meaning_vi: ['hàng xóm'],
    example_de: 'Unser Nachbar ist sehr freundlich.', example_target: 'Nachbar', example_vi: 'Hàng xóm của chúng tôi rất thân thiện.'
  },
  {
    lemma: 'Liebling', pos: 'noun', topic: 'Gia đình & Con người', level: 'A2',
    ipa: '/ˈliːplɪŋ/', stress: 'ˈLieb-ling', article: 'der', plural: 'Lieblinge',
    meaning_vi: ['người yêu quý', 'thứ yêu thích'],
    example_de: 'Du bist mein Liebling.', example_target: 'Liebling', example_vi: 'Bạn là người tôi yêu quý.'
  },
  {
    lemma: 'Leute', pos: 'noun', topic: 'Gia đình & Con người', level: 'A1',
    ipa: '/ˈlɔɪ̯tə/', stress: 'ˈLeu-te', article: 'die', plural: 'Leute', plural_only: true,
    meaning_vi: ['mọi người', 'người ta'],
    example_de: 'Viele Leute lernen Deutsch.', example_target: 'Leute', example_vi: 'Nhiều người học tiếng Đức.'
  },

  // === Nhà cửa & Đồ vật ===
  {
    lemma: 'Haus', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/haʊ̯s/', stress: 'ˈHaus', article: 'das', plural: 'Häuser',
    meaning_vi: ['ngôi nhà', 'nhà'],
    example_de: 'Das Haus hat einen Garten.', example_target: 'Haus', example_vi: 'Ngôi nhà có một khu vườn.'
  },
  {
    lemma: 'Wohnung', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈvoːnʊŋ/', stress: 'ˈWoh-nung', article: 'die', plural: 'Wohnungen',
    meaning_vi: ['căn hộ'],
    example_de: 'Meine Wohnung ist groß.', example_target: 'Wohnung', example_vi: 'Căn hộ của tôi rộng.',
    related_verb_lemma: 'wohnen', related_verb_meaning_vi: 'sống, cư trú', related_verb_example_de: 'Er wohnt in München.', related_verb_example_vi: 'Anh ấy sống ở Munich.'
  },
  {
    lemma: 'Zimmer', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈtsɪmɐ/', stress: 'ˈZim-mer', article: 'das', plural: 'Zimmer',
    meaning_vi: ['căn phòng', 'phòng'],
    example_de: 'Das Zimmer ist hell und ruhig.', example_target: 'Zimmer', example_vi: 'Căn phòng sáng sủa và yên tĩnh.'
  },
  {
    lemma: 'Küche', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈkʏçə/', stress: 'ˈKü-che', article: 'die', plural: 'Küchen',
    meaning_vi: ['nhà bếp', 'gian bếp'],
    example_de: 'In der Küche riecht es gut.', example_target: 'Küche', example_vi: 'Trong bếp có mùi rất thơm.'
  },
  {
    lemma: 'Bad', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/baːt/', stress: 'ˈBad', article: 'das', plural: 'Bäder',
    meaning_vi: ['phòng tắm'],
    example_de: 'Das Bad ist links.', example_target: 'Bad', example_vi: 'Phòng tắm ở bên trái.'
  },
  {
    lemma: 'Tisch', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/tɪʃ/', stress: 'ˈTisch', article: 'der', plural: 'Tische',
    meaning_vi: ['cái bàn', 'bàn'],
    example_de: 'Der Tisch steht im Zimmer.', example_target: 'Tisch', example_vi: 'Cái bàn đặt trong phòng.'
  },
  {
    lemma: 'Stuhl', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ʃtuːl/', stress: 'ˈStuhl', article: 'der', plural: 'Stühle',
    meaning_vi: ['cái ghế'],
    example_de: 'Bitte nehmen Sie einen Stuhl.', example_target: 'Stuhl', example_vi: 'Xin mời ngồi ghế.'
  },
  {
    lemma: 'Bett', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/bɛt/', stress: 'ˈBett', article: 'das', plural: 'Betten',
    meaning_vi: ['cái giường'],
    example_de: 'Das Bett ist sehr bequem.', example_target: 'Bett', example_vi: 'Chiếc giường rất êm ái.'
  },
  {
    lemma: 'Fenster', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈfɛnstɐ/', stress: 'ˈFens-ter', article: 'das', plural: 'Fenster',
    meaning_vi: ['cửa sổ'],
    example_de: 'Öffne bitte das Fenster.', example_target: 'Fenster', example_vi: 'Làm ơn mở cửa sổ ra.'
  },
  {
    lemma: 'Tür', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/tyːɐ̯/', stress: 'ˈTür', article: 'die', plural: 'Türen',
    meaning_vi: ['cánh cửa'],
    example_de: 'Die Tür ist geschlossen.', example_target: 'Tür', example_vi: 'Cánh cửa đang đóng.'
  },
  {
    lemma: 'Schlüssel', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈʃlʏsl̩/', stress: 'ˈSchlüs-sel', article: 'der', plural: 'Schlüssel',
    meaning_vi: ['chìa khóa'],
    example_de: 'Wo ist mein Schlüssel?', example_target: 'Schlüssel', example_vi: 'Chìa khóa của tôi ở đâu?'
  },
  {
    lemma: 'Handy', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈhɛndi/', stress: 'ˈHan-dy', article: 'das', plural: 'Handys',
    meaning_vi: ['điện thoại di động'],
    example_de: 'Mein Handy liegt auf dem Tisch.', example_target: 'Handy', example_vi: 'Điện thoại của tôi nằm trên bàn.'
  },
  {
    lemma: 'Tasche', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ˈtaʃə/', stress: 'ˈTa-sche', article: 'die', plural: 'Taschen',
    meaning_vi: ['cái túi', 'túi xách'],
    example_de: 'Die Tasche ist schwer.', example_target: 'Tasche', example_vi: 'Cái túi rất nặng.'
  },
  {
    lemma: 'Geschenk', pos: 'noun', topic: 'Nhà cửa & Đồ vật', level: 'A1',
    ipa: '/ɡəˈʃɛŋk/', stress: 'Ge-ˈschenk', article: 'das', plural: 'Geschenke',
    meaning_vi: ['món quà', 'quà tặng'],
    example_de: 'Danke für das schöne Geschenk!', example_target: 'Geschenk', example_vi: 'Cảm ơn vì món quà đẹp!'
  },

  // === Ăn uống ===
  {
    lemma: 'Wasser', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ˈvasɐ/', stress: 'ˈWas-ser', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['nước'],
    example_de: 'Ein Glas Wasser, bitte.', example_target: 'Wasser', example_vi: 'Làm ơn cho một cốc nước.'
  },
  {
    lemma: 'Kaffee', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ˈkafe/', stress: 'ˈKaf-fee', article: 'der', plural: 'Kaffees',
    meaning_vi: ['cà phê'],
    example_de: 'Ich trinke morgens Kaffee.', example_target: 'Kaffee', example_vi: 'Buổi sáng tôi uống cà phê.'
  },
  {
    lemma: 'Tee', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/teː/', stress: 'ˈTee', article: 'der', plural: 'Tees',
    meaning_vi: ['trà'],
    example_de: 'Trinkst du grünen Tee?', example_target: 'Tee', example_vi: 'Bạn có uống trà xanh không?'
  },
  {
    lemma: 'Milch', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/mɪlç/', stress: 'ˈMilch', article: 'die', plural: '', singular_only: true,
    meaning_vi: ['sữa'],
    example_de: 'Ich kaufe frische Milch.', example_target: 'Milch', example_vi: 'Tôi mua sữa tươi.'
  },
  {
    lemma: 'Brot', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/bʁoːt/', stress: 'ˈBrot', article: 'das', plural: 'Brote',
    meaning_vi: ['bánh mì'],
    example_de: 'Wir essen Brot mit Käse.', example_target: 'Brot', example_vi: 'Chúng tôi ăn bánh mì với phô mai.'
  },
  {
    lemma: 'Brötchen', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ˈbʁøːtçən/', stress: 'ˈBröt-chen', article: 'das', plural: 'Brötchen',
    meaning_vi: ['bánh mì nhỏ', 'bánh mì tròn'],
    example_de: 'Ich kaufe frische Brötchen.', example_target: 'Brötchen', example_vi: 'Tôi mua bánh mì nhỏ tươi.'
  },
  {
    lemma: 'Apfel', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ˈapfl̩/', stress: 'ˈAp-fel', article: 'der', plural: 'Äpfel',
    meaning_vi: ['quả táo', 'táo'],
    example_de: 'Der Apfel ist rot.', example_target: 'Apfel', example_vi: 'Quả táo màu đỏ.'
  },
  {
    lemma: 'Obst', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/oːpst/', stress: 'ˈObst', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['hoa quả', 'trái cây'],
    example_de: 'Obst ist sehr gesund.', example_target: 'Obst', example_vi: 'Trái cây rất tốt cho sức khỏe.'
  },
  {
    lemma: 'Gemüse', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ɡəˈmyːzə/', stress: 'Ge-ˈmü-se', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['rau củ'],
    example_de: 'Ich esse jeden Tag Gemüse.', example_target: 'Gemüse', example_vi: 'Tôi ăn rau mỗi ngày.'
  },
  {
    lemma: 'Fleisch', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/flaɪ̯ʃ/', stress: 'ˈFleisch', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['thịt'],
    example_de: 'Er isst kein Fleisch.', example_target: 'Fleisch', example_vi: 'Anh ấy không ăn thịt.'
  },
  {
    lemma: 'Fisch', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/fɪʃ/', stress: 'ˈFisch', article: 'der', plural: 'Fische',
    meaning_vi: ['con cá', 'món cá'],
    example_de: 'Der Fisch schmeckt gut.', example_target: 'Fisch', example_vi: 'Món cá này ngon.'
  },
  {
    lemma: 'Frühstück', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ˈfʁyːʃtʏk/', stress: 'ˈFrüh-stück', article: 'das', plural: 'Frühstücke',
    meaning_vi: ['bữa sáng'],
    example_de: 'Das Frühstück ist fertig.', example_target: 'Frühstück', example_vi: 'Bữa sáng đã sẵn sàng.',
    related_verb_lemma: 'frühstücken', related_verb_meaning_vi: 'ăn sáng', related_verb_example_de: 'Wir frühstücken um sieben Uhr.', related_verb_example_vi: 'Chúng tôi ăn sáng lúc bảy giờ.'
  },
  {
    lemma: 'Restaurant', pos: 'noun', topic: 'Ăn uống', level: 'A1',
    ipa: '/ʁɛstoˈʁɑ̃ː/', stress: 'Res-tau-ˈrant', article: 'das', plural: 'Restaurants',
    meaning_vi: ['nhà hàng'],
    example_de: 'Wir gehen heute ins Restaurant.', example_target: 'Restaurant', example_vi: 'Hôm nay chúng tôi đi nhà hàng.'
  },

  // === Du lịch & Giao thông ===
  {
    lemma: 'Stadt', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ʃtat/', stress: 'ˈStadt', article: 'die', plural: 'Städte',
    meaning_vi: ['thành phố'],
    example_de: 'Die Stadt ist sehr groß.', example_target: 'Stadt', example_vi: 'Thành phố rất lớn.'
  },
  {
    lemma: 'Land', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/lant/', stress: 'ˈLand', article: 'das', plural: 'Länder',
    meaning_vi: ['đất nước', 'vùng quê'],
    example_de: 'Vietnam ist ein schönes Land.', example_target: 'Land', example_vi: 'Việt Nam là một đất nước đẹp.'
  },
  {
    lemma: 'Straße', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈʃtʁaːsə/', stress: 'ˈStra-ße', article: 'die', plural: 'Straßen',
    meaning_vi: ['con đường', 'đường phố'],
    example_de: 'Die Straße ist lang.', example_target: 'Straße', example_vi: 'Con đường rất dài.'
  },
  {
    lemma: 'Bahnhof', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈbaːnhoːf/', stress: 'ˈBahn-hof', article: 'der', plural: 'Bahnhöfe',
    meaning_vi: ['nhà ga', 'ga tàu'],
    example_de: 'Der Zug kommt am Bahnhof an.', example_target: 'Bahnhof', example_vi: 'Tàu đến nhà ga.'
  },
  {
    lemma: 'Flughafen', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈfluːkhaːfn̩/', stress: 'ˈFlug-ha-fen', article: 'der', plural: 'Flughäfen',
    meaning_vi: ['sân bay'],
    example_de: 'Wir treffen uns am Flughafen.', example_target: 'Flughafen', example_vi: 'Chúng ta gặp nhau ở sân bay.'
  },
  {
    lemma: 'Zug', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/tsuːk/', stress: 'ˈZug', article: 'der', plural: 'Züge',
    meaning_vi: ['tàu hỏa', 'chuyến tàu'],
    example_de: 'Der Zug fährt pünktlich ab.', example_target: 'Zug', example_vi: 'Chuyến tàu khởi hành đúng giờ.'
  },
  {
    lemma: 'Bus', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/bʊs/', stress: 'ˈBus', article: 'der', plural: 'Busse',
    meaning_vi: ['xe buýt'],
    example_de: 'Ich fahre mit dem Bus zur Schule.', example_target: 'Bus', example_vi: 'Tôi đi xe buýt đến trường.'
  },
  {
    lemma: 'Auto', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈaʊ̯to/', stress: 'ˈAu-to', article: 'das', plural: 'Autos',
    meaning_vi: ['ô tô', 'xe hơi'],
    example_de: 'Das Auto ist neu.', example_target: 'Auto', example_vi: 'Chiếc xe hơi còn mới.'
  },
  {
    lemma: 'Fahrrad', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈfaːɐ̯ʁaːt/', stress: 'ˈFahr-rad', article: 'das', plural: 'Fahrräder',
    meaning_vi: ['xe đạp'],
    example_de: 'Ich fahre gern Fahrrad.', example_target: 'Fahrrad', example_vi: 'Tôi thích đi xe đạp.'
  },
  {
    lemma: 'Reise', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈʁaɪ̯zə/', stress: 'ˈRei-se', article: 'die', plural: 'Reisen',
    meaning_vi: ['chuyến đi', 'du lịch'],
    example_de: 'Die Reise war wunderschön.', example_target: 'Reise', example_vi: 'Chuyến đi thật tuyệt vời.',
    related_verb_lemma: 'reisen', related_verb_meaning_vi: 'đi du lịch', related_verb_example_de: 'Sie reist gern nach Italien.', related_verb_example_vi: 'Cô ấy thích đi du lịch Ý.'
  },
  {
    lemma: 'Hotel', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/hoˈtɛl/', stress: 'Ho-ˈtel', article: 'das', plural: 'Hotels',
    meaning_vi: ['khách sạn'],
    example_de: 'Das Hotel liegt im Zentrum.', example_target: 'Hotel', example_vi: 'Khách sạn nằm ở trung tâm.'
  },
  {
    lemma: 'Fahrkarte', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A1',
    ipa: '/ˈfaːɐ̯kaʁtə/', stress: 'ˈFahr-kar-te', article: 'die', plural: 'Fahrkarten',
    meaning_vi: ['vé tàu xe'],
    example_de: 'Wo kann ich eine Fahrkarte kaufen?', example_target: 'Fahrkarte', example_vi: 'Tôi có thể mua vé ở đâu?'
  },
  {
    lemma: 'Tourismus', pos: 'noun', topic: 'Du lịch & Giao thông', level: 'A2',
    ipa: '/tuˈʁɪsmʊs/', stress: 'Tou-ˈris-mus', article: 'der', plural: '', singular_only: true,
    meaning_vi: ['ngành du lịch'],
    example_de: 'Der Tourismus ist wichtig für die Stadt.', example_target: 'Tourismus', example_vi: 'Du lịch rất quan trọng với thành phố.'
  },

  // === Công việc & Học tập ===
  {
    lemma: 'Arbeit', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/ˈaʁbaɪ̯t/', stress: 'ˈAr-beit', article: 'die', plural: 'Arbeiten',
    meaning_vi: ['công việc', 'việc làm'],
    example_de: 'Die Arbeit macht Spaß.', example_target: 'Arbeit', example_vi: 'Công việc mang lại niềm vui.',
    related_verb_lemma: 'arbeiten', related_verb_meaning_vi: 'làm việc', related_verb_example_de: 'Ich arbeite in Berlin.', related_verb_example_vi: 'Tôi làm việc ở Berlin.'
  },
  {
    lemma: 'Beruf', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/bəˈʁuːf/', stress: 'Be-ˈruf', article: 'der', plural: 'Berufe',
    meaning_vi: ['nghề nghiệp'],
    example_de: 'Was sind Sie von Beruf?', example_target: 'Beruf', example_vi: 'Nghề nghiệp của bạn là gì?'
  },
  {
    lemma: 'Schule', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/ˈʃuːlə/', stress: 'ˈSchu-le', article: 'die', plural: 'Schulen',
    meaning_vi: ['trường học'],
    example_de: 'Die Kinder gehen in die Schule.', example_target: 'Schule', example_vi: 'Bọn trẻ đi đến trường.'
  },
  {
    lemma: 'Universität', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/univɛʁziˈtɛːt/', stress: 'U-ni-ver-si-ˈtät', article: 'die', plural: 'Universitäten',
    meaning_vi: ['trường đại học', 'đại học'],
    example_de: 'Sie studiert an der Universität.', example_target: 'Universität', example_vi: 'Cô ấy học ở trường đại học.'
  },
  {
    lemma: 'Buch', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/buːx/', stress: 'ˈBuch', article: 'das', plural: 'Bücher',
    meaning_vi: ['quyển sách', 'sách'],
    example_de: 'Das Buch ist interessant.', example_target: 'Buch', example_vi: 'Quyển sách rất thú vị.'
  },
  {
    lemma: 'Zeitung', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/ˈtsaɪ̯tʊŋ/', stress: 'ˈZei-tung', article: 'die', plural: 'Zeitungen',
    meaning_vi: ['tờ báo', 'báo'],
    example_de: 'Opa liest jeden Morgen Zeitung.', example_target: 'Zeitung', example_vi: 'Ông đọc báo mỗi sáng.'
  },
  {
    lemma: 'Freiheit', pos: 'noun', topic: 'Công việc & Học tập', level: 'A2',
    ipa: '/ˈfʁaɪ̯haɪ̯t/', stress: 'ˈFrei-heit', article: 'die', plural: 'Freiheiten',
    meaning_vi: ['sự tự do', 'tự do'],
    example_de: 'Freiheit ist wichtig.', example_target: 'Freiheit', example_vi: 'Sự tự do rất quan trọng.'
  },
  {
    lemma: 'Möglichkeit', pos: 'noun', topic: 'Công việc & Học tập', level: 'A2',
    ipa: '/ˈmøːklɪçkaɪ̯t/', stress: 'ˈMög-lich-keit', article: 'die', plural: 'Möglichkeiten',
    meaning_vi: ['cơ hội', 'khả năng'],
    example_de: 'Das ist eine gute Möglichkeit.', example_target: 'Möglichkeit', example_vi: 'Đó là một cơ hội tốt.'
  },
  {
    lemma: 'Prüfung', pos: 'noun', topic: 'Công việc & Học tập', level: 'A1',
    ipa: '/ˈpʁyːfʊŋ/', stress: 'ˈPrü-fung', article: 'die', plural: 'Prüfungen',
    meaning_vi: ['kỳ thi', 'bài kiểm tra'],
    example_de: 'Die Prüfung ist am Montag.', example_target: 'Prüfung', example_vi: 'Kỳ thi diễn ra vào thứ Hai.'
  },

  // === Thời gian & Thời tiết ===
  {
    lemma: 'Zeit', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/tsaɪ̯t/', stress: 'ˈZeit', article: 'die', plural: 'Zeiten',
    meaning_vi: ['thời gian'],
    example_de: 'Ich habe heute keine Zeit.', example_target: 'Zeit', example_vi: 'Hôm nay tôi không có thời gian.'
  },
  {
    lemma: 'Tag', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/taːk/', stress: 'ˈTag', article: 'der', plural: 'Tage',
    meaning_vi: ['ngày'],
    example_de: 'Guten Tag!', example_target: 'Tag', example_vi: 'Chào ngày tốt lành!'
  },
  {
    lemma: 'Woche', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/ˈvɔxə/', stress: 'ˈWo-che', article: 'die', plural: 'Wochen',
    meaning_vi: ['tuần'],
    example_de: 'Nächste Woche fahre ich nach Köln.', example_target: 'Woche', example_vi: 'Tuần sau tôi đi Cologne.'
  },
  {
    lemma: 'Monat', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/ˈmoːnat/', stress: 'ˈMo-nat', article: 'der', plural: 'Monate',
    meaning_vi: ['tháng'],
    example_de: 'Ein Jahr hat zwölf Monate.', example_target: 'Monate', example_vi: 'Một năm có mười hai tháng.'
  },
  {
    lemma: 'Jahr', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/jaːɐ̯/', stress: 'ˈJahr', article: 'das', plural: 'Jahre',
    meaning_vi: ['năm'],
    example_de: 'Ich lerne seit einem Jahr Deutsch.', example_target: 'Jahr', example_vi: 'Tôi học tiếng Đức được một năm rồi.'
  },
  {
    lemma: 'Uhr', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/uːɐ̯/', stress: 'ˈUhr', article: 'die', plural: 'Uhren',
    meaning_vi: ['đồng hồ', 'giờ'],
    example_de: 'Es ist acht Uhr.', example_target: 'Uhr', example_vi: 'Bây giờ là tám giờ.'
  },
  {
    lemma: 'Wetter', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/ˈvɛtɐ/', stress: 'ˈWet-ter', article: 'das', plural: '', singular_only: true,
    meaning_vi: ['thời tiết'],
    example_de: 'Wie ist das Wetter morgen?', example_target: 'Wetter', example_vi: 'Ngày mai thời tiết thế nào?'
  },
  {
    lemma: 'Sonne', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/ˈzɔnə/', stress: 'ˈSon-ne', article: 'die', plural: 'Sonnen',
    meaning_vi: ['mặt trời', 'ánh nắng'],
    example_de: 'Die Sonne scheint heute.', example_target: 'Sonne', example_vi: 'Hôm nay trời nắng.'
  },
  {
    lemma: 'Regen', pos: 'noun', topic: 'Thời gian & Thời tiết', level: 'A1',
    ipa: '/ˈʁeːɡn̩/', stress: 'ˈRe-gen', article: 'der', plural: '', singular_only: true,
    meaning_vi: ['cơn mưa', 'mưa'],
    example_de: 'Bei Regen bleibe ich zu Hause.', example_target: 'Regen', example_vi: 'Khi trời mưa tôi ở nhà.'
  },

  // === Động từ thiết yếu ===
  {
    lemma: 'lernen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈlɛʁnən/', stress: 'ˈler-nen',
    meaning_vi: ['học', 'học tập'],
    example_de: 'Ich lerne jeden Tag Deutsch.', example_target: 'lerne', example_vi: 'Tôi học tiếng Đức mỗi ngày.',
    praesens_er: 'lernt', praeteritum: 'lernte', partizip2: 'gelernt', aux: 'haben', separable: false,
    example_perfekt_de: 'Ich habe Deutsch gelernt.', example_perfekt_vi: 'Tôi đã học tiếng Đức.'
  },
  {
    lemma: 'arbeiten', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈaʁbaɪ̯tn̩/', stress: 'ˈar-bei-ten',
    meaning_vi: ['làm việc'],
    example_de: 'Ich arbeite von Montag bis Freitag.', example_target: 'arbeite', example_vi: 'Tôi làm việc từ thứ Hai đến thứ Sáu.',
    praesens_er: 'arbeitet', praeteritum: 'arbeitete', partizip2: 'gearbeitet', aux: 'haben', separable: false,
    example_perfekt_de: 'Er hat gestern lange gearbeitet.', example_perfekt_vi: 'Hôm qua anh ấy đã làm việc rất lâu.'
  },
  {
    lemma: 'wohnen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈvoːnən/', stress: 'ˈwoh-nen',
    meaning_vi: ['sống', 'cư trú'],
    example_de: 'Ich wohne in Köln.', example_target: 'wohne', example_vi: 'Tôi sống ở Cologne.',
    praesens_er: 'wohnt', praeteritum: 'wohnte', partizip2: 'gewohnt', aux: 'haben', separable: false,
    example_perfekt_de: 'Wir haben hier gewohnt.', example_perfekt_vi: 'Chúng tôi đã sống ở đây.'
  },
  {
    lemma: 'gehen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈɡeːən/', stress: 'ˈge-hen',
    meaning_vi: ['đi', 'đi bộ'],
    example_de: 'Wir gehen heute in den Park.', example_target: 'gehen', example_vi: 'Hôm nay chúng tôi đi công viên.',
    praesens_er: 'geht', praeteritum: 'ging', partizip2: 'gegangen', aux: 'sein', separable: false,
    example_perfekt_de: 'Er ist nach Hause gegangen.', example_perfekt_vi: 'Anh ấy đã đi về nhà.'
  },
  {
    lemma: 'kommen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈkɔmən/', stress: 'ˈkom-men',
    meaning_vi: ['đến'],
    example_de: 'Woher kommst du?', example_target: 'kommst', example_vi: 'Bạn đến từ đâu?',
    praesens_er: 'kommt', praeteritum: 'kam', partizip2: 'gekommen', aux: 'sein', separable: false,
    example_perfekt_de: 'Er ist spät gekommen.', example_perfekt_vi: 'Anh ấy đã đến muộn.'
  },
  {
    lemma: 'fahren', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈfaːʁən/', stress: 'ˈfah-ren',
    meaning_vi: ['lái xe', 'đi bằng phương tiện'],
    example_de: 'Er fährt mit dem Zug.', example_target: 'fährt', example_vi: 'Anh ấy đi bằng tàu hỏa.',
    praesens_er: 'fährt', praeteritum: 'fuhr', partizip2: 'gefahren', aux: 'sein', separable: false,
    example_perfekt_de: 'Wir sind nach Hamburg gefahren.', example_perfekt_vi: 'Chúng tôi đã đi đến Hamburg.'
  },
  {
    lemma: 'aufstehen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈaʊ̯fˌʃteːən/', stress: 'ˈauf-ste-hen',
    meaning_vi: ['thức dậy'],
    example_de: 'Ich stehe um sieben Uhr auf.', example_target: 'stehe', example_vi: 'Tôi thức dậy lúc bảy giờ.',
    praesens_er: 'steht auf', praeteritum: 'stand auf', partizip2: 'aufgestanden', aux: 'sein', separable: true,
    example_perfekt_de: 'Ich bin früh aufgestanden.', example_perfekt_vi: 'Tôi đã thức dậy sớm.'
  },
  {
    lemma: 'einkaufen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈaɪ̯nˌkaʊ̯fn̩/', stress: 'ˈein-kau-fen',
    meaning_vi: ['mua sắm', 'đi chợ'],
    example_de: 'Mama kauft im Supermarkt ein.', example_target: 'kauft', example_vi: 'Mẹ đi mua sắm ở siêu thị.',
    praesens_er: 'kauft ein', praeteritum: 'kaufte ein', partizip2: 'eingekauft', aux: 'haben', separable: true,
    example_perfekt_de: 'Wir haben Obst eingekauft.', example_perfekt_vi: 'Chúng tôi đã mua hoa quả.'
  },
  {
    lemma: 'anrufen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈanˌʁuːfn̩/', stress: 'ˈan-ru-fen',
    meaning_vi: ['gọi điện thoại'],
    example_de: 'Ich rufe dich später an.', example_target: 'rufe', example_vi: 'Tôi sẽ gọi cho bạn sau.',
    praesens_er: 'ruft an', praeteritum: 'rief an', partizip2: 'angerufen', aux: 'haben', separable: true,
    example_perfekt_de: 'Er hat mich gestern angerufen.', example_perfekt_vi: 'Hôm qua anh ấy đã gọi cho tôi.'
  },
  {
    lemma: 'essen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈɛsn̩/', stress: 'ˈes-sen',
    meaning_vi: ['ăn'],
    example_de: 'Was isst du gern?', example_target: 'isst', example_vi: 'Bạn thích ăn gì?',
    praesens_er: 'isst', praeteritum: 'aß', partizip2: 'gegessen', aux: 'haben', separable: false,
    example_perfekt_de: 'Ich habe einen Apfel gegessen.', example_perfekt_vi: 'Tôi đã ăn một quả táo.'
  },
  {
    lemma: 'trinken', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈtʁɪŋkn̩/', stress: 'ˈtrin-ken',
    meaning_vi: ['uống'],
    example_de: 'Sie trinkt gern Tee.', example_target: 'trinkt', example_vi: 'Cô ấy thích uống trà.',
    praesens_er: 'trinkt', praeteritum: 'trank', partizip2: 'getrunken', aux: 'haben', separable: false,
    example_perfekt_de: 'Er hat Kaffee getrunken.', example_perfekt_vi: 'Anh ấy đã uống cà phê.'
  },
  {
    lemma: 'kochen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈkɔxn̩/', stress: 'ˈko-chen',
    meaning_vi: ['nấu ăn'],
    example_de: 'Mein Vater kocht gern Suppe.', example_target: 'kocht', example_vi: 'Bố tôi thích nấu súp.',
    praesens_er: 'kocht', praeteritum: 'kochte', partizip2: 'gekocht', aux: 'haben', separable: false,
    example_perfekt_de: 'Wir haben zusammen gekocht.', example_perfekt_vi: 'Chúng tôi đã nấu ăn cùng nhau.'
  },
  {
    lemma: 'schlafen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈʃlaːfn̩/', stress: 'ˈschla-fen',
    meaning_vi: ['ngủ'],
    example_de: 'Das Baby schläft ruhig.', example_target: 'schläft', example_vi: 'Em bé ngủ yên bình.',
    praesens_er: 'schläft', praeteritum: 'schlief', partizip2: 'geschlafen', aux: 'haben', separable: false,
    example_perfekt_de: 'Ich habe acht Stunden geschlafen.', example_perfekt_vi: 'Tôi đã ngủ tám tiếng.'
  },
  {
    lemma: 'sprechen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈʃpʁɛçn̩/', stress: 'ˈspre-chen',
    meaning_vi: ['nói', 'nói chuyện'],
    example_de: 'Du sprichst sehr gut Deutsch.', example_target: 'sprichst', example_vi: 'Bạn nói tiếng Đức rất giỏi.',
    praesens_er: 'spricht', praeteritum: 'sprach', partizip2: 'gesprochen', aux: 'haben', separable: false,
    example_perfekt_de: 'Wir haben lange gesprochen.', example_perfekt_vi: 'Chúng tôi đã nói chuyện rất lâu.'
  },
  {
    lemma: 'lesen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈleːzn̩/', stress: 'ˈle-sen',
    meaning_vi: ['đọc'],
    example_de: 'Er liest jeden Abend.', example_target: 'liest', example_vi: 'Anh ấy đọc sách mỗi tối.',
    praesens_er: 'liest', praeteritum: 'las', partizip2: 'gelesen', aux: 'haben', separable: false,
    example_perfekt_de: 'Ich habe das Buch gelesen.', example_perfekt_vi: 'Tôi đã đọc quyển sách đó.'
  },
  {
    lemma: 'schreiben', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈʃʁaɪ̯bn̩/', stress: 'ˈschrei-ben',
    meaning_vi: ['viết'],
    example_de: 'Ich schreibe eine E-Mail.', example_target: 'schreibe', example_vi: 'Tôi viết một bức email.',
    praesens_er: 'schreibt', praeteritum: 'schrieb', partizip2: 'geschrieben', aux: 'haben', separable: false,
    example_perfekt_de: 'Sie hat einen Brief geschrieben.', example_perfekt_vi: 'Cô ấy đã viết một bức thư.'
  },
  {
    lemma: 'machen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈmaxn̩/', stress: 'ˈma-chen',
    meaning_vi: ['làm'],
    example_de: 'Was machst du heute?', example_target: 'machst', example_vi: 'Hôm nay bạn làm gì?',
    praesens_er: 'macht', praeteritum: 'machte', partizip2: 'gemacht', aux: 'haben', separable: false,
    example_perfekt_de: 'Ich habe Sport gemacht.', example_perfekt_vi: 'Tôi đã tập thể thao.'
  },
  {
    lemma: 'kaufen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈkaʊ̯fn̩/', stress: 'ˈkau-fen',
    meaning_vi: ['mua'],
    example_de: 'Wir kaufen ein Buch.', example_target: 'kaufen', example_vi: 'Chúng tôi mua một quyển sách.',
    praesens_er: 'kauft', praeteritum: 'kaufte', partizip2: 'gekauft', aux: 'haben', separable: false,
    example_perfekt_de: 'Sie hat Brot gekauft.', example_perfekt_vi: 'Cô ấy đã mua bánh mì.'
  },
  {
    lemma: 'verstehen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/fɛɐ̯ˈʃteːən/', stress: 'ver-ˈste-hen',
    meaning_vi: ['hiểu'],
    example_de: 'Ich verstehe alles.', example_target: 'verstehe', example_vi: 'Tôi hiểu tất cả.',
    praesens_er: 'versteht', praeteritum: 'verstand', partizip2: 'verstanden', aux: 'haben', separable: false,
    example_perfekt_de: 'Hast du mich verstanden?', example_perfekt_vi: 'Bạn đã hiểu tôi chưa?'
  },
  {
    lemma: 'helfen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈhɛlfn̩/', stress: 'ˈhel-fen',
    meaning_vi: ['giúp đỡ'],
    example_de: 'Kannst du mir helfen?', example_target: 'helfen', example_vi: 'Bạn có thể giúp tôi không?',
    praesens_er: 'hilft', praeteritum: 'half', partizip2: 'geholfen', aux: 'haben', separable: false,
    example_perfekt_de: 'Er hat mir sehr geholfen.', example_perfekt_vi: 'Anh ấy đã giúp tôi rất nhiều.'
  },
  {
    lemma: 'schwimmen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈʃvɪmən/', stress: 'ˈschwim-men',
    meaning_vi: ['bơi', 'bơi lội'],
    example_de: 'Im Sommer schwimmen wir oft.', example_target: 'schwimmen', example_vi: 'Vào mùa hè chúng tôi hay đi bơi.',
    praesens_er: 'schwimmt', praeteritum: 'schwamm', partizip2: 'geschwommen', aux: 'sein', separable: false,
    example_perfekt_de: 'Sie ist im See geschwommen.', example_perfekt_vi: 'Cô ấy đã bơi ở hồ.'
  },
  {
    lemma: 'finden', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈfɪndn̩/', stress: 'ˈfin-den',
    meaning_vi: ['tìm thấy', 'cảm thấy'],
    example_de: 'Ich finde die App super.', example_target: 'finde', example_vi: 'Tôi thấy ứng dụng này rất tuyệt.',
    praesens_er: 'findet', praeteritum: 'fand', partizip2: 'gefunden', aux: 'haben', separable: false,
    example_perfekt_de: 'Er hat den Schlüssel gefunden.', example_perfekt_vi: 'Anh ấy đã tìm thấy chìa khóa.'
  },
  {
    lemma: 'nehmen', pos: 'verb', topic: 'Động từ thiết yếu', level: 'A1',
    ipa: '/ˈneːmən/', stress: 'ˈneh-men',
    meaning_vi: ['lấy', 'cầm', 'dùng'],
    example_de: 'Ich nehme einen Kaffee.', example_target: 'nehme', example_vi: 'Tôi gọi một ly cà phê.',
    praesens_er: 'nimmt', praeteritum: 'nahm', partizip2: 'genommen', aux: 'haben', separable: false,
    example_perfekt_de: 'Wir haben den Bus genommen.', example_perfekt_vi: 'Chúng tôi đã đi xe buýt.'
  },

  // === Tính từ & Trạng từ ===
  {
    lemma: 'schön', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ʃøːn/', stress: 'ˈschön',
    meaning_vi: ['đẹp', 'hay'],
    example_de: 'Das Wetter ist heute schön.', example_target: 'schön', example_vi: 'Thời tiết hôm nay đẹp.'
  },
  {
    lemma: 'gut', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ɡuːt/', stress: 'ˈgut',
    meaning_vi: ['tốt', 'ngon', 'giỏi'],
    example_de: 'Das schmeckt sehr gut.', example_target: 'gut', example_vi: 'Món này rất ngon.'
  },
  {
    lemma: 'groß', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ɡʁoːs/', stress: 'ˈgroß',
    meaning_vi: ['lớn', 'to', 'cao'],
    example_de: 'Berlin ist eine große Stadt.', example_target: 'große', example_vi: 'Berlin là một thành phố lớn.'
  },
  {
    lemma: 'klein', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/klaɪ̯n/', stress: 'ˈklein',
    meaning_vi: ['nhỏ', 'bé'],
    example_de: 'Die Wohnung ist klein.', example_target: 'klein', example_vi: 'Căn hộ nhỏ.'
  },
  {
    lemma: 'schnell', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ʃnɛl/', stress: 'ˈschnell',
    meaning_vi: ['nhanh'],
    example_de: 'Das Auto ist sehr schnell.', example_target: 'schnell', example_vi: 'Chiếc xe hơi rất nhanh.'
  },
  {
    lemma: 'freundlich', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈfʁɔɪ̯ntlɪç/', stress: 'ˈfreund-lich',
    meaning_vi: ['thân thiện'],
    example_de: 'Die Verkäuferin ist freundlich.', example_target: 'freundlich', example_vi: 'Cô bán hàng rất thân thiện.'
  },
  {
    lemma: 'gemütlich', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A2',
    ipa: '/ɡəˈmyːtlɪç/', stress: 'ge-ˈmüt-lich',
    meaning_vi: ['ấm cúng', 'thoải mái'],
    example_de: 'Das Café ist sehr gemütlich.', example_target: 'gemütlich', example_vi: 'Quán cà phê rất ấm cúng.'
  },
  {
    lemma: 'wichtig', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈvɪçtɪç/', stress: 'ˈwich-tig',
    meaning_vi: ['quan trọng'],
    example_de: 'Gesundheit ist wichtig.', example_target: 'wichtig', example_vi: 'Sức khỏe rất quan trọng.'
  },
  {
    lemma: 'neu', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/nɔɪ̯/', stress: 'ˈneu',
    meaning_vi: ['mới'],
    example_de: 'Ich habe ein neues Buch.', example_target: 'neues', example_vi: 'Tôi có một quyển sách mới.'
  },
  {
    lemma: 'alt', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/alt/', stress: 'ˈalt',
    meaning_vi: ['cũ', 'già', 'tuổi'],
    example_de: 'Wie alt bist du?', example_target: 'alt', example_vi: 'Bạn bao nhiêu tuổi?'
  },
  {
    lemma: 'billig', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈbɪlɪç/', stress: 'ˈbil-lig',
    meaning_vi: ['rẻ'],
    example_de: 'Die Jacke ist billig.', example_target: 'billig', example_vi: 'Chiếc áo khoác này rẻ.'
  },
  {
    lemma: 'teuer', pos: 'adj', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈtɔɪ̯ɐ/', stress: 'ˈteu-er',
    meaning_vi: ['đắt'],
    example_de: 'Das Restaurant ist teuer.', example_target: 'teuer', example_vi: 'Nhà hàng đó đắt.'
  },
  {
    lemma: 'heute', pos: 'adv', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈhɔɪ̯tə/', stress: 'ˈheu-te',
    meaning_vi: ['hôm nay'],
    example_de: 'Heute habe ich Zeit.', example_target: 'Heute', example_vi: 'Hôm nay tôi có thời gian.'
  },
  {
    lemma: 'morgen', pos: 'adv', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈmɔʁɡn̩/', stress: 'ˈmor-gen',
    meaning_vi: ['ngày mai'],
    example_de: 'Bis morgen!', example_target: 'morgen', example_vi: 'Hẹn gặp ngày mai!'
  },
  {
    lemma: 'immer', pos: 'adv', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈɪmɐ/', stress: 'ˈim-mer',
    meaning_vi: ['luôn luôn', 'lúc nào cũng'],
    example_de: 'Sie kommt immer pünktlich.', example_target: 'immer', example_vi: 'Cô ấy luôn đến đúng giờ.'
  },
  {
    lemma: 'manchmal', pos: 'adv', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/ˈmançmaːl/', stress: 'ˈmanch-mal',
    meaning_vi: ['thỉnh thoảng'],
    example_de: 'Manchmal gehe ich ins Kino.', example_target: 'Manchmal', example_vi: 'Thỉnh thoảng tôi đi xem phim.'
  },
  {
    lemma: 'zusammen', pos: 'adv', topic: 'Tính từ & Trạng từ', level: 'A1',
    ipa: '/tsuˈzamən/', stress: 'zu-ˈsam-men',
    meaning_vi: ['cùng nhau'],
    example_de: 'Wir lernen zusammen Deutsch.', example_target: 'zusammen', example_vi: 'Chúng tôi học tiếng Đức cùng nhau.'
  }
];
