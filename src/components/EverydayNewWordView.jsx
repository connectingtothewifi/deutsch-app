import React, { useEffect, useState } from 'react';
import { IconBack, Mascot } from './Icons.jsx';
import TtsButton from './TtsButton.jsx';
import AnalysisCard, { getGenderClass, getGenderTextClass } from './AnalysisCard.jsx';
import SessionSummary from './SessionSummary.jsx';
import { EVERYDAY_NEW_WORD_BANK } from '../data/seedData.js';
import { generateDailyWordsAI } from '../lib/analyzer.js';
import { isAiConfigured } from '../lib/ai.js';

let dailyAiPromise = null;
let dailyAiPromiseKey = '';

export default function EverydayNewWordView({ state, onAddDailyWord, onExit }) {
  const [dailyList, setDailyList] = useState(() => {
    const existing = new Set(state.words.map((w) => w.lemma.toLowerCase()));
    return EVERYDAY_NEW_WORD_BANK.filter((item) => !existing.has(item.lemma.toLowerCase())).slice(0, 20);
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [addedCount, setAddedCount] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const aiReady = isAiConfigured(state.settings);

  useEffect(() => {
    if (!aiReady) return undefined;
    const day = new Date().toISOString().slice(0, 10);
    const cacheKey = `wortschatz_ai_daily_${day}`;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (Array.isArray(cached) && cached.length) {
        setDailyList(cached);
        return undefined;
      }
    } catch {
      // ignore broken cache
    }
    let cancelled = false;
    setGenerating(true);
    if (dailyAiPromiseKey !== cacheKey) {
      dailyAiPromiseKey = cacheKey;
      dailyAiPromise = generateDailyWordsAI({
        existingLemmas: state.words.map((w) => w.lemma),
        settings: state.settings,
        count: 20
      }).finally(() => {
        if (dailyAiPromiseKey === cacheKey) {
          dailyAiPromise = null;
        }
      });
    }
    dailyAiPromise
      .then((fresh) => {
        if (cancelled) return;
        if (fresh?.length) {
          setDailyList(fresh);
          setIndex(0);
          localStorage.setItem(cacheKey, JSON.stringify(fresh));
        }
      })
      .catch((err) => {
        if (!cancelled) setAiError(err.message || 'Không tạo được bộ từ AI.');
      })
      .finally(() => {
        if (!cancelled) setGenerating(false);
      });
    return () => { cancelled = true; };
    // Only refresh the daily AI set when AI becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiReady]);

  const handleGenerateMore = async () => {
    setAiError('');
    setGenerating(true);
    try {
      const existingLemmas = [
        ...state.words.map((w) => w.lemma),
        ...dailyList.map((w) => w.lemma)
      ];
      const fresh = await generateDailyWordsAI({
        existingLemmas,
        settings: state.settings,
        count: 20
      });
      if (fresh.length) {
        setDailyList(fresh);
        setIndex(0);
        setFlipped(false);
        const day = new Date().toISOString().slice(0, 10);
        localStorage.setItem(`wortschatz_ai_daily_${day}`, JSON.stringify(fresh));
      } else {
        setAiError('AI không trả về từ mới nào. Hãy thử lại.');
      }
    } catch (err) {
      setAiError(err.message || 'Không thể gọi AI.');
    } finally {
      setGenerating(false);
    }
  };

  if (!dailyList.length) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 16px' }}>
        <Mascot mood="happy" size={92} />
        <h2 style={{ fontSize: 22, fontWeight: 900, margin: '14px 0 6px' }}>
          Bạn đã học hết từ mới hôm nay!
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
          {aiReady
            ? 'Nhấn nút bên dưới để AI tự động tạo thêm 20 từ mới chưa có trong kho của bạn.'
            : 'Thêm API key trong Cài đặt → AI để tạo vô hạn 20 từ mới mỗi ngày.'}
        </p>
        {aiError && <div className="badge-warn" style={{ marginBottom: 12 }}>{aiError}</div>}
        {aiReady && (
          <button
            type="button"
            className="btn-3d btn-primary btn-full"
            style={{ marginBottom: 10 }}
            disabled={generating}
            onClick={handleGenerateMore}
          >
            {generating ? 'Đang tạo 20 từ mới bằng AI...' : '✨ Tạo 20 từ mới bằng AI'}
          </button>
        )}
        <button type="button" className="btn-3d btn-secondary btn-full" onClick={onExit}>
          Quay về trang chủ
        </button>
      </div>
    );
  }

  if (index >= dailyList.length) {
    return (
      <SessionSummary
        title={`Đã thêm ${addedCount} từ mới vào kho!`}
        correct={addedCount}
        wrong={0}
        onBack={onExit}
      />
    );
  }

  const item = dailyList[index];
  const fullWord = item.article ? `${item.article} ${item.lemma}` : item.lemma;

  const handleLearnAndAdd = () => {
    onAddDailyWord(item);
    setAddedCount((c) => c + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  const handleSkip = () => {
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="bg-study" style={{ '--active-mode': 'var(--mode-everyday)', margin: '-16px -16px 0', padding: '16px 16px 32px', minHeight: '100dvh' }}>
      <div className="study-header">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Quay lại">
          <IconBack />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ transform: `scaleX(${index / dailyList.length})` }} />
        </div>
        <span style={{ fontWeight: 900, fontSize: 14, minWidth: 44, textAlign: 'right' }}>
          {index + 1}/{dailyList.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span className={dailyList[0]?.source === 'ai' ? 'badge-info' : 'badge-warn'}>
          {dailyList[0]?.source === 'ai' ? '20 từ do AI soạn hôm nay' : 'Kho có sẵn — bật AI trong Cài đặt để soạn từ mới'}
        </span>
        {aiReady && (
          <button
            type="button"
            className="btn-3d btn-secondary btn-sm"
            disabled={generating}
            onClick={handleGenerateMore}
          >
            {generating ? 'Đang tạo...' : '✨ Tạo bộ mới bằng AI'}
          </button>
        )}
      </div>

      {aiError && <div className="badge-warn" style={{ marginBottom: 10 }}>{aiError}</div>}

      <div key={item.lemma} className="card-switch">
        <div className="flip-stage" onClick={() => setFlipped((f) => !f)}>
          <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
            <div className="flip-face">
              {item.article && (
                <span className={`gender-pill ${getGenderClass(item.article)}`}>{item.article}</span>
              )}
              <h2 className={`lemma-xl ${getGenderTextClass(item.article)}`}>{item.lemma}</h2>
              {item.stress && <div className="lemma-stress">Trọng âm: {item.stress}</div>}
              {item.ipa && <div className="lemma-ipa">{item.ipa}</div>}
              <TtsButton text={fullWord} label="Nghe phát âm" />
              <span style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                Chạm để xem nghĩa & phân tích
              </span>
            </div>
            <div className="flip-face flip-back">
              <div style={{ fontSize: 24, fontWeight: 900 }}>
                {item.meaning_vi.join(', ')}
              </div>
              {item.example_de && (
                <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>{item.example_de}</div>
              )}
              {item.example_vi && (
                <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{item.example_vi}</div>
              )}
              <TtsButton text={item.example_de || fullWord} label="Đọc ví dụ" />
            </div>
          </div>
        </div>

        {flipped && (
          <AnalysisCard
            word={{ lemma: item.lemma, pos: item.pos, ipa: item.ipa, stress: item.stress, level: item.level }}
            sense={{ ...item, id: `daily-${item.lemma}`, verified: true }}
          />
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10, marginTop: 14 }}>
          <button type="button" className="btn-3d btn-secondary" onClick={handleSkip}>
            Bỏ qua
          </button>
          <button type="button" className="btn-3d btn-primary" onClick={handleLearnAndAdd}>
            ✓ Đã học & Lưu từ
          </button>
        </div>
      </div>
    </div>
  );
}
