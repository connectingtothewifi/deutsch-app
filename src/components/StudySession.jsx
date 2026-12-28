import React, { useMemo, useRef, useState } from 'react';
import { IconBack, Mascot } from './Icons.jsx';
import TtsButton from './TtsButton.jsx';
import AnalysisCard, { getGenderClass, getGenderTextClass } from './AnalysisCard.jsx';
import SessionSummary from './SessionSummary.jsx';
import { buildSessionQueue, checkSpelling, findEndingRule, shuffleArray } from '../lib/srs.js';
import { callAiJson, explainMistake, isAiConfigured, suggestMnemonic } from '../lib/ai.js';

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildGenderContextSentence(word, sense) {
  if (!word || !sense) return { before: '', after: '', fullDe: '', vi: '' };
  const art = sense.article || 'der';
  const lemma = word.lemma || '';
  const ex = String(sense.example_de || '').trim();
  if (ex) {
    const re = new RegExp(`\\b(${escapeRegex(art)})\\s+(${escapeRegex(lemma)})\\b`, 'i');
    const match = ex.match(re);
    if (match && match.index !== undefined) {
      const before = ex.slice(0, match.index);
      const after = ex.slice(match.index + match[1].length);
      return { before, after, fullDe: ex, vi: sense.example_vi || '' };
    }
  }
  const templates = [
    { before: '', after: ` ${lemma} ist sehr wichtig.`, vi: `${(sense.meaning_vi || [])[0] || lemma} rất quan trọng.` },
    { before: '', after: ` ${lemma} gefällt mir gut.`, vi: `Tôi rất thích ${(sense.meaning_vi || [])[0] || lemma}.` },
    { before: 'Wo ist ', after: ` ${lemma}?`, vi: `${(sense.meaning_vi || [])[0] || lemma} ở đâu?` }
  ];
  const pick = templates[lemma.length % templates.length];
  const fullDe = `${pick.before}${art}${pick.after}`;
  return { before: pick.before, after: pick.after, fullDe, vi: pick.vi };
}

const UMLAUTS = ['ä', 'ö', 'ü', 'ß'];

const MODE_META = {
  flashcards: { label: 'Thẻ ghi nhớ', facet: 'recognition', color: 'var(--mode-flashcards)' },
  meaning: { label: 'Học nghĩa', facet: 'recognition', color: 'var(--mode-meaning)' },
  gender: { label: 'Học giống', facet: 'gender', color: 'var(--mode-gender)' },
  typing: { label: 'Gõ từ', facet: 'production', color: 'var(--mode-typing)' },
  fill: { label: 'Điền câu', facet: 'production', color: 'var(--mode-fill)' },
  plural: { label: 'Số nhiều', facet: 'plural', color: 'var(--mode-plural)' },
  perfekt: { label: 'Động từ Perfekt', facet: 'verbForms', color: 'var(--mode-perfekt)' },
  daily: { label: "5' mỗi ngày", facet: null, color: 'var(--mode-daily)' },
  mnemonic: { label: 'Mẹo nhớ từ khó', facet: null, color: 'var(--mode-mnemonic)' }
};

export default function StudySession({
  mode,
  state,
  deckId,
  onReview,
  onSaveMnemonic,
  onExit
}) {
  const meta = MODE_META[mode] || MODE_META.flashcards;
  const wordsById = useMemo(() => new Map(state.words.map((w) => [w.id, w])), [state.words]);
  const sensesById = useMemo(() => new Map(state.senses.map((s) => [s.id, s])), [state.senses]);
  const sensesByWordId = useMemo(() => {
    const map = new Map();
    state.senses.forEach((s) => {
      if (!map.has(s.word_id)) map.set(s.word_id, []);
      map.get(s.word_id).push(s);
    });
    return map;
  }, [state.senses]);

  // Preload session queue once when opening the session (instant card switching!)
  const queue = useMemo(() => {
    const modeFilter = (sense, word, cs) => {
      if (mode === 'gender') return word.pos === 'noun' && !!sense.article && !sense.plural_only;
      if (mode === 'plural') return !!sense.plural && !sense.plural_only;
      if (mode === 'perfekt') return word.pos === 'verb' && !!sense.partizip2 && !!sense.aux;
      if (mode === 'fill') return !!sense.example_de && !!sense.example_target;
      if (mode === 'mnemonic') return (cs.lapses || 0) >= (state.settings.leech_threshold || 4) || !!sense.mnemonic;
      return true;
    };

    if (mode === 'daily') {
      const q = buildSessionQueue({
        cardStates: state.cardStates,
        sensesById,
        wordsById,
        deckId,
        facet: null,
        modeFilter: null,
        newPerDay: state.settings.new_per_day,
        sessionSize: Math.min(18, state.settings.session_size || 20),
        shuffle: true
      });
      return q.sort((a, b) => (b.lapses || 0) - (a.lapses || 0));
    }

    return buildSessionQueue({
      cardStates: state.cardStates,
      sensesById,
      wordsById,
      deckId,
      facet: meta.facet,
      modeFilter,
      newPerDay: state.settings.new_per_day,
      sessionSize: state.settings.session_size,
      shuffle: state.settings.shuffle_sessions
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, deckId]);

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [typedValue, setTypedValue] = useState('');
  const [selectedAux, setSelectedAux] = useState('');
  const [fillMode, setFillMode] = useState('type'); // 'type' | 'choose'
  const [aiNote, setAiNote] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [customGenderCtx, setCustomGenderCtx] = useState(null);
  const [genderAiBusy, setGenderAiBusy] = useState(false);
  const [pluralMode, setPluralMode] = useState('choose'); // 'choose' | 'type'
  const [stats, setStats] = useState({ correct: 0, wrong: 0, streak: 0 });
  const cardStartRef = useRef(Date.now());
  const inputRef = useRef(null);

  const currentCs = queue[index];
  const currentSense = currentCs ? sensesById.get(currentCs.sense_id) : null;
  const currentWord = currentSense ? wordsById.get(currentSense.word_id) : null;
  const allSensesForWord = currentWord ? (sensesByWordId.get(currentWord.id) || []) : [];

  const activeFacet = currentCs?.facet || meta.facet || 'recognition';

  // Distractors for Learn meaning / Fill choose / Plural choose
  const meaningChoices = useMemo(() => {
    if (!currentSense || !currentWord) return [];
    const correctLabel = (currentSense.meaning_vi || []).join(', ');
    const correctSet = new Set((currentSense.meaning_vi || []).map((m) => m.toLowerCase()));
    const pool = state.senses.filter((s) => {
      if (s.id === currentSense.id) return false;
      if (deckId && deckId !== 'all' && s.deck_id !== deckId) return false;
      const w = wordsById.get(s.word_id);
      if (!w || w.pos !== currentWord.pos) return false;
      const overlaps = (s.meaning_vi || []).some((m) => correctSet.has(m.toLowerCase()));
      return !overlaps;
    });
    const uniqueLabels = [];
    const seen = new Set();
    for (const item of shuffleArray(pool)) {
      const label = (item.meaning_vi || []).join(', ');
      if (label && !seen.has(label.toLowerCase())) {
        seen.add(label.toLowerCase());
        uniqueLabels.push({ id: item.id, label, correct: false });
      }
      if (uniqueLabels.length >= 3) break;
    }
    return shuffleArray([{ id: currentSense.id, label: correctLabel, correct: true }, ...uniqueLabels]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSense?.id, mode]);

  const fillChoices = useMemo(() => {
    if (!currentSense || !currentWord) return [];
    const target = currentSense.example_target || currentWord.lemma;
    const pool = shuffleArray(
      state.words.filter((w) => w.id !== currentWord.id && w.lemma.toLowerCase() !== target.toLowerCase())
    ).slice(0, 3);
    return shuffleArray([
      { label: target, correct: true },
      ...pool.map((w) => ({ label: w.lemma, correct: false }))
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSense?.id, mode]);

  const pluralChoices = useMemo(() => {
    if (!currentSense || !currentWord) return [];
    const target = currentSense.plural;
    const pool = shuffleArray(
      state.senses.filter((s) => s.id !== currentSense.id && s.plural && s.plural.toLowerCase() !== target.toLowerCase())
    );
    const seen = new Set([target.toLowerCase()]);
    const distractors = [];
    for (const s of pool) {
      if (!seen.has(s.plural.toLowerCase())) {
        seen.add(s.plural.toLowerCase());
        distractors.push({ label: s.plural, correct: false });
      }
      if (distractors.length >= 3) break;
    }
    return shuffleArray([{ label: target, correct: true }, ...distractors]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSense?.id, mode]);

  if (!queue.length) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 16px' }}>
        <Mascot mood="sad" size={92} />
        <h2 style={{ fontSize: 22, fontWeight: 900, margin: '16px 0 8px' }}>Chưa đủ thẻ cho chế độ này</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
          {mode === 'mnemonic'
            ? 'Tuyệt vời! Bạn chưa có từ khó nào cần ghi mẹo nhớ.'
            : 'Hãy thêm thêm từ vựng phù hợp vào bộ thẻ để bắt đầu luyện tập.'}
        </p>
        <button type="button" className="btn-3d btn-primary btn-full" onClick={onExit}>
          Quay lại
        </button>
      </div>
    );
  }

  if (index >= queue.length) {
    return (
      <SessionSummary
        correct={stats.correct}
        wrong={stats.wrong}
        onBack={onExit}
      />
    );
  }

  const recordOutcome = (rating, correct) => {
    const durationMs = Date.now() - cardStartRef.current;
    setAnswered(true);
    setIsCorrect(correct);
    setStats((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
      streak: correct ? prev.streak + 1 : 0
    }));
    // Save in background — never blocks UI interaction
    onReview(currentCs, rating, correct, durationMs);
  };

  const handleNext = () => {
    setIndex((i) => i + 1);
    setFlipped(false);
    setAnswered(false);
    setIsCorrect(false);
    setSelectedChoice(null);
    setTypedValue('');
    setSelectedAux('');
    setAiNote('');
    setAiBusy(false);
    setCustomGenderCtx(null);
    setGenderAiBusy(false);
    cardStartRef.current = Date.now();
  };

  const askAiExplain = async () => {
    if (!isAiConfigured(state.settings)) {
      setAiNote('Cần API key trong Cài đặt để AI giải thích câu này.');
      return;
    }
    setAiBusy(true);
    try {
      const text = await explainMistake({
        settings: state.settings,
        mode,
        word: currentWord,
        sense: currentSense,
        userAnswer: typedValue || selectedChoice || selectedAux
      });
      setAiNote(text || 'AI không có giải thích.');
    } catch (err) {
      setAiNote(err.message || 'AI không giải thích được.');
    } finally {
      setAiBusy(false);
    }
  };

  const askAiMnemonic = async () => {
    if (!isAiConfigured(state.settings)) {
      setAiNote('Cần API key trong Cài đặt để AI viết mẹo nhớ.');
      return;
    }
    setAiBusy(true);
    try {
      const text = await suggestMnemonic({ settings: state.settings, word: currentWord, sense: currentSense });
      if (text) setTypedValue(text);
      setAiNote(text ? '' : 'AI không viết được mẹo nhớ.');
    } catch (err) {
      setAiNote(err.message || 'AI không viết được mẹo nhớ.');
    } finally {
      setAiBusy(false);
    }
  };

  const insertUmlaut = (ch) => {
    setTypedValue((prev) => prev + ch);
    inputRef.current?.focus();
  };

  const hasMultiGender =
    allSensesForWord.length > 1 &&
    new Set(allSensesForWord.map((s) => s.article).filter(Boolean)).size > 1;

  const isLeech = (currentCs.lapses || 0) >= (state.settings.leech_threshold || 4);
  const endingRule = mode === 'gender' && answered && !isCorrect
    ? findEndingRule(currentWord.lemma, state.endingRules)
    : null;

  const progressRatio = (index + (answered ? 1 : 0)) / Math.max(1, queue.length);

  // Determine which question template to render for daily mixed mode
  const effectiveMode = mode === 'daily'
    ? activeFacet === 'gender'
      ? 'gender'
      : activeFacet === 'plural'
        ? 'plural'
        : activeFacet === 'verbForms'
          ? 'perfekt'
          : 'meaning'
    : mode;

  const maskedSentence = currentSense.example_de && currentSense.example_target
    ? currentSense.example_de.replace(currentSense.example_target, '________')
    : currentSense.example_de;

  return (
    <div className="bg-study" style={{ '--active-mode': meta.color, margin: '-16px -16px 0', padding: '16px 16px 32px', minHeight: '100dvh' }}>
      {/* Header */}
      <div className="study-header">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Quay lại">
          <IconBack />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ transform: `scaleX(${progressRatio})` }} />
        </div>
        <span style={{ fontWeight: 900, fontSize: 14, minWidth: 44, textAlign: 'right' }}>
          {index + 1}/{queue.length}
        </span>
      </div>

      {/* Mode label + combo streak */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 900, color: meta.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {meta.label}
        </span>
        {stats.streak > 1 && (
          <span key={stats.streak} className="streak-pill streak-num bump" style={{ padding: '3px 10px', fontSize: 13 }}>
            🔥 {stats.streak} liên tiếp
          </span>
        )}
      </div>

      {/* Card Content */}
      <div key={currentCs.id} className="card-switch">
        {/* 1. FLASHCARDS */}
        {effectiveMode === 'flashcards' && (
          <>
            <div className="flip-stage" onClick={() => setFlipped((f) => !f)}>
              <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
                <div className="flip-face">
                  {currentSense.article && (
                    <span className={`gender-pill ${getGenderClass(currentSense.article)}`}>
                      {currentSense.article}
                    </span>
                  )}
                  <h2 className={`lemma-xl ${getGenderTextClass(currentSense.article)}`}>
                    {currentWord.lemma}
                  </h2>
                  {currentWord.stress && <div className="lemma-stress">{currentWord.stress}</div>}
                  {currentWord.ipa && <div className="lemma-ipa">{currentWord.ipa}</div>}
                  <TtsButton
                    text={currentSense.article ? `${currentSense.article} ${currentWord.lemma}` : currentWord.lemma}
                    label="Nghe"
                  />
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                    Chạm để lật thẻ
                  </span>
                </div>
                <div className="flip-face flip-back">
                  <div style={{ fontSize: 24, fontWeight: 900 }}>
                    {(currentSense.meaning_vi || []).join(', ')}
                  </div>
                  {currentSense.example_de && (
                    <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>
                      {currentSense.example_de}
                    </div>
                  )}
                  {currentSense.example_vi && (
                    <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                      {currentSense.example_vi}
                    </div>
                  )}
                  <TtsButton text={currentSense.example_de || currentWord.lemma} label="Đọc câu" />
                </div>
              </div>
            </div>

            {!flipped ? (
              <button type="button" className="btn-3d btn-primary btn-full" onClick={() => setFlipped(true)}>
                Xem đáp án
              </button>
            ) : !answered ? (
              <div className="rating-grid">
                <button type="button" className="rating-btn rating-1" onClick={() => recordOutcome(1, false)}>
                  <span>Lại</span>
                  <small>10p</small>
                </button>
                <button type="button" className="rating-btn rating-2" onClick={() => recordOutcome(2, true)}>
                  <span>Khó</span>
                  <small>1d+</small>
                </button>
                <button type="button" className="rating-btn rating-3" onClick={() => recordOutcome(3, true)}>
                  <span>Tốt</span>
                  <small>Ôn</small>
                </button>
                <button type="button" className="rating-btn rating-4" onClick={() => recordOutcome(4, true)}>
                  <span>Dễ</span>
                  <small>3d+</small>
                </button>
              </div>
            ) : null}
          </>
        )}

        {/* 2. LEARN MEANING */}
        {effectiveMode === 'meaning' && (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: 10 }}>
              {currentSense.article && (
                <span className={`gender-pill ${getGenderClass(currentSense.article)}`} style={{ marginBottom: 6 }}>
                  {currentSense.article}
                </span>
              )}
              <h2 className={`lemma-xl ${getGenderTextClass(currentSense.article)}`}>
                {currentWord.lemma}
              </h2>
              {currentSense.example_de && (
                <p style={{ fontSize: 16, fontWeight: 700, margin: '8px 0' }}>{currentSense.example_de}</p>
              )}
              <TtsButton text={currentSense.article ? `${currentSense.article} ${currentWord.lemma}` : currentWord.lemma} label="Nghe" />
            </div>

            {meaningChoices.length < 4 && (
              <div className="badge-warn" style={{ marginBottom: 8 }}>
                Chỉ tìm thấy {meaningChoices.length} đáp án cùng loại từ trong bộ thẻ
              </div>
            )}

            <div className="choices-grid">
              {meaningChoices.map((ch) => {
                let cls = 'choice-btn';
                if (answered) {
                  if (ch.correct) cls += ' is-correct';
                  else if (selectedChoice === ch.id) cls += ' is-wrong';
                }
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={cls}
                    disabled={answered}
                    onClick={() => {
                      setSelectedChoice(ch.id);
                      recordOutcome(ch.correct ? 3 : 1, ch.correct);
                    }}
                  >
                    <span>{ch.label}</span>
                    {answered && ch.correct && <span>✓</span>}
                    {answered && !ch.correct && selectedChoice === ch.id && <span>✕</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. LEARN GENDER (Fill article in short sentence) */}
        {effectiveMode === 'gender' && (() => {
          const ctx = customGenderCtx || buildGenderContextSentence(currentWord, currentSense);
          const aiReady = isAiConfigured(state.settings);
          const handleGenerateAiSentence = async () => {
            if (!aiReady || genderAiBusy) return;
            setGenderAiBusy(true);
            try {
              const res = await callAiJson({
                settings: state.settings,
                prompt: `Write ONE short, natural A1 German sentence using "${currentSense.article} ${currentWord.lemma}" (meaning: "${(currentSense.meaning_vi || [])[0] || ''}") in nominative or simple accusative/dative so the exact words "${currentSense.article} ${currentWord.lemma}" appear in the sentence.
Return ONLY JSON: {"de": "...", "vi": "Vietnamese translation"}`
              });
              if (res?.de) {
                const parsed = buildGenderContextSentence(currentWord, {
                  ...currentSense,
                  example_de: res.de,
                  example_vi: res.vi || ''
                });
                setCustomGenderCtx(parsed);
              }
            } catch {
              // ignore AI sentence error
            } finally {
              setGenderAiBusy(false);
            }
          };

          return (
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800 }}>
                  Điền giống vào câu ngắn
                </span>
                {aiReady && !answered && (
                  <button
                    type="button"
                    className="btn-3d btn-secondary btn-sm"
                    disabled={genderAiBusy}
                    onClick={handleGenerateAiSentence}
                  >
                    {genderAiBusy ? 'Đang tạo...' : '✨ AI đổi câu'}
                  </button>
                )}
              </div>

              <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.45, margin: '8px 0 6px' }}>
                <span>{ctx.before}</span>
                {!answered ? (
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 12px',
                      margin: '0 2px',
                      borderRadius: 10,
                      border: '2px dashed var(--accent)',
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)'
                    }}
                  >
                    ___
                  </span>
                ) : (
                  <span className={`gender-pill ${getGenderClass(currentSense.article)}`} style={{ fontSize: 18, padding: '2px 12px' }}>
                    {currentSense.article}
                  </span>
                )}
                <span>{ctx.after}</span>
              </div>

              {(ctx.vi || hasMultiGender) && (
                <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 10 }}>
                  {ctx.vi || `Gợi ý nghĩa: ${(currentSense.meaning_vi || [])[0]}`}
                </div>
              )}

              <div style={{ marginTop: 8 }}>
                <TtsButton
                  text={answered ? ctx.fullDe : currentWord.lemma}
                  label={answered ? 'Nghe cả câu' : 'Nghe từ'}
                />
              </div>

              <div className="choices-grid-3">
                {['der', 'die', 'das'].map((art) => {
                  const isTarget = currentSense.article === art;
                  const isPicked = selectedChoice === art;
                  let extra = '';
                  if (answered && isTarget) extra = '✓ ';
                  if (answered && isPicked && !isTarget) extra = '✕ ';
                  return (
                    <button
                      key={art}
                      type="button"
                      disabled={answered}
                      className={`btn-3d btn-${art}`}
                      style={{
                        opacity: answered && !isTarget && !isPicked ? 0.35 : 1,
                        outline: answered && isTarget ? '3px solid #ffffff' : 'none'
                      }}
                      onClick={() => {
                        setSelectedChoice(art);
                        recordOutcome(isTarget ? 3 : 1, isTarget);
                      }}
                    >
                      {extra}{art}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* 4. TYPE THE WORD */}
        {effectiveMode === 'typing' && (
          <div className="card">
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800, marginBottom: 6 }}>
              Gõ từ tiếng Đức (không cần mạo từ)
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 14 }}>
              {(currentSense.meaning_vi || []).join(', ')}
            </div>
            <input
              ref={inputRef}
              className="text-input"
              value={typedValue}
              disabled={answered}
              onChange={(e) => setTypedValue(e.target.value)}
              placeholder="Nhập từ tiếng Đức..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <div className="umlaut-bar">
              {UMLAUTS.map((ch) => (
                <button key={ch} type="button" className="umlaut-key" disabled={answered} onClick={() => insertUmlaut(ch)}>
                  {ch}
                </button>
              ))}
            </div>
            {!answered ? (
              <button
                type="button"
                className="btn-3d btn-primary btn-full"
                onClick={() => {
                  const ok = checkSpelling(typedValue, currentWord.lemma, state.settings.lenient_spelling);
                  recordOutcome(ok ? 3 : 1, ok);
                }}
              >
                Kiểm tra
              </button>
            ) : (
              <div className={`analysis-section`} style={{ border: `2px solid ${isCorrect ? 'var(--correct)' : 'var(--wrong)'}` }}>
                <strong>{isCorrect ? '✓ Chính xác!' : `✕ Đáp án đúng: ${currentWord.lemma}`}</strong>
              </div>
            )}
          </div>
        )}

        {/* 5. FILL THE SENTENCE */}
        {effectiveMode === 'fill' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800 }}>Điền từ còn thiếu</span>
              <button
                type="button"
                className="toggle-chip"
                onClick={() => setFillMode((m) => (m === 'type' ? 'choose' : 'type'))}
              >
                {fillMode === 'type' ? 'Chuyển chọn đáp án' : 'Chuyển gõ từ'}
              </button>
            </div>
            <p style={{ fontSize: 20, fontWeight: 800, margin: '8px 0' }}>{maskedSentence}</p>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 0 }}>{currentSense.example_vi}</p>
            <TtsButton text={currentSense.example_de} label="Nghe câu mẫu" />

            {fillMode === 'choose' ? (
              <div className="choices-grid">
                {fillChoices.map((ch) => {
                  let cls = 'choice-btn';
                  if (answered) {
                    if (ch.correct) cls += ' is-correct';
                    else if (selectedChoice === ch.label) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={ch.label}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoice(ch.label);
                        recordOutcome(ch.correct ? 3 : 1, ch.correct);
                      }}
                    >
                      <span>{ch.label}</span>
                      {answered && ch.correct && <span>✓</span>}
                      {answered && !ch.correct && selectedChoice === ch.label && <span>✕</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <input
                  ref={inputRef}
                  className="text-input"
                  style={{ marginTop: 12 }}
                  value={typedValue}
                  disabled={answered}
                  onChange={(e) => setTypedValue(e.target.value)}
                  placeholder="Gõ từ còn thiếu..."
                  autoComplete="off"
                />
                <div className="umlaut-bar">
                  {UMLAUTS.map((ch) => (
                    <button key={ch} type="button" className="umlaut-key" disabled={answered} onClick={() => insertUmlaut(ch)}>
                      {ch}
                    </button>
                  ))}
                </div>
                {!answered && (
                  <button
                    type="button"
                    className="btn-3d btn-primary btn-full"
                    onClick={() => {
                      const target = currentSense.example_target || currentWord.lemma;
                      const ok = checkSpelling(typedValue, target, state.settings.lenient_spelling);
                      recordOutcome(ok ? 3 : 1, ok);
                    }}
                  >
                    Kiểm tra
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* 6. PLURAL */}
        {effectiveMode === 'plural' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800 }}>Số nhiều của danh từ</span>
              <button
                type="button"
                className="toggle-chip"
                onClick={() => setPluralMode((m) => (m === 'choose' ? 'type' : 'choose'))}
              >
                {pluralMode === 'choose' ? 'Chuyển gõ' : 'Chuyển chọn'}
              </button>
            </div>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              {currentSense.article && (
                <span className={`gender-pill ${getGenderClass(currentSense.article)}`}>{currentSense.article}</span>
              )}
              <h2 className={`lemma-xl ${getGenderTextClass(currentSense.article)}`}>{currentWord.lemma}</h2>
              <TtsButton text={`${currentSense.article} ${currentWord.lemma}`} label="Nghe" />
            </div>

            {pluralMode === 'choose' ? (
              <div className="choices-grid">
                {pluralChoices.map((ch) => {
                  let cls = 'choice-btn';
                  if (answered) {
                    if (ch.correct) cls += ' is-correct';
                    else if (selectedChoice === ch.label) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={ch.label}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoice(ch.label);
                        recordOutcome(ch.correct ? 3 : 1, ch.correct);
                      }}
                    >
                      <span>die {ch.label}</span>
                      {answered && ch.correct && <span>✓</span>}
                      {answered && !ch.correct && selectedChoice === ch.label && <span>✕</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <input
                  ref={inputRef}
                  className="text-input"
                  value={typedValue}
                  disabled={answered}
                  onChange={(e) => setTypedValue(e.target.value)}
                  placeholder="Nhập dạng số nhiều..."
                  autoComplete="off"
                />
                <div className="umlaut-bar">
                  {UMLAUTS.map((ch) => (
                    <button key={ch} type="button" className="umlaut-key" disabled={answered} onClick={() => insertUmlaut(ch)}>
                      {ch}
                    </button>
                  ))}
                </div>
                {!answered && (
                  <button
                    type="button"
                    className="btn-3d btn-primary btn-full"
                    onClick={() => {
                      const ok = checkSpelling(typedValue, currentSense.plural, state.settings.lenient_spelling);
                      recordOutcome(ok ? 3 : 1, ok);
                    }}
                  >
                    Kiểm tra
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* 7. VERB PERFEKT */}
        {effectiveMode === 'perfekt' && (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800 }}>Chia động từ Perfekt</div>
              <h2 className="lemma-xl">{currentWord.lemma}</h2>
              <div style={{ fontWeight: 700, color: 'var(--text-muted)' }}>
                {(currentSense.meaning_vi || []).join(', ')}
              </div>
            </div>

            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>1. Chọn trợ động từ</div>
            <div className="choices-grid-2" style={{ marginBottom: 14 }}>
              {['haben', 'sein'].map((aux) => (
                <button
                  key={aux}
                  type="button"
                  disabled={answered}
                  className={`choice-btn ${selectedAux === aux ? (answered ? (aux === currentSense.aux ? 'is-correct' : 'is-wrong') : 'selected') : ''}`}
                  style={{
                    justifyContent: 'center',
                    borderColor: !answered && selectedAux === aux ? 'var(--accent)' : undefined,
                    background: !answered && selectedAux === aux ? 'var(--accent-soft)' : undefined
                  }}
                  onClick={() => setSelectedAux(aux)}
                >
                  {aux}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>2. Gõ Partizip II</div>
            <input
              ref={inputRef}
              className="text-input"
              value={typedValue}
              disabled={answered}
              onChange={(e) => setTypedValue(e.target.value)}
              placeholder="Ví dụ: gelernt, gegangen..."
              autoComplete="off"
            />
            <div className="umlaut-bar">
              {UMLAUTS.map((ch) => (
                <button key={ch} type="button" className="umlaut-key" disabled={answered} onClick={() => insertUmlaut(ch)}>
                  {ch}
                </button>
              ))}
            </div>
            {!answered && (
              <button
                type="button"
                className="btn-3d btn-primary btn-full"
                disabled={!selectedAux}
                onClick={() => {
                  const auxOk = selectedAux === currentSense.aux;
                  const p2Ok = checkSpelling(typedValue, currentSense.partizip2, state.settings.lenient_spelling);
                  recordOutcome(auxOk && p2Ok ? 3 : 1, auxOk && p2Ok);
                }}
              >
                Kiểm tra
              </button>
            )}
          </div>
        )}

        {/* 8. MNEMONIC / LEECH COACH */}
        {effectiveMode === 'mnemonic' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                {currentSense.article && (
                  <span className={`gender-pill ${getGenderClass(currentSense.article)}`}>{currentSense.article}</span>
                )}
                <h2 className="lemma-xl" style={{ fontSize: 28, marginTop: 4 }}>{currentWord.lemma}</h2>
                <div style={{ fontWeight: 700 }}>{(currentSense.meaning_vi || []).join(', ')}</div>
              </div>
              <TtsButton text={currentSense.article ? `${currentSense.article} ${currentWord.lemma}` : currentWord.lemma} />
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-muted)' }}>
                Mẹo nhớ của bạn (số lần sai: {currentCs.lapses || 0})
              </label>
              <textarea
                className="text-input"
                rows={3}
                style={{ marginTop: 6, minHeight: 84, fontSize: 15 }}
                value={typedValue || currentSense.mnemonic || ''}
                onChange={(e) => setTypedValue(e.target.value)}
                placeholder="Viết câu chuyện hoặc liên tưởng giúp bạn nhớ từ này..."
              />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button
                type="button"
                className="btn-3d btn-secondary"
                disabled={aiBusy}
                onClick={askAiMnemonic}
              >
                {aiBusy ? 'AI đang viết...' : 'AI viết mẹo'}
              </button>
              <button
                type="button"
                className="btn-3d btn-primary btn-full"
                onClick={() => {
                  onSaveMnemonic(currentSense.id, (typedValue || currentSense.mnemonic || '').trim());
                  setAnswered(true);
                  setIsCorrect(true);
                }}
              >
                Lưu mẹo nhớ
              </button>
            </div>
            {aiNote && <div className="analysis-section" style={{ marginTop: 10, fontSize: 14 }}>{aiNote}</div>}
          </div>
        )}
      </div>

      {/* Shared Analysis Card + Next Button */}
      {answered && (
        <>
          <AnalysisCard
            word={currentWord}
            sense={currentSense}
            allSenses={allSensesForWord}
            endingRule={endingRule}
            isLeech={isLeech}
            onSaveMnemonic={onSaveMnemonic}
            settings={state.settings}
          />
          {!isCorrect && (
            <div style={{ marginTop: 10 }}>
              <button type="button" className="btn-3d btn-secondary btn-full" disabled={aiBusy} onClick={askAiExplain}>
                {aiBusy ? 'AI đang giải thích...' : 'AI giải thích lỗi'}
              </button>
              {aiNote && <div className="analysis-section" style={{ marginTop: 8, fontSize: 14 }}>{aiNote}</div>}
            </div>
          )}
          <button
            type="button"
            className="btn-3d btn-primary btn-full"
            style={{ marginTop: 14 }}
            onClick={handleNext}
          >
            {index + 1 >= queue.length ? 'Xem kết quả' : 'Câu tiếp theo →'}
          </button>
        </>
      )}
    </div>
  );
}
