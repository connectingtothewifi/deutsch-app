import React, { useMemo, useState } from 'react';
import { IconSparkle } from './Icons.jsx';
import { analyzeRawWordList } from '../lib/analyzer.js';
import { aiSetupMessage, callAiJson, isAiConfigured } from '../lib/ai.js';

export default function AiAssistantBar({
  state,
  selectedDeckId,
  onSaveImportedItems,
  onStartMode,
  onOpenSettings
}) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [coachTip, setCoachTip] = useState(null);
  const [coachBusy, setCoachBusy] = useState(false);

  const aiReady = isAiConfigured(state.settings);

  const queueSummary = useMemo(() => {
    const now = Date.now();
    const dueCount = state.cardStates.filter((cs) => cs.reps > 0 && new Date(cs.due).getTime() <= now).length;
    const leechCount = state.cardStates.filter((cs) => (cs.lapses || 0) >= (state.settings.leech_threshold || 4)).length;
    const newCount = state.cardStates.filter((cs) => cs.reps === 0).length;
    return { dueCount, leechCount, newCount };
  }, [state.cardStates, state.settings.leech_threshold]);

  const handleQuickAnalyzeAndAdd = async (e) => {
    e.preventDefault();
    const lines = input.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!lines.length) return;
    if (!aiReady) {
      setFeedback(aiSetupMessage());
      return;
    }

    setBusy(true);
    setFeedback('');
    try {
      const targetDeckId = selectedDeckId !== 'all' ? selectedDeckId : state.decks[0]?.id;
      const items = await analyzeRawWordList(lines, state.endingRules, state.settings);
      if (items.length && targetDeckId) {
        onSaveImportedItems(targetDeckId, items);
        setInput('');
        setFeedback(
          `✓ AI đã phân tích & thêm ${items.length} từ (${items.map((i) => i.lemma).join(', ')}) vào bộ thẻ và tạo đủ thẻ luyện tập!`
        );
      } else {
        setFeedback('Không tìm thấy từ hợp lệ để thêm.');
      }
    } catch (err) {
      setFeedback(`✕ ${err.message || 'Lỗi khi phân tích từ.'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAskCoach = async () => {
    setCoachBusy(true);
    try {
      if (aiReady) {
        const prompt = `You are a German A1 study coach for a Vietnamese learner.
Current stats: ${state.words.length} words, ${queueSummary.dueCount} due cards, ${queueSummary.newCount} new cards, ${queueSummary.leechCount} hard/leech cards.
Recommend the single best mode from: flashcards, meaning, gender, typing, fill, plural, perfekt, matching, daily, everyday, story, mnemonic.
Return JSON: {"mode": "mode_id", "title": "short Vietnamese title", "reason": "1-2 friendly Vietnamese sentences explaining why"}`;
        const res = await callAiJson({
          settings: state.settings,
          prompt,
          purpose: 'general',
          temperature: 0.4,
          systemPrompt: 'Bạn là giáo viên tiếng Đức. Chỉ trả JSON.'
        });
        if (res?.mode && res?.reason) {
          setCoachTip(res);
          setCoachBusy(false);
          return;
        }
      }
    } catch {
      // Fallback to smart local heuristic coach
    }

    if (queueSummary.leechCount > 0) {
      setCoachTip({
        mode: 'mnemonic',
        title: `Ôn ${queueSummary.leechCount} từ hay sai`,
        reason: 'Bạn đang có một số từ hay nhầm. Viết mẹo nhớ ngắn sẽ giúp nhớ lâu hơn.'
      });
    } else if (queueSummary.dueCount >= 5) {
      setCoachTip({
        mode: 'daily',
        title: `Học nhanh 5' (${queueSummary.dueCount} thẻ đến hạn)`,
        reason: 'Bạn có thẻ đến hạn ôn tập — học 5 phút ngay để giữ vững chuỗi ngày học!'
      });
    } else {
      setCoachTip({
        mode: 'everyday',
        title: 'Khám phá từ mới mỗi ngày',
        reason: 'Kho thẻ của bạn đang rất ổn! Hãy học thêm từ mới để mở rộng vốn từ A1.'
      });
    }
    setCoachBusy(false);
  };

  return (
    <div className="card ai-bar-card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="ai-dot" aria-hidden="true" />
          <strong style={{ fontSize: 15 }}>Trợ lý AI tự động</strong>
          <span className={aiReady ? 'badge-info' : 'badge-warn'}>
            {aiReady ? 'AI đang bật' : 'Từ điển + Dịch online'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn-3d btn-secondary btn-sm" disabled={coachBusy} onClick={handleAskCoach}>
            {coachBusy ? 'Đang tính...' : '🤖 Gợi ý bài học'}
          </button>
          {!aiReady && (
            <button type="button" className="btn-3d btn-secondary btn-sm" onClick={onOpenSettings}>
              Bật AI key
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleQuickAnalyzeAndAdd} className="ai-quick-form">
        <input
          className="text-input"
          style={{ minHeight: 46, fontSize: 15, flex: 1 }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập từ tiếng Đức mới (vd: Bahnhof, verstehen, gemütlich)..."
        />
        <button type="submit" className="btn-3d btn-primary" style={{ minHeight: 46, flexShrink: 0 }} disabled={busy}>
          <IconSparkle />
          <span>{busy ? 'Đang phân tích...' : 'AI Thêm từ'}</span>
        </button>
      </form>

      {feedback && (
        <div className="analysis-section" style={{ fontSize: 13.5, fontWeight: 700, marginTop: 10 }}>
          {feedback}
        </div>
      )}

      {coachTip && (
        <div className="analysis-section" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, border: '1.5px solid var(--accent)' }}>
          <div>
            <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--accent)' }}>🤖 {coachTip.title}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{coachTip.reason}</div>
          </div>
          <button type="button" className="btn-3d btn-primary btn-sm" style={{ flexShrink: 0 }} onClick={() => onStartMode(coachTip.mode)}>
            Học ngay
          </button>
        </div>
      )}
    </div>
  );
}
