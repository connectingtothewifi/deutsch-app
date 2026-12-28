import React, { useState } from 'react';
import TtsButton from './TtsButton.jsx';
import { callAiJson, isAiConfigured } from '../lib/ai.js';

export function getGenderClass(article) {
  if (article === 'der') return 'gender-der';
  if (article === 'die') return 'gender-die';
  if (article === 'das') return 'gender-das';
  return '';
}

export function getGenderTextClass(article) {
  if (article === 'der') return 'txt-der';
  if (article === 'die') return 'txt-die';
  if (article === 'das') return 'txt-das';
  return '';
}

export default function AnalysisCard({
  word,
  sense,
  allSenses = [],
  endingRule = null,
  isLeech = false,
  onSaveMnemonic,
  settings = {}
}) {
  const [editingTip, setEditingTip] = useState(false);
  const [tipDraft, setTipDraft] = useState(sense?.mnemonic || '');
  const [aiExplain, setAiExplain] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [tipAiLoading, setTipAiLoading] = useState(false);

  if (!word || !sense) return null;

  const fullWord = sense.article ? `${sense.article} ${word.lemma}` : word.lemma;
  const meanings = Array.isArray(sense.meaning_vi) ? sense.meaning_vi.join(', ') : String(sense.meaning_vi || '');
  const otherSenses = allSenses.filter((s) => s.id !== sense.id);
  const aiReady = isAiConfigured(settings);

  const handleSaveTip = () => {
    if (onSaveMnemonic) onSaveMnemonic(sense.id, tipDraft.trim());
    setEditingTip(false);
  };

  const handleAiExplain = async () => {
    if (!aiReady) {
      setAiExplain('Hãy bật AI API key trong Cài đặt để AI giải thích ngữ pháp & cách dùng chi tiết cho từ này.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await callAiJson({
        settings,
        prompt: `Explain the German word "${fullWord}" (${word.pos}, meaning: "${meanings}") for a Vietnamese A1/A2 learner. Return JSON: {"explanation": "2-3 concise Vietnamese sentences covering usage, common collocations, and grammar notes."}`
      });
      setAiExplain(res?.explanation || 'Không có giải thích thêm.');
    } catch (err) {
      setAiExplain(err.message || 'Lỗi khi gọi AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiMnemonic = async () => {
    if (!aiReady) return;
    setTipAiLoading(true);
    try {
      const res = await callAiJson({
        settings,
        prompt: `Create a short, memorable Vietnamese mnemonic tip (1-2 sentences) to help remember the German word "${fullWord}" meaning "${meanings}". Return JSON: {"tip": "..."}`
      });
      if (res?.tip) {
        setTipDraft(res.tip);
        setEditingTip(true);
      }
    } catch {
      // ignore
    } finally {
      setTipAiLoading(false);
    }
  };

  return (
    <div className="analysis-card">
      {/* Item 1: Header with article + lemma + stress + IPA + TTS */}
      <div className="analysis-item" style={{ animationDelay: '0ms', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {sense.article && (
              <span className={`gender-pill ${getGenderClass(sense.article)}`}>{sense.article}</span>
            )}
            <span className={`lemma-xl ${getGenderTextClass(sense.article)}`} style={{ fontSize: 28 }}>
              {word.lemma}
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 4 }}>
            {word.stress && <span className="lemma-stress">Trọng âm: {word.stress}</span>}
            {word.ipa && <span className="lemma-ipa">{word.ipa}</span>}
          </div>
        </div>
        <TtsButton text={fullWord} label="Đọc" />
      </div>

      {/* Unverified badge */}
      {!sense.verified && (
        <div className="analysis-item" style={{ animationDelay: '30ms', marginTop: 8 }}>
          <span className="badge-warn">⚠ Chưa xác minh</span>
        </div>
      )}

      {/* Item 2: Meaning & plural */}
      <div className="analysis-item analysis-section" style={{ animationDelay: '40ms' }}>
        <div style={{ fontSize: 18, fontWeight: 800 }}>{meanings}</div>
        {word.level && (
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent)', marginTop: 4 }}>{word.level}</div>
        )}
        {sense.gender_reason && word.pos === 'noun' && (
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{sense.gender_reason}</div>
        )}
        {word.pos === 'noun' && (
          <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4, fontWeight: 700 }}>
            {sense.plural_only
              ? 'Số nhiều: chỉ dùng số nhiều'
              : sense.singular_only
                ? 'Số nhiều: không có số nhiều'
                : sense.plural
                  ? `Số nhiều: die ${sense.plural}`
                  : 'Số nhiều: chưa rõ'}
          </div>
        )}
      </div>

      {/* Ending rule hint (shown on wrong gender answer) */}
      {endingRule && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '70ms', border: '1.5px solid var(--accent)' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent)' }}>
            Quy tắc đuôi từ: {endingRule.ending} → {endingRule.article}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Ví dụ: {endingRule.example} ({endingRule.note || 'Có ngoại lệ'})
          </div>
        </div>
      )}

      {/* Item 3: Example sentence */}
      {sense.example_de && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '80ms', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{sense.example_de}</div>
            {sense.example_vi && (
              <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 2 }}>{sense.example_vi}</div>
            )}
          </div>
          <TtsButton text={sense.example_de} />
        </div>
      )}

      {(sense.usage_note || sense.common_mistake || (sense.collocations || []).length > 0) && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '100ms' }}>
          {sense.usage_note && <div style={{ fontSize: 14, fontWeight: 700 }}>{sense.usage_note}</div>}
          {sense.common_mistake && (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Lỗi hay gặp: {sense.common_mistake}</div>
          )}
          {(sense.collocations || []).length > 0 && (
            <div style={{ fontSize: 13, marginTop: 4 }}>Cụm: {sense.collocations.join(' · ')}</div>
          )}
        </div>
      )}

      {/* Item 4: Verb details */}
      {word.pos === 'verb' && (sense.praesens_er || sense.praeteritum || sense.partizip2) && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '120ms' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
            {sense.aux && <span className="badge-info">Trợ động từ: {sense.aux}</span>}
            <span className="badge-info">{sense.separable ? 'Động từ tách' : 'Không tách'}</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, display: 'grid', gap: 3 }}>
            {sense.praesens_er && <div>Präsens (er/sie/es): <strong>{sense.praesens_er}</strong></div>}
            {sense.praeteritum && <div>Präteritum: <strong>{sense.praeteritum}</strong></div>}
            {sense.partizip2 && <div>Partizip II: <strong>{sense.partizip2}</strong></div>}
          </div>
          {sense.example_perfekt_de && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{sense.example_perfekt_de}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{sense.example_perfekt_vi}</div>
              </div>
              <TtsButton text={sense.example_perfekt_de} />
            </div>
          )}
        </div>
      )}

      {/* Item 5: Related verb for noun */}
      {sense.related_verb_lemma && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '160ms' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800 }}>Động từ liên quan</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <div>
              <strong>{sense.related_verb_lemma}</strong> — {sense.related_verb_meaning_vi}
              {sense.related_verb_example_de && (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                  {sense.related_verb_example_de} ({sense.related_verb_example_vi})
                </div>
              )}
            </div>
            <TtsButton text={sense.related_verb_example_de || sense.related_verb_lemma} />
          </div>
        </div>
      )}

      {/* Item 6: Other senses compact view */}
      {otherSenses.length > 0 && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '190ms' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800, marginBottom: 4 }}>
            Nghĩa khác của "{word.lemma}"
          </div>
          {otherSenses.map((os) => (
            <div key={os.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginTop: 4 }}>
              {os.article && <span className={`gender-pill ${getGenderClass(os.article)}`}>{os.article}</span>}
              <span>{(os.meaning_vi || []).join(', ')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Memory tip / Leech prompt */}
      {(sense.mnemonic || isLeech || editingTip) && onSaveMnemonic && (
        <div className="analysis-item analysis-section" style={{ animationDelay: '210ms', border: isLeech ? '1.5px solid #f43f5e' : '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: isLeech ? '#fb7185' : 'var(--text-muted)' }}>
              {isLeech ? '💡 Từ khó — hãy viết mẹo nhớ của riêng bạn!' : '💡 Mẹo nhớ'}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {aiReady && (
                <button
                  type="button"
                  className="btn-3d btn-secondary btn-sm"
                  disabled={tipAiLoading}
                  onClick={handleAiMnemonic}
                >
                  {tipAiLoading ? '...' : '✨ AI gợi ý mẹo'}
                </button>
              )}
              {!editingTip && (
                <button
                  type="button"
                  className="btn-3d btn-secondary btn-sm"
                  onClick={() => { setTipDraft(sense.mnemonic || ''); setEditingTip(true); }}
                >
                  {sense.mnemonic ? 'Sửa' : 'Thêm'}
                </button>
              )}
            </div>
          </div>
          {editingTip ? (
            <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
              <textarea
                className="text-input"
                rows={2}
                value={tipDraft}
                onChange={(e) => setTipDraft(e.target.value)}
                placeholder="Ví dụ: der See (hồ) có chữ e giống đàn ông..."
                style={{ fontSize: 15, minHeight: 68 }}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-3d btn-primary btn-sm" onClick={handleSaveTip}>Lưu mẹo</button>
                <button type="button" className="btn-3d btn-secondary btn-sm" onClick={() => setEditingTip(false)}>Hủy</button>
              </div>
            </div>
          ) : sense.mnemonic ? (
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{sense.mnemonic}</div>
          ) : null}
        </div>
      )}

      {/* AI Deep Grammar & Usage Explanation */}
      <div className="analysis-item" style={{ animationDelay: '240ms', marginTop: 10 }}>
        <button
          type="button"
          className="btn-3d btn-secondary btn-full btn-sm"
          disabled={aiLoading}
          onClick={handleAiExplain}
        >
          {aiLoading ? 'AI đang giải thích...' : '✨ AI Giải thích cách dùng & ngữ pháp'}
        </button>
        {aiExplain && (
          <div className="analysis-section" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, border: '1px solid var(--accent)' }}>
            {aiExplain}
          </div>
        )}
      </div>
    </div>
  );
}
