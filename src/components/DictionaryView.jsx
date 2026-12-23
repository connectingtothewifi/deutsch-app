import React, { useEffect, useMemo, useState } from 'react';
import { DICTIONARY_TOPICS, OFFLINE_DICTIONARY } from '../data/offlineDictionary.js';
import TtsButton from './TtsButton.jsx';
import AnalysisCard, { getGenderClass, getGenderTextClass } from './AnalysisCard.jsx';
import { analyzeRawWordList } from '../lib/analyzer.js';
import { isAiConfigured } from '../lib/ai.js';

const PAGE_SIZE = 40;
const AI_CACHE_KEY = 'wortschatz_dict_ai_cache_v1';

let cached10k = null;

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [extraWords, setExtraWords] = useState(cached10k || []);
  const [loading10k, setLoading10k] = useState(!cached10k);
  const [aiCache, setAiCache] = useState(() => loadAiCache());

  const [inspected, setInspected] = useState(null);
  const [analyzingWord, setAnalyzingWord] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (cached10k) return;
    let active = true;
    fetch('./dictionary-10k.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        cached10k = data;
        setExtraWords(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading10k(false);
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
          level: item.r <= 1000 ? 'A1' : item.r <= 2500 ? 'A2' : 'B1+',
          isCurated: true,
          isAiAnalyzed: true
        });
      } else {
        list.push({
          lemma: item.l,
          cleanLemma: item.l,
          pos: item.p || 'other',
          topic: 'Từ điển mở rộng (10k)',
          level: item.r <= 1000 ? 'A1' : item.r <= 2500 ? 'A2' : 'B1+',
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
    return allEntries.filter((entry) => {
      if (topic !== 'Tất cả') {
        if (entry.topic !== topic) return false;
      }
      if (!q) return true;
      return (
        entry.cleanLemma.toLowerCase().includes(q) ||
        (entry.meaning_vi || []).join(' ').toLowerCase().includes(q) ||
        (entry.topic || '').toLowerCase().includes(q)
      );
    });
  }, [allEntries, query, topic]);

  const shown = filtered.slice(0, visibleCount);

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
            {loading10k
              ? 'Đang nạp kho 10.000 từ...'
              : `${allEntries.length.toLocaleString('vi-VN')} từ tiếng Đức offline · có AI phân tích từng từ`}
          </div>
        </div>
        <span className="badge-info">10k Offline</span>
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
          placeholder="Tra trong 10.000 từ (Đức hoặc Việt)..."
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
              {isAiConfigured(state.settings) ? '✨ Phân tích bởi AI' : '✨ Phân tích tự động'}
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
            word={{ lemma: aiResult.lemma, pos: aiResult.pos, ipa: aiResult.ipa, stress: aiResult.stress }}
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
            <button
              type="button"
              className="btn-3d btn-secondary btn-full"
              style={{ marginTop: 14 }}
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              Tải thêm ({(filtered.length - visibleCount).toLocaleString('vi-VN')} từ còn lại)
            </button>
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
