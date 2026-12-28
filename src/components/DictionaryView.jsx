import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DICTIONARY_TOPICS, OFFLINE_DICTIONARY } from '../data/offlineDictionary.js';
import TtsButton from './TtsButton.jsx';
import AnalysisCard, { getGenderClass, getGenderTextClass } from './AnalysisCard.jsx';
import { analyzeRawWordList } from '../lib/analyzer.js';
import { isAiConfigured } from '../lib/ai.js';

const PAGE_SIZE = 80;
const AI_CACHE_KEY = 'wortschatz_dict_ai_cache_v1';
const LEVEL_OPTIONS = ['Tất cả', 'A1', 'A2', 'B1', 'B2', 'C1'];

let cached50k = null;

function rankToLevel(rank) {
  if (rank <= 1000) return 'A1';
  if (rank <= 2500) return 'A2';
  if (rank <= 6000) return 'B1';
  if (rank <= 15000) return 'B2';
  return 'C1';
}

function loadAiCache() {
  try {
    return JSON.parse(localStorage.getItem(AI_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveAiCache(cacheObj) {
  try {
    localStorage.setItem(AI_CACHE_KEY, JSON.stringify(cacheObj));
  } catch {
    // ignore storage quota errors
  }
}

export default function DictionaryView({ state, onAddWordEntry, onSaveImportedItems }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('Tất cả');
  const [levelFilter, setLevelFilter] = useState('Tất cả');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [extraWords, setExtraWords] = useState(cached50k || []);
  const [loadingDict, setLoadingDict] = useState(!cached50k);
  const [aiCache, setAiCache] = useState(() => loadAiCache());

  const [inspected, setInspected] = useState(null);
  const [analyzingWord, setAnalyzingWord] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (cached50k) return;
    let active = true;
    fetch('./dictionary-50k.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        cached50k = data;
        setExtraWords(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDict(false);
      });
    return () => { active = false; };
  }, []);

  const existingLemmas = useMemo(
    () => new Set(state.words.map((w) => w.lemma.toLowerCase())),
    [state.words]
  );

  // Merge curated detailed entries + 10,000 frequency-ranked German words
  const allEntries = useMemo(() => {
    const curatedMap = new Map();
    const list = [];

    OFFLINE_DICTIONARY.forEach((entry) => {
      const cleanLemma = entry.lemma.replace(/\s*\(.*?\)/, '');
      curatedMap.set(cleanLemma.toLowerCase(), true);
      list.push({ ...entry, cleanLemma, isCurated: true });
    });

    extraWords.forEach((item) => {
      const low = item.l.toLowerCase();
      if (curatedMap.has(low)) return;
      const cached = aiCache[low];
      if (cached) {
        const s = cached.senses?.[0] || {};
        list.push({
          lemma: cached.lemma,
          cleanLemma: cached.lemma,
          pos: cached.pos,
          ipa: cached.ipa,
          stress: cached.stress,
          article: s.article || '',
          plural: s.plural || '',
          meaning_vi: s.meaning_vi || [],
          example_de: s.example_de || '',
          example_target: s.example_target || cached.lemma,
          example_vi: s.example_vi || '',
          praesens_er: s.praesens_er || '',
          praeteritum: s.praeteritum || '',
          partizip2: s.partizip2 || '',
          aux: s.aux || '',
          separable: !!s.separable,
          example_perfekt_de: s.example_perfekt_de || '',
          example_perfekt_vi: s.example_perfekt_vi || '',
          topic: `AI đã phân tích (#${item.r})`,
          level: rankToLevel(item.r),
          isCurated: true,
          isAiAnalyzed: true
        });
      } else {
        list.push({
          lemma: item.l,
          cleanLemma: item.l,
          pos: item.p || 'other',
          topic: 'Kho từ A1–C1',
          level: rankToLevel(item.r),
          rank: item.r,
          meaning_vi: [],
          isCurated: false
        });
      }
    });

    return list;
  }, [extraWords, aiCache]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = allEntries.filter((entry) => {
      if (!q && topic !== 'Tất cả' && entry.topic !== topic) return false;
      if (levelFilter !== 'Tất cả' && entry.level !== levelFilter) return false;
      if (!q) return true;
      return (
        entry.cleanLemma.toLowerCase().includes(q) ||
        (entry.meaning_vi || []).join(' ').toLowerCase().includes(q) ||
        (entry.topic || '').toLowerCase().includes(q)
      );
    });
    if (!q) return matches;
    // Exact & prefix matches always appear first!
    return matches.sort((a, b) => {
      const la = a.cleanLemma.toLowerCase();
      const lb = b.cleanLemma.toLowerCase();
      const sa = la === q ? 0 : la.startsWith(q) ? 1 : 2;
      const sb = lb === q ? 0 : lb.startsWith(q) ? 1 : 2;
      if (sa !== sb) return sa - sb;
      return (a.rank || 0) - (b.rank || 0);
    });
  }, [allEntries, query, topic, levelFilter]);

  const shown = filtered.slice(0, visibleCount);

  // Automatic infinite scroll across all 50,000 words — no button click needed
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleCount >= filtered.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(filtered.length, c + PAGE_SIZE));
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleCount, filtered.length]);

  const handleAnalyzeWord = async (rawWord) => {
    const word = String(rawWord || '').trim();
    if (!word) return;
    setAnalyzingWord(word);
    setStatusMsg('');
    try {
      const items = await analyzeRawWordList([word], state.endingRules, state.settings);
      if (items.length) {
        const analyzed = items[0];
        const nextCache = { ...aiCache, [analyzed.lemma.toLowerCase()]: analyzed, [word.toLowerCase()]: analyzed };
        setAiCache(nextCache);
        saveAiCache(nextCache);
        setAiResult(analyzed);
      } else {
        setStatusMsg('Không thể phân tích từ này.');
      }
    } catch (err) {
      setStatusMsg(err.message || 'Lỗi khi phân tích từ.');
    } finally {
      setAnalyzingWord('');
    }
  };

  const handleSaveAnalyzed = (analyzed) => {
    const targetDeck = state.decks[0]?.id;
    if (targetDeck) onSaveImportedItems(targetDeck, [analyzed]);
    setAiResult(null);
    setStatusMsg(`✓ Đã thêm "${analyzed.lemma}" vào bộ thẻ và tạo đủ thẻ luyện tập!`);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, margin: 0 }}>Từ điển Đức–Việt</h2>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 700 }}>
            {loadingDict
              ? 'Đang nạp kho từ điển A1–C1...'
              : `${allEntries.length.toLocaleString('vi-VN')} từ tiếng Đức (A1–C1) · tra cứu offline, phân tích bằng AI`}
          </div>
        </div>
        <span className="badge-info">A1–C1 · 50k</span>
      </div>

      {/* Search bar + AI Analyze button */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <input
          className="text-input"
          style={{ minHeight: 46, fontSize: 15 }}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
            setAiResult(null);
            setStatusMsg('');
          }}
          placeholder="Tra trong ~50.000 từ A1–C1 (Đức hoặc Việt)..."
        />
        {query.trim() && (
          <button
            type="button"
            className="btn-3d btn-primary btn-sm"
            style={{ flexShrink: 0, minHeight: 46 }}
            disabled={!!analyzingWord}
            onClick={() => handleAnalyzeWord(query)}
          >
            {analyzingWord === query.trim() ? 'Đang phân tích...' : '✨ AI Phân tích'}
          </button>
        )}
      </div>

      {/* Level Filter Chips (A1 - C1) */}
      <div className="topic-strip" role="tablist" aria-label="Lọc theo trình độ">
        {LEVEL_OPTIONS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`toggle-chip ${levelFilter === lvl ? 'active' : ''}`}
            style={{ flexShrink: 0 }}
            onClick={() => { setLevelFilter(lvl); setVisibleCount(PAGE_SIZE); }}
          >
            {lvl === 'Tất cả' ? 'Mọi trình độ' : lvl}
          </button>
        ))}
      </div>

      {/* Topic Filter Chips */}
      <div className="topic-strip" role="tablist" aria-label="Lọc theo chủ đề">
        {DICTIONARY_TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            className={`toggle-chip ${topic === t ? 'active' : ''}`}
            style={{ flexShrink: 0 }}
            onClick={() => { setTopic(t); setVisibleCount(PAGE_SIZE); }}
          >
            {t}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="badge-info" style={{ marginBottom: 10, whiteSpace: 'normal' }}>{statusMsg}</div>
      )}

      {/* AI Analysis Result Banner */}
      {aiResult && (
        <div className="card" style={{ borderColor: 'var(--accent)', marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge-info">
              {aiResult.source === 'ai' ? 'Phân tích bằng AI' : 'Kết quả phân tích'}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn-3d btn-primary btn-sm"
                onClick={() => handleSaveAnalyzed(aiResult)}
              >
                + Lưu vào bộ thẻ
              </button>
              <button
                type="button"
                className="btn-3d btn-secondary btn-sm"
                onClick={() => setAiResult(null)}
              >
                Đóng
              </button>
            </div>
          </div>
          <AnalysisCard
            word={{ lemma: aiResult.lemma, pos: aiResult.pos, ipa: aiResult.ipa, stress: aiResult.stress, level: aiResult.level }}
            sense={{ ...aiResult.senses[0], id: `ai-${aiResult.lemma}`, verified: false }}
          />
        </div>
      )}

      {/* Word List */}
      {shown.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 26 }}>
          <div style={{ fontWeight: 800, marginBottom: 6 }}>
            Không tìm thấy &quot;{query}&quot; trong danh sách lọc
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 0 }}>
            Bấm nút bên dưới để AI phân tích chi tiết từ này (nghĩa, giống, số nhiều, IPA, trọng âm, chia động từ) ngay lập tức.
          </p>
          <button
            type="button"
            className="btn-3d btn-primary btn-sm"
            disabled={!!analyzingWord}
            onClick={() => handleAnalyzeWord(query)}
          >
            {analyzingWord ? 'Đang phân tích...' : '✨ AI Phân tích từ này'}
          </button>
        </div>
      ) : (
        <>
          <div className="decks-grid">
            {shown.map((entry, idx) => {
              const isAdded = existingLemmas.has(entry.cleanLemma.toLowerCase());
              const fullWord = entry.article ? `${entry.article} ${entry.cleanLemma}` : entry.cleanLemma;
              const isBusy = analyzingWord === entry.cleanLemma;
              return (
                <div
                  key={`${entry.cleanLemma}-${idx}`}
                  className="card"
                  style={{ padding: 14, cursor: entry.isCurated ? 'pointer' : 'default' }}
                  onClick={() => {
                    if (entry.isCurated) {
                      setInspected({ ...entry, lemma: entry.cleanLemma });
                    } else {
                      handleAnalyzeWord(entry.cleanLemma);
                    }
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                        {entry.article && (
                          <span className={`gender-pill ${getGenderClass(entry.article)}`}>{entry.article}</span>
                        )}
                        <strong className={getGenderTextClass(entry.article)} style={{ fontSize: 18 }}>
                          {entry.cleanLemma}
                        </strong>
                        <span className="mode-badge">{entry.level}</span>
                        {entry.pos && entry.pos !== 'other' && (
                          <span className="mode-badge">{entry.pos}</span>
                        )}
                      </div>
                      {(entry.stress || entry.ipa) && (
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          {entry.stress ? `${entry.stress} · ` : ''}{entry.ipa}
                        </div>
                      )}
                      {entry.meaning_vi?.length > 0 ? (
                        <div style={{ fontSize: 15, fontWeight: 800, marginTop: 4 }}>
                          {entry.meaning_vi.join(', ')}
                        </div>
                      ) : (
                        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                          Phổ biến hạng #{entry.rank} · Chạm ✨ AI Phân tích để xem chi tiết
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <TtsButton text={fullWord} />
                        <button
                          type="button"
                          className="btn-3d btn-secondary btn-sm"
                          style={{ minHeight: 40, padding: '6px 10px', fontSize: 12 }}
                          disabled={isBusy}
                          onClick={() => handleAnalyzeWord(entry.cleanLemma)}
                        >
                          {isBusy ? '...' : '✨ Phân tích'}
                        </button>
                      </div>
                      {entry.isCurated && (
                        <button
                          type="button"
                          className={`btn-3d btn-sm ${isAdded ? 'btn-secondary' : 'btn-primary'}`}
                          style={{ minHeight: 34, padding: '4px 10px', fontSize: 12, width: '100%' }}
                          disabled={isAdded}
                          onClick={() => onAddWordEntry({ ...entry, lemma: entry.cleanLemma })}
                        >
                          {isAdded ? '✓ Đã lưu' : '+ Lưu thẻ'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length > visibleCount && (
            <div ref={sentinelRef} style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text-muted)', fontSize: 13, fontWeight: 700 }}>
              Đang cuộn hiển thị {shown.length.toLocaleString('vi-VN')} / {filtered.length.toLocaleString('vi-VN')} từ...
            </div>
          )}
        </>
      )}

      {/* Full Analysis Modal */}
      {inspected && (
        <div className="modal-backdrop" onClick={() => setInspected(null)}>
          <div className="modal-sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="badge-info">{inspected.topic} · {inspected.level}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn-3d btn-secondary btn-sm"
                  onClick={() => {
                    const target = inspected.lemma;
                    setInspected(null);
                    handleAnalyzeWord(target);
                  }}
                >
                  ✨ AI Phân tích sâu
                </button>
                <button type="button" className="btn-3d btn-secondary btn-sm" onClick={() => setInspected(null)}>
                  Đóng
                </button>
              </div>
            </div>
            <AnalysisCard
              word={{ lemma: inspected.lemma, pos: inspected.pos, ipa: inspected.ipa, stress: inspected.stress }}
              sense={{ ...inspected, id: `dict-${inspected.lemma}`, verified: true }}
              settings={state.settings}
            />
            {!existingLemmas.has(inspected.lemma.toLowerCase()) && (
              <button
                type="button"
                className="btn-3d btn-primary btn-full"
                style={{ marginTop: 12 }}
                onClick={() => {
                  onAddWordEntry(inspected);
                  setInspected(null);
                }}
              >
                + Thêm vào bộ thẻ luyện tập
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
