import React, { useState } from 'react';
import { downloadTextFile, exportBackupJson, parseBackupImport } from '../lib/storage.js';
import { isAiConfigured, testAiConnection } from '../lib/ai.js';

const THEME_OPTIONS = [
  { id: 'dark', label: '🌑 Tối mặc định', swatch: 'linear-gradient(135deg, #131a2e, #ff6b35)' },
  { id: 'light', label: '☀️ Sáng thanh lịch', swatch: 'linear-gradient(135deg, #fff9f5, #ea580c)' },
  { id: 'system', label: '📱 Theo hệ thống', swatch: 'linear-gradient(135deg, #0f172a 50%, #f4f7ff 50%)' },
  { id: 'hawaii', label: '🌺 Hawaii Biển Xanh', swatch: 'linear-gradient(135deg, #05262e, #22d3ee, #ff6b6b)' },
  { id: 'sunset', label: '🌅 Hoàng Hôn Bali', swatch: 'linear-gradient(135deg, #1e0d29, #f43f5e, #ff8c42)' },
  { id: 'aurora', label: '🌌 Cực Quang Bắc Âu', swatch: 'linear-gradient(135deg, #07191a, #8b5cf6, #10b981)' },
  { id: 'sakura', label: '🌸 Sakura Kyoto', swatch: 'linear-gradient(135deg, #ffeaf1, #f472b6, #db2777)' },
  { id: 'matcha', label: '🍵 Rừng Trúc Matcha', swatch: 'linear-gradient(135deg, #0f1f14, #84cc16, #facc15)' }
];

export default function SettingsView({
  state,
  onUpdateSettings,
  onUpdateEndingRules,
  onImportFullBackup
}) {
  const s = state.settings;
  const [backupMsg, setBackupMsg] = useState('');
  const [aiStatus, setAiStatus] = useState('');
  const [testingAi, setTestingAi] = useState(false);
  const [newEnding, setNewEnding] = useState('');
  const [newArticle, setNewArticle] = useState('die');
  const [newExample, setNewExample] = useState('');

  const handleExportBackup = () => {
    const json = exportBackupJson(state);
    downloadTextFile(`wortschatz-backup-${new Date().toISOString().slice(0, 10)}.json`, json);
    setBackupMsg('✓ Đã xuất file sao lưu JSON thành công.');
  };

  const handleImportBackupFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseBackupImport(String(reader.result || ''));
      if (!res.ok) {
        setBackupMsg(`✕ ${res.error}`);
      } else {
        onImportFullBackup(res.data);
        setBackupMsg(`✓ Đã nhập ${res.data.words.length} từ và ${res.data.senses.length} nghĩa!`);
      }
    };
    reader.readAsText(file);
  };

  const handleTestNotification = async () => {
    if (typeof Notification === 'undefined') {
      setBackupMsg('Trình duyệt hiện tại không hỗ trợ thông báo đẩy.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification('Wortschatz 🇩🇪', {
        body: 'Đến giờ học từ vựng tiếng Đức hôm nay rồi!'
      });
      setBackupMsg('✓ Đã gửi thông báo nhắc học thử.');
    } else {
      setBackupMsg('Bạn chưa cấp quyền thông báo trong trình duyệt.');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 14px' }}>Cài đặt & Sao lưu</h2>

      {/* Study preferences */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 900, margin: '0 0 10px' }}>Lịch học & Giao diện</h3>

        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>Màu nền & Chủ đề</div>
        <div className="theme-grid">
          {THEME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`theme-chip ${s.theme === opt.id ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ theme: opt.id })}
            >
              <span className="theme-swatch" style={{ background: opt.swatch }} />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span>Từ mới mỗi ngày</span>
          <input
            type="number"
            min="1"
            max="100"
            className="session-select"
            style={{ width: 80 }}
            value={s.new_per_day}
            onChange={(e) => onUpdateSettings({ new_per_day: Math.max(1, Number(e.target.value) || 10) })}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span>Số thẻ mỗi phiên</span>
          <select
            className="session-select"
            value={s.session_size}
            onChange={(e) => onUpdateSettings({ session_size: Number(e.target.value) })}
          >
            <option value={10}>10 từ</option>
            <option value={20}>20 từ</option>
            <option value={30}>30 từ</option>
            <option value={50}>50 từ</option>
            <option value={0}>Tất cả</option>
          </select>
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span>Ngưỡng từ khó (leech)</span>
          <input
            type="number"
            min="2"
            max="20"
            className="session-select"
            style={{ width: 80 }}
            value={s.leech_threshold}
            onChange={(e) => onUpdateSettings({ leech_threshold: Math.max(2, Number(e.target.value) || 4) })}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Chấp nhận chính tả nhẹ (ss = ß)</span>
          <input
            type="checkbox"
            checked={!!s.lenient_spelling}
            onChange={(e) => onUpdateSettings({ lenient_spelling: e.target.checked })}
            style={{ width: 22, height: 22 }}
          />
        </label>
      </div>

      {/* Daily Reminder */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 900, margin: '0 0 10px' }}>Nhắc nhở học mỗi ngày</h3>
        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span>Bật nhắc nhở</span>
          <input
            type="checkbox"
            checked={!!s.reminder_enabled}
            onChange={(e) => onUpdateSettings({ reminder_enabled: e.target.checked })}
            style={{ width: 22, height: 22 }}
          />
        </label>
        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span>Giờ nhắc</span>
          <input
            type="time"
            className="session-select"
            value={s.reminder_time || '20:00'}
            onChange={(e) => onUpdateSettings({ reminder_time: e.target.value })}
          />
        </label>
        <button type="button" className="btn-3d btn-secondary btn-full btn-sm" onClick={handleTestNotification}>
          Gửi thông báo thử
        </button>
      </div>

      {/* Backup & Restore */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 900, margin: '0 0 8px' }}>Sao lưu & Nhập dữ liệu (JSON)</h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 0 }}>
          Xuất toàn bộ bộ thẻ, từ vựng, nghĩa, lịch ôn và lịch sử học ra 1 file JSON. Bạn cũng có thể nhập file backup từ Base44 vào đây.
        </p>
        <div style={{ display: 'grid', gap: 10 }}>
          <button type="button" className="btn-3d btn-primary btn-full" onClick={handleExportBackup}>
            Xuất toàn bộ dữ liệu (.json)
          </button>
          <label className="btn-3d btn-secondary btn-full" style={{ cursor: 'pointer' }}>
            Nhập dữ liệu từ file JSON
            <input type="file" accept=".json" onChange={handleImportBackupFile} className="sr-only" />
          </label>
        </div>
        {backupMsg && (
          <div className="analysis-section" style={{ fontSize: 14, fontWeight: 700, marginTop: 10 }}>
            {backupMsg}
          </div>
        )}
      </div>

      {/* Editable Word-ending Rule Table */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 900, margin: '0 0 6px' }}>Bảng quy tắc đuôi từ (có ngoại lệ)</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 0 }}>
          Không tự suy luận giống từ đuôi -er.
        </p>
        {state.endingRules.map((rule) => (
          <div key={rule.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
            <div>
              <strong>{rule.ending}</strong> → <span className={`txt-${rule.article}`}>{rule.article}</span>
              {rule.example ? ` (${rule.example})` : ''}
            </div>
            <button
              type="button"
              style={{ background: 'none', border: 'none', color: 'var(--wrong)', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onUpdateEndingRules(state.endingRules.filter((r) => r.id !== rule.id))}
            >
              Xóa
            </button>
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 6, marginTop: 10 }}>
          <input
            className="session-select"
            placeholder="Đuôi (vd: -ig)"
            value={newEnding}
            onChange={(e) => setNewEnding(e.target.value)}
          />
          <select className="session-select" value={newArticle} onChange={(e) => setNewArticle(e.target.value)}>
            <option value="der">der</option>
            <option value="die">die</option>
            <option value="das">das</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          <input
            className="session-select"
            style={{ flex: 1 }}
            placeholder="Ví dụ (vd: der König)"
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
          />
          <button
            type="button"
            className="btn-3d btn-secondary btn-sm"
            onClick={() => {
              const clean = newEnding.trim();
              if (!clean || clean.toLowerCase() === '-er' || clean.toLowerCase() === 'er') return;
              onUpdateEndingRules([
                ...state.endingRules,
                { id: `rule-${Date.now()}`, ending: clean.startsWith('-') ? clean : `-${clean}`, article: newArticle, example: newExample.trim(), note: 'Có ngoại lệ' }
              ]);
              setNewEnding('');
              setNewExample('');
            }}
          >
            Thêm
          </button>
        </div>
      </div>

      {/* AI Engine Configuration */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0 }}>AI tự động (Phân tích từ, Từ mới & Truyện ngắn)</h3>
          <span className={isAiConfigured(s) ? 'badge-info' : 'badge-warn'}>
            {isAiConfigured(s) ? '✓ Đã bật' : 'Chưa có key'}
          </span>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 0 }}>
          Phân tích từ, từ mới mỗi ngày, truyện, mẹo nhớ và giải thích câu sai đều gọi AI thật. Key lưu trên máy này, hoặc đặt <code>VITE_GEMINI_API_KEY</code> / <code>VITE_XAI_API_KEY</code> / <code>VITE_OPENAI_API_KEY</code> trong <code>.env</code>.
        </p>

        <select
          className="session-select"
          style={{ width: '100%', marginBottom: 8 }}
          value={s.ai_provider || 'none'}
          onChange={(e) => {
            const p = e.target.value;
            const presets = {
              gemini: { ai_model: 'gemini-3.8-flash', ai_analysis_model: 'gemini-3.8-flash', ai_base_url: '' },
              groq: { ai_model: 'llama-3.3-70b-versatile', ai_analysis_model: 'llama-3.3-70b-versatile', ai_base_url: 'https://api.groq.com/openai/v1' },
              grok: { ai_model: 'grok-3', ai_analysis_model: 'grok-4', ai_base_url: 'https://api.x.ai/v1' },
              openai: { ai_model: 'gpt-4o-mini', ai_analysis_model: 'gpt-4o', ai_base_url: s.ai_base_url || 'https://api.openai.com/v1' },
              none: { ai_model: '', ai_analysis_model: '', ai_base_url: '' }
            };
            onUpdateSettings({ ai_provider: p, ...(presets[p] || presets.none) });
            setAiStatus('');
          }}
        >
          <option value="none">Chưa bật AI</option>
          <option value="gemini">Google Gemini</option>
          <option value="groq">Groq (Llama 3.3 70B — siêu nhanh &lt; 0.5s, miễn phí)</option>
          <option value="grok">xAI Grok</option>
          <option value="openai">OpenAI / OpenRouter / Ollama</option>
        </select>

        {s.ai_provider === 'gemini' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="text-input"
              type="password"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="Dán Gemini API key (AIza...)..."
              value={s.ai_api_key || ''}
              onChange={(e) => onUpdateSettings({ ai_api_key: e.target.value })}
            />
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model thường (truyện, mẹo nhớ, gợi ý)</label>
            <select
              className="session-select"
              value={s.ai_model || 'gemini-3.8-flash'}
              onChange={(e) => onUpdateSettings({ ai_model: e.target.value })}
            >
              <option value="gemini-3.8-flash">gemini-3.8-flash (mới nhất, khuyên dùng)</option>
              <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash</option>
            </select>
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model phân tích từ</label>
            <select
              className="session-select"
              value={s.ai_analysis_model || 'gemini-3.8-flash'}
              onChange={(e) => onUpdateSettings({ ai_analysis_model: e.target.value })}
            >
              <option value="gemini-3.8-flash">gemini-3.8-flash (tự động dự phòng nếu 404)</option>
              <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              <option value="gemini-2.5-pro">gemini-2.5-pro</option>
            </select>
          </div>
        )}

        {s.ai_provider === 'groq' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="text-input"
              type="password"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="Dán Groq API key (gsk_...) lấy miễn phí ở console.groq.com..."
              value={s.ai_api_key || ''}
              onChange={(e) => onUpdateSettings({ ai_api_key: e.target.value })}
            />
            <select
              className="session-select"
              value={s.ai_model || 'llama-3.3-70b-versatile'}
              onChange={(e) => onUpdateSettings({ ai_model: e.target.value, ai_analysis_model: e.target.value })}
            >
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (mạnh &amp; siêu nhanh)</option>
              <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (tốc độ tối đa)</option>
            </select>
          </div>
        )}

        {s.ai_provider === 'grok' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="text-input"
              type="password"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="Dán xAI API key..."
              value={s.ai_api_key || ''}
              onChange={(e) => onUpdateSettings({ ai_api_key: e.target.value })}
            />
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model thường</label>
            <input
              className="text-input"
              style={{ minHeight: 44, fontSize: 14 }}
              value={s.ai_model || 'grok-3'}
              onChange={(e) => onUpdateSettings({ ai_model: e.target.value })}
            />
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model phân tích từ</label>
            <input
              className="text-input"
              style={{ minHeight: 44, fontSize: 14 }}
              value={s.ai_analysis_model || 'grok-4'}
              onChange={(e) => onUpdateSettings({ ai_analysis_model: e.target.value })}
            />
          </div>
        )}

        {s.ai_provider === 'openai' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              className="text-input"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="Base URL (vd: https://api.openai.com/v1 hoặc http://localhost:11434/v1)"
              value={s.ai_base_url || 'https://api.openai.com/v1'}
              onChange={(e) => onUpdateSettings({ ai_base_url: e.target.value })}
            />
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model thường</label>
            <input
              className="text-input"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="gpt-4o-mini, llama3.2..."
              value={s.ai_model || 'gpt-4o-mini'}
              onChange={(e) => onUpdateSettings({ ai_model: e.target.value })}
            />
            <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>Model phân tích từ</label>
            <input
              className="text-input"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="gpt-4o"
              value={s.ai_analysis_model || 'gpt-4o'}
              onChange={(e) => onUpdateSettings({ ai_analysis_model: e.target.value })}
            />
            <input
              className="text-input"
              type="password"
              style={{ minHeight: 44, fontSize: 14 }}
              placeholder="API key (để trống nếu dùng Ollama cục bộ)"
              value={s.ai_api_key || ''}
              onChange={(e) => onUpdateSettings({ ai_api_key: e.target.value })}
            />
          </div>
        )}

        {s.ai_provider && s.ai_provider !== 'none' && (
          <button
            type="button"
            className="btn-3d btn-primary btn-full btn-sm"
            style={{ marginTop: 10 }}
            disabled={testingAi}
            onClick={async () => {
              setTestingAi(true);
              setAiStatus('');
              try {
                const res = await testAiConnection(s);
                setAiStatus(`✓ Kết nối AI thành công (${res?.model || 'model phân tích'}). ${res?.message || ''}`);
              } catch (err) {
                setAiStatus(`✕ ${err.message}`);
              } finally {
                setTestingAi(false);
              }
            }}
          >
            {testingAi ? 'Đang kiểm tra...' : 'Kiểm tra kết nối AI'}
          </button>
        )}

        {aiStatus && (
          <div className="analysis-section" style={{ fontSize: 13.5, fontWeight: 700, marginTop: 8 }}>
            {aiStatus}
          </div>
        )}
      </div>
    </div>
  );
}
