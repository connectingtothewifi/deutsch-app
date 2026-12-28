/**
 * Unified AI client for Wortschatz.
 * - Google Gemini
 * - xAI Grok (OpenAI-compatible)
 * - OpenAI-compatible APIs (OpenAI, Groq, OpenRouter, Ollama)
 *
 * Word analysis always uses the analysis model (stronger default).
 * Stories, coach tips and mnemonics use the general model.
 */

const DEFAULTS = {
  gemini: { model: 'gemini-2.5-flash', analysisModel: 'gemini-2.5-pro', baseUrl: '' },
  grok: { model: 'grok-3', analysisModel: 'grok-4', baseUrl: 'https://api.x.ai/v1' },
  openai: { model: 'gpt-4o-mini', analysisModel: 'gpt-4o', baseUrl: 'https://api.openai.com/v1' }
};

export function getEffectiveAiConfig(settings = {}, { purpose = 'general' } = {}) {
  const envGeminiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
  const envOpenAiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENAI_API_KEY) || '';
  const envGrokKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_XAI_API_KEY) || '';

  let provider = settings.ai_provider && settings.ai_provider !== 'none'
    ? settings.ai_provider
    : envGeminiKey
      ? 'gemini'
      : envGrokKey
        ? 'grok'
        : envOpenAiKey
          ? 'openai'
          : 'none';

  if (provider === 'xai') provider = 'grok';

  const preset = DEFAULTS[provider] || DEFAULTS.openai;
  const envKey = provider === 'gemini' ? envGeminiKey : provider === 'grok' ? envGrokKey : envOpenAiKey;
  const apiKey = settings.ai_api_key || envKey || '';
  const baseUrl = (settings.ai_base_url || preset.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');

  const generalModel = settings.ai_model || preset.model;
  const analysisModel = settings.ai_analysis_model || preset.analysisModel || generalModel;
  const model = purpose === 'analysis' ? analysisModel : generalModel;

  return { provider, apiKey, model, generalModel, analysisModel, baseUrl };
}

export function isAiConfigured(settings = {}) {
  const cfg = getEffectiveAiConfig(settings);
  if (cfg.provider === 'none') return false;
  if (cfg.provider === 'gemini') return Boolean(cfg.apiKey);
  if (cfg.provider === 'grok' || cfg.provider === 'openai') {
    if (cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1')) return true;
    return Boolean(cfg.apiKey);
  }
  return false;
}

export function aiSetupMessage() {
  return 'Cần AI thật. Vào Cài đặt → AI, chọn Gemini, Grok hoặc OpenAI và dán API key (hoặc đặt key trong file .env).';
}

function extractJsonText(raw) {
  let trimmed = String(raw || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) trimmed = fenced[1].trim();
  const start = trimmed.search(/[\[{]/);
  if (start > 0) trimmed = trimmed.slice(start);
  const lastBrace = Math.max(trimmed.lastIndexOf('}'), trimmed.lastIndexOf(']'));
  if (lastBrace >= 0) trimmed = trimmed.slice(0, lastBrace + 1);
  return trimmed;
}

async function requestOnce({ cfg, prompt, systemPrompt, temperature }) {
  if (cfg.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature
        }
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API lỗi (${res.status}): ${errText.slice(0, 220)}`);
    }
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.map((p) => p.text || '').join('');
    if (!text) {
      const reason = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || 'empty';
      throw new Error(`Gemini không trả về nội dung (${reason}).`);
    }
    return text;
  }

  if (cfg.provider === 'openai' || cfg.provider === 'grok') {
    const endpoint = `${cfg.baseUrl}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`AI API lỗi (${res.status}): ${errText.slice(0, 220)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('AI không trả về nội dung.');
    return text;
  }

  throw new Error('Nhà cung cấp AI không hợp lệ.');
}

export async function callAiJson({
  settings,
  prompt,
  systemPrompt = '',
  temperature = 0.3,
  purpose = 'general'
}) {
  if (!isAiConfigured(settings)) {
    throw new Error(aiSetupMessage());
  }
  const cfg = getEffectiveAiConfig(settings, { purpose });
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await requestOnce({
        cfg,
        prompt: attempt === 0
          ? prompt
          : `${prompt}\n\nThe previous answer was not valid JSON. Return ONLY valid JSON, no markdown.`,
        systemPrompt,
        temperature: attempt === 0 ? temperature : 0.1
      });
      return JSON.parse(extractJsonText(text));
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('AI không trả về JSON hợp lệ.');
}

export async function testAiConnection(settings) {
  const cfg = getEffectiveAiConfig(settings, { purpose: 'analysis' });
  const result = await callAiJson({
    settings,
    purpose: 'analysis',
    temperature: 0,
    prompt: 'Return JSON: {"ok": true, "message": "Xin chào từ Wortschatz!"}'
  });
  return { ...result, model: cfg.model };
}

export async function suggestMnemonic({ settings, word, sense }) {
  const data = await callAiJson({
    settings,
    purpose: 'general',
    temperature: 0.7,
    systemPrompt: 'Bạn viết mẹo nhớ tiếng Việt ngắn cho người học tiếng Đức. Chỉ trả JSON.',
    prompt: `Từ: ${sense?.article ? `${sense.article} ` : ''}${word?.lemma || ''} (${word?.pos || ''}).
Nghĩa: ${(sense?.meaning_vi || []).join(', ') || '(chưa có)'}.
IPA: ${word?.ipa || ''}. Giống/số nhiều/động từ nếu có: ${sense?.plural || ''} ${sense?.partizip2 || ''} ${sense?.aux || ''}.
Viết 1–2 câu mẹo nhớ tiếng Việt, gắn âm hoặc hình ảnh, không bịa giới tính danh từ.
JSON: {"mnemonic":"..."}`
  });
  return String(data?.mnemonic || '').trim();
}

export async function explainMistake({ settings, mode, word, sense, userAnswer }) {
  const data = await callAiJson({
    settings,
    purpose: 'analysis',
    temperature: 0.2,
    systemPrompt: 'Bạn là giáo viên tiếng Đức cho người Việt. Giải thích ngắn, đúng ngữ pháp, chỉ JSON.',
    prompt: `Học viên vừa sai ở chế độ "${mode}".
Từ: ${sense?.article ? `${sense.article} ` : ''}${word?.lemma || ''} (${word?.pos || ''}).
Nghĩa: ${(sense?.meaning_vi || []).join(', ')}.
Đáp án đúng liên quan: giống=${sense?.article || ''}, số nhiều=${sense?.plural || ''}, ví dụ=${sense?.example_de || ''}, Perfekt=${sense?.aux || ''} ${sense?.partizip2 || ''}.
Học viên trả lời: ${userAnswer || '(trống)'}.
JSON: {"explanation":"2-4 câu tiếng Việt, chỉ ra lỗi và cách nhớ đúng"}`
  });
  return String(data?.explanation || '').trim();
}
