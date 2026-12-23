import React, { useEffect, useMemo, useState } from 'react';
import { IconBack, Mascot } from './Icons.jsx';
import SessionSummary from './SessionSummary.jsx';
import { shuffleArray } from '../lib/srs.js';
import { speakGerman } from '../lib/tts.js';

export default function MatchingSession({ state, deckId, onExit }) {
  const wordsById = useMemo(() => new Map(state.words.map((w) => [w.id, w])), [state.words]);

  const pairs = useMemo(() => {
    const filtered = state.senses.filter((s) => (deckId === 'all' ? true : s.deck_id === deckId));
    return shuffleArray(filtered).slice(0, 6).map((s) => {
      const w = wordsById.get(s.word_id);
      return {
        id: s.id,
        de: s.article ? `${s.article} ${w?.lemma || ''}` : (w?.lemma || ''),
        vi: (s.meaning_vi || [])[0] || ''
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId]);

  const leftItems = useMemo(() => shuffleArray(pairs.map((p) => ({ id: p.id, side: 'de', text: p.de }))), [pairs]);
  const rightItems = useMemo(() => shuffleArray(pairs.map((p) => ({ id: p.id, side: 'vi', text: p.vi }))), [pairs]);

  const [selectedDe, setSelectedDe] = useState(null);
  const [selectedVi, setSelectedVi] = useState(null);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [wrongFlash, setWrongFlash] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const done = pairs.length > 0 && matchedIds.size === pairs.length;

  useEffect(() => {
    if (done || pairs.length === 0) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [done, pairs.length]);

  useEffect(() => {
    if (!selectedDe || !selectedVi) return;
    if (selectedDe === selectedVi) {
      setMatchedIds((prev) => {
        const next = new Set(prev);
        next.add(selectedDe);
        return next;
      });
      setSelectedDe(null);
      setSelectedVi(null);
    } else {
      setMistakes((m) => m + 1);
      setWrongFlash({ de: selectedDe, vi: selectedVi });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedDe(null);
        setSelectedVi(null);
      }, 320);
    }
  }, [selectedDe, selectedVi]);

  if (pairs.length < 2) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 16px' }}>
        <Mascot mood="sad" size={90} />
        <h2>Chưa đủ từ để ghép cặp</h2>
        <button type="button" className="btn-3d btn-primary btn-full" onClick={onExit}>Quay lại</button>
      </div>
    );
  }

  if (done) {
    return (
      <SessionSummary
        title={`Ghép xong trong ${elapsed}s!`}
        correct={pairs.length}
        wrong={mistakes}
        onBack={onExit}
      />
    );
  }

  return (
    <div className="bg-study" style={{ '--active-mode': 'var(--mode-matching)', margin: '-16px -16px 0', padding: '16px 16px 32px', minHeight: '100dvh' }}>
      <div className="study-header">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Quay lại">
          <IconBack />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ transform: `scaleX(${matchedIds.size / pairs.length})` }} />
        </div>
        <span style={{ fontWeight: 900, fontSize: 15, minWidth: 44, textAlign: 'right' }}>{elapsed}s</span>
      </div>

      <h2 style={{ fontSize: 20, fontWeight: 900, margin: '0 0 12px' }}>Ghép từ với nghĩa đúng</h2>

      <div className="match-grid">
        <div style={{ display: 'grid', gap: 10 }}>
          {leftItems.map((item) => {
            const isMatched = matchedIds.has(item.id);
            const isSelected = selectedDe === item.id;
            const isWrong = wrongFlash?.de === item.id;
            return (
              <button
                key={`de-${item.id}`}
                type="button"
                className={`match-tile ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}`}
                onClick={() => {
                  speakGerman(item.text);
                  setSelectedDe(item.id);
                }}
              >
                {item.text}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {rightItems.map((item) => {
            const isMatched = matchedIds.has(item.id);
            const isSelected = selectedVi === item.id;
            const isWrong = wrongFlash?.vi === item.id;
            return (
              <button
                key={`vi-${item.id}`}
                type="button"
                className={`match-tile ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}`}
                onClick={() => setSelectedVi(item.id)}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
