import React, { useMemo, useState } from 'react';
import { IconBack, Mascot } from './Icons.jsx';
import TtsButton from './TtsButton.jsx';
import { getGenderClass } from './AnalysisCard.jsx';
import { analyzeRawWordList, parseVocabJsonImport } from '../lib/analyzer.js';
import { isAiConfigured } from '../lib/ai.js';
import { downloadTextFile } from '../lib/storage.js';

const PAGE_SIZE = 40;

export default function DecksView({
  state,
  onCreateDeck,
  onRenameDeck,
  onDeleteDeck,
  onDeleteWord,
  onSaveImportedItems,
  onToggleSenseVerified,
  onOpenSettings,
  onQuickSaveAiKey
}) {
  const [selectedDeckId, setSelectedDeckId] = useState(null);
  const [newDeckName, setNewDeckName] = useState('');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [confirmDeleteDeck, setConfirmDeleteDeck] = useState(null);
  const [renamingDeck, setRenamingDeck] = useState(null);
  const [renameText, setRenameText] = useState('');

  // Import state
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importErrors, setImportErrors] = useState([]);
  const [reviewItems, setReviewItems] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [inlineKey, setInlineKey] = useState('');
  const [analyzeProgress, setAnalyzeProgress] = useState('');

  const selectedDeck = state.decks.find((d) => d.id === selectedDeckId) || null;

  const sensesByWordId = useMemo(() => {
    const map = new Map();
    state.senses.forEach((s) => {
      if (!map.has(s.word_id)) map.set(s.word_id, []);
      map.get(s.word_id).push(s);
    });
    return map;
  }, [state.senses]);

  const deckWords = useMemo(() => {
    if (!selectedDeckId) return [];
    const q = search.trim().toLowerCase();
    return state.words
      .filter((w) => w.deck_id === selectedDeckId)
      .filter((w) => {
        if (!q) return true;
        if (w.lemma.toLowerCase().includes(q)) return true;
        const ss = sensesByWordId.get(w.id) || [];
        return ss.some((s) => (s.meaning_vi || []).join(' ').toLowerCase().includes(q));
      });
  }, [selectedDeckId, state.words, search, sensesByWordId]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImportText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleAnalyzeImport = async () => {
    const trimmed = importText.trim();
    if (!trimmed) return;
    setImportErrors([]);
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const res = parseVocabJsonImport(trimmed);
      setImportErrors(res.errors);
      if (res.items.length) setReviewItems(res.items);
      return;
    }
    if (!isAiConfigured(state.settings)) {
      setImportErrors([{ index: 0, message: 'Phân tích từ chỉ chạy bằng AI. Hãy nhập API key trong Cài đặt.' }]);
      return;
    }
    setAnalyzing(true);
    setAnalyzeProgress('Đang gửi cho model phân tích...');
    try {
      const lines = trimmed.split(/\r?\n|,/);
      const items = await analyzeRawWordList(lines, state.endingRules, state.settings, ({ done, total }) => {
        setAnalyzeProgress(`AI đang phân tích ${Math.min(done + 1, total)}/${total} từ`);
      });
      setReviewItems(items);
      setShowImport(false);
    } catch (err) {
      setImportErrors([{ index: 0, message: err.message || 'AI không phân tích được danh sách này.' }]);
    } finally {
      setAnalyzing(false);
      setAnalyzeProgress('');
    }
  };

  const handleExportUnverified = () => {
    if (!reviewItems) return;
    const unverified = reviewItems.filter((it) => it.senses.some((s) => !s.verified));
    downloadTextFile('wortschatz-unverified.json', JSON.stringify(unverified, null, 2));
  };

  const updateReviewSense = (itemIdx, senseIdx, field, value) => {
    setReviewItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const senses = it.senses.map((s, si) => {
          if (si !== senseIdx) return s;
          const next = { ...s, [field]: value };
          if (field === 'verified' && value === true) {
            next.uncertain = [];
          }
          return next;
        });
        return { ...it, senses };
      })
    );
  };

  // Review/Edit screen before saving imported words
  if (reviewItems) {
    return (
      <div>
        <div className="study-header">
          <button type="button" className="icon-btn" onClick={() => setReviewItems(null)} aria-label="Quay lại">
            <IconBack />
          </button>
          <h2 style={{ fontSize: 18, fontWeight: 900, margin: 0, flex: 1 }}>
            Kiểm tra trước khi lưu ({reviewItems.length})
          </h2>
        </div>

        {importErrors.length > 0 && (
          <div className="card" style={{ borderColor: 'var(--wrong)', marginBottom: 12 }}>
            <div style={{ fontWeight: 900, color: 'var(--wrong)', marginBottom: 6 }}>
              Phát hiện {importErrors.length} lỗi trong dữ liệu JSON:
            </div>
            {importErrors.map((err, i) => (
              <div key={i} style={{ fontSize: 13, marginTop: 3 }}>
                • Mục #{err.index}: {err.message}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button type="button" className="btn-3d btn-secondary btn-sm" onClick={handleExportUnverified}>
            Xuất chưa xác minh
          </button>
          <button
            type="button"
            className="btn-3d btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => {
              onSaveImportedItems(selectedDeckId, reviewItems);
              setReviewItems(null);
              setImportText('');
              setShowImport(false);
            }}
          >
            Lưu tất cả vào bộ thẻ
          </button>
        </div>

        {reviewItems.map((item, idx) => (
          <div key={idx} className="card" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 18 }}>{item.lemma} ({item.pos})</strong>
              <span className="badge-warn">
                {item.senses.every((s) => s.verified) ? '✓ Đã xác minh' : 'Chưa xác minh'}
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
              {item.ipa} {item.stress ? `· ${item.stress}` : ''} {item.level ? `· ${item.level}` : ''} · AI
            </div>
            {item.senses.map((s, sIdx) => (
              <div key={sIdx} className="analysis-section" style={{ marginTop: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8, marginBottom: 6 }}>
                  <select
                    className={`session-select ${s.uncertain?.includes('article') ? 'field-uncertain' : ''}`}
                    value={s.article || ''}
                    onChange={(e) => updateReviewSense(idx, sIdx, 'article', e.target.value)}
                  >
                    <option value="">--</option>
                    <option value="der">der</option>
                    <option value="die">die</option>
                    <option value="das">das</option>
                  </select>
                  <input
                    className={`text-input ${s.uncertain?.includes('meaning_vi') ? 'field-uncertain' : ''}`}
                    style={{ minHeight: 38, fontSize: 15, padding: '6px 10px' }}
                    value={(s.meaning_vi || []).join(', ')}
                    onChange={(e) =>
                      updateReviewSense(
                        idx,
                        sIdx,
                        'meaning_vi',
                        e.target.value.split(',').map((x) => x.trim()).filter(Boolean)
                      )
                    }
                    placeholder="Nghĩa tiếng Việt..."
                  />
                </div>
                {item.pos === 'noun' && (
                  <input
                    className={`text-input ${s.uncertain?.includes('plural') ? 'field-uncertain' : ''}`}
                    style={{ minHeight: 38, fontSize: 14, padding: '6px 10px', marginBottom: 6 }}
                    value={s.plural || ''}
                    onChange={(e) => updateReviewSense(idx, sIdx, 'plural', e.target.value)}
                    placeholder="Số nhiều (nếu có)..."
                  />
                )}
                {s.example_de && (
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
                    {s.example_de}
                    {s.example_vi ? <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>{s.example_vi}</div> : null}
                  </div>
                )}
                {item.pos === 'verb' && (s.partizip2 || s.aux) && (
                  <div style={{ fontSize: 13, marginBottom: 4 }}>
                    {s.praesens_er ? `er ${s.praesens_er} · ` : ''}{s.praeteritum || ''} · {s.aux} {s.partizip2}
                  </div>
                )}
                {s.mnemonic && <div style={{ fontSize: 13, marginBottom: 4 }}>Mẹo: {s.mnemonic}</div>}
                {s.usage_note && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{s.usage_note}</div>}
                {s.gender_reason && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Giống: {s.gender_reason}</div>}
                {!!s.uncertain?.length && (
                  <div className="badge-warn" style={{ marginBottom: 6 }}>Cần kiểm tra: {s.uncertain.join(', ')}</div>
                )}
                <button
                  type="button"
                  className={`btn-3d btn-sm ${s.verified ? 'btn-correct' : 'btn-secondary'}`}
                  onClick={() => updateReviewSense(idx, sIdx, 'verified', !s.verified)}
                >
                  {s.verified ? '✓ Đã xác minh' : 'Đánh dấu đã xác minh'}
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // Inside a Deck
  if (selectedDeck) {
    const shownWords = deckWords.slice(0, visibleCount);
    return (
      <div>
        <div className="study-header">
          <button type="button" className="icon-btn" onClick={() => setSelectedDeckId(null)} aria-label="Quay lại">
            <IconBack />
          </button>
          <h2 style={{ fontSize: 19, fontWeight: 900, margin: 0, flex: 1 }}>{selectedDeck.name}</h2>
          <button type="button" className="btn-3d btn-primary btn-sm" onClick={() => setShowImport(true)}>
            + Nhập từ
          </button>
        </div>

        <input
          className="text-input"
          style={{ marginBottom: 12, minHeight: 46, fontSize: 15 }}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
          placeholder="Tìm từ tiếng Đức hoặc nghĩa tiếng Việt..."
        />

        {shownWords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 28 }}>
            <Mascot mood="sad" size={76} />
            <p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Chưa có từ nào phù hợp.</p>
          </div>
        ) : (
          <div>
            <div className="decks-grid">
            {shownWords.map((w) => {
              const ss = sensesByWordId.get(w.id) || [];
              const first = ss[0];
              return (
                <div key={w.id} className="card" style={{ padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {first?.article && (
                          <span className={`gender-pill ${getGenderClass(first.article)}`}>{first.article}</span>
                        )}
                        <strong style={{ fontSize: 17 }}>{w.lemma}</strong>
                        {ss.length > 1 && <span className="badge-info">{ss.length} nghĩa</span>}
                        {first && !first.verified && (
                          <button
                            type="button"
                            className="badge-warn"
                            style={{ border: 'none', cursor: 'pointer' }}
                            onClick={() => onToggleSenseVerified(first.id)}
                          >
                            ⚠ Chưa xác minh
                          </button>
                        )}
                      </div>
                      <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 3 }}>
                        {ss.map((s) => (s.meaning_vi || []).join(', ')).join(' • ')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <TtsButton text={first?.article ? `${first.article} ${w.lemma}` : w.lemma} />
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 40, height: 40, color: 'var(--wrong)' }}
                        onClick={() => onDeleteWord(w.id)}
                        aria-label="Xóa từ"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
            {deckWords.length > visibleCount && (
              <button
                type="button"
                className="btn-3d btn-secondary btn-full"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Tải thêm ({deckWords.length - visibleCount} từ còn lại)
              </button>
            )}
          </div>
        )}

        {/* Import Modal */}
        {showImport && (
          <div className="modal-backdrop" onClick={() => setShowImport(false)}>
            <div className="modal-sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontSize: 19, fontWeight: 900, margin: '0 0 8px' }}>Nhập từ vựng</h3>
              <div style={{ marginBottom: 8 }}>
                <span className={isAiConfigured(state.settings) ? 'badge-info' : 'badge-warn'}>
                  {isAiConfigured(state.settings)
                    ? 'Phân tích bằng model mạnh: giống, số nhiều, IPA, trọng âm, chia động từ, ví dụ, mẹo nhớ'
                    : 'Chưa có API key — phân tích từ không chạy từ điển giả lập nữa'}
                </span>
              </div>
              {importErrors.length > 0 && (
                <div className="badge-warn" style={{ marginBottom: 8, whiteSpace: 'normal' }}>
                  {importErrors.map((err) => err.message).join(' ')}
                </div>
              )}
              {!isAiConfigured(state.settings) && (
                <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                  {onQuickSaveAiKey && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type="password"
                        className="text-input"
                        style={{ minHeight: 40, fontSize: 13, padding: '6px 10px' }}
                        value={inlineKey}
                        onChange={(e) => setInlineKey(e.target.value)}
                        placeholder="Dán nhanh Gemini API key (AIza...)..."
                      />
                      <button
                        type="button"
                        className="btn-3d btn-primary btn-sm"
                        style={{ flexShrink: 0 }}
                        onClick={() => {
                          if (!inlineKey.trim()) return;
                          onQuickSaveAiKey(inlineKey.trim());
                          setInlineKey('');
                        }}
                      >
                        Bật AI
                      </button>
                    </div>
                  )}
                  {onOpenSettings && (
                    <button type="button" className="btn-3d btn-secondary btn-sm" onClick={onOpenSettings}>
                      Mở Cài đặt AI chi tiết
                    </button>
                  )}
                </div>
              )}
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 0 }}>
                Dán danh sách từ (mỗi dòng 1 từ) hoặc dán/tải file JSON đúng cấu trúc.
              </p>
              <input type="file" accept=".txt,.csv,.json" onChange={handleFileUpload} style={{ marginBottom: 10 }} />
              <textarea
                className="text-input"
                rows={6}
                style={{ fontSize: 14, minHeight: 130 }}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={'See\nder Apfel\nkommen\nWohnung'}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button type="button" className="btn-3d btn-secondary" onClick={() => setShowImport(false)}>Hủy</button>
                <button
                  type="button"
                  className="btn-3d btn-primary"
                  style={{ flex: 1 }}
                  disabled={analyzing}
                  onClick={handleAnalyzeImport}
                >
                  {analyzing ? (analyzeProgress || 'AI đang phân tích...') : 'Phân tích bằng AI'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Deck list
  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 14px' }}>Bộ thẻ & Nhập từ</h2>

      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="text-input"
            style={{ minHeight: 46, fontSize: 15 }}
            value={newDeckName}
            onChange={(e) => setNewDeckName(e.target.value)}
            placeholder="Tên bộ thẻ mới..."
          />
          <button
            type="button"
            className="btn-3d btn-primary"
            style={{ minHeight: 46, flexShrink: 0 }}
            onClick={() => {
              if (!newDeckName.trim()) return;
              onCreateDeck(newDeckName.trim());
              setNewDeckName('');
            }}
          >
            Tạo
          </button>
        </div>
      </div>

      <div className="decks-grid">
      {state.decks.map((deck) => {
        const count = state.words.filter((w) => w.deck_id === deck.id).length;
        return (
          <div key={deck.id} className="card" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', textAlign: 'left', flex: 1, cursor: 'pointer', padding: 0 }}
                onClick={() => setSelectedDeckId(deck.id)}
              >
                <div style={{ fontSize: 18, fontWeight: 900 }}>{deck.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 700 }}>{count} từ</div>
              </button>
              <button
                type="button"
                className="btn-3d btn-secondary btn-sm"
                onClick={() => { setRenamingDeck(deck); setRenameText(deck.name); }}
              >
                Sửa
              </button>
              <button
                type="button"
                className="btn-3d btn-wrong btn-sm"
                onClick={() => setConfirmDeleteDeck(deck)}
              >
                Xóa
              </button>
            </div>
          </div>
        );
      })}
      </div>

      {/* Rename Modal */}
      {renamingDeck && (
        <div className="modal-backdrop" onClick={() => setRenamingDeck(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Đổi tên bộ thẻ</h3>
            <input
              className="text-input"
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button type="button" className="btn-3d btn-secondary" onClick={() => setRenamingDeck(null)}>Hủy</button>
              <button
                type="button"
                className="btn-3d btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  if (renameText.trim()) onRenameDeck(renamingDeck.id, renameText.trim());
                  setRenamingDeck(null);
                }}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDeleteDeck && (
        <div className="modal-backdrop" onClick={() => setConfirmDeleteDeck(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Xóa bộ thẻ "{confirmDeleteDeck.name}"?</h3>
            <p style={{ color: 'var(--text-muted)' }}>Tất cả từ vựng và lịch ôn trong bộ thẻ này sẽ bị xóa.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-3d btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmDeleteDeck(null)}>Hủy</button>
              <button
                type="button"
                className="btn-3d btn-wrong"
                style={{ flex: 1 }}
                onClick={() => {
                  onDeleteDeck(confirmDeleteDeck.id);
                  setConfirmDeleteDeck(null);
                }}
              >
                Xóa bộ thẻ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
