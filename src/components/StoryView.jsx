import React, { useEffect, useRef, useState } from 'react';
import { IconBack, IconSpeaker } from './Icons.jsx';
import TtsButton from './TtsButton.jsx';
import AnalysisCard from './AnalysisCard.jsx';
import { generateBilingualStoryAI, generateBilingualStoryOffline } from '../lib/storyGenerator.js';
import { speakSequence, stopSpeaking } from '../lib/tts.js';
import { isAiConfigured } from '../lib/ai.js';

export default function StoryView({ state, onAddDailyWord, onExit }) {
  const [story, setStory] = useState(() =>
    generateBilingualStoryOffline({
      words: state.words,
      senses: state.senses,
      cardStates: state.cardStates
    })
  );
  const [loading, setLoading] = useState(false);
  const [activeLine, setActiveLine] = useState(-1);
  const [isReading, setIsReading] = useState(false);
  const [inspected, setInspected] = useState(null);
  const stopRef = useRef(null);
  const aiReady = isAiConfigured(state.settings);

  const loadNewStory = async () => {
    if (stopRef.current) stopRef.current();
    stopSpeaking();
    setIsReading(false);
    setActiveLine(-1);
    setLoading(true);
    try {
      const next = await generateBilingualStoryAI({
        words: state.words,
        senses: state.senses,
        cardStates: state.cardStates,
        settings: state.settings
      });
      setStory(next);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (aiReady) {
      loadNewStory();
    }
    return () => {
      if (stopRef.current) stopRef.current();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleRead = () => {
    if (isReading) {
      if (stopRef.current) stopRef.current();
      stopSpeaking();
      setIsReading(false);
      setActiveLine(-1);
      return;
    }
    setIsReading(true);
    const linesDe = story.lines.map((l) => l.de);
    stopRef.current = speakSequence(linesDe, {
      rate: 0.9,
      onLineChange: (idx) => setActiveLine(idx),
      onDone: () => {
        setIsReading(false);
        setActiveLine(-1);
      }
    });
  };

  const renderGermanLine = (text) => {
    const tokens = text.split(/(\s+|[.,!?:"„“()]+)/);
    return tokens.map((tok, i) => {
      const clean = tok.toLowerCase();
      const newHit = story.newMap.get(clean);
      if (newHit) {
        return (
          <span
            key={i}
            className="story-word-new"
            onClick={() => setInspected({ isNew: true, data: newHit })}
          >
            {tok}
          </span>
        );
      }
      const oldHit = story.learnedTokens.get(clean);
      if (oldHit) {
        return (
          <span
            key={i}
            className="story-word-old"
            onClick={() => setInspected({ isNew: false, word: oldHit.word, sense: oldHit.sense })}
          >
            {tok}
          </span>
        );
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });
  };

  return (
    <div className="bg-study" style={{ '--active-mode': 'var(--mode-story)', margin: '-16px -16px 0', padding: '16px 16px 32px', minHeight: '100dvh' }}>
      <div className="study-header">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Quay lại">
          <IconBack />
        </button>
        <h2 style={{ fontSize: 18, fontWeight: 900, margin: 0, flex: 1 }}>Truyện ngắn song ngữ</h2>
        <button
          type="button"
          className="btn-3d btn-secondary btn-sm"
          disabled={loading}
          onClick={loadNewStory}
        >
          {loading ? 'Đang viết...' : 'Truyện mới'}
        </button>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ marginBottom: 8 }}>
          <span className={story.source === 'ai' ? 'badge-info' : 'badge-warn'}>
            {story.source === 'ai'
              ? 'Truyện do AI viết'
              : (story.warning || 'Mẫu offline — cần API key để AI viết truyện')}
          </span>
        </div>
        <h3 style={{ fontSize: 20, fontWeight: 900, margin: '0 0 2px', color: 'var(--mode-story)' }}>
          {loading ? 'AI đang sáng tác truyện cho bạn...' : story.titleDe}
        </h3>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>
          {loading ? 'Đang ghép từ đã học và chọn từ mới thú vị...' : story.titleVi}
        </div>
        <button type="button" className="btn-3d btn-primary btn-full" disabled={loading} onClick={handleToggleRead}>
          <IconSpeaker />
          <span>{isReading ? 'Dừng đọc' : 'Nghe đọc cả truyện'}</span>
        </button>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
          Chạm vào từ <span className="story-word-new" style={{ padding: '0 5px', fontSize: 12 }}>nổi bật</span> (từ mới) hoặc <span className="story-word-old" style={{ fontSize: 12 }}>gạch chấm</span> (từ đã học) để xem phân tích.
        </div>
      </div>

      <div style={{ opacity: loading ? 0.45 : 1, transition: 'opacity 180ms ease' }}>
        {story.lines.map((line, idx) => (
          <div key={idx} className={`story-line ${activeLine === idx ? 'active-line' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.55 }}>
                {renderGermanLine(line.de)}
              </div>
              <TtsButton text={line.de} />
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>
              {line.vi}
            </div>
          </div>
        ))}
      </div>

      {/* Analysis Modal for clicked word */}
      {inspected && (
        <div className="modal-backdrop" onClick={() => setInspected(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className={inspected.isNew ? 'badge-warn' : 'badge-info'}>
                {inspected.isNew ? '✨ Từ mới trong truyện' : '✓ Từ đã học'}
              </span>
              <button type="button" className="btn-3d btn-secondary btn-sm" onClick={() => setInspected(null)}>
                Đóng
              </button>
            </div>
            {inspected.isNew ? (
              <>
                <AnalysisCard
                  word={{ lemma: inspected.data.lemma, pos: inspected.data.pos, ipa: inspected.data.ipa, stress: inspected.data.stress }}
                  sense={{ ...inspected.data, id: `story-${inspected.data.lemma}`, verified: true }}
                  settings={state.settings}
                />
                <button
                  type="button"
                  className="btn-3d btn-primary btn-full"
                  style={{ marginTop: 12 }}
                  onClick={() => {
                    onAddDailyWord(inspected.data);
                    setInspected(null);
                  }}
                >
                  + Thêm vào kho từ cá nhân
                </button>
              </>
            ) : (
              <AnalysisCard word={inspected.word} sense={inspected.sense} settings={state.settings} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
