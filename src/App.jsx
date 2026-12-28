import React, { useEffect, useMemo, useState } from 'react';
import {
  HomeStaticPattern,
  IconBook,
  IconChart,
  IconDictionary,
  IconFill,
  IconFlame,
  IconFlash,
  IconGender,
  IconHome,
  IconKeyboard,
  IconMatch,
  IconMeaning,
  IconPlural,
  IconSettings,
  IconShuffle,
  IconSparkle,
  IconStory,
  IconTip,
  IconVerb
} from './components/Icons.jsx';
import StudySession from './components/StudySession.jsx';
import MatchingSession from './components/MatchingSession.jsx';
import EverydayNewWordView from './components/EverydayNewWordView.jsx';
import StoryView from './components/StoryView.jsx';
import DecksView from './components/DecksView.jsx';
import DictionaryView from './components/DictionaryView.jsx';
import AiAssistantBar from './components/AiAssistantBar.jsx';
import StatsView from './components/StatsView.jsx';
import SettingsView from './components/SettingsView.jsx';
import { applyReview, computeStats } from './lib/srs.js';
import { loadAppState, saveAppState, uid } from './lib/storage.js';
import { EVERYDAY_NEW_WORD_BANK, getValidFacetsForSense } from './data/seedData.js';

const STUDY_MODES = [
  { id: 'flashcards', name: 'Thẻ ghi nhớ', desc: 'Lật thẻ 3D, tự đánh giá 4 mức độ nhớ', color: 'var(--mode-flashcards)', Icon: IconFlash },
  { id: 'meaning', name: 'Học nghĩa', desc: 'Chọn nghĩa tiếng Việt đúng kèm câu ví dụ', color: 'var(--mode-meaning)', Icon: IconMeaning },
  { id: 'gender', name: 'Học giống theo câu', desc: 'Điền der / die / das vào câu ngắn để nhớ lâu hơn', color: 'var(--mode-gender)', Icon: IconGender },
  { id: 'typing', name: 'Gõ từ', desc: 'Nhìn nghĩa tiếng Việt, gõ từ tiếng Đức', color: 'var(--mode-typing)', Icon: IconKeyboard },
  { id: 'fill', name: 'Điền câu', desc: 'Điền từ còn thiếu vào câu ví dụ A1', color: 'var(--mode-fill)', Icon: IconFill },
  { id: 'plural', name: 'Số nhiều', desc: 'Chọn hoặc gõ dạng số nhiều của danh từ', color: 'var(--mode-plural)', Icon: IconPlural },
  { id: 'perfekt', name: 'Động từ Perfekt', desc: 'Chọn haben/sein và gõ Partizip II', color: 'var(--mode-perfekt)', Icon: IconVerb },
  { id: 'matching', name: 'Ghép cặp', desc: 'Ghép từ và nghĩa nhanh có tính giờ', color: 'var(--mode-matching)', Icon: IconMatch },
  { id: 'mnemonic', name: 'Mẹo nhớ từ khó', desc: 'Ghi chú mẹo nhớ cho các từ hay sai', color: 'var(--mode-mnemonic)', Icon: IconTip }
];

export default function App() {
  const [state, setState] = useState(null);
  const [tab, setTab] = useState('home'); // home | decks | stats | settings
  const [activeMode, setActiveMode] = useState(null); // mode id | 'everyday' | 'story' | 'daily'
  const [selectedDeckId, setSelectedDeckId] = useState('all');

  useEffect(() => {
    loadAppState().then((loaded) => setState(loaded));
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, activeMode]);

  // Theme application
  useEffect(() => {
    if (!state) return;
    const pref = state.settings.theme || 'dark';
    let resolved = pref;
    if (pref === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', resolved);
  }, [state?.settings?.theme]);

  // Daily Reminder check (runs once per minute if enabled)
  useEffect(() => {
    if (!state?.settings?.reminder_enabled) return;
    const timer = setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const todayKey = `wortschatz_reminded_${now.toISOString().slice(0, 10)}`;
      if (hhmm === state.settings.reminder_time && !localStorage.getItem(todayKey)) {
        localStorage.setItem(todayKey, '1');
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification('Wortschatz 🇩🇪', {
            body: 'Đến giờ ôn từ vựng tiếng Đức rồi!'
          });
        }
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [state?.settings?.reminder_enabled, state?.settings?.reminder_time]);

  const updateState = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveAppState(next);
      return next;
    });
  };

  const stats = useMemo(() => {
    if (!state) return { streak: 0, totalWords: 0 };
    return computeStats(state.cardStates, state.reviewLogs, state.senses, state.words);
  }, [state]);

  const dailyNewCount = useMemo(() => {
    if (!state) return 0;
    const existing = new Set(state.words.map((w) => w.lemma.toLowerCase()));
    return Math.min(20, EVERYDAY_NEW_WORD_BANK.filter((item) => !existing.has(item.lemma.toLowerCase())).length);
  }, [state]);

  if (!state) {
    return (
      <div className="app-shell bg-home" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: 22, color: 'var(--accent)' }}>Wortschatz</div>
      </div>
    );
  }

  // Handlers
  const handleReview = (cardState, rating, correct, durationMs) => {
    updateState((prev) => {
      const updatedCs = applyReview(cardState, rating);
      const nextCardStates = prev.cardStates.map((cs) => (cs.id === cardState.id ? updatedCs : cs));
      const newLog = {
        id: uid('log'),
        card_state_id: cardState.id,
        sense_id: cardState.sense_id,
        deck_id: cardState.deck_id,
        facet: cardState.facet,
        correct,
        rating,
        duration_ms: durationMs,
        interval_before: cardState.interval_days || 0,
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        cardStates: nextCardStates,
        reviewLogs: [...prev.reviewLogs, newLog]
      };
    });
  };

  const handleSaveMnemonic = (senseId, mnemonic) => {
    updateState((prev) => ({
      ...prev,
      senses: prev.senses.map((s) => (s.id === senseId ? { ...s, mnemonic } : s))
    }));
  };

  const handleAddDailyWord = (item) => {
    updateState((prev) => {
      const exists = prev.words.some((w) => w.lemma.toLowerCase() === item.lemma.toLowerCase());
      if (exists) return prev;
      const targetDeckId = prev.decks[0]?.id || uid('deck');
      const now = new Date().toISOString();
      const wordId = uid('word');
      const senseId = uid('sense');
      const newWord = {
        id: wordId,
        deck_id: targetDeckId,
        lemma: item.lemma,
        pos: item.pos,
        ipa: item.ipa || '',
        stress: item.stress || '',
        created_at: now
      };
      const newSense = {
        id: senseId,
        word_id: wordId,
        deck_id: targetDeckId,
        meaning_vi: item.meaning_vi || [],
        example_de: item.example_de || '',
        example_target: item.example_target || item.lemma,
        example_vi: item.example_vi || '',
        article: item.article || '',
        plural: item.plural || '',
        plural_only: !!item.plural_only,
        singular_only: !!item.singular_only,
        related_verb_lemma: item.related_verb_lemma || '',
        related_verb_meaning_vi: item.related_verb_meaning_vi || '',
        related_verb_example_de: item.related_verb_example_de || '',
        related_verb_example_vi: item.related_verb_example_vi || '',
        praesens_er: item.praesens_er || '',
        praeteritum: item.praeteritum || '',
        partizip2: item.partizip2 || '',
        aux: item.aux || '',
        separable: !!item.separable,
        example_perfekt_de: item.example_perfekt_de || '',
        example_perfekt_vi: item.example_perfekt_vi || '',
        uncertain: [],
        verified: true,
        mnemonic: item.mnemonic || '',
        usage_note: item.usage_note || '',
        gender_reason: item.gender_reason || '',
        common_mistake: item.common_mistake || '',
        collocations: item.collocations || []
      };
      const facets = getValidFacetsForSense(newSense, newWord.pos);
      const newCardStates = facets.map((facet) => ({
        id: uid('cs'),
        sense_id: senseId,
        deck_id: targetDeckId,
        facet,
        due: now,
        interval_days: 0,
        ease: 2.5,
        reps: 0,
        lapses: 0
      }));
      return {
        ...prev,
        words: [...prev.words, newWord],
        senses: [...prev.senses, newSense],
        cardStates: [...prev.cardStates, ...newCardStates]
      };
    });
  };

  const handleSaveImportedItems = (deckId, items) => {
    updateState((prev) => {
      const now = new Date().toISOString();
      const newWords = [];
      const newSenses = [];
      const newCardStates = [];

      items.forEach((item) => {
        const wordId = uid('word');
        newWords.push({
          id: wordId,
          deck_id: deckId,
          lemma: item.lemma,
          pos: item.pos,
          ipa: item.ipa || '',
          stress: item.stress || '',
          created_at: now
        });
        item.senses.forEach((s) => {
          const senseId = uid('sense');
          const senseObj = {
            ...s,
            id: senseId,
            word_id: wordId,
            deck_id: deckId
          };
          newSenses.push(senseObj);
          getValidFacetsForSense(senseObj, item.pos).forEach((facet) => {
            newCardStates.push({
              id: uid('cs'),
              sense_id: senseId,
              deck_id: deckId,
              facet,
              due: now,
              interval_days: 0,
              ease: 2.5,
              reps: 0,
              lapses: 0
            });
          });
        });
      });

      return {
        ...prev,
        words: [...prev.words, ...newWords],
        senses: [...prev.senses, ...newSenses],
        cardStates: [...prev.cardStates, ...newCardStates]
      };
    });
  };

  const inSession = activeMode !== null;

  return (
    <div className={`app-shell ${!inSession ? 'bg-home' : ''}`}>
      {!inSession && tab === 'home' && <HomeStaticPattern />}

      {/* Desktop Sidebar Navigation (shown on >= 900px via CSS) */}
      <aside className="desktop-sidebar" aria-label="Điều hướng máy tính">
        <div className="sidebar-brand">
          <img src="./icon.svg" alt="" width="42" height="42" style={{ borderRadius: 12 }} />
          <div>
            <div className="brand-title" style={{ fontSize: 21 }}>Wortschatz</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>Tiếng Đức A1</div>
          </div>
        </div>

        <div className="sidebar-streak">
          <span className="streak-flame"><IconFlame /></span>
          <span className="streak-num">{stats.streak} ngày liên tiếp</span>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`sidebar-nav-item ${!inSession && tab === 'home' ? 'active' : ''}`}
            onClick={() => { setActiveMode(null); setTab('home'); }}
          >
            <IconHome />
            <span>Học</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${!inSession && tab === 'dict' ? 'active' : ''}`}
            onClick={() => { setActiveMode(null); setTab('dict'); }}
          >
            <IconDictionary />
            <span>Từ điển</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${!inSession && tab === 'decks' ? 'active' : ''}`}
            onClick={() => { setActiveMode(null); setTab('decks'); }}
          >
            <IconBook />
            <span>Bộ thẻ</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${!inSession && tab === 'stats' ? 'active' : ''}`}
            onClick={() => { setActiveMode(null); setTab('stats'); }}
          >
            <IconChart />
            <span>Thống kê</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${!inSession && tab === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveMode(null); setTab('settings'); }}
          >
            <IconSettings />
            <span>Cài đặt</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-mini-stat">
            <span>Tổng từ vựng</span>
            <strong>{state.words.length}</strong>
          </div>
          <div className="sidebar-mini-stat">
            <span>Từ mới hôm nay</span>
            <strong style={{ color: 'var(--mode-everyday)' }}>{dailyNewCount}</strong>
          </div>
          <button
            type="button"
            className="btn-3d btn-primary btn-full btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => setActiveMode('daily')}
          >
            <IconVerb /> Học nhanh 5&apos;
          </button>
        </div>
      </aside>

      <main className={`app-content ${inSession ? 'no-nav session-stage' : ''}`}>
        {inSession ? (
          activeMode === 'matching' ? (
            <MatchingSession state={state} deckId={selectedDeckId} onExit={() => setActiveMode(null)} />
          ) : activeMode === 'everyday' ? (
            <EverydayNewWordView state={state} onAddDailyWord={handleAddDailyWord} onExit={() => setActiveMode(null)} />
          ) : activeMode === 'story' ? (
            <StoryView state={state} onAddDailyWord={handleAddDailyWord} onExit={() => setActiveMode(null)} />
          ) : (
            <StudySession
              mode={activeMode}
              state={state}
              deckId={selectedDeckId}
              onReview={handleReview}
              onSaveMnemonic={handleSaveMnemonic}
              onExit={() => setActiveMode(null)}
            />
          )
        ) : tab === 'home' ? (
          <>
            <header className="top-header">
              <div className="brand-mark">
                <img src="./icon.svg" alt="" width="38" height="38" style={{ borderRadius: 11 }} />
                <h1 className="brand-title">Wortschatz</h1>
              </div>
              <div className="streak-pill" aria-label={`Chuỗi ${stats.streak} ngày học`}>
                <span className="streak-flame"><IconFlame /></span>
                <span className="streak-num">{stats.streak} ngày</span>
              </div>
            </header>

            <AiAssistantBar
              state={state}
              selectedDeckId={selectedDeckId}
              onSaveImportedItems={handleSaveImportedItems}
              onStartMode={(m) => setActiveMode(m)}
              onOpenSettings={() => setTab('settings')}
            />

            {/* Hero Banners (1 column mobile, 3 columns desktop) */}
            <div className="hero-grid">
              {/* Standout Everyday New Word (Prompt 3) */}
              <button type="button" className="hero-banner hero-everyday" onClick={() => setActiveMode('everyday')}>
                <div>
                  <h2 className="hero-title">Từ mới mỗi ngày</h2>
                  <p className="hero-sub">
                    {dailyNewCount > 0 ? `${dailyNewCount} từ mới chưa có trong kho của bạn` : 'Đã hoàn thành danh sách từ mới!'}
                  </p>
                </div>
                <IconSparkle />
              </button>

              {/* Daily 5' (Prompt 1) */}
              <button type="button" className="hero-banner hero-daily" onClick={() => setActiveMode('daily')}>
                <div>
                  <h2 className="hero-title">Học nhanh 5 phút</h2>
                  <p className="hero-sub">Trộn thẻ đến hạn & các mặt kiến thức yếu</p>
                </div>
                <IconVerb />
              </button>

              {/* Short Story Bilingual (Prompt 4) */}
              <button type="button" className="hero-banner hero-story" onClick={() => setActiveMode('story')}>
                <div>
                  <h2 className="hero-title">Truyện ngắn song ngữ</h2>
                  <p className="hero-sub">Đọc & nghe truyện ghép từ đã học + từ mới</p>
                </div>
                <IconStory />
              </button>
            </div>

            {/* Session controls: deck, count, shuffle */}
            <div className="session-controls">
              <select
                className="session-select"
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                aria-label="Chọn bộ thẻ"
              >
                <option value="all">Tất cả ({state.words.length} từ)</option>
                {state.decks.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>

              <select
                className="session-select"
                value={state.settings.session_size}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, session_size: Number(e.target.value) }
                  }))
                }
                aria-label="Số từ mỗi phiên"
              >
                <option value={10}>10 từ</option>
                <option value={20}>20 từ</option>
                <option value={30}>30 từ</option>
                <option value={50}>50 từ</option>
                <option value={0}>Tất cả</option>
              </select>

              <button
                type="button"
                className={`toggle-chip ${state.settings.shuffle_sessions ? 'active' : ''}`}
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, shuffle_sessions: !prev.settings.shuffle_sessions }
                  }))
                }
              >
                <IconShuffle /> Trộn
              </button>
            </div>

            <div className="section-heading">Chế độ luyện tập</div>
            {/* Study Mode Picker */}
            <div className="mode-list">
              {STUDY_MODES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  className="mode-card"
                  style={{ animationDelay: `${idx * 40}ms` }}
                  onClick={() => setActiveMode(m.id)}
                >
                  <div className="mode-icon-box" style={{ background: m.color }}>
                    <m.Icon />
                  </div>
                  <div className="mode-info">
                    <div className="mode-name">{m.name}</div>
                    <p className="mode-desc">{m.desc}</p>
                  </div>
                  <span className="mode-badge">Học</span>
                </button>
              ))}
            </div>
          </>
        ) : tab === 'dict' ? (
          <DictionaryView
            state={state}
            onAddWordEntry={handleAddDailyWord}
            onSaveImportedItems={handleSaveImportedItems}
          />
        ) : tab === 'decks' ? (
          <DecksView
            state={state}
            onCreateDeck={(name) =>
              updateState((prev) => ({
                ...prev,
                decks: [...prev.decks, { id: uid('deck'), name, created_at: new Date().toISOString() }]
              }))
            }
            onRenameDeck={(id, name) =>
              updateState((prev) => ({
                ...prev,
                decks: prev.decks.map((d) => (d.id === id ? { ...d, name } : d))
              }))
            }
            onOpenSettings={() => setTab('settings')}
            onDeleteDeck={(id) =>
              updateState((prev) => ({
                ...prev,
                decks: prev.decks.filter((d) => d.id !== id),
                words: prev.words.filter((w) => w.deck_id !== id),
                senses: prev.senses.filter((s) => s.deck_id !== id),
                cardStates: prev.cardStates.filter((cs) => cs.deck_id !== id)
              }))
            }
            onDeleteWord={(wordId) =>
              updateState((prev) => {
                const removedSenseIds = new Set(prev.senses.filter((s) => s.word_id === wordId).map((s) => s.id));
                return {
                  ...prev,
                  words: prev.words.filter((w) => w.id !== wordId),
                  senses: prev.senses.filter((s) => s.word_id !== wordId),
                  cardStates: prev.cardStates.filter((cs) => !removedSenseIds.has(cs.sense_id))
                };
              })
            }
            onSaveImportedItems={handleSaveImportedItems}
            onToggleSenseVerified={(senseId) =>
              updateState((prev) => ({
                ...prev,
                senses: prev.senses.map((s) => (s.id === senseId ? { ...s, verified: true, uncertain: [] } : s))
              }))
            }
            onQuickSaveAiKey={(apiKey) =>
              updateState((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  ai_provider: 'gemini',
                  ai_api_key: apiKey,
                  ai_model: 'gemini-2.5-flash'
                }
              }))
            }
          />
        ) : tab === 'stats' ? (
          <StatsView state={state} />
        ) : (
          <SettingsView
            state={state}
            onUpdateSettings={(patch) =>
              updateState((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...patch }
              }))
            }
            onUpdateEndingRules={(endingRules) =>
              updateState((prev) => ({ ...prev, endingRules }))
            }
            onImportFullBackup={(data) => updateState(data)}
          />
        )}
      </main>

      {/* Bottom Navigation (thumb zone) */}
      {!inSession && (
        <nav className="bottom-nav" aria-label="Điều hướng chính">
          <button type="button" className={`nav-item ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
            <IconHome />
            <span>Học</span>
          </button>
          <button type="button" className={`nav-item ${tab === 'dict' ? 'active' : ''}`} onClick={() => setTab('dict')}>
            <IconDictionary />
            <span>Từ điển</span>
          </button>
          <button type="button" className={`nav-item ${tab === 'decks' ? 'active' : ''}`} onClick={() => setTab('decks')}>
            <IconBook />
            <span>Bộ thẻ</span>
          </button>
          <button type="button" className={`nav-item ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
            <IconChart />
            <span>Thống kê</span>
          </button>
          <button type="button" className={`nav-item ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
            <IconSettings />
            <span>Cài đặt</span>
          </button>
        </nav>
      )}
    </div>
  );
}
